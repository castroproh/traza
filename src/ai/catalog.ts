import { PATTERNS, type DiagnosisPatternId } from "../domain/diagnosis/hypotheses";
import type { PactStage } from "../domain/pact/types";
import type { AiEvidenceLevel, AiSuggestionKind } from "./contracts";
import type { EvidenceAssessment } from "./rules/evidenceSufficiency";

/** Identidad estable y nombre visible de un patrón. */
export interface PedagogicalPatternContext {
  readonly patternId: DiagnosisPatternId;
  readonly patternName: string;
}

export interface PedagogicalPrompt {
  readonly kind: AiSuggestionKind;
  readonly text: string;
  readonly evidenceLevel: AiEvidenceLevel;
  readonly pattern: PedagogicalPatternContext;
  readonly stage: PactStage;
}

export function getPedagogicalPatternContext(
  patternId: DiagnosisPatternId,
): PedagogicalPatternContext {
  const pattern = PATTERNS.find((candidate) => candidate.id === patternId);
  if (!pattern) throw new Error(`Patrón pedagógico desconocido: ${patternId}`);
  return { patternId, patternName: pattern.name };
}

const PATTERN_STAGE_QUESTIONS: Readonly<Record<DiagnosisPatternId, Readonly<Record<PactStage, string>>>> = {
  RANGE: {
    prediction: "¿Qué números producirá el rango y qué papel tendrá su límite final?",
    analysis: "En la traza, compara el último número observado con el límite escrito en range(). ¿Qué paso aporta la evidencia?",
    contrast: "¿Qué salida de las micropruebas distingue incluir el límite final de detenerse antes de él?",
    transfer: "En este nuevo contexto, ¿qué dato del rango cambia y qué regla sobre el límite puedes reutilizar?",
    completed: "¿Qué observación de la traza te permitió explicar el límite final en este contexto?",
  },
  ACUMULADORES: {
    prediction: "¿Qué valor anterior conservará total antes de sumar el siguiente número?",
    analysis: "Compara dos estados consecutivos de total en la traza. ¿Qué evidencia muestra cómo cambió?",
    contrast: "¿Qué valores observados distinguen conservar el acumulador de reemplazarlo en cada vuelta?",
    transfer: "En este nuevo contexto, ¿qué valor se conserva y qué cantidad se agrega en cada paso?",
    completed: "¿Qué estados observados muestran si el acumulador conservó el valor anterior?",
  },
  CONDICIONALES: {
    prediction: "¿Qué esperas para cada parte de la condición y qué rama se ejecutará?",
    analysis: "Revisa los valores booleanos y la rama registrada en la traza. ¿Qué evidencia explica la decisión?",
    contrast: "¿Qué respuesta de contraste muestra si basta una condición o si deben cumplirse ambas?",
    transfer: "En esta nueva decisión, ¿qué condición basta para cambiar de rama y qué dato lo demuestra?",
    completed: "¿Qué valores de condición y rama observada respaldan tu explicación?",
  },
  FUNCIONES: {
    prediction: "¿Qué valor devolverá la función y dónde se usará después de la llamada?",
    analysis: "Compara el argumento, el evento de retorno y el valor posterior a la llamada. ¿Qué muestra la traza?",
    contrast: "¿Qué evidencia distingue el valor devuelto con return de lo que print muestra?",
    transfer: "En esta variante, ¿qué recibe el parámetro y cómo llega el retorno a la salida?",
    completed: "¿Qué evento de retorno y qué salida observada respaldan tu explicación?",
  },
};

export function getPatternStageQuestion(patternId: DiagnosisPatternId, stage: PactStage): string {
  return PATTERN_STAGE_QUESTIONS[patternId][stage];
}

/**
 * El catálogo describe suficiencia de evidencia. No representa riesgo de
 * privacidad: este flujo es local y esa propiedad no se deduce de la evidencia.
 */
export function selectMessageForLevel(
  assessment: EvidenceAssessment,
  stage: PactStage,
  pattern: PedagogicalPatternContext,
): PedagogicalPrompt | null {
  if (assessment.contradictoryHypotheses.length > 0) {
    const evidenceFocus: Readonly<Record<DiagnosisPatternId, string>> = {
      RANGE: "¿Qué salida observada en cada microprueba respalda una interpretación u otra del límite?",
      ACUMULADORES: "¿Qué estados consecutivos observados respaldan conservar o reemplazar el valor anterior?",
      CONDICIONALES: "¿Qué valores booleanos y ramas observadas respaldan cada explicación?",
      FUNCIONES: "¿Qué evento de retorno, salida o variable observada respalda cada explicación?",
    };
    return {
      kind: "question",
      text:
        "Hay respuestas registradas que apoyan y contradicen la misma explicación. " +
        `${evidenceFocus[pattern.patternId]} Revisa esas respuestas antes de formular una conclusión.`,
      evidenceLevel: assessment.level,
      pattern,
      stage,
    };
  }

  if (assessment.level === "none") {
    return {
      kind: "question",
      text: `Aún no hay evidencia registrada para interpretar esta sesión. ${getPatternStageQuestion(pattern.patternId, stage)}`,
      evidenceLevel: "none",
      pattern,
      stage,
    };
  }

  return null;
}
