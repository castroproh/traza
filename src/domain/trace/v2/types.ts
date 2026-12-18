/**
 * Procedencia Fase 0:
 * [HECHO] Tipos aditivos del envelope semántico v2 y capacidades por lenguaje.
 * [PROPUESTA] Contrato de traza para adaptadores futuros; no reemplaza a v1.
 * [LÍMITE] Declarar una capacidad no demuestra que un adaptador la implemente.
 * [NO VERIFICADO] Cobertura real de C/C++/Java, recursión o depuración del motor.
 */
/**
 * Contrato semántico v2 de TRAZA (propuesta de Fase 0).
 *
 * Este archivo es aditivo: no modifica `src/domain/types.ts`, que sigue siendo
 * el contrato v1 de TRAZA 0.8.0. v2 describe hechos observados por un
 * adaptador y conserva las capacidades declaradas por lenguaje.
 */

import type {
  ConditionBranch,
  ExecutionResult,
  ProgramErrorKind,
  TraceValue,
} from "../../types";

export const LANGUAGE_CAPABILITY_KEYS = [
  "syntaxHighlight",
  "trace",
  "sourceMap",
  "variablesAndTypes",
  "conditions",
  "loops",
  "functions",
  "recursion",
  "callStack",
  "objectIdentity",
  "aliases",
  "input",
  "exceptions",
  "replayDebug",
  "engineBreakpoints",
  "stepInto",
  "stepOver",
  "stepOut",
  "offlineCold",
] as const;

export type LanguageCapabilityKey = (typeof LANGUAGE_CAPABILITY_KEYS)[number];

export type SupportLevel = "full" | "partial" | "none";

export type LanguageCapabilities = Record<LanguageCapabilityKey, SupportLevel>;

export type ErrorDescriptorKind = ProgramErrorKind | "timeout";

export interface ErrorDescriptor {
  kind: ErrorDescriptorKind;
  message: string;
  line?: number;
  column?: number;
  languageErrorName?: string;
  eventId?: string;
}

export interface ConditionObservation {
  id: string;
  line: number;
  expression: string;
  result: boolean;
  hasElse: boolean;
  branch: ConditionBranch;
  branchLine?: number;
  notExecuted?: "then" | "else";
}

export interface StateChange {
  name: string;
  before?: TraceValue;
  after?: TraceValue;
}

export interface StateObservation {
  frameId?: string;
  variables?: Record<string, TraceValue>;
  changes?: StateChange[];
}

export type SemanticEventKind =
  | "call"
  | "line"
  | "return"
  | "exception"
  | "branch"
  | "loop.iteration"
  | "mutation"
  | "allocation"
  | "output";

export interface SemanticTraceEvent {
  eventId: string;
  sequence: number;
  kind: SemanticEventKind;
  line: number;
  column?: number;
  frameId?: string;
  callId?: string;
  stackDepth?: number;
  iteration?: number;
  functionName?: string;
  callType?: "program" | "function";
  scope?: "module" | "function";
  condition?: ConditionObservation;
  state?: StateObservation;
  globals?: Record<string, TraceValue>;
  outputDelta?: string;
  returnValue?: TraceValue;
  detail?: string;
}

export interface TraceProvenance {
  engine: "observed";
  truncated: boolean;
  limitations: string[];
}

export interface TraceEnvelopeV2 {
  protocolVersion: 2;
  runId: string;
  languageId: string;
  adapterVersion: string;
  languageProfileVersion: string;
  sourceId: string;
  sourceHash: string;
  capabilities: LanguageCapabilities;
  limitsApplied: Record<string, number | string | boolean>;
  status: "success" | "error" | "limit" | "timeout" | "cancelled";
  output: string;
  outputTruncated?: boolean;
  error?: ErrorDescriptor;
  events: SemanticTraceEvent[];
  durationMs: number;
  provenance: TraceProvenance;
}

export interface ExecutionResultV2 {
  trace: TraceEnvelopeV2;
  legacyProjection?: ExecutionResult;
}
