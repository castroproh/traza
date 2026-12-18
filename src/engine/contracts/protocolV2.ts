/**
 * Procedencia Fase 0:
 * [HECHO] Mensajes v2 separados de v1 con validación estricta, límites y
 * coherencia envelope/respuesta; cubiertos por `tests/unit/engine/protocolV2.test.ts`.
 * [PROPUESTA] Protocolo para el Worker v2 futuro; no está conectado al Worker actual.
 * [LÍMITE] La validación de mensajes no concede aislamiento al Worker.
 * [NO VERIFICADO] Tráfico real Worker v2 en navegador.
 */
/**
 * Protocolo Worker v2 (Fase 0), aditivo respecto a `src/engine/messages.ts`.
 *
 * v1 no se modifica. v2 usa mensajes propios y explícitos para evitar campos
 * opcionales ambiguos; la integración en el Worker corresponde a fases
 * posteriores.
 */

import { TRACE_LIMITS } from "../../domain/limits";
import {
  parseTraceEnvelopeV2,
  TraceV2ProtocolError,
} from "../../domain/trace/v2/parseTraceEnvelopeV2";
import type { TraceEnvelopeV2 } from "../../domain/trace/v2/types";

export class WorkerProtocolV2Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkerProtocolV2Error";
  }
}

export interface ExecutionOptionsV2 {
  maxSourceBytes?: number;
  maxOutputBytes?: number;
  maxSnapshots?: number;
  maxDurationMs?: number;
}

export interface WorkerRequestRunV2 {
  type: "run-v2";
  protocolVersion: 2;
  requestId: number;
  runId: string;
  languageId: string;
  sourceId: string;
  source: string;
  options?: ExecutionOptionsV2;
}

export interface WorkerResultV2 {
  type: "result-v2";
  protocolVersion: 2;
  requestId: number;
  runId: string;
  languageId: string;
  result: TraceEnvelopeV2;
}

export interface WorkerErrorV2 {
  type: "error-v2";
  protocolVersion: 2;
  requestId: number;
  runId: string;
  languageId: string;
  message: string;
}

export type WorkerRequestV2 = WorkerRequestRunV2;
export type WorkerResponseV2 = WorkerResultV2 | WorkerErrorV2;

const REQUEST_KEYS = [
  "type",
  "protocolVersion",
  "requestId",
  "runId",
  "languageId",
  "sourceId",
  "source",
  "options",
] as const;
const OPTION_KEYS = [
  "maxSourceBytes",
  "maxOutputBytes",
  "maxSnapshots",
  "maxDurationMs",
] as const;
const RESULT_KEYS = [
  "type",
  "protocolVersion",
  "requestId",
  "runId",
  "languageId",
  "result",
] as const;
const ERROR_KEYS = [
  "type",
  "protocolVersion",
  "requestId",
  "runId",
  "languageId",
  "message",
] as const;
const FORBIDDEN_KEYS = ["__proto__", "constructor", "prototype"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function checkKeys(raw: Record<string, unknown>, allowed: readonly string[], label: string): void {
  const allowedSet = new Set(allowed);
  for (const key of Object.keys(raw)) {
    if (FORBIDDEN_KEYS.includes(key) || !allowedSet.has(key)) {
      throw new WorkerProtocolV2Error(`${label}: campo desconocido "${key}".`);
    }
  }
}

function requireId(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 200) {
    throw new WorkerProtocolV2Error(`${label}: se esperaba cadena no vacía de hasta 200 caracteres.`);
  }
  return value;
}

function requirePositiveSafeInteger(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new WorkerProtocolV2Error(`${label}: se esperaba entero positivo seguro.`);
  }
  return value;
}

function parseOptions(raw: unknown): ExecutionOptionsV2 {
  if (!isRecord(raw)) {
    throw new WorkerProtocolV2Error("options: se esperaba un objeto.");
  }
  checkKeys(raw, OPTION_KEYS, "options");
  const limits = {
    maxSourceBytes: TRACE_LIMITS.maxSourceBytes,
    maxOutputBytes: TRACE_LIMITS.maxOutputBytes,
    maxSnapshots: TRACE_LIMITS.maxSnapshots,
    maxDurationMs: TRACE_LIMITS.runTimeoutMs,
  };
  const options: ExecutionOptionsV2 = {};
  for (const key of OPTION_KEYS) {
    if (raw[key] === undefined) continue;
    const value = requirePositiveSafeInteger(raw[key], `options.${key}`);
    if (value > limits[key]) {
      throw new WorkerProtocolV2Error(
        `options.${key} excede el límite permitido (${limits[key]}).`,
      );
    }
    options[key] = value;
  }
  return options;
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function isWorkerRequestV2(value: unknown): value is WorkerRequestV2 {
  try {
    parseWorkerRequestV2(value);
    return true;
  } catch {
    return false;
  }
}

export function parseWorkerRequestV2(value: unknown): WorkerRequestV2 {
  if (!isRecord(value)) {
    throw new WorkerProtocolV2Error("Solicitud v2: se esperaba un objeto.");
  }
  checkKeys(value, REQUEST_KEYS, "Solicitud v2");
  if (value["type"] !== "run-v2") {
    throw new WorkerProtocolV2Error('Solicitud v2: type debe ser "run-v2".');
  }
  if (value["protocolVersion"] !== 2) {
    throw new WorkerProtocolV2Error("Solicitud v2: protocolVersion debe ser 2.");
  }
  const requestId = requirePositiveSafeInteger(value["requestId"], "requestId");
  const runId = requireId(value["runId"], "runId");
  const languageId = requireId(value["languageId"], "languageId");
  const sourceId = requireId(value["sourceId"], "sourceId");
  if (typeof value["source"] !== "string") {
    throw new WorkerProtocolV2Error("Solicitud v2: source debe ser cadena.");
  }
  const source = value["source"];
  const options = value["options"] !== undefined ? parseOptions(value["options"]) : undefined;
  const maxSourceBytes = options?.maxSourceBytes ?? TRACE_LIMITS.maxSourceBytes;
  if (utf8Bytes(source) > maxSourceBytes) {
    throw new WorkerProtocolV2Error(
      `Solicitud v2: la fuente excede maxSourceBytes (${maxSourceBytes}).`,
    );
  }
  const request: WorkerRequestRunV2 = {
    type: "run-v2",
    protocolVersion: 2,
    requestId,
    runId,
    languageId,
    sourceId,
    source,
  };
  if (options !== undefined) request.options = options;
  return request;
}

export function parseWorkerResponseV2(value: unknown): WorkerResponseV2 {
  if (!isRecord(value)) {
    throw new WorkerProtocolV2Error("Respuesta v2: se esperaba un objeto.");
  }
  if (value["protocolVersion"] !== 2) {
    throw new WorkerProtocolV2Error("Respuesta v2: protocolVersion debe ser 2.");
  }
  if (value["type"] === "result-v2") {
    checkKeys(value, RESULT_KEYS, "Respuesta result-v2");
    const requestId = requirePositiveSafeInteger(value["requestId"], "requestId");
    const runId = requireId(value["runId"], "runId");
    const languageId = requireId(value["languageId"], "languageId");
    let result: TraceEnvelopeV2;
    try {
      result = parseTraceEnvelopeV2(value["result"]);
    } catch (error) {
      if (error instanceof TraceV2ProtocolError) {
        throw new WorkerProtocolV2Error(`result-v2: ${error.message}`);
      }
      throw error;
    }
    if (result.runId !== runId) {
      throw new WorkerProtocolV2Error("result-v2: runId no coincide con el envelope.");
    }
    if (result.languageId !== languageId) {
      throw new WorkerProtocolV2Error("result-v2: languageId no coincide con el envelope.");
    }
    return { type: "result-v2", protocolVersion: 2, requestId, runId, languageId, result };
  }
  if (value["type"] === "error-v2") {
    checkKeys(value, ERROR_KEYS, "Respuesta error-v2");
    const requestId = requirePositiveSafeInteger(value["requestId"], "requestId");
    const runId = requireId(value["runId"], "runId");
    const languageId = requireId(value["languageId"], "languageId");
    if (
      typeof value["message"] !== "string" ||
      value["message"].length === 0 ||
      value["message"].length > 2000
    ) {
      throw new WorkerProtocolV2Error("error-v2: message debe ser cadena no vacía de hasta 2000 caracteres.");
    }
    return {
      type: "error-v2",
      protocolVersion: 2,
      requestId,
      runId,
      languageId,
      message: value["message"],
    };
  }
  throw new WorkerProtocolV2Error("Respuesta v2: type desconocido.");
}
