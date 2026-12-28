/**
 * Procedencia Fase 1B:
 * [HECHO] Gestor de mensajes `run-v2`: valida la solicitud con el protocolo v2,
 * enruta por `languageId` al adaptador Python de Fase 1A, ejecuta con el runner
 * inyectado, aplica los topes por solicitud que el adaptador v1 no conoce y
 * valida la respuesta antes de devolverla.
 * [PROPUESTA] Registro de adaptadores por lenguaje; en esta fase solo existe
 * `"python"` (TRAZA v1).
 * [LÍMITE] `maxSourceBytes` se impone en la validación (la solicitud inválida no
 * ejecuta); `maxOutputBytes` y `maxSnapshots` se aplican después de `run_traced`
 * porque el motor v1 no se interrumpe; `maxDurationMs` se comprueba al terminar
 * y lo hace cumplir terminando el Worker desde el cliente. El Worker no aísla
 * código hostil.
 * [NO VERIFICADO] Otros lenguajes, trazas v1 de terceros y sandbox de seguridad.
 */
import type { RawEngineResult } from "../domain/parseTrace";
import { parseTraceEnvelopeV2 } from "../domain/trace/v2/parseTraceEnvelopeV2";
import type { ErrorDescriptor, TraceEnvelopeV2 } from "../domain/trace/v2/types";
import type { LanguageAdapter } from "./contracts/LanguageAdapter";
import {
  parseWorkerRequestV2,
  parseWorkerResponseV2,
  type ExecutionOptionsV2,
  type WorkerRequestRunV2,
  type WorkerResponseV2,
} from "./contracts/protocolV2";
import { createPythonV1Adapter } from "./adapters/python/pythonV1Adapter";

const MAX_ERROR_MESSAGE_LENGTH = 2000;
const MAX_LIMITATIONS = 50;
const MAX_LIMITATION_LENGTH = 500;
const LIMITATIONS_SUMMARY =
  "Se omitieron avisos de limitación adicionales por exceder el máximo del contrato.";

export interface WorkerV2HandlerDeps {
  /** Ejecuta el motor Python v1 real y devuelve el resultado ya parseado. */
  run: (source: string) => Promise<RawEngineResult>;
  /**
   * Adaptadores registrados. Si se omite se registra solo el adaptador
   * Python v1 de Fase 1A; las pruebas pueden inyectar uno propio.
   */
  adapters?: readonly LanguageAdapter[];
}

export type WorkerV2Handler = (raw: unknown) => Promise<WorkerResponseV2 | null>;

interface Correlation {
  requestId: number;
  runId: string;
  languageId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Detecta mensajes destinados al protocolo v2 sin aceptarlos como válidos. */
export function isRunV2Candidate(value: unknown): boolean {
  return isRecord(value) && value["type"] === "run-v2";
}

function extractCorrelation(raw: Record<string, unknown>): Correlation | null {
  if (raw["protocolVersion"] !== 2) return null;
  const requestId = raw["requestId"];
  if (
    typeof requestId !== "number" ||
    !Number.isSafeInteger(requestId) ||
    requestId < 1
  ) {
    return null;
  }
  const runId = raw["runId"];
  if (typeof runId !== "string" || runId.length === 0 || runId.length > 200) {
    return null;
  }
  const languageId = raw["languageId"];
  if (
    typeof languageId !== "string" ||
    languageId.length === 0 ||
    languageId.length > 200
  ) {
    return null;
  }
  return { requestId, runId, languageId };
}

function errorMessage(cause: unknown): string {
  let message: string;
  if (cause instanceof Error && cause.message.trim().length > 0) {
    message = cause.message;
  } else if (typeof cause === "string" && cause.trim().length > 0) {
    message = cause;
  } else {
    message = "Error desconocido en el Worker v2.";
  }
  return message.length > MAX_ERROR_MESSAGE_LENGTH
    ? `${message.slice(0, MAX_ERROR_MESSAGE_LENGTH - 1)}…`
    : message;
}

/**
 * Construye un `error-v2` correlacionable. Devuelve `null` si la solicitud no
 * permite identificar de forma válida requestId/runId/languageId, porque no se
 * deben inventar identificadores para responder.
 */
export function buildWorkerErrorV2(raw: unknown, cause: unknown): WorkerResponseV2 | null {
  if (!isRecord(raw) || !isRunV2Candidate(raw)) return null;
  const correlation = extractCorrelation(raw);
  if (correlation === null) return null;
  return {
    type: "error-v2",
    protocolVersion: 2,
    requestId: correlation.requestId,
    runId: correlation.runId,
    languageId: correlation.languageId,
    message: errorMessage(cause),
  };
}

function errorResponse(request: WorkerRequestRunV2, cause: unknown): WorkerResponseV2 {
  return {
    type: "error-v2",
    protocolVersion: 2,
    requestId: request.requestId,
    runId: request.runId,
    languageId: request.languageId,
    message: errorMessage(cause),
  };
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

function truncateUtf8(
  value: string,
  maxBytes: number,
): { text: string; truncated: boolean; originalBytes: number } {
  const originalBytes = utf8Bytes(value);
  if (originalBytes <= maxBytes) {
    return { text: value, truncated: false, originalBytes };
  }
  let used = 0;
  let text = "";
  for (const character of value) {
    const codePoint = character.codePointAt(0) ?? 0;
    const size = codePoint <= 0x7f ? 1 : codePoint <= 0x7ff ? 2 : codePoint <= 0xffff ? 3 : 4;
    if (used + size > maxBytes) break;
    used += size;
    text += character;
  }
  return { text, truncated: true, originalBytes };
}

function mergeLimitations(existing: readonly string[], additions: readonly string[]): string[] {
  const hadSummary = existing.includes(LIMITATIONS_SUMMARY);
  const merged: string[] = [];
  const seen = new Set<string>();
  for (const item of [...additions, ...existing]) {
    if (item === LIMITATIONS_SUMMARY) continue;
    const clipped =
      item.length > MAX_LIMITATION_LENGTH
        ? `${item.slice(0, MAX_LIMITATION_LENGTH - 1)}…`
        : item;
    if (clipped.length === 0 || seen.has(clipped)) continue;
    seen.add(clipped);
    merged.push(clipped);
  }
  if (merged.length > MAX_LIMITATIONS - 1) {
    return [...merged.slice(0, MAX_LIMITATIONS - 1), LIMITATIONS_SUMMARY];
  }
  if (hadSummary) merged.push(LIMITATIONS_SUMMARY);
  return merged;
}

function stripEventId(error: ErrorDescriptor): ErrorDescriptor {
  const copy: ErrorDescriptor = { ...error };
  delete copy.eventId;
  return copy;
}

/**
 * Aplica los topes por solicitud que el adaptador v1 no puede recibir por su
 * contrato de Fase 1A. `maxSourceBytes` ya fue validado antes de ejecutar.
 * No altera la ejecución: si recorta salida o eventos lo declara en
 * `provenance.truncated` y `provenance.limitations`, y en un resultado exitoso
 * lo convierte en `status: "limit"` con error `resource`.
 */
function applyRequestedLimits(
  envelope: TraceEnvelopeV2,
  options: ExecutionOptionsV2,
): TraceEnvelopeV2 {
  const limitsApplied: Record<string, number | string | boolean> = { ...envelope.limitsApplied };
  const additions: string[] = [];
  const capMessages: string[] = [];
  let status = envelope.status;
  let output = envelope.output;
  let outputTruncated = envelope.outputTruncated;
  let events = envelope.events;
  let error = envelope.error;
  let provenance = envelope.provenance;
  let touched = false;

  if (options.maxSourceBytes !== undefined) {
    limitsApplied.maxSourceBytes = options.maxSourceBytes;
    touched = true;
  }

  if (options.maxOutputBytes !== undefined) {
    limitsApplied.maxOutputBytes = options.maxOutputBytes;
    touched = true;
    const cut = truncateUtf8(output, options.maxOutputBytes);
    if (cut.truncated) {
      output = cut.text;
      outputTruncated = true;
      additions.push(
        `Límite maxOutputBytes solicitado: la salida observada (${cut.originalBytes} bytes UTF-8) se recortó a ${utf8Bytes(cut.text)} bytes después de ejecutar el motor v1; la ejecución no se interrumpió.`,
      );
      capMessages.push(
        `La salida supero el limite solicitado de ${options.maxOutputBytes} bytes UTF-8`,
      );
    }
  }

  if (options.maxSnapshots !== undefined) {
    limitsApplied.maxSnapshots = options.maxSnapshots;
    touched = true;
    if (events.length > options.maxSnapshots) {
      const observed = events.length;
      events = events.slice(0, options.maxSnapshots);
      additions.push(
        `Límite maxSnapshots solicitado: la ejecución observó ${observed} eventos y se conservaron los primeros ${options.maxSnapshots}; la ejecución no se interrumpió.`,
      );
      capMessages.push(
        `Se supero el limite de eventos solicitado (${options.maxSnapshots} eventos)`,
      );
    }
  }

  if (options.maxDurationMs !== undefined) {
    limitsApplied.maxDurationMs = options.maxDurationMs;
    touched = true;
  }

  if (capMessages.length > 0) {
    provenance = {
      engine: "observed",
      truncated: true,
      limitations: mergeLimitations(envelope.provenance.limitations, additions),
    };
    if (status === "success") {
      status = "limit";
      error = {
        kind: "resource",
        message: `TraceLimitError: ${capMessages.join("; ")}.`,
        languageErrorName: "TraceLimitError",
      };
    }
    if (error !== undefined && error.eventId !== undefined) {
      const kept = new Set(events.map((event) => event.eventId));
      if (!kept.has(error.eventId)) error = stripEventId(error);
    }
  }

  if (!touched) return envelope;

  const next: TraceEnvelopeV2 = {
    protocolVersion: 2,
    runId: envelope.runId,
    languageId: envelope.languageId,
    adapterVersion: envelope.adapterVersion,
    languageProfileVersion: envelope.languageProfileVersion,
    sourceId: envelope.sourceId,
    sourceHash: envelope.sourceHash,
    capabilities: envelope.capabilities,
    limitsApplied,
    status,
    output,
    events,
    durationMs: envelope.durationMs,
    provenance,
  };
  if (outputTruncated !== undefined) next.outputTruncated = outputTruncated;
  if (error !== undefined) next.error = error;
  return parseTraceEnvelopeV2(next);
}

/**
 * Crea el gestor v2 asociado a un runner del motor real. Nunca lanza hacia el
 * llamador: los fallos se traducen en `error-v2` o en `null` si no se puede
 * correlacionar una respuesta válida.
 */
export function createWorkerV2Handler(deps: WorkerV2HandlerDeps): WorkerV2Handler {
  const adapters = new Map<string, LanguageAdapter>();
  const registered =
    deps.adapters !== undefined ? deps.adapters : [createPythonV1Adapter({ run: deps.run })];
  for (const adapter of registered) {
    adapters.set(adapter.languageId, adapter);
  }

  return async (raw: unknown): Promise<WorkerResponseV2 | null> => {
    if (!isRunV2Candidate(raw)) return null;

    let request: WorkerRequestRunV2;
    try {
      request = parseWorkerRequestV2(raw);
    } catch (cause) {
      return buildWorkerErrorV2(
        raw,
        cause instanceof Error ? cause.message : "Solicitud v2 inválida.",
      );
    }

    const adapter = adapters.get(request.languageId);
    if (adapter === undefined) {
      return errorResponse(
        request,
        `No hay adaptador v2 registrado para el lenguaje "${request.languageId}".`,
      );
    }

    try {
      const envelope = await adapter.execute({
        runId: request.runId,
        sourceId: request.sourceId,
        source: request.source,
      });
      if (
        envelope.runId !== request.runId ||
        envelope.languageId !== request.languageId ||
        envelope.sourceId !== request.sourceId
      ) {
        throw new Error("El envelope v2 no corresponde a los identificadores de la solicitud.");
      }
      if (
        request.options?.maxDurationMs !== undefined &&
        envelope.durationMs > request.options.maxDurationMs
      ) {
        throw new Error(
          `La ejecución superó maxDurationMs (${request.options.maxDurationMs} ms); el resultado no se entrega.`,
        );
      }
      const result =
        request.options !== undefined ? applyRequestedLimits(envelope, request.options) : envelope;
      const response = parseWorkerResponseV2({
        type: "result-v2",
        protocolVersion: 2,
        requestId: request.requestId,
        runId: request.runId,
        languageId: request.languageId,
        result,
      });
      if (response.type !== "result-v2") {
        throw new Error("La respuesta v2 no es un resultado.");
      }
      return response;
    } catch (cause) {
      return errorResponse(request, cause);
    }
  };
}
