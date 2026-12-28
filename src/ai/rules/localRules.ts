/**
 * Procedencia Fase 0:
 * [HECHO] Reglas locales deterministas sin red que referencian evidencia existente
 * y no modifican la sesión; cubiertas por `tests/unit/ai/assistant.test.ts`.
 * [PROPUESTA] Capa A obligatoria y fallback de las capas B/C.
 * [LÍMITE] Textos plantilla acotados; no sustituyen acompañamiento docente.
 * [NO VERIFICADO] Efectividad pedagógica con estudiantes reales.
 */
/**
 * Capa A: reglas deterministas locales, obligatorias y sin red.
 *
 * Genera una sugerencia breve a partir de la evidencia estructurada permitida.
 * Si no hay evidencia suficiente, lo dice explícitamente. No inventa datos,
 * no etiqueta al estudiante y no modifica snapshots, eventos ni la sesión.
 */

import {
  AI_SCHEMA_VERSION,
  type AiEvidence,
  type AiEvidencePacket,
  type AiSuggestion,
  type AiUncertainty,
} from "../contracts";
import { PATTERNS } from "../../domain/diagnosis/hypotheses";
import { getPatternStageQuestion, selectMessageForLevel } from "../catalog";
import { validateAiSuggestion, validateEvidencePacket } from "../validation";
import { assessEvidence } from "./evidenceSufficiency";

const LIMITATIONS = [
  "Reglas locales deterministas: no hay proveedor externo ni red.",
  "La lectura se limita a la evidencia estructurada de esta sesión; no es diagnóstico ni evaluación de dominio.",
  "La sugerencia no modifica snapshots, eventos ni la sesión.",
] as const;

function finding<T extends AiEvidence["kind"]>(
  packet: Readonly<AiEvidencePacket>,
  kind: T,
): Extract<AiEvidence, { kind: T }> | undefined {
  const item = packet.evidence.find((candidate) => candidate.kind === kind);
  return item?.kind === kind ? (item as Extract<AiEvidence, { kind: T }>) : undefined;
}

function addRef(refs: string[], id: string): void {
  if (!refs.includes(id)) refs.push(id);
}

interface Draft {
  id: string;
  kind: AiSuggestion["kind"];
  text: string;
  refs: string[];
  uncertainty: AiUncertainty;
}

function uncertaintyFor(
  assessment: ReturnType<typeof assessEvidence>,
): AiUncertainty {
  if (assessment.level === "none") return "high";
  if (assessment.level === "sufficient") return "medium";
  if (assessment.unresolvedHypotheses.length > 0 || !assessment.hasMainAnalysis) {
    return "high";
  }
  return "medium";
}

function buildDraft(packet: Readonly<AiEvidencePacket>): Draft {
  const assessment = assessEvidence(packet);
  const pattern = PATTERNS.find((candidate) => candidate.id === packet.patternId);
  if (!pattern) throw new Error(`Patrón pedagógico desconocido: ${packet.patternId}`);

  const abstention = selectMessageForLevel(assessment, packet.stage, {
    patternId: packet.patternId,
    patternName: pattern.name,
  });
  if (abstention) {
    const refs = ["session.context"];
    if (assessment.contradictoryHypotheses.length > 0) {
      addRef(refs, "contrast.hypotheses");
      for (const item of packet.evidence) {
        if (item.kind !== "contrast_answer") continue;
        if (item.evaluations.some((evaluation) => assessment.contradictoryHypotheses.includes(evaluation.hypothesisId))) {
          addRef(refs, item.id);
        }
      }
    }
    return {
      id: assessment.contradictoryHypotheses.length > 0
        ? "rule:contradictory-evidence"
        : assessment.level === "none"
          ? "rule:no-evidence"
          : "rule:partial-evidence",
      kind: abstention.kind,
      text: abstention.text,
      refs,
      uncertainty: "high",
    };
  }

  const prediction = finding(packet, "prediction_submitted");
  const analysis = finding(packet, "main_analysis");
  const contrastStatus = finding(packet, "hypothesis_status");
  const contrastAnswers = packet.evidence.filter((item) => item.kind === "contrast_answer");
  const transferAnalysis = finding(packet, "transfer_analysis");
  const transferEvidence = finding(packet, "transfer_evidence");

  if (!prediction) {
    return {
      id: "rule:no-prediction",
      kind: "question",
      text:
        "Todavía no hay una predicción registrada. Antes de interpretar la ejecución, " +
        `escribe qué esperas que haga el programa y por qué. ${getPatternStageQuestion(packet.patternId, packet.stage)}`,
      refs: ["session.context"],
      uncertainty: "high",
    };
  }

  if (!analysis) {
    return {
      id: "rule:no-observed-run",
      kind: "question",
      text:
        "Tu predicción está registrada, pero todavía no hay una ejecución observada con la que " +
        `compararla. Ejecuta el ejercicio para contrastar lo que esperabas con lo que ocurre. ${getPatternStageQuestion(packet.patternId, packet.stage)}`,
      refs: ["session.context", "main.prediction"],
      uncertainty: "high",
    };
  }

  const refs: string[] = [];
  const sentences: string[] = [];
  let id = "rule:evidence-summary";
  let kind: AiSuggestion["kind"] = "summary";

  if (analysis.allMatch) {
    addRef(refs, "main.prediction");
    addRef(refs, "main.analysis");
    sentences.push(
      "La predicción coincide con la ejecución observada en este ejercicio; " +
        "esa coincidencia es una observación puntual y no demuestra comprensión consolidada.",
    );
  } else {
    id = "rule:divergence-hint";
    kind = "hint";
    addRef(refs, "main.analysis");
    switch (analysis.divergenceKind) {
      case "output":
        sentences.push(
          "La comparación registrada muestra una diferencia en la salida observada. " +
            "Revisa qué esperabas y qué produjo el programa antes de cambiar tu explicación.",
        );
        break;
      case "iterations":
        sentences.push(
          `Tu predicción anticipó ${analysis.expectedIterationsCount} iteraciones y la ejecución ` +
            `observada registró ${analysis.observedIterationsCount}. Revisa cómo decide el bucle ` +
            "cuántas veces repetirse.",
        );
        break;
      case "variables":
        sentences.push(
          analysis.variableMismatchNames.length > 0
            ? `La diferencia aparece en los valores finales de estas variables: ` +
                `${analysis.variableMismatchNames.join(", ")}. Compara sus valores esperados ` +
                "con los observados en la traza."
            : "La comparación registrada muestra una diferencia en los valores finales. " +
                "Revisa la traza para localizarla.",
        );
        break;
      case "unknown":
        sentences.push(
          "La comparación registrada muestra una diferencia que no se pudo atribuir con " +
            "precisión a salida, iteraciones o variables. Revisa la traza antes de concluir.",
        );
        break;
      case "none":
        sentences.push(
          "La comparación registrada no marca una divergencia concreta; revisa la traza " +
            "si necesitas más detalle.",
        );
        break;
    }
  }
    if (packet.stage === "analysis" || packet.stage === "contrast") {
      sentences.push(getPatternStageQuestion(packet.patternId, packet.stage));
    }

  if (contrastStatus && contrastAnswers.length > 0) {
    addRef(refs, "contrast.hypotheses");
    for (const answer of contrastAnswers) addRef(refs, answer.id);
    if (contrastStatus.supported.length > 0) {
      sentences.push(
        `La evidencia registrada en esta sesión apoya ${contrastStatus.supported.join(", ")}.`,
      );
    }
    if (contrastStatus.contradicted.length > 0) {
      sentences.push(
        `La evidencia registrada contradice ${contrastStatus.contradicted.join(", ")}.`,
      );
    }
    if (contrastStatus.unresolved.length > 0) {
      sentences.push(
        `La evidencia es insuficiente para resolver ${contrastStatus.unresolved.join(", ")}; ` +
          "no se puede cerrar una conclusión con esos datos.",
      );
      if (kind === "summary") kind = "question";
    }
  } else if (analysis.allMatch) {
    kind = "question";
    sentences.push(
      "Aún no hay respuestas de contraste que permitan distinguir explicaciones alternativas.",
    );
  }

  if (transferAnalysis) {
    addRef(refs, "transfer.analysis");
    addRef(refs, "transfer.prediction");
    sentences.push(
      transferAnalysis.allMatch
        ? "La transferencia coincide en este ejercicio puntual; no mide dominio consolidado."
        : "La transferencia no coincide en este ejercicio puntual; es una observación para revisar, no una etiqueta.",
    );
    sentences.push(getPatternStageQuestion(packet.patternId, packet.stage));
  } else if (transferEvidence) {
    addRef(refs, "transfer.evidence");
    sentences.push(
      transferEvidence.correct
        ? "La evidencia de transferencia registrada es favorable como observación puntual."
        : "La evidencia de transferencia registrada es desfavorable como observación puntual.",
    );
  } else if (packet.stage === "transfer") {
    addRef(refs, "session.context");
    kind = "question";
    sentences.push(getPatternStageQuestion(packet.patternId, "transfer"));
  }

  if (refs.length === 0) {
    refs.push("session.context");
    id = "rule:insufficient-evidence";
    kind = "question";
    sentences.length = 0;
    sentences.push(
      "No hay evidencia estructurada suficiente para hacer una afirmación sobre esta sesión.",
    );
  }

  return {
    id,
    kind,
    text: sentences.join(" "),
    refs,
    uncertainty: uncertaintyFor(assessment),
  };
}

/** Genera y valida una sugerencia local determinista. */
export function generateLocalRulesSuggestion(
  packetInput: Readonly<AiEvidencePacket>,
): AiSuggestion {
  const packet = validateEvidencePacket(packetInput);
  const pattern = PATTERNS.find((candidate) => candidate.id === packet.patternId);
  if (!pattern) throw new Error(`Patrón pedagógico desconocido: ${packet.patternId}`);
  const draft = buildDraft(packet);
  return validateAiSuggestion(
    {
      schemaVersion: AI_SCHEMA_VERSION,
      patternId: packet.patternId,
      patternName: pattern.name,
      id: draft.id,
      kind: draft.kind,
      text: draft.text,
      evidenceRefs: draft.refs,
      uncertainty: draft.uncertainty,
      layer: "A",
      generatedBy: "local-rules",
      limitations: [...LIMITATIONS],
      readOnly: true,
    },
    packet.evidence.map((item) => item.id),
  );
}
