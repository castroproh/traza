import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import type { ExerciseId } from "../domain/exercises";
import type { EngineStatus, ExecutionResult } from "../domain/types";
import { createBrowserWorker } from "../engine/browserWorker";
import { EngineError, TraceEngineClient } from "../engine/client";
import type { SourceRunInput, SourceRunReceipt } from "../engine/messages";
import { describeError, describeProgramError } from "../engine/errors";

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

  async function initialize(): Promise<void> {
    errorMessage.value = null;
    try {
      await client.init();
      if (status.value !== "running") status.value = "ready";
    } catch (cause) {
      const cancelled = cause instanceof EngineError && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = describeError(cause);
    }
  }

  async function run(exerciseId: ExerciseId): Promise<ExecutionResult | null> {
    if (inFlight) return null;
    inFlight = true;
    errorMessage.value = null;
    result.value = null;
    status.value = "loading";
    try {
      await client.init();
      status.value = "running";
      const outcome = await client.run(exerciseId);
      result.value = outcome;
      if (outcome.success) {
        status.value = "success";
      } else {
        status.value = "error";
        errorMessage.value = describeProgramError(outcome.error ?? "", outcome.errorKind, outcome.errorLine);
      }
      return outcome;
    } catch (cause) {
      const cancelled = cause instanceof EngineError && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = describeError(cause);
      return null;
    } finally {
      inFlight = false;
    }
  }

  async function runSource(input: SourceRunInput): Promise<SourceRunReceipt | null> {
    if (inFlight) return null;
    inFlight = true;
    errorMessage.value = null;
    result.value = null;
    status.value = "loading";
    try {
      await client.init();
      status.value = "running";
      const receipt = await client.runSource(input);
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
      const cancelled = cause instanceof EngineError && cause.kind === "cancelled";
      status.value = cancelled ? "cancelled" : "error";
      errorMessage.value = cause instanceof EngineError && cause.kind === "run"
        ? cause.message
        : describeError(cause);
      return null;
    } finally {
      inFlight = false;
    }
  }

  function cancel(): void {
    client.cancel();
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
    result.value = null;
    errorMessage.value = null;
    status.value = "idle";
    void initialize();
  }

  function dispose(): void {
    client.terminate();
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
}

/** All app areas share one client, Worker and Pyodide runtime. */
export function useTraceEngine(options: UseTraceEngineOptions = {}) {
  onMounted(() => {
    mountedConsumers += 1;
    if (options.eager) void engineRuntime.initialize();
  });
  onBeforeUnmount(() => {
    mountedConsumers = Math.max(0, mountedConsumers - 1);
    if (mountedConsumers === 0) {
      engineRuntime.dispose();
    }
  });
  return engineRuntime;
}
