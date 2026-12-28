import { describe, expect, it } from "vitest";
import type { AiEvidencePacket } from "../../../src/ai/contracts";
import { getPedagogicalPatternContext, getPatternStageQuestion, selectMessageForLevel } from "../../../src/ai/catalog";
import { assessEvidence } from "../../../src/ai/rules";

function packet(evidence: AiEvidencePacket["evidence"] = []): AiEvidencePacket {
  return {
    schemaVersion: 1,
    patternId: "RANGE",
    stage: "analysis",
    evidence: [
      { id: "session.context", kind: "session_context", patternId: "RANGE", stage: "analysis" },
      ...evidence,
    ],
  };
}

const mainAnalysis: AiEvidencePacket["evidence"][number] = {
  id: "main.analysis",
  kind: "main_analysis",
  outputMatches: false,
  iterationsPredicted: true,
  iterationsMatch: false,
  allMatch: false,
  divergenceKind: "iterations",
  variableMismatchNames: [],
  observedIterationsCount: 3,
  expectedIterationsCount: 4,
};

describe("suficiencia de evidencia del tutor", () => {
  it.each([
    ["RANGE", "límite final"],
    ["ACUMULADORES", "conservará total"],
    ["CONDICIONALES", "cada parte de la condición"],
    ["FUNCIONES", "valor devolverá la función"],
  ] as const)("ofrece pregunta inicial pertinente para %s", (patternId, marker) => {
    const context = getPedagogicalPatternContext(patternId);
    const prompt = selectMessageForLevel(assessEvidence(packet()), "prediction", context);
    expect(prompt?.text).toContain(marker);
    expect(prompt?.pattern.patternId).toBe(patternId);
    expect(prompt?.stage).toBe("prediction");
  });

  it.each([
    ["RANGE", "¿Qué salida de las micropruebas"],
    ["ACUMULADORES", "¿Qué valores observados"],
    ["CONDICIONALES", "¿Qué respuesta de contraste"],
    ["FUNCIONES", "¿Qué evidencia distingue"],
  ] as const)("orienta la revisión de contradicciones de %s con evidencia observable", (patternId, marker) => {
    expect(getPatternStageQuestion(patternId, "contrast")).toContain(marker);
  });

  it("marca none cuando solo existe contexto de sesión y devuelve una pregunta", () => {
    const assessment = assessEvidence(packet());
    expect(assessment.level).toBe("none");
    expect(selectMessageForLevel(assessment, "analysis", getPedagogicalPatternContext("RANGE"))?.kind)
      .toBe("question");
  });

  it("marca partial cuando hay análisis, pero falta contraste concluyente", () => {
    const assessment = assessEvidence(packet([mainAnalysis]));
    expect(assessment.level).toBe("partial");
    expect(selectMessageForLevel(assessment, "analysis", getPedagogicalPatternContext("RANGE")))
      .toBeNull();
  });

  it("marca sufficient cuando hay análisis y contraste sin hipótesis abiertas", () => {
    const assessment = assessEvidence(packet([
      mainAnalysis,
      {
        id: "contrast.answer.range-cero-01",
        kind: "contrast_answer",
        microtestId: "range-cero-01",
        evaluations: [{ hypothesisId: "H-RANGE-01", state: "contradicts" }],
      },
      {
        id: "contrast.hypotheses",
        kind: "hypothesis_status",
        supported: [],
        contradicted: ["H-RANGE-01"],
        unresolved: [],
      },
    ]));
    expect(assessment.level).toBe("sufficient");
    expect(assessment.contradictoryHypotheses).toEqual([]);
    expect(selectMessageForLevel(assessment, "analysis", getPedagogicalPatternContext("RANGE")))
      .toBeNull();
  });

  it("detecta evidencia contradictoria y pide revisarla antes de concluir", () => {
    const assessment = assessEvidence(packet([
      {
        id: "contrast.answer.range-cero-01",
        kind: "contrast_answer",
        microtestId: "range-cero-01",
        evaluations: [{ hypothesisId: "H-RANGE-01", state: "supports" }],
      },
      {
        id: "contrast.answer.range-valor-inicial-01",
        kind: "contrast_answer",
        microtestId: "range-valor-inicial-01",
        evaluations: [{ hypothesisId: "H-RANGE-01", state: "contradicts" }],
      },
    ]));
    const prompt = selectMessageForLevel(
      assessment,
      "contrast",
      getPedagogicalPatternContext("RANGE"),
    );
    expect(assessment.contradictoryHypotheses).toEqual(["H-RANGE-01"]);
    expect(prompt?.text).toMatch(/apoyan y contradicen/i);
  });

  it("mantiene patternId estable y patternName canónico en un solo contexto", () => {
    expect(getPedagogicalPatternContext("RANGE")).toEqual({
      patternId: "RANGE",
      patternName: "Límite superior de range()",
    });
  });
});
