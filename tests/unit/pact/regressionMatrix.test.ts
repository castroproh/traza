/**
 * Procedencia Fase 0:
 * [HECHO] Pruebas Vitest de regresión de los cuatro patrones PACT 0.8.0.
 * [PROPUESTA] Matriz automatizada de ejercicios, hipótesis, banco y sesiones v1.
 * [LÍMITE] No ejecuta Pyodide aquí; la evidencia E2E se registra aparte.
 * [NO VERIFICADO] Cobertura de flujos futuros de UI o cambios v2.
 */
import { describe, expect, it } from "vitest";
import {
  PATTERNS,
  patternHypotheses,
  type DiagnosisPatternId,
} from "../../../src/domain/diagnosis/hypotheses";
import { DISCRIMINATION_MATRICES } from "../../../src/domain/diagnosis/discrimination";
import { microtestsByPattern } from "../../../src/domain/diagnosis/microtests";
import { selectMicrotest } from "../../../src/domain/diagnosis/selection";
import {
  mainExerciseFor,
  transferExerciseFor,
} from "../../../src/domain/pact/exercises";
import {
  createPactSession,
  deserializePactSession,
  serializePactSession,
} from "../../../src/domain/pact/session";
import { buildSessionExport, buildSessionSummary } from "../../../src/domain/pact/summary";

const now = new Date("2026-12-18T09:00:00.000Z");

interface PatternExpectation {
  patternId: DiagnosisPatternId;
  mainExerciseId: string;
  mainOutput: string;
  transferExerciseId: string;
  transferOutput: string;
  hypotheses: readonly string[];
}

const EXPECTATIONS: readonly PatternExpectation[] = [
  {
    patternId: "RANGE",
    mainExerciseId: "range-principal",
    mainOutput: "2, 3, 4, 5",
    transferExerciseId: "range-transferencia",
    transferOutput: "5, 6, 7, 8",
    hypotheses: ["H-RANGE-01", "H-RANGE-02"],
  },
  {
    patternId: "ACUMULADORES",
    mainExerciseId: "suma-1-3",
    mainOutput: "6",
    transferExerciseId: "acumuladores-transferencia",
    transferOutput: "60, 80, 110, 150",
    hypotheses: ["H-ACC-01", "H-ACC-02", "H-ACC-03"],
  },
  {
    patternId: "CONDICIONALES",
    mainExerciseId: "condicionales-principal",
    mainOutput: "no puede conducir",
    transferExerciseId: "condicionales-transferencia",
    transferOutput: "realizar",
    hypotheses: ["H-COND-01", "H-COND-02", "H-COND-03"],
  },
  {
    patternId: "FUNCIONES",
    mainExerciseId: "funciones-principal",
    mainOutput: "20",
    transferExerciseId: "funciones-transferencia",
    transferOutput: "Hola, Ana",
    hypotheses: ["H-FUNC-01", "H-FUNC-02", "H-FUNC-03"],
  },
];

describe("matriz de regresión PACT 0.8.0 (Fase 0)", () => {
  it("conserva los cuatro patrones con ejercicios, hipótesis y banco de micropruebas", () => {
    expect(PATTERNS.map((pattern) => pattern.id)).toEqual(EXPECTATIONS.map((item) => item.patternId));
    for (const expected of EXPECTATIONS) {
      const main = mainExerciseFor(expected.patternId);
      const transfer = transferExerciseFor(expected.patternId);
      expect(main.exerciseId).toBe(expected.mainExerciseId);
      expect(main.expectedPrediction).toBe(expected.mainOutput);
      expect(transfer.exerciseId).toBe(expected.transferExerciseId);
      expect(transfer.expectedPrediction).toBe(expected.transferOutput);
      expect(main.variablesToPredict.every((name) => name in main.expectedVariables)).toBe(true);
      expect(Object.keys(main.expectedVariables).every((name) => main.variablesToPredict.includes(name))).toBe(
        true,
      );

      const hypotheses = patternHypotheses(expected.patternId).map((item) => item.id);
      expect(hypotheses).toEqual(expected.hypotheses);

      const microtests = microtestsByPattern(expected.patternId);
      expect(microtests.length).toBeGreaterThan(0);
      for (const microtest of microtests) {
        expect(microtest.patternId).toBe(expected.patternId);
        expect(microtest.targetHypotheses.length).toBeGreaterThan(0);
        for (const hypothesisId of microtest.targetHypotheses) {
          expect(expected.hypotheses).toContain(hypothesisId);
          expect(microtest.responseSignatures[hypothesisId]?.length ?? 0).toBeGreaterThan(0);
        }
      }

      const matrix = DISCRIMINATION_MATRICES.find((item) => item.patternId === expected.patternId);
      expect(matrix).toBeDefined();
      expect(matrix?.pairs.length ?? 0).toBeGreaterThan(0);

      const selection = selectMicrotest({ patternId: expected.patternId, answers: [] });
      expect(selection.action).toBe("selected");
      expect(microtests.some((item) => item.id === selection.microtestId)).toBe(true);
      const repeated = selectMicrotest({ patternId: expected.patternId, answers: [] });
      expect(repeated).toEqual(selection);
    }
  });

  it("cada patrón crea una sesión v1 serializable y un export sin inventar datos", () => {
    for (const expected of EXPECTATIONS) {
      const session = createPactSession({
        patternId: expected.patternId,
        now,
        sessionId: `local-regresion-${expected.patternId.toLowerCase()}`,
      });
      expect(session.schemaVersion).toBe(1);
      expect(session.instrumentVersion).toBe("0.8.0");
      expect(session.stage).toBe("prediction");
      expect(session.mainExerciseId).toBe(expected.mainExerciseId);
      expect(session.contrast.unresolved).toEqual(expected.hypotheses);

      const loaded = deserializePactSession(serializePactSession(session));
      expect(loaded.status).toBe("ok");
      if (loaded.status !== "ok") throw new Error(`No se cargó ${expected.patternId}`);
      expect(loaded.session.sessionId).toBe(session.sessionId);
      expect(loaded.session.patternId).toBe(expected.patternId);
      expect(loaded.session.stage).toBe("prediction");
      expect(loaded.session.mainExerciseId).toBe(expected.mainExerciseId);
      expect(loaded.session.contrast.answers).toEqual([]);
      expect(loaded.session.contrast.unresolved).toEqual(expected.hypotheses);
      for (const hypothesisId of expected.hypotheses) {
        expect(loaded.session.contrast.statuses[hypothesisId]).toBe("insufficient");
      }

      const summary = buildSessionSummary(session);
      expect(summary.patternId).toBe(expected.patternId);
      expect(summary.stage).toBe("prediction");
      expect(summary.prediction).toBeNull();
      expect(summary.analysis).toBeNull();
      expect(summary.observations).toEqual([]);
      expect(summary.limitations.length).toBeGreaterThan(0);

      const exported = buildSessionExport(session, now);
      expect(exported.schemaVersion).toBe(1);
      expect(exported.instrumentVersion).toBe("0.8.0");
      expect(exported.exportedAt).toBe(now.toISOString());
      expect(exported.session).toEqual(session);
      expect(exported.summary).toEqual(summary);
    }
  });

  it("el banco conserva 26 micropruebas y el límite de 8 por sesión sin cambios", () => {
    const total = EXPECTATIONS.reduce(
      (sum, expected) => sum + microtestsByPattern(expected.patternId).length,
      0,
    );
    expect(total).toBe(26);
    const selection = selectMicrotest({
      patternId: "RANGE",
      answers: Array.from({ length: 8 }, (_, index) => ({
        microtestId: `range-${index}`,
        response: "No estoy seguro",
      })),
    });
    expect(selection.action).toBe("limit");
  });
});
