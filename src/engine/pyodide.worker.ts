/**
 * Worker de tipo módulo que aloja Pyodide.
 *
 * - Pyodide se inicializa UNA vez por instancia de Worker (promesa memoizada).
 * - No usa importScripts(): se importa el paquete ESM `pyodide`.
 * - Los recursos del runtime (WASM, stdlib) se sirven desde `public/pyodide/`
 *   (copiados desde node_modules por scripts/copy-pyodide.mjs): carga LOCAL, sin CDN.
 * - Conserva PACT por ID y admite fuente para actividades educativas: ambas
 *   modalidades usan esta instancia de Pyodide y run_traced().
 * - Fase 1B: atiende también `run-v2` con el protocolo v2 y el adaptador
 *   Python v1→v2, reutilizando esta misma instancia de Pyodide y `run_traced`.
 * - El Worker NO es un sandbox de seguridad; los límites acotan recursos, no
 *   aíslan código hostil (ver docs/ARQUITECTURA.md).
 */
import { loadPyodide, type PyodideInterface } from "pyodide";
import tracerSource from "../python/tracer.py?raw";
import { getExercise, isExerciseId } from "../domain/exercises";
import { TRACE_LIMITS } from "../domain/limits";
import { parseEngineJson, type RawEngineResult } from "../domain/parseTrace";
import type { ExecutionResult } from "../domain/types";
import type { WorkerResponseV2 } from "./contracts/protocolV2";
import { isWorkerRequest, type WorkerResponse } from "./messages";
import {
  buildWorkerErrorV2,
  createWorkerV2Handler,
  isRunV2Candidate,
  type WorkerV2Handler,
} from "./workerV2";

// Tipado mínimo del ámbito global del Worker (evita mezclar lib "DOM" y "WebWorker").
const ctx = self as unknown as {
  postMessage(message: WorkerResponse | WorkerResponseV2): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  location: { href: string };
};

function send(message: WorkerResponse | WorkerResponseV2): void {
  ctx.postMessage(message);
}

function errorText(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

let pyodidePromise: Promise<PyodideInterface> | null = null;

function getPyodide(): Promise<PyodideInterface> {
  if (pyodidePromise) return pyodidePromise;
  const indexURL = new URL(`${import.meta.env.BASE_URL}pyodide/`, ctx.location.href).href;
  pyodidePromise = (async () => {
    const pyodide = await loadPyodide({ indexURL });
    pyodide.runPython(tracerSource); // define run_traced() en el espacio global de Python
    return pyodide;
  })();
  pyodidePromise.catch(() => {
    pyodidePromise = null; // permite reintentar tras un fallo de carga
  });
  return pyodidePromise;
}

async function runExercise(exerciseId: string): Promise<ExecutionResult> {
  if (!isExerciseId(exerciseId)) throw new Error("Ejercicio desconocido.");
  const exercise = getExercise(exerciseId);
  if (!exercise) throw new Error("Ejercicio desconocido.");
  return runSource(exercise.code);
}

function resourceResult(message: string): ExecutionResult {
  return {
    success: false,
    output: "",
    snapshots: [],
    error: message,
    errorKind: "resource",
    durationMs: 0,
  };
}

interface TimedRawResult {
  raw: RawEngineResult;
  elapsedMs: number;
}

/** Ejecuta `run_traced` una vez y devuelve el resultado v1 parseado y el tiempo medido. */
async function executeSource(source: string): Promise<TimedRawResult> {
  const pyodide = await getPyodide();
  const started = performance.now();
  const runTraced = pyodide.globals.get("run_traced") as ((source: string) => string) & {
    destroy(): void;
  };
  let json: string;
  try {
    json = runTraced(source);
  } finally {
    runTraced.destroy();
  }
  const raw = parseEngineJson(json);
  return { raw, elapsedMs: Math.round((performance.now() - started) * 100) / 100 };
}

async function runSourceRaw(source: string): Promise<RawEngineResult> {
  const { raw } = await executeSource(source);
  return raw;
}

async function runSource(source: string): Promise<ExecutionResult> {
  const sourceBytes = new TextEncoder().encode(source).byteLength;
  if (sourceBytes > TRACE_LIMITS.maxSourceBytes) {
    return resourceResult(`El código supera el límite de ${TRACE_LIMITS.maxSourceBytes / 1024} KiB.`);
  }

  const { raw, elapsedMs } = await executeSource(source);
  const result: ExecutionResult = {
    success: raw.error === undefined,
    output: raw.output,
    snapshots: raw.snapshots,
    durationMs: elapsedMs,
  };
  if (raw.error !== undefined) result.error = raw.error;
  if (raw.errorKind !== undefined) result.errorKind = raw.errorKind;
  if (raw.errorLine !== undefined) result.errorLine = raw.errorLine;
  return result;
}

let v2Handler: WorkerV2Handler | null = null;

async function handleV2(raw: unknown): Promise<WorkerResponseV2 | null> {
  try {
    if (v2Handler === null) {
      v2Handler = createWorkerV2Handler({ run: runSourceRaw });
    }
    return await v2Handler(raw);
  } catch (cause) {
    return buildWorkerErrorV2(raw, cause);
  }
}

ctx.onmessage = (event) => {
  const request = event.data;
  if (isWorkerRequest(request)) {
    if (request.type === "init") {
      send({ type: "status", status: "loading" });
      getPyodide().then(
        () => send({ type: "status", status: "ready" }),
        (cause: unknown) => send({ type: "error", phase: "init", message: errorText(cause) }),
      );
      return;
    }
    if (request.type === "run") {
      runExercise(request.exerciseId).then(
        (result) => send({ type: "result", requestId: request.requestId, result }),
        (cause: unknown) =>
          send({ type: "error", phase: "run", requestId: request.requestId, message: errorText(cause) }),
      );
      return;
    }

    runSource(request.source).then(
      (result) => send({
        type: "source-result",
        requestId: request.requestId,
        activityId: request.activityId,
        codeVersion: request.codeVersion,
        source: request.source,
        result,
      }),
      (cause: unknown) => send({
        type: "source-error",
        requestId: request.requestId,
        activityId: request.activityId,
        codeVersion: request.codeVersion,
        source: request.source,
        message: errorText(cause),
      }),
    );
    return;
  }

  if (isRunV2Candidate(request)) {
    void handleV2(request).then((response) => {
      if (response !== null) send(response);
    });
  }
};
