/**
 * Procedencia Fase 1A:
 * [HECHO] Proyecta una `RawEngineResult` v1 real al envelope semántico v2.
 * [HECHO] Sanea los casos límite observados en la caracterización para que el
 * parser v2 estricto acepte el resultado sin inventar hechos.
 * [PROPUESTA] Puente aislado Python v1→v2; no está integrado en UI ni Worker.
 * [LÍMITE] Los recortes de representación se declaran en `provenance.limitations`.
 * [NO VERIFICADO] Su uso en navegador o con trazas v1 escritas por terceros.
 */

import { TRACE_LIMITS } from "../../../domain/limits";
import type { RawEngineResult } from "../../../domain/parseTrace";
import { parseLanguageCapabilities } from "../../../domain/trace/v2/parseTraceEnvelopeV2";
import {
  type LanguageCapabilities,
  type ConditionObservation,
  type ErrorDescriptor,
  type ErrorDescriptorKind,
  type SemanticTraceEvent,
  type StateChange,
  type StateObservation,
  type TraceEnvelopeV2,
  type TraceProvenance,
} from "../../../domain/trace/v2/types";
import type {
  ProgramErrorKind,
  TraceCondition,
  TraceSnapshot,
  TraceValue,
  VariableState,
} from "../../../domain/types";

export const PYTHON_V1_LANGUAGE_ID = "python";
export const PYTHON_V1_ADAPTER_VERSION = "1.0.0";
export const PYTHON_V1_LANGUAGE_PROFILE = "traza-python-v1";

/**
 * Capacidades declaradas a partir de lo que el motor v1 observa realmente.
 * No se declaran breakpoints, depuración del intérprete ni identidad de objetos.
 */
export const PYTHON_V1_CAPABILITIES: LanguageCapabilities = parseLanguageCapabilities({
  syntaxHighlight: "none",
  trace: "full",
  sourceMap: "none",
  variablesAndTypes: "partial",
  conditions: "partial",
  loops: "partial",
  functions: "partial",
  recursion: "full",
  callStack: "partial",
  objectIdentity: "none",
  aliases: "none",
  input: "none",
  exceptions: "partial",
  replayDebug: "partial",
  engineBreakpoints: "none",
  stepInto: "none",
  stepOver: "none",
  stepOut: "none",
  offlineCold: "full",
});

export const PYTHON_V1_LIMITS_APPLIED: Readonly<Record<string, number>> = Object.freeze({
  maxSourceBytes: TRACE_LIMITS.maxSourceBytes,
  maxOutputBytes: TRACE_LIMITS.maxOutputBytes,
  maxSnapshots: TRACE_LIMITS.maxSnapshots,
  maxCallDepth: TRACE_LIMITS.maxCallDepth,
  maxCalls: TRACE_LIMITS.maxCalls,
  maxValueDepth: TRACE_LIMITS.maxValueDepth,
  maxItems: TRACE_LIMITS.maxItems,
  maxStringLength: TRACE_LIMITS.maxStringLength,
});

export interface PythonV1ProjectionInput {
  result: RawEngineResult;
  sourceHash: string;
  runId: string;
  sourceId: string;
  adapterVersion?: string;
  languageProfileVersion?: string;
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const LIMIT_FORBIDDEN_KEYS =
  "Se omitieron claves de estado prohibidas por el contrato v2 (constructor, prototype o __proto__).";
const LIMIT_ITEMS =
  "Un estado o valor con más de 50 entradas se limitó a las primeras 50 para el contrato v2.";
const LIMIT_STRING =
  "Alguna cadena observada excedía 200 caracteres y se recortó a 200 con elipsis para el contrato v2.";
const LIMIT_DEPTH =
  "Un valor con más de tres niveles de contenedores se sustituyó en el nivel no representable por un marcador textual.";
const LIMIT_NONFINITE_NUMBER =
  "Un número no finito se sustituyó por el marcador unsupported del contrato v1.";
const LIMIT_CHANGE_NAME =
  "Se omitieron cambios incrementales cuyo nombre de variable excedía 200 caracteres.";
const LIMIT_CHANGES_COUNT =
  "Se omitieron los cambios incrementales de un evento porque superaban 50 entradas.";
const LIMIT_ITERATION =
  "Se omitió un valor de iteration no positivo, no representable en el contrato v2.";
const LIMIT_FUNCTION_NAME =
  "Un nombre de función excedía 200 caracteres y se recortó con elipsis para el contrato v2.";
const LIMIT_CONDITION_ID =
  "Un identificador de condición excedía 200 caracteres y se recortó con elipsis para el contrato v2.";
const LIMIT_CONDITION_EXPRESSION =
  "Una expresión de condición excedía 500 caracteres y se recortó con elipsis para el contrato v2.";
const LIMIT_DETAIL =
  "Un detalle de excepción excedía 2000 caracteres y se recortó con elipsis para el contrato v2.";
const LIMIT_ERROR_MESSAGE =
  "El mensaje de error excedía 2000 caracteres y se recortó con elipsis para el contrato v2.";
const LIMIT_EMPTY_ERROR = "Un error sin mensaje se representó como \"Error sin mensaje\".";
const LIMIT_ERROR_KIND =
  "Un error sin errorKind se clasificó como runtime para poder emitir el descriptor v2.";
const LIMIT_DURATION = "La duración pythonMs ausente o inválida se registró como 0.";
const LIMIT_LIMIT_EXECUTION =
  "La ejecución se detuvo por un límite del motor v1; la traza contiene los hechos observados hasta ese punto.";

const DEPTH_MARKER = "[valor no representable en v2: profundidad máxima]";

const BASE_LIMITATIONS: readonly string[] = [
  "Procedencia observada: motor Python v1 basado en sys.settrace sobre Pyodide; no es depuración del intérprete.",
  "Los valores son estados normalizados; no incluyen tipos, identidad de objetos ni alias.",
  "Las condiciones cubren if/elif del AST; la rama puede ser none cuando la línea siguiente no permite determinarla.",
  "Los eventos son una correspondencia 1:1 con los snapshots v1; no se añadieron eventos de rama, bucle, mutación, asignación ni salida.",
  "El estado posterior observado se expresa como state.changes respecto de state.variables ya saneado.",
  "La ausencia de state.changes no distingue por sí sola entre un estado posterior igual al previo y la ausencia de estado posterior; el tipo de evento y los límites aportan contexto.",
];

const MAX_LIMITATIONS = 50;
const MAX_LIMITATION_LENGTH = 500;

class ProjectionContext {
  readonly limitations = new Set<string>();
  truncated = false;

  mark(message: string): void {
    this.truncated = true;
    this.limitations.add(message);
  }
}

function isTraceRecord(value: TraceValue): value is { [key: string]: TraceValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clip(value: string, maxLength: number, ctx: ProjectionContext, message: string): string {
  if (value.length <= maxLength) return value;
  ctx.mark(message);
  return `${value.slice(0, maxLength - 1)}…`;
}

function sanitizeValue(value: TraceValue, depth: number, ctx: ProjectionContext): TraceValue {
  if (typeof value === "string") {
    return clip(value, TRACE_LIMITS.maxStringLength, ctx, LIMIT_STRING);
  }
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (Number.isFinite(value)) return value;
    ctx.mark(LIMIT_NONFINITE_NUMBER);
    return { unsupported: "número no finito" };
  }
  if (depth >= TRACE_LIMITS.maxValueDepth) {
    ctx.mark(LIMIT_DEPTH);
    return DEPTH_MARKER;
  }
  if (Array.isArray(value)) {
    if (value.length > TRACE_LIMITS.maxItems) ctx.mark(LIMIT_ITEMS);
    return value
      .slice(0, TRACE_LIMITS.maxItems)
      .map((item) => sanitizeValue(item, depth + 1, ctx));
  }
  if (isTraceRecord(value)) {
    const out: Record<string, TraceValue> = {};
    let count = 0;
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        ctx.mark(LIMIT_FORBIDDEN_KEYS);
        continue;
      }
      if (count >= TRACE_LIMITS.maxItems) {
        ctx.mark(LIMIT_ITEMS);
        break;
      }
      const child = value[key];
      out[key] = sanitizeValue(child === undefined ? null : child, depth + 1, ctx);
      count += 1;
    }
    return out;
  }
  ctx.mark(LIMIT_DEPTH);
  return DEPTH_MARKER;
}

function sanitizeState(state: VariableState, ctx: ProjectionContext): VariableState {
  const out: VariableState = {};
  let count = 0;
  for (const [name, value] of Object.entries(state)) {
    if (FORBIDDEN_KEYS.has(name)) {
      ctx.mark(LIMIT_FORBIDDEN_KEYS);
      continue;
    }
    if (count >= TRACE_LIMITS.maxItems) {
      ctx.mark(LIMIT_ITEMS);
      break;
    }
    out[name] = sanitizeValue(value, 0, ctx);
    count += 1;
  }
  return out;
}

function sameValue(left: TraceValue, right: TraceValue): boolean {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => sameValue(item, right[index] as TraceValue))
    );
  }
  if (isTraceRecord(left) && isTraceRecord(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    if (leftKeys.length !== rightKeys.length) return false;
    return leftKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(right, key) &&
        sameValue(left[key] as TraceValue, right[key] as TraceValue),
    );
  }
  return false;
}

/**
 * Calcula cambios sobre estados ya saneados para que `variables + changes`
 * describan exactamente el estado posterior representado en v2.
 */
function diffStates(
  before: VariableState,
  after: VariableState,
  ctx: ProjectionContext,
): StateChange[] | undefined {
  const changes: StateChange[] = [];
  const names = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const name of names) {
    if (name.length > 200) {
      ctx.mark(LIMIT_CHANGE_NAME);
      continue;
    }
    const inBefore = Object.prototype.hasOwnProperty.call(before, name);
    const inAfter = Object.prototype.hasOwnProperty.call(after, name);
    if (inBefore && !inAfter) {
      changes.push({ name, before: before[name] as TraceValue });
    } else if (!inBefore && inAfter) {
      changes.push({ name, after: after[name] as TraceValue });
    } else if (inBefore && inAfter) {
      const beforeValue = before[name] as TraceValue;
      const afterValue = after[name] as TraceValue;
      if (!sameValue(beforeValue, afterValue)) {
        changes.push({ name, before: beforeValue, after: afterValue });
      }
    }
  }
  if (changes.length === 0) return undefined;
  if (changes.length > TRACE_LIMITS.maxItems) {
    ctx.mark(LIMIT_CHANGES_COUNT);
    return undefined;
  }
  return changes;
}

function sanitizeCondition(
  condition: TraceCondition,
  ctx: ProjectionContext,
): ConditionObservation {
  const out: ConditionObservation = {
    id: clip(condition.id, 200, ctx, LIMIT_CONDITION_ID),
    line: condition.line,
    expression: clip(condition.expression, 500, ctx, LIMIT_CONDITION_EXPRESSION),
    result: condition.result,
    hasElse: condition.hasElse,
    branch: condition.branch,
  };
  if (condition.branchLine !== undefined) out.branchLine = condition.branchLine;
  if (condition.notExecuted !== undefined) out.notExecuted = condition.notExecuted;
  return out;
}

function projectSnapshot(snapshot: TraceSnapshot, ctx: ProjectionContext): SemanticTraceEvent {
  const event: SemanticTraceEvent = {
    eventId: `py1-evt-${snapshot.sequence}`,
    sequence: snapshot.sequence,
    kind: snapshot.event,
    line: snapshot.line,
  };
  if (snapshot.iteration !== undefined) {
    if (Number.isInteger(snapshot.iteration) && snapshot.iteration >= 1) {
      event.iteration = snapshot.iteration;
    } else {
      ctx.mark(LIMIT_ITERATION);
    }
  }
  if (snapshot.callType !== undefined) event.callType = snapshot.callType;
  if (snapshot.depth !== undefined) event.stackDepth = snapshot.depth;
  if (snapshot.callId !== undefined) event.callId = String(snapshot.callId);
  if (snapshot.scope !== undefined) event.scope = snapshot.scope;
  if (snapshot.function !== undefined) {
    event.functionName = clip(snapshot.function, 200, ctx, LIMIT_FUNCTION_NAME);
  }
  if (snapshot.condition !== undefined) {
    event.condition = sanitizeCondition(snapshot.condition, ctx);
  }
  if (snapshot.detail !== undefined) {
    event.detail = clip(snapshot.detail, 2000, ctx, LIMIT_DETAIL);
  }
  if (snapshot.globals !== undefined) {
    event.globals = sanitizeState(snapshot.globals, ctx);
  }
  if (snapshot.returnValue !== undefined) {
    event.returnValue = sanitizeValue(snapshot.returnValue, 0, ctx);
  }

  const variables = sanitizeState(snapshot.before, ctx);
  const state: StateObservation = { variables };
  if (snapshot.after !== undefined) {
    const after = sanitizeState(snapshot.after, ctx);
    const changes = diffStates(variables, after, ctx);
    if (changes !== undefined) state.changes = changes;
  }
  event.state = state;
  return event;
}

function errorNameFromMessage(message: string): string | undefined {
  const match = /^([A-Za-z_][A-Za-z0-9_]*)(?::|$)/.exec(message);
  if (match === null || match[1] === undefined) return undefined;
  return match[1].slice(0, 200);
}

function projectError(result: RawEngineResult, ctx: ProjectionContext): ErrorDescriptor | undefined {
  if (result.error === undefined) return undefined;
  const rawKind: ProgramErrorKind = result.errorKind ?? "runtime";
  if (result.errorKind === undefined) ctx.mark(LIMIT_ERROR_KIND);
  const kind: ErrorDescriptorKind = rawKind;
  let message = result.error;
  if (message.length === 0) {
    ctx.mark(LIMIT_EMPTY_ERROR);
    message = "Error sin mensaje";
  }
  message = clip(message, 2000, ctx, LIMIT_ERROR_MESSAGE);
  const error: ErrorDescriptor = { kind, message };
  if (result.errorLine !== undefined && Number.isInteger(result.errorLine) && result.errorLine >= 1) {
    error.line = result.errorLine;
  }
  const languageErrorName = errorNameFromMessage(result.error);
  if (languageErrorName !== undefined) error.languageErrorName = languageErrorName;
  return error;
}

function statusFor(result: RawEngineResult): TraceEnvelopeV2["status"] {
  if (result.error === undefined) return "success";
  return result.errorKind === "resource" ? "limit" : "error";
}

/**
 * Proyección pura y determinista de un resultado v1 ya parseado.
 * No ejecuta Python, no modifica la entrada y no añade eventos.
 */
export function projectPythonV1ToV2(input: PythonV1ProjectionInput): TraceEnvelopeV2 {
  const { result } = input;
  const ctx = new ProjectionContext();
  const status = statusFor(result);
  const events = result.snapshots.map((snapshot) => projectSnapshot(snapshot, ctx));
  const error = projectError(result, ctx);

  let outputTruncated = false;
  if (result.error !== undefined && /La salida supero el limite/i.test(result.error)) {
    outputTruncated = true;
  }
  if (status === "limit" && events.length > 0) {
    ctx.mark(LIMIT_LIMIT_EXECUTION);
  }

  let durationMs = 0;
  if (Number.isFinite(result.pythonMs) && result.pythonMs >= 0) {
    durationMs = result.pythonMs;
  } else {
    ctx.mark(LIMIT_DURATION);
  }

  const allLimitations = [...BASE_LIMITATIONS, ...ctx.limitations];
  let limitations = allLimitations;
  if (allLimitations.length > MAX_LIMITATIONS) {
    limitations = allLimitations.slice(0, MAX_LIMITATIONS - 1);
    limitations.push("Se omitieron avisos de limitación adicionales por exceder el máximo del contrato.");
  }
  const provenance: TraceProvenance = {
    engine: "observed",
    truncated: ctx.truncated || (status === "limit" && events.length > 0),
    limitations: limitations.map((item) =>
      item.length > MAX_LIMITATION_LENGTH ? `${item.slice(0, MAX_LIMITATION_LENGTH - 1)}…` : item,
    ),
  };

  const envelope: TraceEnvelopeV2 = {
    protocolVersion: 2,
    runId: input.runId,
    languageId: PYTHON_V1_LANGUAGE_ID,
    adapterVersion: input.adapterVersion ?? PYTHON_V1_ADAPTER_VERSION,
    languageProfileVersion: input.languageProfileVersion ?? PYTHON_V1_LANGUAGE_PROFILE,
    sourceId: input.sourceId,
    sourceHash: input.sourceHash,
    capabilities: { ...PYTHON_V1_CAPABILITIES },
    limitsApplied: { ...PYTHON_V1_LIMITS_APPLIED },
    status,
    output: result.output,
    events,
    durationMs,
    provenance,
  };
  if (outputTruncated) envelope.outputTruncated = true;
  if (error !== undefined) envelope.error = error;
  return envelope;
}
