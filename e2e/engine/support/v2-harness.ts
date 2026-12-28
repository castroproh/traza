/**
 * Procedencia Fase 1B:
 * [HECHO] Arnés de navegador que ejercita `TraceEngineV2Client` con el Worker
 * real (`pyodide.worker.ts`), Pyodide local y `run_traced` en Chromium.
 * [PROPUESTA] Escenarios `basico` y `recuperacion` para el spec E2E interno.
 * [LÍMITE] Solo pruebas; no usa la UI educativa ni PACT. El timeout y la
 * cancelación terminan el Worker porque `run_traced` no es interrumpible.
 * [NO VERIFICADO] Otros navegadores, producción o código hostil.
 */
import { createBrowserWorkerV2 } from "../../../src/engine/browserWorkerV2";
import {
  EngineV2Error,
  TraceEngineV2Client,
  type WorkerV2Like,
  type WorkerV2Request,
} from "../../../src/engine/clientV2";
import type { WorkerResultV2 } from "../../../src/engine/contracts/protocolV2";
import type {
  V2BasicSummary,
  V2EnvelopeSummary,
  V2ErrorSummary,
  V2RecoverySummary,
} from "./v2-harness-types";

const SOURCE_OK = [
  "total = 0",
  "for i in range(4):",
  "    total += i",
  "print(total)",
  "",
].join("\n");
const SOURCE_DIVISION = ["x = 1", "y = x / 0", "print(y)"].join("\n");
const SOURCE_SYNTAX = ["valor = 1", "if valor >", "    print(valor)"].join("\n");
// Un bucle Python por líneas agota el tope de eventos del trazador y devuelve
// un resultado; una potencia bigint grande bloquea en C varios segundos (sin
// eventos de línea) y solo se detiene al terminar el Worker.
const SOURCE_BLOQUEANTE = "x = 2 ** 400000000\nprint(1)\n";
const progress: string[] = [];

function summarizeError(cause: unknown): V2ErrorSummary {
  if (cause instanceof EngineV2Error) {
    return { name: cause.name, kind: cause.kind, message: cause.message };
  }
  return {
    name: cause instanceof Error ? cause.name : "Error",
    kind: "desconocido",
    message: cause instanceof Error ? cause.message : String(cause),
  };
}

async function captureError(promise: Promise<unknown>): Promise<V2ErrorSummary> {
  try {
    await promise;
    return { name: "SinError", kind: "sin-error", message: "" };
  } catch (cause) {
    return summarizeError(cause);
  }
}

function summarizeEnvelope(result: WorkerResultV2): V2EnvelopeSummary {
  const envelope = result.result;
  return {
    runId: envelope.runId,
    languageId: envelope.languageId,
    sourceId: envelope.sourceId,
    adapterVersion: envelope.adapterVersion,
    languageProfileVersion: envelope.languageProfileVersion,
    status: envelope.status,
    output: envelope.output,
    outputTruncated: envelope.outputTruncated === true,
    errorKind: envelope.error?.kind ?? null,
    errorLine: envelope.error?.line ?? null,
    errorMessage: envelope.error?.message ?? null,
    errorName: envelope.error?.languageErrorName ?? null,
    eventCount: envelope.events.length,
    eventKinds: envelope.events.map((event) => event.kind),
    sequencesOk: envelope.events.every((event, index) => event.sequence === index),
    eventIdsOk: envelope.events.every((event, index) => event.eventId === `py1-evt-${index}`),
    firstEventId: envelope.events[0]?.eventId ?? null,
    lastEventId: envelope.events.at(-1)?.eventId ?? null,
    provenanceEngine: envelope.provenance.engine,
    provenanceTruncated: envelope.provenance.truncated,
    limitationsCount: envelope.provenance.limitations.length,
    limitationsText: envelope.provenance.limitations.join(" | "),
    sourceHashLength: envelope.sourceHash.length,
    durationMs: envelope.durationMs,
    limitsApplied: envelope.limitsApplied,
  };
}

interface CountedFactory {
  factory: () => WorkerV2Like;
  creations: () => number;
  setOnRunPosted: (callback: (() => void) | null) => void;
}

function countedFactory(): CountedFactory {
  let creations = 0;
  let onRunPosted: (() => void) | null = null;
  return {
    creations: () => creations,
    setOnRunPosted: (callback) => {
      onRunPosted = callback;
    },
    factory: () => {
      creations += 1;
      const inner = createBrowserWorkerV2();
      return {
        post(message: WorkerV2Request): void {
          inner.post(message);
          if (message.type === "run-v2" && onRunPosted !== null) {
            const callback = onRunPosted;
            onRunPosted = null;
            callback();
          }
        },
        listen: (onMessage, onFailure) => inner.listen(onMessage, onFailure),
        terminate: () => inner.terminate(),
      };
    },
  };
}

async function runBasic(): Promise<V2BasicSummary> {
  let validationWorkers = 0;
  const validationClient = new TraceEngineV2Client(() => {
    validationWorkers += 1;
    throw new Error("La validación debió rechazar antes de crear el Worker.");
  });
  const validacionPrevia = {
    ...(await captureError(
      validationClient.run({
        runId: "run-invalido",
        languageId: "python",
        sourceId: "src-invalido",
        source: "x = 1\n".repeat(3000),
      }),
    )),
    workersCreated: validationWorkers,
  };
  const opcionesInvalidas = await captureError(
    validationClient.run({
      runId: "run-opciones",
      languageId: "python",
      sourceId: "src-opciones",
      source: "print(1)\n",
      options: { maxSnapshots: 0 },
    }),
  );

  const statusHistory: string[] = [];
  const counted = countedFactory();
  const client = new TraceEngineV2Client(counted.factory, {
    onStatus: (status) => statusHistory.push(status),
  });

  const ejecucionCorrecta = summarizeEnvelope(
    await client.run({
      runId: "run-ok",
      languageId: "python",
      sourceId: "src-ok",
      source: SOURCE_OK,
    }),
  );
  const errorPrograma = summarizeEnvelope(
    await client.run({
      runId: "run-error",
      languageId: "python",
      sourceId: "src-error",
      source: SOURCE_DIVISION,
    }),
  );
  const errorSintaxis = summarizeEnvelope(
    await client.run({
      runId: "run-syntax",
      languageId: "python",
      sourceId: "src-syntax",
      source: SOURCE_SYNTAX,
    }),
  );
  const lenguajeSinAdaptador = await captureError(
    client.run({
      runId: "run-js",
      languageId: "javascript",
      sourceId: "src-js",
      source: "print(1)\n",
    }),
  );
  const limitesSolicitados = summarizeEnvelope(
    await client.run({
      runId: "run-limits",
      languageId: "python",
      sourceId: "src-limits",
      source: SOURCE_OK,
      options: { maxOutputBytes: 1, maxSnapshots: 2 },
    }),
  );
  const maxDurationMsDentroDelLimite = summarizeEnvelope(
    await client.run({
      runId: "run-duration",
      languageId: "python",
      sourceId: "src-duration",
      source: SOURCE_OK,
      options: { maxDurationMs: 15_000 },
    }),
  );

  const [first, second] = await Promise.all([
    client.run({
      runId: "run-concurrente-a",
      languageId: "python",
      sourceId: "src-concurrente-a",
      source: SOURCE_OK,
    }),
    client.run({
      runId: "run-concurrente-b",
      languageId: "python",
      sourceId: "src-concurrente-b",
      source: SOURCE_DIVISION,
    }),
  ]);
  const concurrentes = [first, second].map((response) => ({
    runId: response.result.runId,
    responseRunId: response.runId,
    status: response.result.status,
    errorKind: response.result.error?.kind ?? null,
  }));

  return {
    validacionPrevia,
    opcionesInvalidas,
    ejecucionCorrecta,
    errorPrograma,
    errorSintaxis,
    lenguajeSinAdaptador,
    limitesSolicitados,
    maxDurationMsDentroDelLimite,
    concurrentes,
    statusHistory,
    workerCreations: counted.creations(),
  };
}

async function runRecovery(): Promise<V2RecoverySummary> {
  const counted = countedFactory();
  const client = new TraceEngineV2Client(counted.factory, { runTimeoutMs: 5000 });

  progress.push("inicial:inicio");
  const inicial = summarizeEnvelope(
    await client.run({
      runId: "run-inicial",
      languageId: "python",
      sourceId: "src-inicial",
      source: 'print("inicial")\n',
    }),
  );
  progress.push("inicial:fin");

  const timeout = {
    ...(await captureError(
      client.run({
        runId: "run-timeout",
        languageId: "python",
        sourceId: "src-timeout",
        source: SOURCE_BLOQUEANTE,
        options: { maxDurationMs: 400 },
      }),
    )),
    workerCreationsAtTimeout: counted.creations(),
  };
  progress.push(`timeout:fin:${timeout.kind}`);
  const recuperacionTrasTimeout = {
    ...summarizeEnvelope(
      await client.run({
        runId: "run-recuperado-1",
        languageId: "python",
        sourceId: "src-recuperado-1",
        source: 'print("recuperado")\n',
      }),
    ),
    workerCreations: counted.creations(),
  };
  progress.push("recuperacion-timeout:fin");

  counted.setOnRunPosted(() => {
    setTimeout(() => client.cancel(), 50);
  });
  const cancelacion = await captureError(
    client.run({
      runId: "run-cancel",
      languageId: "python",
      sourceId: "src-cancel",
      source: SOURCE_BLOQUEANTE,
    }),
  );
  progress.push(`cancelacion:fin:${cancelacion.kind}`);
  const recuperacionTrasCancelar = {
    ...summarizeEnvelope(
      await client.run({
        runId: "run-recuperado-2",
        languageId: "python",
        sourceId: "src-recuperado-2",
        source: 'print("recuperado-2")\n',
      }),
    ),
    workerCreations: counted.creations(),
  };
  progress.push("recuperacion-cancelar:fin");

  counted.setOnRunPosted(() => {
    setTimeout(() => client.restart(), 50);
  });
  const reinicio = await captureError(
    client.run({
      runId: "run-restart",
      languageId: "python",
      sourceId: "src-restart",
      source: SOURCE_BLOQUEANTE,
    }),
  );
  progress.push(`reinicio:fin:${reinicio.kind}`);
  const recuperacionTrasReiniciar = {
    ...summarizeEnvelope(
      await client.run({
        runId: "run-recuperado-3",
        languageId: "python",
        sourceId: "src-recuperado-3",
        source: 'print("recuperado-3")\n',
      }),
    ),
    workerCreations: counted.creations(),
  };

  return {
    inicial,
    timeout,
    recuperacionTrasTimeout,
    cancelacion,
    recuperacionTrasCancelar,
    reinicio,
    recuperacionTrasReiniciar,
  };
}

async function main(): Promise<void> {
  const output = document.querySelector<HTMLElement>('[data-testid="v2-salida"]');
  if (!output) throw new Error("Falta el nodo de salida del arnés v2.");
  const scenario = new URLSearchParams(window.location.search).get("escenario");
  output.dataset["escenario"] = scenario ?? "basico";
  output.dataset["estado"] = "ejecutando";
  try {
    const summary = scenario === "recuperacion" ? await runRecovery() : await runBasic();
    output.textContent = JSON.stringify(summary);
    output.dataset["estado"] = "listo";
  } catch (cause) {
    output.textContent = JSON.stringify({
      fatal: cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause),
      progress,
    });
    output.dataset["estado"] = "error";
  }
}

void main();
