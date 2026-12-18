/**
 * Procedencia Fase 0:
 * [HECHO] Parser estricto con rechazo de campos desconocidos, claves prohibidas,
 * secuencias rotas, límites y capacidades contradictorias; cubierto por Vitest.
 * [PROPUESTA] Frontera de validación para envelopes v2 futuros.
 * [LÍMITE] Solo valida la forma declarada; no prueba que los hechos traídos sean verdaderos.
 * [NO VERIFICADO] Interoperabilidad con adaptadores reales aún no implementados.
 */
/**
 * Parser estricto del contrato semántico v2 (Fase 0).
 *
 * No acepta datos por confianza: reconstruye objetos nuevos, verifica
 * secuencias y referencias y rechaza campos desconocidos. El contrato v1 y
 * `parseEngineJson` permanecen sin cambios.
 */

import { TRACE_LIMITS } from "../../limits";
import type { ConditionBranch, TraceValue } from "../../types";
import {
  LANGUAGE_CAPABILITY_KEYS,
  type ConditionObservation,
  type ErrorDescriptor,
  type ErrorDescriptorKind,
  type LanguageCapabilities,
  type LanguageCapabilityKey,
  type SemanticEventKind,
  type SemanticTraceEvent,
  type StateChange,
  type StateObservation,
  type SupportLevel,
  type TraceEnvelopeV2,
  type TraceProvenance,
} from "./types";

export class TraceV2ProtocolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TraceV2ProtocolError";
  }
}

const SUPPORT_LEVELS: readonly SupportLevel[] = ["full", "partial", "none"];
const SEMANTIC_EVENT_KINDS: readonly SemanticEventKind[] = [
  "call",
  "line",
  "return",
  "exception",
  "branch",
  "loop.iteration",
  "mutation",
  "allocation",
  "output",
];
const ERROR_KINDS: readonly ErrorDescriptorKind[] = [
  "syntax",
  "unsupported",
  "runtime",
  "resource",
  "timeout",
];
const BRANCHES: readonly ConditionBranch[] = ["then", "elif", "else", "none"];
const ENVELOPE_STATUSES = ["success", "error", "limit", "timeout", "cancelled"] as const;
const ENVELOPE_KEYS = [
  "protocolVersion",
  "runId",
  "languageId",
  "adapterVersion",
  "languageProfileVersion",
  "sourceId",
  "sourceHash",
  "capabilities",
  "limitsApplied",
  "status",
  "output",
  "outputTruncated",
  "error",
  "events",
  "durationMs",
  "provenance",
] as const;
const EVENT_KEYS = [
  "eventId",
  "sequence",
  "kind",
  "line",
  "column",
  "frameId",
  "callId",
  "stackDepth",
  "iteration",
  "functionName",
  "callType",
  "scope",
  "condition",
  "state",
  "globals",
  "outputDelta",
  "returnValue",
  "detail",
] as const;
const ERROR_KEYS = [
  "kind",
  "message",
  "line",
  "column",
  "languageErrorName",
  "eventId",
] as const;
const CONDITION_KEYS = [
  "id",
  "line",
  "expression",
  "result",
  "hasElse",
  "branch",
  "branchLine",
  "notExecuted",
] as const;
const STATE_KEYS = ["frameId", "variables", "changes"] as const;
const CHANGE_KEYS = ["name", "before", "after"] as const;
const PROVENANCE_KEYS = ["engine", "truncated", "limitations"] as const;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function describe(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function assertExactKeys(
  raw: Record<string, unknown>,
  allowed: readonly string[],
  label: string,
): void {
  const allowedSet = new Set(allowed);
  for (const key of Object.keys(raw)) {
    if (FORBIDDEN_KEYS.has(key) || !allowedSet.has(key)) {
      throw new TraceV2ProtocolError(`${label}: campo desconocido "${key}".`);
    }
  }
}

function requireNonEmptyString(value: unknown, label: string, maxLength = 512): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new TraceV2ProtocolError(`${label}: se esperaba una cadena no vacía.`);
  }
  if (value.length > maxLength) {
    throw new TraceV2ProtocolError(`${label}: excede ${maxLength} caracteres.`);
  }
  return value;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function parseLanguageCapabilities(raw: unknown): LanguageCapabilities {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("Capacidades del lenguaje: se esperaba un objeto.");
  }
  assertExactKeys(raw, LANGUAGE_CAPABILITY_KEYS, "Capacidades del lenguaje");
  const capabilities = {} as LanguageCapabilities;
  for (const key of LANGUAGE_CAPABILITY_KEYS) {
    const value = raw[key];
    if (typeof value !== "string" || !(SUPPORT_LEVELS as readonly string[]).includes(value)) {
      throw new TraceV2ProtocolError(
        `Capacidades del lenguaje: "${key}" debe ser full, partial o none (recibido ${describe(value)}).`,
      );
    }
    capabilities[key as LanguageCapabilityKey] = value as SupportLevel;
  }
  if (
    capabilities.engineBreakpoints === "none" &&
    (capabilities.stepInto !== "none" ||
      capabilities.stepOver !== "none" ||
      capabilities.stepOut !== "none")
  ) {
    throw new TraceV2ProtocolError(
      "Capacidades contradictorias: sin breakpoints reales no puede declararse step into/over/out.",
    );
  }
  if (capabilities.objectIdentity === "none" && capabilities.aliases !== "none") {
    throw new TraceV2ProtocolError(
      "Capacidades contradictorias: sin identidad de objetos no pueden declararse alias.",
    );
  }
  return capabilities;
}

export function parseTraceValue(raw: unknown, label: string, depth = 0): TraceValue {
  if (raw === null || typeof raw === "boolean") return raw;
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) {
      throw new TraceV2ProtocolError(`${label}: número no finito.`);
    }
    return raw;
  }
  if (typeof raw === "string") {
    if (raw.length > TRACE_LIMITS.maxStringLength) {
      throw new TraceV2ProtocolError(
        `${label}: cadena mayor que ${TRACE_LIMITS.maxStringLength} caracteres.`,
      );
    }
    return raw;
  }
  if (Array.isArray(raw)) {
    if (depth >= TRACE_LIMITS.maxValueDepth) {
      throw new TraceV2ProtocolError(`${label}: profundidad de valor excedida.`);
    }
    if (raw.length > TRACE_LIMITS.maxItems) {
      throw new TraceV2ProtocolError(`${label}: más de ${TRACE_LIMITS.maxItems} elementos.`);
    }
    return raw.map((item, index) => parseTraceValue(item, `${label}[${index}]`, depth + 1));
  }
  if (isRecord(raw)) {
    if (depth >= TRACE_LIMITS.maxValueDepth) {
      throw new TraceV2ProtocolError(`${label}: profundidad de valor excedida.`);
    }
    const keys = Object.keys(raw);
    if (keys.length > TRACE_LIMITS.maxItems) {
      throw new TraceV2ProtocolError(`${label}: más de ${TRACE_LIMITS.maxItems} claves.`);
    }
    const out: Record<string, TraceValue> = {};
    for (const key of keys) {
      if (FORBIDDEN_KEYS.has(key)) {
        throw new TraceV2ProtocolError(`${label}: clave no permitida "${key}".`);
      }
      out[key] = parseTraceValue(raw[key], `${label}.${key}`, depth + 1);
    }
    return out;
  }
  throw new TraceV2ProtocolError(`${label}: tipo de valor no soportado (${describe(raw)}).`);
}

function parseVariables(raw: unknown, label: string): Record<string, TraceValue> {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError(`${label}: se esperaba un objeto de variables.`);
  }
  const keys = Object.keys(raw);
  if (keys.length > TRACE_LIMITS.maxItems) {
    throw new TraceV2ProtocolError(`${label}: más de ${TRACE_LIMITS.maxItems} variables.`);
  }
  const out: Record<string, TraceValue> = {};
  for (const key of keys) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new TraceV2ProtocolError(`${label}: clave no permitida "${key}".`);
    }
    out[key] = parseTraceValue(raw[key], `${label}.${key}`);
  }
  return out;
}

export function parseErrorDescriptor(raw: unknown): ErrorDescriptor {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("Error: se esperaba un objeto.");
  }
  assertExactKeys(raw, ERROR_KEYS, "Error");
  if (typeof raw["kind"] !== "string" || !(ERROR_KINDS as readonly string[]).includes(raw["kind"])) {
    throw new TraceV2ProtocolError(`Error: kind desconocido (${describe(raw["kind"])}).`);
  }
  const error: ErrorDescriptor = {
    kind: raw["kind"] as ErrorDescriptorKind,
    message: requireNonEmptyString(raw["message"], "Error.message", 2000),
  };
  if (raw["line"] !== undefined) {
    if (!isPositiveInteger(raw["line"])) throw new TraceV2ProtocolError("Error.line inválida.");
    error.line = raw["line"];
  }
  if (raw["column"] !== undefined) {
    if (!isPositiveInteger(raw["column"])) throw new TraceV2ProtocolError("Error.column inválida.");
    error.column = raw["column"];
  }
  if (raw["languageErrorName"] !== undefined) {
    error.languageErrorName = requireNonEmptyString(
      raw["languageErrorName"],
      "Error.languageErrorName",
      200,
    );
  }
  if (raw["eventId"] !== undefined) {
    error.eventId = requireNonEmptyString(raw["eventId"], "Error.eventId", 200);
  }
  return error;
}

function parseConditionObservation(raw: unknown): ConditionObservation {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("Condición: se esperaba un objeto.");
  }
  assertExactKeys(raw, CONDITION_KEYS, "Condición");
  const id = requireNonEmptyString(raw["id"], "Condición.id", 200);
  if (!isPositiveInteger(raw["line"])) {
    throw new TraceV2ProtocolError("Condición.line inválida.");
  }
  const expression = requireNonEmptyString(raw["expression"], "Condición.expression", 500);
  if (typeof raw["result"] !== "boolean") {
    throw new TraceV2ProtocolError("Condición.result debe ser booleano.");
  }
  if (typeof raw["hasElse"] !== "boolean") {
    throw new TraceV2ProtocolError("Condición.hasElse debe ser booleano.");
  }
  if (typeof raw["branch"] !== "string" || !(BRANCHES as readonly string[]).includes(raw["branch"])) {
    throw new TraceV2ProtocolError("Condición.branch desconocida.");
  }
  const condition: ConditionObservation = {
    id,
    line: raw["line"],
    expression,
    result: raw["result"],
    hasElse: raw["hasElse"],
    branch: raw["branch"] as ConditionBranch,
  };
  if (raw["branchLine"] !== undefined) {
    if (!isPositiveInteger(raw["branchLine"])) {
      throw new TraceV2ProtocolError("Condición.branchLine inválida.");
    }
    condition.branchLine = raw["branchLine"];
  }
  if (raw["notExecuted"] !== undefined) {
    if (raw["notExecuted"] !== "then" && raw["notExecuted"] !== "else") {
      throw new TraceV2ProtocolError("Condición.notExecuted inválida.");
    }
    condition.notExecuted = raw["notExecuted"];
  }
  return condition;
}

function parseStateChange(raw: unknown, index: number): StateChange {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError(`Cambio ${index}: se esperaba un objeto.`);
  }
  assertExactKeys(raw, CHANGE_KEYS, `Cambio ${index}`);
  const name = requireNonEmptyString(raw["name"], `Cambio ${index}.name`, 200);
  const change: StateChange = { name };
  if (raw["before"] !== undefined) {
    change.before = parseTraceValue(raw["before"], `Cambio ${index}.before`);
  }
  if (raw["after"] !== undefined) {
    change.after = parseTraceValue(raw["after"], `Cambio ${index}.after`);
  }
  if (raw["before"] === undefined && raw["after"] === undefined) {
    throw new TraceV2ProtocolError(`Cambio ${index}: no tiene estado previo ni posterior.`);
  }
  return change;
}

function parseStateObservation(raw: unknown): StateObservation {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("Estado: se esperaba un objeto.");
  }
  assertExactKeys(raw, STATE_KEYS, "Estado");
  const state: StateObservation = {};
  if (raw["frameId"] !== undefined) {
    state.frameId = requireNonEmptyString(raw["frameId"], "Estado.frameId", 200);
  }
  if (raw["variables"] !== undefined) {
    state.variables = parseVariables(raw["variables"], "Estado.variables");
  }
  if (raw["changes"] !== undefined) {
    if (!Array.isArray(raw["changes"])) {
      throw new TraceV2ProtocolError("Estado.changes debe ser una lista.");
    }
    if (raw["changes"].length > TRACE_LIMITS.maxItems) {
      throw new TraceV2ProtocolError("Estado.changes excede el máximo de elementos.");
    }
    state.changes = raw["changes"].map(parseStateChange);
  }
  if (Object.keys(state).length === 0) {
    throw new TraceV2ProtocolError("Estado: observación vacía.");
  }
  return state;
}

export function parseSemanticTraceEvent(
  raw: unknown,
  expectedSequence?: number,
): SemanticTraceEvent {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("Evento: se esperaba un objeto.");
  }
  assertExactKeys(raw, EVENT_KEYS, "Evento");
  const eventId = requireNonEmptyString(raw["eventId"], "Evento.eventId", 200);
  if (!isNonNegativeInteger(raw["sequence"])) {
    throw new TraceV2ProtocolError("Evento.sequence debe ser entero no negativo.");
  }
  if (expectedSequence !== undefined && raw["sequence"] !== expectedSequence) {
    throw new TraceV2ProtocolError(
      `Evento ${expectedSequence}: secuencia rota (sequence=${String(raw["sequence"])}).`,
    );
  }
  if (
    typeof raw["kind"] !== "string" ||
    !(SEMANTIC_EVENT_KINDS as readonly string[]).includes(raw["kind"])
  ) {
    throw new TraceV2ProtocolError(`Evento: kind desconocido (${describe(raw["kind"])}).`);
  }
  if (!isNonNegativeInteger(raw["line"])) {
    throw new TraceV2ProtocolError("Evento.line debe ser entero no negativo.");
  }
  const event: SemanticTraceEvent = {
    eventId,
    sequence: raw["sequence"],
    kind: raw["kind"] as SemanticEventKind,
    line: raw["line"],
  };
  if (raw["column"] !== undefined) {
    if (!isPositiveInteger(raw["column"])) {
      throw new TraceV2ProtocolError("Evento.column inválida.");
    }
    event.column = raw["column"];
  }
  if (raw["frameId"] !== undefined) {
    event.frameId = requireNonEmptyString(raw["frameId"], "Evento.frameId", 200);
  }
  if (raw["callId"] !== undefined) {
    event.callId = requireNonEmptyString(raw["callId"], "Evento.callId", 200);
  }
  if (raw["stackDepth"] !== undefined) {
    if (!isNonNegativeInteger(raw["stackDepth"])) {
      throw new TraceV2ProtocolError("Evento.stackDepth debe ser entero no negativo.");
    }
    event.stackDepth = raw["stackDepth"];
  }
  if (raw["iteration"] !== undefined) {
    if (!isPositiveInteger(raw["iteration"])) {
      throw new TraceV2ProtocolError("Evento.iteration debe ser entero positivo.");
    }
    event.iteration = raw["iteration"];
  }
  if (raw["functionName"] !== undefined) {
    event.functionName = requireNonEmptyString(raw["functionName"], "Evento.functionName", 200);
  }
  if (raw["callType"] !== undefined) {
    if (raw["callType"] !== "program" && raw["callType"] !== "function") {
      throw new TraceV2ProtocolError("Evento.callType inválido.");
    }
    event.callType = raw["callType"];
  }
  if (raw["scope"] !== undefined) {
    if (raw["scope"] !== "module" && raw["scope"] !== "function") {
      throw new TraceV2ProtocolError("Evento.scope inválido.");
    }
    event.scope = raw["scope"];
  }
  if (raw["condition"] !== undefined) {
    event.condition = parseConditionObservation(raw["condition"]);
  }
  if (raw["state"] !== undefined) {
    event.state = parseStateObservation(raw["state"]);
  }
  if (raw["globals"] !== undefined) {
    event.globals = parseVariables(raw["globals"], "Evento.globals");
  }
  if (raw["outputDelta"] !== undefined) {
    if (typeof raw["outputDelta"] !== "string") {
      throw new TraceV2ProtocolError("Evento.outputDelta debe ser cadena.");
    }
    if (utf8Bytes(raw["outputDelta"]) > TRACE_LIMITS.maxOutputBytes) {
      throw new TraceV2ProtocolError("Evento.outputDelta excede la salida máxima.");
    }
    event.outputDelta = raw["outputDelta"];
  }
  if (raw["returnValue"] !== undefined) {
    event.returnValue = parseTraceValue(raw["returnValue"], "Evento.returnValue");
  }
  if (raw["detail"] !== undefined) {
    if (typeof raw["detail"] !== "string") {
      throw new TraceV2ProtocolError("Evento.detail debe ser cadena.");
    }
    if (raw["detail"].length > 2000) {
      throw new TraceV2ProtocolError("Evento.detail excede 2000 caracteres.");
    }
    event.detail = raw["detail"];
  }
  return event;
}

function parseLimitsApplied(raw: unknown): Record<string, number | string | boolean> {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("limitsApplied: se esperaba un objeto.");
  }
  const keys = Object.keys(raw);
  if (keys.length > 64) {
    throw new TraceV2ProtocolError("limitsApplied: demasiadas claves.");
  }
  const out: Record<string, number | string | boolean> = {};
  for (const key of keys) {
    if (FORBIDDEN_KEYS.has(key) || key.length === 0 || key.length > 120) {
      throw new TraceV2ProtocolError(`limitsApplied: clave inválida "${key}".`);
    }
    const value = raw[key];
    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        throw new TraceV2ProtocolError(`limitsApplied.${key}: número no finito.`);
      }
      out[key] = value;
    } else if (typeof value === "string") {
      if (value.length > 500) {
        throw new TraceV2ProtocolError(`limitsApplied.${key}: cadena demasiado larga.`);
      }
      out[key] = value;
    } else if (typeof value === "boolean") {
      out[key] = value;
    } else {
      throw new TraceV2ProtocolError(`limitsApplied.${key}: valor no soportado.`);
    }
  }
  return out;
}

function parseProvenance(raw: unknown): TraceProvenance {
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("provenance: se esperaba un objeto.");
  }
  assertExactKeys(raw, PROVENANCE_KEYS, "provenance");
  if (raw["engine"] !== "observed") {
    throw new TraceV2ProtocolError('provenance.engine debe ser "observed".');
  }
  if (typeof raw["truncated"] !== "boolean") {
    throw new TraceV2ProtocolError("provenance.truncated debe ser booleano.");
  }
  if (!Array.isArray(raw["limitations"])) {
    throw new TraceV2ProtocolError("provenance.limitations debe ser una lista.");
  }
  if (raw["limitations"].length > 50) {
    throw new TraceV2ProtocolError("provenance.limitations excede 50 elementos.");
  }
  const limitations = raw["limitations"].map((item, index) =>
    requireNonEmptyString(item, `provenance.limitations[${index}]`, 500),
  );
  return { engine: "observed", truncated: raw["truncated"], limitations };
}

function parseEnvelopeObject(raw: Record<string, unknown>): TraceEnvelopeV2 {
  assertExactKeys(raw, ENVELOPE_KEYS, "TraceEnvelopeV2");
  if (raw["protocolVersion"] !== 2) {
    throw new TraceV2ProtocolError(
      `TraceEnvelopeV2: protocolVersion debe ser 2 (recibido ${String(raw["protocolVersion"])}).`,
    );
  }
  const runId = requireNonEmptyString(raw["runId"], "runId", 200);
  const languageId = requireNonEmptyString(raw["languageId"], "languageId", 120);
  const adapterVersion = requireNonEmptyString(raw["adapterVersion"], "adapterVersion", 120);
  const languageProfileVersion = requireNonEmptyString(
    raw["languageProfileVersion"],
    "languageProfileVersion",
    120,
  );
  const sourceId = requireNonEmptyString(raw["sourceId"], "sourceId", 200);
  const sourceHash = requireNonEmptyString(raw["sourceHash"], "sourceHash", 256);
  const capabilities = parseLanguageCapabilities(raw["capabilities"]);
  const limitsApplied = parseLimitsApplied(raw["limitsApplied"]);
  if (
    typeof raw["status"] !== "string" ||
    !(ENVELOPE_STATUSES as readonly string[]).includes(raw["status"])
  ) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2.status inválido.");
  }
  const status = raw["status"] as TraceEnvelopeV2["status"];
  if (typeof raw["output"] !== "string") {
    throw new TraceV2ProtocolError("TraceEnvelopeV2.output debe ser cadena.");
  }
  if (utf8Bytes(raw["output"]) > TRACE_LIMITS.maxOutputBytes) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2.output excede la salida máxima.");
  }
  let outputTruncated: boolean | undefined;
  if (raw["outputTruncated"] !== undefined) {
    if (typeof raw["outputTruncated"] !== "boolean") {
      throw new TraceV2ProtocolError("TraceEnvelopeV2.outputTruncated debe ser booleano.");
    }
    outputTruncated = raw["outputTruncated"];
  }
  const error = raw["error"] !== undefined ? parseErrorDescriptor(raw["error"]) : undefined;
  if (status === "success" && error) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2: status success no admite error.");
  }
  if (status === "error" && !error) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2: status error requiere descriptor de error.");
  }
  if (!Array.isArray(raw["events"])) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2.events debe ser una lista.");
  }
  if (raw["events"].length > TRACE_LIMITS.maxSnapshots) {
    throw new TraceV2ProtocolError(
      `TraceEnvelopeV2.events excede ${TRACE_LIMITS.maxSnapshots} eventos.`,
    );
  }
  const eventIds = new Set<string>();
  const events = raw["events"].map((item, index) => {
    const event = parseSemanticTraceEvent(item, index);
    if (eventIds.has(event.eventId)) {
      throw new TraceV2ProtocolError(`Evento ${index}: eventId duplicado "${event.eventId}".`);
    }
    eventIds.add(event.eventId);
    return event;
  });
  if (error?.eventId !== undefined && !eventIds.has(error.eventId)) {
    throw new TraceV2ProtocolError(
      `Error.eventId referencia un evento inexistente ("${error.eventId}").`,
    );
  }
  if (typeof raw["durationMs"] !== "number" || !Number.isFinite(raw["durationMs"]) || raw["durationMs"] < 0) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2.durationMs inválido.");
  }
  const envelope: TraceEnvelopeV2 = {
    protocolVersion: 2,
    runId,
    languageId,
    adapterVersion,
    languageProfileVersion,
    sourceId,
    sourceHash,
    capabilities,
    limitsApplied,
    status,
    output: raw["output"],
    error,
    events,
    durationMs: raw["durationMs"],
    provenance: parseProvenance(raw["provenance"]),
  };
  if (outputTruncated !== undefined) envelope.outputTruncated = outputTruncated;
  return envelope;
}

/** Acepta un objeto ya parseado o una cadena JSON y devuelve una copia validada. */
export function parseTraceEnvelopeV2(input: unknown): TraceEnvelopeV2 {
  let raw: unknown = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new TraceV2ProtocolError("TraceEnvelopeV2: el texto no es JSON válido.");
    }
  }
  if (!isRecord(raw)) {
    throw new TraceV2ProtocolError("TraceEnvelopeV2: se esperaba un objeto.");
  }
  return parseEnvelopeObject(raw);
}
