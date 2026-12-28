import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { getExercise, type ExerciseId } from "../domain/exercises";
import type { EngineStatus, ExecutionResult } from "../domain/types";
import { createBrowserWorker } from "../engine/browserWorker";
import { EngineError, TraceEngineClient } from "../engine/client";
import type { SourceRunInput, SourceRunReceipt } from "../engine/messages";
import { describeError, describeProgramError } from "../engine/errors";
import { createBrowserWorkerV2 } from "../engine/browserWorkerV2";
import { EngineV2Error, TraceEngineV2Client } from "../engine/clientV2";
import { projectTraceV2ToLegacy } from "../domain/trace/v2/projectToV1";
import { attachProjectionMetadata } from "../domain/trace/v2/attachProjectionMetadata";

export type TraceEngineProtocol = "v1" | "v2";

function v2RunId(sequence: number): string {
  return `traza-run-${sequence}`;
}

function describeEngineFailure(cause: unknown): string {
  if (cause instanceof EngineError && cause.kind === "run") return cause.message;
  if (!(cause instanceof EngineV2Error)) return describeError(cause);
  switch (cause.kind) {
    case "cancelled":
      return "La ejecución se canceló. Puedes volver a intentarlo.";
    case "timeout":
      return "La operación tardó demasiado y se detuvo. Puedes intentarlo de nuevo.";
    case "init":
      return "No se pudo cargar Python. Recarga la página e inténtalo otra vez.";
    case "worker":
      return "El motor de Python se detuvo. Vuelve a ejecutar el programa.";
    case "run":
    case "validation":
    case "protocol":
      return cause.message;
  }
}

function createEngineRuntime() {
  const status = ref<EngineStatus>("idle");
  const result = shallowRef<ExecutionResult | null>(null);
  const errorMessage = ref<string | null>(null);

  // Una ejecución a la vez, pero sin confundirla con la carga del motor:
  // la precarga puede estar en curso cuando el usuario pulsa Ejecutar.
  let inFlight = false;

  const client = new TraceEngineClient(createBrowserWorker, {
    onStatus: (next) => {
      // "running"/"success" los decide run(); aquí solo la carga del motor.
      if (status.value !== "running") status.value = next;
    },
  });
  const clientV2 = new TraceEngineV2Client(createBrowserWorkerV2, {
    onStatus: (next) => {
      if (status.value !== "running") status.value = next;
    },
  });
  let v2Sequence = 1;
  let activeProtocol: TraceEngineProtocol = "v1";

  async function initialize(protocol: TraceEngineProtocol = "v1"): Promise<void> {
    errorMessage.value = null;
    try {
      await (protocol === "v2" ? clientV2.init() : client.init());
      if (status.value !== "running") status.value = "ready";
    } catch (cause) {
      const cancelled =
        (cause instanceof EngineError || cause instanceof EngineV2Error) && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = describeEngineFailure(cause);
    }
  }

  async function run(exerciseId: ExerciseId, protocol: TraceEngineProtocol = "v1"): Promise<ExecutionResult | null> {
    if (inFlight) return null;
    inFlight = true;
    activeProtocol = protocol;
    errorMessage.value = null;
    result.value = null;
    status.value = "loading";
    try {
      await (protocol === "v2" ? clientV2.init() : client.init());
      status.value = "running";
      let outcome: ExecutionResult;
      if (protocol === "v2") {
        const exercise = getExercise(exerciseId);
        if (!exercise) throw new EngineV2Error("validation", "El ejercicio no existe.");
        const response = await clientV2.run({
          runId: v2RunId(v2Sequence++),
          languageId: "python",
          sourceId: `exercise:${exerciseId}`,
          source: exercise.code,
        });
        const projection = projectTraceV2ToLegacy(response.result);
        if (projection.status === "unavailable") {
          throw new EngineV2Error("protocol", projection.reasons.join("; "));
        }
        outcome = attachProjectionMetadata(projection);
      } else {
        outcome = await client.run(exerciseId);
      }
      result.value = outcome;
      if (outcome.success) {
        status.value = "success";
      } else {
        status.value = "error";
        errorMessage.value = describeProgramError(outcome.error ?? "", outcome.errorKind, outcome.errorLine);
      }
      return outcome;
    } catch (cause) {
      const cancelled = (cause instanceof EngineError || cause instanceof EngineV2Error) && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = describeEngineFailure(cause);
      return null;
    } finally {
      inFlight = false;
    }
  }

  async function runSource(input: SourceRunInput, protocol: TraceEngineProtocol = "v1"): Promise<SourceRunReceipt | null> {
    if (inFlight) return null;
    inFlight = true;
    activeProtocol = protocol;
    errorMessage.value = null;
    result.value = null;
    status.value = "loading";
    try {
      await (protocol === "v2" ? clientV2.init() : client.init());
      status.value = "running";
      let receipt: SourceRunReceipt;
      if (protocol === "v2") {
        const response = await clientV2.run({
          runId: v2RunId(v2Sequence++),
          languageId: "python",
          sourceId: `${input.activityId}:${input.codeVersion}`,
          source: input.source,
        });
        const projection = projectTraceV2ToLegacy(response.result);
        if (projection.status === "unavailable") {
          throw new EngineV2Error("protocol", projection.reasons.join("; "));
        }
        receipt = { ...input, requestId: response.requestId, result: attachProjectionMetadata(projection) };
      } else {
        receipt = await client.runSource(input);
      }
      result.value = receipt.result;
      if (receipt.result.success) {
        status.value = "success";
      } else {
        status.value = "error";
        errorMessage.value = describeProgramError(
          receipt.result.error ?? "",
          receipt.result.errorKind,
          receipt.result.errorLine,
        );
      }
      return receipt;
    } catch (cause) {
      const cancelled = (cause instanceof EngineError || cause instanceof EngineV2Error) && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = describeEngineFailure(cause);
      return null;
    } finally {
      inFlight = false;
    }
  }

  function cancel(): void {
    if (activeProtocol === "v2") clientV2.cancel();
    else client.cancel();
    status.value = "cancelled";
    errorMessage.value = "La ejecución se canceló. Python se volverá a cargar antes del siguiente intento.";
  }

  /** Descarta el aviso de error de un programa cuando el error forma parte del resultado esperado. */
  function clearProgramError(): void {
    errorMessage.value = null;
    if (status.value === "error" && result.value) status.value = "success";
  }

  /** Reinicio voluntario del motor: termina el Worker y lo vuelve a cargar. */
  function restart(): void {
    client.terminate();
    clientV2.terminate();
    result.value = null;
    errorMessage.value = null;
    status.value = "idle";
    void initialize();
  }

  function dispose(): void {
    client.terminate();
    clientV2.terminate();
    result.value = null;
    errorMessage.value = null;
    status.value = "idle";
  }

  return { status, result, errorMessage, run, runSource, cancel, initialize, restart, clearProgramError, dispose };
}

const engineRuntime = createEngineRuntime();
let mountedConsumers = 0;

export interface UseTraceEngineOptions {
  /**
   * Precarga Pyodide al montar la vista. Reservado para laboratorio y lecciones;
   * la portada y las pantallas informativas no lo necesitan.
   */
  eager?: boolean;
  /** Protocolo explícito de ejecución; v1 permanece como comportamiento predeterminado. */
  protocol?: TraceEngineProtocol;
}

/** All app areas share one coordinator; only the explicitly selected client executes a request. */
export function useTraceEngine(options: UseTraceEngineOptions = {}) {
  onMounted(() => {
    mountedConsumers += 1;
    if (options.eager) void engineRuntime.initialize(options.protocol ?? "v1");
  });
  onBeforeUnmount(() => {
    mountedConsumers = Math.max(0, mountedConsumers - 1);
    if (mountedConsumers === 0) {
      engineRuntime.dispose();
    }
  });
  const protocol = options.protocol ?? "v1";
  return {
    ...engineRuntime,
    initialize: () => engineRuntime.initialize(protocol),
    run: (exerciseId: ExerciseId) => engineRuntime.run(exerciseId, protocol),
    runSource: (input: SourceRunInput) => engineRuntime.runSource(input, protocol),
  };
}
