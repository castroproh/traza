/**
 * Procedencia Fase 0:
 * [HECHO] Contratos tipados de asistencia, configuración apagada por defecto y
 * listas de campos prohibidos; cubiertos por `tests/unit/ai/assistant.test.ts`.
 * [PROPUESTA] Capas A/B/C y adaptador contextual validado, sin integrar en la UI.
 * [LÍMITE] No implementa proveedor externo ni backend proxy.
 * [NO VERIFICADO] Revisión legal, consentimiento externo y operación en producción.
 */
/**
 * Contratos de la capa de asistencia pedagógica (Fase 0).
 *
 * La IA está apagada por defecto. Este contrato no implementa ningún proveedor
 * externo ni permite claves en el navegador: define la evidencia estructurada
 * que puede circular, la salida validable y el límite de capas A/B/C.
 *
 * El código fuente, el historial completo, los textos libres del estudiante y
 * los datos personales quedan fuera de la lista blanca de evidencia.
 */

import type { EvidenceState, DiagnosisPatternId } from "../domain/diagnosis/hypotheses";
import type { DivergenceKind, PactStage } from "../domain/pact/types";

export const AI_SCHEMA_VERSION = 2 as const;
export const AI_EVIDENCE_SCHEMA_VERSION = 1 as const;
export const AI_MAX_TEXT_LENGTH = 600;
export const AI_MAX_EVIDENCE_ITEMS = 64;
export const AI_MAX_EVIDENCE_REFS = 16;

export const AI_LAYERS = ["A", "B", "C"] as const;
export type AiLayer = (typeof AI_LAYERS)[number];

export const AI_UNCERTAINTY_LEVELS = ["low", "medium", "high"] as const;
export type AiUncertainty = (typeof AI_UNCERTAINTY_LEVELS)[number];

export const AI_EVIDENCE_LEVELS = ["none", "partial", "sufficient"] as const;
export type AiEvidenceLevel = (typeof AI_EVIDENCE_LEVELS)[number];

export const AI_FALLBACK_REASONS = [
  "adaptive-layer-unavailable",
  "contextual-adapter-missing",
  "contextual-adapter-failed",
  "contextual-output-rejected",
] as const;
export type AiFallbackReason = (typeof AI_FALLBACK_REASONS)[number];

export type AiAssistantErrorReason = "orchestration-failed";

export const AI_SUGGESTION_KINDS = ["question", "hint", "summary"] as const;
export type AiSuggestionKind = (typeof AI_SUGGESTION_KINDS)[number];

export const AI_GENERATED_BY = ["local-rules", "contextual-adapter"] as const;
export type AiGeneratedBy = (typeof AI_GENERATED_BY)[number];

/**
 * Campos que nunca deben formar parte del paquete de evidencia ni de la
 * salida de IA. Se declaran para documentación, validadores y pruebas.
 */
export const AI_EVIDENCE_FORBIDDEN_FIELDS = [
  "source",
  "code",
  "history",
  "explanation",
  "response",
  "observedOutput",
  "expectedOutput",
  "studentText",
  "email",
  "name",
  "sessionId",
] as const;

export const AI_OUTPUT_FORBIDDEN_FIELDS = [
  "events",
  "snapshots",
  "trace",
  "source",
  "code",
  "mutations",
  "patch",
  "replace",
] as const;

export const AI_PROVIDER_POLICY = "sin-proveedor-externo-en-fase-0" as const;

export interface AiConfig {
  /** Interruptor general. Por defecto `false`. */
  readonly enabled: boolean;
  /** Capa B: explicación contextual opcional mediante un adaptador validado. */
  readonly contextualLayerEnabled: boolean;
  /** Capa C: adaptativa condicionada; no implementada en Fase 0. */
  readonly adaptiveLayerEnabled: boolean;
  /** Debe permanecer `false`; un proveedor externo requiere backend proxy y revisión legal. */
  readonly externalProviderEnabled: boolean;
}

export const DEFAULT_AI_CONFIG: Readonly<AiConfig> = Object.freeze({
  enabled: false,
  contextualLayerEnabled: false,
  adaptiveLayerEnabled: false,
  externalProviderEnabled: false,
});

export interface AiHypothesisEvaluation {
  hypothesisId: string;
  state: EvidenceState;
}

export interface AiSessionContextEvidence {
  id: "session.context";
  kind: "session_context";
  patternId: DiagnosisPatternId;
  stage: PactStage;
}

export interface AiPredictionEvidence {
  id: "main.prediction";
  kind: "prediction_submitted";
  confidence: number;
}

export interface AiMainAnalysisEvidence {
  id: "main.analysis";
  kind: "main_analysis";
  outputMatches: boolean;
  iterationsPredicted: boolean;
  iterationsMatch: boolean;
  allMatch: boolean;
  divergenceKind: DivergenceKind;
  variableMismatchNames: string[];
  observedIterationsCount: number;
  expectedIterationsCount: number;
}

export interface AiContrastAnswerEvidence {
  id: string;
  kind: "contrast_answer";
  microtestId: string;
  evaluations: AiHypothesisEvaluation[];
}

export interface AiHypothesisStatusEvidence {
  id: "contrast.hypotheses";
  kind: "hypothesis_status";
  supported: string[];
  contradicted: string[];
  unresolved: string[];
}

export interface AiTransferPredictionEvidence {
  id: "transfer.prediction";
  kind: "transfer_prediction_submitted";
}

export interface AiTransferAnalysisEvidence {
  id: "transfer.analysis";
  kind: "transfer_analysis";
  outputMatches: boolean;
  allMatch: boolean;
}

export interface AiTransferEvidence {
  id: "transfer.evidence";
  kind: "transfer_evidence";
  correct: boolean;
}

export type AiEvidence =
  | AiSessionContextEvidence
  | AiPredictionEvidence
  | AiMainAnalysisEvidence
  | AiContrastAnswerEvidence
  | AiHypothesisStatusEvidence
  | AiTransferPredictionEvidence
  | AiTransferAnalysisEvidence
  | AiTransferEvidence;

export interface AiEvidencePacket {
  schemaVersion: typeof AI_EVIDENCE_SCHEMA_VERSION;
  patternId: DiagnosisPatternId;
  stage: PactStage;
  evidence: AiEvidence[];
}

export interface AiSuggestion {
  schemaVersion: typeof AI_SCHEMA_VERSION;
  /** Identificador estable del patrón pedagógico. */
  patternId: DiagnosisPatternId;
  /** Nombre canónico legible, validado contra patternId. */
  patternName: string;
  id: string;
  kind: AiSuggestionKind;
  text: string;
  evidenceRefs: string[];
  uncertainty: AiUncertainty;
  layer: AiLayer;
  generatedBy: AiGeneratedBy;
  limitations: string[];
  /** Marca de solo lectura: la asistencia nunca modifica la traza ni la sesión. */
  readOnly: true;
}

/**
 * Adaptador contextual opcional (capa B). Recibe únicamente el paquete de
 * evidencia ya minimizado y congelado; no tiene acceso a sesión, snapshots,
 * eventos, código ni historial. Su salida se valida antes de aceptarse.
 */
export interface ContextualAiAdapter {
  readonly adapterId: string;
  generate(packet: Readonly<AiEvidencePacket>): Promise<unknown> | unknown;
}
