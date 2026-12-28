/**
 * Procedencia Fase 0:
 * [HECHO] Evaluación determinista de suficiencia; cubierta por pruebas de
 * sesión vacía, evidencia insuficiente y evidencia suficiente.
 * [PROPUESTA] Criterio inicial para decidir si la capa A puede resumir o preguntar.
 * [LÍMITE] "Suficiente" solo describe evidencia estructurada de esta sesión.
 * [NO VERIFICADO] Validez pedagógica o psicométrica de la clasificación.
 */
/**
 * Evaluación determinista de suficiencia de evidencia para la capa A.
 *
 * "Suficiente" significa únicamente que hay comparación observada y un estado
 * de hipótesis sin resolver dentro de esta sesión. Nunca equivale a dominio
 * consolidado ni a diagnóstico psicométrico.
 */

import type { AiEvidence, AiEvidenceLevel, AiEvidencePacket } from "../contracts";

export type EvidenceLevel = AiEvidenceLevel;

export interface EvidenceAssessment {
  level: EvidenceLevel;
  hasMainPrediction: boolean;
  hasMainAnalysis: boolean;
  hasContrastAnswers: boolean;
  hasHypothesisStatus: boolean;
  hasTransfer: boolean;
  unresolvedHypotheses: readonly string[];
  contradictoryHypotheses: readonly string[];
}

function hasKind(packet: Readonly<AiEvidencePacket>, kind: AiEvidence["kind"]): boolean {
  return packet.evidence.some((item) => item.kind === kind);
}

export function assessEvidence(packet: Readonly<AiEvidencePacket>): EvidenceAssessment {
  const hasMainPrediction = hasKind(packet, "prediction_submitted");
  const hasMainAnalysis = hasKind(packet, "main_analysis");
  const hasContrastAnswers = hasKind(packet, "contrast_answer");
  const hasHypothesisStatus = hasKind(packet, "hypothesis_status");
  const hasTransfer =
    hasKind(packet, "transfer_prediction_submitted") ||
    hasKind(packet, "transfer_analysis") ||
    hasKind(packet, "transfer_evidence");
  const status = packet.evidence.find((item) => item.kind === "hypothesis_status");
  const unresolvedHypotheses =
    status?.kind === "hypothesis_status" ? [...status.unresolved] : [];
  const statesByHypothesis = new Map<string, Set<string>>();
  for (const answer of packet.evidence) {
    if (answer.kind !== "contrast_answer") continue;
    for (const evaluation of answer.evaluations) {
      const states = statesByHypothesis.get(evaluation.hypothesisId) ?? new Set<string>();
      states.add(evaluation.state);
      statesByHypothesis.set(evaluation.hypothesisId, states);
    }
  }
  const contradictoryHypotheses = [...statesByHypothesis]
    .filter(([, states]) => states.has("supports") && states.has("contradicts"))
    .map(([hypothesisId]) => hypothesisId);

  let level: EvidenceLevel;
  if (!hasMainPrediction && !hasMainAnalysis && !hasContrastAnswers && !hasTransfer) {
    level = "none";
  } else if (
    hasMainAnalysis &&
    hasHypothesisStatus &&
    unresolvedHypotheses.length === 0
  ) {
    level = "sufficient";
  } else {
    level = "partial";
  }

  return {
    level,
    hasMainPrediction,
    hasMainAnalysis,
    hasContrastAnswers,
    hasHypothesisStatus,
    hasTransfer,
    unresolvedHypotheses,
    contradictoryHypotheses,
  };
}
