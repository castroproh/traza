import type { WorkerV2Like, WorkerV2Message } from "./clientV2";

/**
 * Crea el Worker real (el mismo `pyodide.worker.ts` que usa v1) y lo adapta a
 * `WorkerV2Like`. No hay un segundo Worker ni un segundo runtime Pyodide.
 */
export function createBrowserWorkerV2(): WorkerV2Like {
  const worker = new Worker(new URL("./pyodide.worker.ts", import.meta.url), { type: "module" });
  return {
    post: (message) => worker.postMessage(message),
    listen: (onMessage, onFailure) => {
      worker.onmessage = (event: MessageEvent<WorkerV2Message>) => onMessage(event.data);
      worker.onerror = (event: ErrorEvent) =>
        onFailure(event.message || "El motor de Python dejó de responder.");
      worker.onmessageerror = () => onFailure("No se pudo leer un mensaje del motor.");
    },
    terminate: () => worker.terminate(),
  };
}
