/**
 * Procedencia Fase 1B:
 * [HECHO] Cliente v2 del Worker: valida `run-v2` antes de crear o usar el
 * Worker, correlaciona requestId/runId/languageId/sourceId, valida respuestas
 * con el contrato v2 y recupera el Worker tras timeout o cancelación.
 * [PROPUESTA] Cliente para consumidores v2 futuros; la UI educativa y PACT aún
 * no lo importan.
 * [LÍMITE] El timeout (incluido `options.maxDurationMs`) y la cancelación
 * terminan el Worker; no interrumpen la ejecución de forma cooperativa ni
 * aíslan código hostil. Un `error-v2` rechaza solo su solicitud y deja el
 * Worker vivo; `restart()` permite descartarlo explícitamente.
 * [NO VERIFICADO] Uso en producción, otros lenguajes ni navegadores distintos.
 */
import type { EngineStatus } from "../domain/types";
import { ENGINE_TIMEOUTS } from "./config";
import {
  parseWorkerRequestV2,
  parseWorkerResponseV2,
  type ExecutionOptionsV2,
  type WorkerRequestRunV2,
  type WorkerResponseV2,
  type WorkerResultV2,
} from "./contracts/protocolV2";

export type EngineV2ErrorKind =
  | "init"
  | "validation"
  | "protocol"
  | "run"
  | "timeout"
  | "worker"
  | "cancelled";

export class EngineV2Error extends Error {
  readonly kind: EngineV2ErrorKind;
  constructor(kind: EngineV2ErrorKind, message: string) {
    super(message);
    this.name = "EngineV2Error";
    this.kind = kind;
  }
}

export interface RunV2Input {
  runId: string;
  languageId: string;
  sourceId: string;
  source: string;
  options?: ExecutionOptionsV2;
}

/** La inicialización reutiliza `{ type: "init" }` y `status` del Worker v1. */
export type WorkerV2Request = { type: "init" } | WorkerRequestRunV2;
export type WorkerV2Message =
  | { type: "status"; status: "loading" | "ready" }
  | { type: "error"; phase: "init"; message: string }
  | WorkerResponseV2;

/** Abstracción mínima del Worker v2 (permite probar sin navegador). */
export interface WorkerV2Like {
  post(message: WorkerV2Request): void;
  listen(onMessage: (response: WorkerV2Message) => void, onFailure: (reason: string) => void): void;
  terminate(): void;
}

export interface ClientV2Options {
  /** Tiempo máximo de una ejecución v2 antes de terminar el Worker. */
  runTimeoutMs?: number;
  /** Tiempo máximo para que Pyodide termine de cargar. */
  initTimeoutMs?: number;
  onStatus?: (status: EngineStatus) => void;
}

interface InitWaiter {
  resolve: () => void;
  reject: (reason: EngineV2Error) => void;
}

interface PendingRun {
  resolve: (response: WorkerResultV2) => void;
  reject: (reason: EngineV2Error) => void;
  timer: ReturnType<typeof setTimeout>;
  runId: string;
  languageId: string;
  sourceId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export class TraceEngineV2Client {
  private worker: WorkerV2Like | null = null;
  private initPromise: Promise<void> | null = null;
  private initWaiter: InitWaiter | null = null;
  private initTimer: ReturnType<typeof setTimeout> | null = null;
  private nextId = 1;
  private readonly pending = new Map<number, PendingRun>();

  constructor(
    private readonly factory: () => WorkerV2Like,
    private readonly options: ClientV2Options = {},
  ) {}

  /** Inicializa Pyodide una sola vez por Worker. Llamadas repetidas comparten la promesa. */
  init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    let worker: WorkerV2Like;
    try {
      worker = this.factory();
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "No se pudo crear el Worker v2.";
      this.options.onStatus?.("error");
      return Promise.reject(new EngineV2Error("init", reason));
    }
    this.worker = worker;
    const promise = new Promise<void>((resolve, reject) => {
      this.initWaiter = { resolve, reject };
    });
    this.initPromise = promise;
    this.initTimer = setTimeout(
      () => this.failFrom(worker, new EngineV2Error("timeout", "La carga de Python tardó demasiado.")),
      this.options.initTimeoutMs ?? ENGINE_TIMEOUTS.initializationMs,
    );
    worker.listen(
      (response) => this.handle(worker, response),
      (reason) => this.handleFailure(worker, reason),
    );
    try {
      worker.post({ type: "init" });
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "No se pudo iniciar el Worker v2.";
      this.failFrom(worker, new EngineV2Error("worker", reason));
      promise.catch(() => undefined);
      return promise;
    }
    this.options.onStatus?.("loading");
    promise.catch(() => undefined); // evita "unhandled rejection"; el llamador la recibe igualmente
    return promise;
  }

  /**
   * Valida la solicitud con el protocolo v2 antes de inicializar o enviar nada,
   * ejecuta en el Worker y devuelve la respuesta `result-v2` ya validada.
   */
  async run(input: RunV2Input): Promise<WorkerResultV2> {
    const requestId = this.nextId;
    let request: WorkerRequestRunV2;
    try {
      request = parseWorkerRequestV2({
        ...input,
        type: "run-v2",
        protocolVersion: 2,
        requestId,
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Solicitud v2 inválida.";
      throw new EngineV2Error("validation", message);
    }
    this.nextId = requestId + 1;

    await this.init();
    const worker = this.worker;
    if (worker === null) {
      throw new EngineV2Error("worker", "El motor v2 no está disponible.");
    }
    const baseTimeoutMs = this.options.runTimeoutMs ?? ENGINE_TIMEOUTS.runMs;
    const requestedTimeoutMs = request.options?.maxDurationMs;
    const timeoutMs =
      requestedTimeoutMs !== undefined ? Math.min(baseTimeoutMs, requestedTimeoutMs) : baseTimeoutMs;
    const timeoutMessage =
      requestedTimeoutMs !== undefined && requestedTimeoutMs <= baseTimeoutMs
        ? `La ejecución superó maxDurationMs (${requestedTimeoutMs} ms) y se detuvo.`
        : "La ejecución tardó demasiado y se detuvo.";
    return new Promise<WorkerResultV2>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.failFrom(worker, new EngineV2Error("timeout", timeoutMessage));
      }, timeoutMs);
      this.pending.set(request.requestId, {
        resolve,
        reject,
        timer,
        runId: request.runId,
        languageId: request.languageId,
        sourceId: request.sourceId,
      });
      try {
        worker.post(request);
      } catch (cause) {
        const reason = cause instanceof Error ? cause.message : "No se pudo enviar la ejecución v2.";
        this.failFrom(worker, new EngineV2Error("worker", reason));
      }
    });
  }

  /** Cancela lo pendiente y termina el Worker; la siguiente ejecución lo recrea. */
  cancel(): void {
    this.fail(new EngineV2Error("cancelled", "La ejecución se canceló."));
  }

  terminate(): void {
    this.fail(new EngineV2Error("worker", "El motor v2 se cerró."), false);
  }

  /** Descarta el Worker actual y deja el cliente listo para crear uno limpio. */
  restart(): void {
    if (this.worker === null && this.initPromise === null && this.pending.size === 0) return;
    this.fail(new EngineV2Error("worker", "El motor v2 se reinició."));
  }

  private failFrom(worker: WorkerV2Like, error: EngineV2Error, notify = true): void {
    if (this.worker !== worker) return;
    this.fail(error, notify);
  }

  private protocolViolation(message: string): void {
    if (this.worker !== null) {
      this.fail(new EngineV2Error("protocol", message));
    }
  }

  private handleFailure(worker: WorkerV2Like, reason: string): void {
    if (this.worker !== worker) return;
    const message = reason.length > 0 ? reason : "El motor v2 dejó de responder.";
    this.fail(new EngineV2Error("worker", message));
  }

  private handle(worker: WorkerV2Like, raw: unknown): void {
    // Los mensajes de un Worker ya reemplazado o terminado son tardíos: se ignoran.
    if (this.worker !== worker) return;

    if (isRecord(raw)) {
      if (raw["type"] === "status") {
        const status = raw["status"];
        if (status === "loading" || status === "ready") {
          if (status === "ready") {
            if (this.initTimer !== null) {
              clearTimeout(this.initTimer);
              this.initTimer = null;
            }
            const waiter = this.initWaiter;
            this.initWaiter = null;
            waiter?.resolve();
          }
          this.options.onStatus?.(status);
          return;
        }
        this.protocolViolation("El Worker v2 envió un estado inválido.");
        return;
      }
      if (raw["type"] === "error" && raw["phase"] === "init") {
        const message =
          typeof raw["message"] === "string" && raw["message"].length > 0
            ? raw["message"]
            : "No se pudo iniciar Python.";
        if (this.initWaiter !== null) {
          this.fail(new EngineV2Error("init", message));
        }
        return;
      }
    }

    let response: WorkerResponseV2;
    try {
      response = parseWorkerResponseV2(raw);
    } catch (cause) {
      this.protocolViolation(
        cause instanceof Error ? cause.message : "El Worker v2 envió una respuesta inválida.",
      );
      return;
    }

    const pending = this.pending.get(response.requestId);
    // Respuesta tardía, duplicada o no solicitada: no debe afectar a otras solicitudes.
    if (pending === undefined) return;

    if (response.runId !== pending.runId || response.languageId !== pending.languageId) {
      this.fail(
        new EngineV2Error(
          "protocol",
          "La respuesta v2 no corresponde a los identificadores de la solicitud.",
        ),
      );
      return;
    }

    if (response.type === "result-v2") {
      if (response.result.sourceId !== pending.sourceId) {
        this.fail(
          new EngineV2Error(
            "protocol",
            "La respuesta v2 no corresponde al sourceId de la solicitud.",
          ),
        );
        return;
      }
      clearTimeout(pending.timer);
      this.pending.delete(response.requestId);
      pending.resolve(response);
      return;
    }

    // error-v2: la solicitud falló; se rechaza solo esa solicitud y el Worker
    // sigue disponible para las demás. `restart()` fuerza un Worker limpio.
    clearTimeout(pending.timer);
    this.pending.delete(response.requestId);
    pending.reject(new EngineV2Error("run", response.message));
  }

  /** Rechaza lo pendiente, destruye el Worker y deja el cliente listo para reinicializar. */
  private fail(error: EngineV2Error, notify = true): void {
    if (this.initTimer !== null) {
      clearTimeout(this.initTimer);
      this.initTimer = null;
    }
    const worker = this.worker;
    this.worker = null;
    this.initPromise = null;
    worker?.terminate();
    const initWaiter = this.initWaiter;
    this.initWaiter = null;
    initWaiter?.reject(error);
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
    if (notify) this.options.onStatus?.("error");
  }
}
