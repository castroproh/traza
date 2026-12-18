/**
 * Procedencia Fase 0:
 * [HECHO] Lista blanca estructural congelada en profundidad; probada con textos
 * inyectados y campos prohibidos en `tests/unit/ai/assistant.test.ts`.
 * [PROPUESTA] Único paquete de evidencia para futuras capas de IA.
 * [LÍMITE] No evalúa ni filtra contenido dentro de los campos estructurados permitidos.
 * [NO VERIFICADO] Comportamiento con sesiones v2 futuras o proveedores externos.
 */
/**
 * Proyección explícita de una sesión PACT a evidencia permitida para IA.
 *
 * Solo se copian hechos estructurados de una lista blanca. No se incluyen:
 * código fuente, explicaciones libres, respuestas textuales del estudiante,
 * salidas crudas, historial, identificadores de sesión ni campos personales.
 */

import { evaluateMicrotest } from "../domain/diagnosis/evidence";
import { patternHypotheses } from "../domain/diagnosis/hypotheses";
import { getMicrotest, type DiagnosticMicrotest } from "../domain/diagnosis/microtests";
import { mainExerciseFor } from "../domain/pact/exercises";
import type { PactSession } from "../domain/pact/types";
import {
  AI_EVIDENCE_SCHEMA_VERSION,
  type AiContrastAnswerEvidence,
  type AiEvidence,
  type AiEvidencePacket,
  type AiHypothesisEvaluation,
  type AiHypothesisStatusEvidence,
} from "./contracts";

function freezeDeep<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) {
      freezeDeep(child);
    }
  }
  return value;
}

function knownHypothesisIds(patternId: PactSession["patternId"]): Set<string> {
  return new Set(patternHypotheses(patternId).map((hypothesis) => hypothesis.id));
}

function findPatternMicrotest(
  microtestId: string,
  patternId: PactSession["patternId"],
): DiagnosticMicrotest | undefined {
  const microtest = getMicrotest(microtestId);
  return microtest && microtest.patternId === patternId ? microtest : undefined;
}

function toEvaluationSummary(
  microtest: DiagnosticMicrotest,
  response: string,
  knownHypotheses: ReadonlySet<string>,
): AiHypothesisEvaluation[] {
  return evaluateMicrotest(microtest, response)
    .filter((evaluation) => knownHypotheses.has(evaluation.hypothesisId))
    .map((evaluation) => ({
      hypothesisId: evaluation.hypothesisId,
      state: evaluation.state,
    }));
}

function buildHypothesisStatus(
  session: PactSession,
  knownHypotheses: ReadonlySet<string>,
): AiHypothesisStatusEvidence {
  const supported: string[] = [];
  const contradicted: string[] = [];
  const unresolved: string[] = [];
  for (const hypothesis of patternHypotheses(session.patternId)) {
    if (!knownHypotheses.has(hypothesis.id)) continue;
    const status = session.contrast.statuses[hypothesis.id] ?? "insufficient";
    if (status === "supported") supported.push(hypothesis.id);
    else if (status === "contradicted") contradicted.push(hypothesis.id);
    else unresolved.push(hypothesis.id);
  }
  return {
    id: "contrast.hypotheses",
    kind: "hypothesis_status",
    supported,
    contradicted,
    unresolved,
  };
}

/** Construye el único paquete de evidencia que la capa de IA puede recibir. */
export function buildEvidencePacket(session: PactSession): Readonly<AiEvidencePacket> {
  const evidence: AiEvidence[] = [
    {
      id: "session.context",
      kind: "session_context",
      patternId: session.patternId,
      stage: session.stage,
    },
  ];

  if (session.prediction) {
    evidence.push({
      id: "main.prediction",
      kind: "prediction_submitted",
      confidence: session.prediction.confidence,
    });
  }

  if (session.analysis) {
    const analysis = session.analysis;
    const exercise = mainExerciseFor(session.patternId);
    const allowedVariableNames = new Set<string>(exercise.variablesToPredict);
    const variableMismatchNames = analysis.variableDiffs
      .filter((diff) => !diff.matches && allowedVariableNames.has(diff.name))
      .map((diff) => diff.name);
    evidence.push({
      id: "main.analysis",
      kind: "main_analysis",
      outputMatches: analysis.outputMatches,
      iterationsPredicted: analysis.iterationsPredicted,
      iterationsMatch: analysis.iterationsMatch,
      allMatch: analysis.allMatch,
      divergenceKind: analysis.divergence.kind,
      variableMismatchNames,
      observedIterationsCount: analysis.observedIterations.length,
      expectedIterationsCount: analysis.expectedIterations.length,
    });
  }

  const knownHypotheses = knownHypothesisIds(session.patternId);
  for (const answer of session.contrast.answers) {
    const microtest = findPatternMicrotest(answer.microtestId, session.patternId);
    if (!microtest) continue;
    const evaluations = toEvaluationSummary(microtest, answer.response, knownHypotheses);
    const item: AiContrastAnswerEvidence = {
      id: `contrast.answer.${microtest.id}`,
      kind: "contrast_answer",
      microtestId: microtest.id,
      evaluations,
    };
    evidence.push(item);
  }

  if (session.contrast.answers.length > 0) {
    evidence.push(buildHypothesisStatus(session, knownHypotheses));
  }

  if (session.transfer?.prediction) {
    evidence.push({ id: "transfer.prediction", kind: "transfer_prediction_submitted" });
  }
  if (session.transfer?.analysis) {
    evidence.push({
      id: "transfer.analysis",
      kind: "transfer_analysis",
      outputMatches: session.transfer.analysis.outputMatches,
      allMatch: session.transfer.analysis.allMatch,
    });
  }
  if (session.transfer?.evidence) {
    evidence.push({
      id: "transfer.evidence",
      kind: "transfer_evidence",
      correct: session.transfer.evidence.correct,
    });
  }

  return freezeDeep({
    schemaVersion: AI_EVIDENCE_SCHEMA_VERSION,
    patternId: session.patternId,
    stage: session.stage,
    evidence,
  });
}
