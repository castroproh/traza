/**
 * Procedencia Fase 0:
 * [HECHO] Proyección conservadora v2→v1 con estados projected/partial/unavailable;
 * no inventa campos y copia valores; cubierta por pruebas unitarias.
 * [PROPUESTA] Compatibilidad temporal para vistas v1 durante la transición.
 * [LÍMITE] Pérdida explícita de metadatos no representables en `ExecutionResult` v1.
 * [NO VERIFICADO] Uso con trazas v2 reales de otros lenguajes.
 */
/**
 * Proyección conservadora de `TraceEnvelopeV2` al `ExecutionResult` v1.
 *
 * No fabrica campos que el envelope no contiene. Si hay eventos o datos que
 * v1 no puede representar, devuelve `unavailable`; si la proyección pierde
 * metadatos opcionales, devuelve `partial` con la lista de advertencias.
 */

import type {
  ExecutionResult,
  ProgramErrorKind,
  TraceCondition,
  TraceEventKind,
  TraceSnapshot,
  TraceValue,
  VariableState,
} from "../../types";
import type { SemanticEventKind, TraceEnvelopeV2 } from "./types";

export interface LegacyProjectionAvailable {
  status: "projected" | "partial";
  result: ExecutionResult;
  warnings: string[];
}

export interface LegacyProjectionUnavailable {
  status: "unavailable";
  reasons: string[];
}

export type LegacyProjectionResult = LegacyProjectionAvailable | LegacyProjectionUnavailable;

const LEGACY_EVENT_KINDS: readonly TraceEventKind[] = ["call", "line", "return", "exception"];

function isLegacyEventKind(kind: SemanticEventKind): kind is TraceEventKind {
  return (LEGACY_EVENT_KINDS as readonly string[]).includes(kind);
}

function copyTraceValue(value: TraceValue): TraceValue {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(copyTraceValue);
  const out: Record<string, TraceValue> = {};
  for (const [key, child] of Object.entries(value)) {
    out[key] = copyTraceValue(child);
  }
  return out;
}

function copyState(state: Record<string, TraceValue>): VariableState {
  const out: VariableState = {};
  for (const [key, value] of Object.entries(state)) {
    out[key] = copyTraceValue(value);
  }
  return out;
}

function copyCondition(condition: NonNullable<TraceSnapshot["condition"]>): TraceCondition {
  const out: TraceCondition = {
    id: condition.id,
    line: condition.line,
    expression: condition.expression,
    result: condition.result,
    hasElse: condition.hasElse,
    branch: condition.branch,
  };
  if (condition.branchLine !== undefined) out.branchLine = condition.branchLine;
  if (condition.notExecuted !== undefined) out.notExecuted = condition.notExecuted;
  return out;
}

function parsePositiveIntegerString(raw: string): number | null {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function projectTraceV2ToLegacy(envelope: TraceEnvelopeV2): LegacyProjectionResult {
  const reasons: string[] = [];
  const warnings: string[] = [];
  if (envelope.error?.kind === "timeout") {
    reasons.push('El tipo de error "timeout" no existe en ProgramErrorKind v1.');
  }
  const snapshots: TraceSnapshot[] = [];

  for (const event of envelope.events) {
    if (!isLegacyEventKind(event.kind)) {
      reasons.push(`El evento "${event.eventId}" usa kind "${event.kind}", no representable en v1.`);
      continue;
    }
    if (!event.state?.variables) {
      reasons.push(`El evento "${event.eventId}" no incluye state.variables para su estado previo.`);
      continue;
    }
    if (event.callType !== undefined && event.kind !== "call") {
      reasons.push(`El evento "${event.eventId}" incluye callType fuera de un evento call.`);
      continue;
    }
    if (event.state.changes) {
      warnings.push(`El evento "${event.eventId}" contiene cambios incrementales no representados en v1.`);
    }
    if (event.frameId !== undefined || event.state.frameId !== undefined) {
      warnings.push(`El evento "${event.eventId}" contiene frameId no representable en v1.`);
    }
    if (event.column !== undefined) {
      warnings.push(`El evento "${event.eventId}" contiene column no representable en v1.`);
    }
    if (event.outputDelta !== undefined) {
      warnings.push(`El evento "${event.eventId}" contiene outputDelta no representable en v1.`);
    }
    const snapshot: TraceSnapshot = {
      sequence: event.sequence,
      line: event.line,
      event: event.kind,
      before: copyState(event.state.variables),
    };
    if (event.iteration !== undefined) snapshot.iteration = event.iteration;
    if (event.detail !== undefined) snapshot.detail = event.detail;
    if (event.functionName !== undefined) snapshot.function = event.functionName;
    if (event.callType !== undefined) snapshot.callType = event.callType;
    if (event.stackDepth !== undefined) snapshot.depth = event.stackDepth;
    if (event.callId !== undefined) {
      const callId = parsePositiveIntegerString(event.callId);
      if (callId === null) {
        warnings.push(`El evento "${event.eventId}" contiene callId no numérico y no se proyecta.`);
      } else {
        snapshot.callId = callId;
      }
    }
    if (event.scope !== undefined) snapshot.scope = event.scope;
    if (event.globals !== undefined) snapshot.globals = copyState(event.globals);
    if (event.returnValue !== undefined) snapshot.returnValue = copyTraceValue(event.returnValue);
    if (event.condition) snapshot.condition = copyCondition(event.condition);
    snapshots.push(snapshot);
  }

  if (envelope.error && envelope.error.kind !== "timeout") {
    if (envelope.error.column !== undefined) {
      warnings.push("Error.column no está representado en v1.");
    }
    if (envelope.error.languageErrorName !== undefined) {
      warnings.push("Error.languageErrorName no está representado en v1.");
    }
    if (envelope.error.eventId !== undefined) {
      warnings.push("Error.eventId no está representado en v1.");
    }
  }

  if (reasons.length > 0) {
    return { status: "unavailable", reasons };
  }

  const result: ExecutionResult = {
    success: envelope.status === "success",
    output: envelope.output,
    snapshots,
    durationMs: envelope.durationMs,
  };
  if (envelope.error) {
    result.error = envelope.error.message;
    result.errorKind = envelope.error.kind as ProgramErrorKind;
    if (envelope.error.line !== undefined) result.errorLine = envelope.error.line;
  }
  return {
    status: warnings.length > 0 ? "partial" : "projected",
    result,
    warnings,
  };
}
