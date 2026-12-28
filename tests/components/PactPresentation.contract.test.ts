import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import AnalysisSummary from "../../src/components/feedback/AnalysisSummary.vue";
import CompletionSummary from "../../src/components/feedback/CompletionSummary.vue";
import DiagnosticPanel from "../../src/components/feedback/DiagnosticPanel.vue";
import PACTProgress from "../../src/components/pact/PACTProgress.vue";
import PredictionForm from "../../src/components/editor/PredictionForm.vue";
import TransferStage from "../../src/components/pact/TransferStage.vue";
import DoubleTrace from "../../src/components/layout/DoubleTrace.vue";
import EvidenceChip from "../../src/components/feedback/EvidenceChip.vue";
import PactThread from "../../src/components/pact/PactThread.vue";
import StageIndicator from "../../src/components/pact/StageIndicator.vue";
import { getExercise } from "../../src/domain/exercises";
import { analyzeResult, freezePrediction } from "../../src/domain/pact/analysis";
import { mainExerciseFor, transferExerciseFor } from "../../src/domain/pact/exercises";
import { createPactSession } from "../../src/domain/pact/session";
import { buildSessionSummary } from "../../src/domain/pact/summary";
import type { ExecutionResult } from "../../src/domain/types";
import {
  completedRangeSession,
  rangeMainResult,
  rangePrediction,
  rangeTransferPrediction,
  rangeTransferResult,
} from "../unit/pact/helpers";

const now = new Date("2026-12-05T10:00:00.000Z");

describe("DoubleTrace.vue", () => {
  it("representa coincidencia con fusión visual, divergencia en ámbar y nunca fabrica predicciones inexistentes", async () => {
    const html = await renderToString(
      h(DoubleTrace, {
        title: "Comparación real",
        subtitle: "Predicción frente a ejecución",
        divergenceLine: 2,
        rows: [
          {
            label: "Salida",
            expected: "2, 3, 4, 5",
            observed: "2\n3\n4\n5",
            matches: true,
          },
          {
            label: "Iteraciones",
            expected: "1, 2, 3",
            observed: "1, 2, 3, 4",
            matches: false,
            note: "Las vueltas observadas no coinciden.",
          },
          {
            label: "Variable numero",
            expected: null,
            hasPrediction: false,
            observed: "5",
            matches: true,
          },
        ],
      }),
    );

    expect(html).toContain("is-match");
    expect(html).toContain("Coinciden");
    expect(html).toContain("is-divergence");
    expect(html).toContain("Divergencia");
    expect(html).toContain("Ver línea 2");
    expect(html).toContain("is-unpredicted");
    expect(html).toContain("Sin predicción registrada");
    expect(html).toContain("Predicción");
    expect(html).toContain("Ejecución real");
  });

  it("muestra estado vacío honesto cuando no hay filas y distingue error real de ejecución", async () => {
    const emptyHtml = await renderToString(h(DoubleTrace, { rows: [] }));
    expect(emptyHtml).toContain("No hay datos registrados para comparar todavía.");

    const errorHtml = await renderToString(
      h(DoubleTrace, {
        hasExecutionError: true,
        rows: [
          {
            label: "Salida",
            expected: "6",
            observed: "(sin salida)",
            matches: false,
            executionError: true,
          },
        ],
      }),
    );
    expect(errorHtml).toContain("is-error");
    expect(errorHtml).toContain("Error de ejecución");
  });
});

describe("Primitivas PACT: EvidenceChip, PactThread, StageIndicator y PACTProgress", () => {
  it("EvidenceChip renderiza sus tres tonos con iconos válidos y etiquetas claras", async () => {
    const support = await renderToString(h(EvidenceChip, { tone: "support" }));
    const contradict = await renderToString(h(EvidenceChip, { tone: "contradict", label: "contradicha" }));
    const insufficient = await renderToString(h(EvidenceChip, { tone: "insufficient" }));

    expect(support).toContain('data-tone="support"');
    expect(support).toContain("Apoya");
    expect(contradict).toContain('data-tone="contradict"');
    expect(contradict).toContain("contradicha");
    expect(insufficient).toContain('data-tone="insufficient"');
    expect(insufficient).toContain("Insuficiente");
    expect(insufficient).toContain("<circle");
  });

  it("PactThread y StageIndicator reflejan el estado real sin etapas inventadas", async () => {
    const thread = await renderToString(
      h(PactThread, { stage: "analysis", hasDivergence: true }),
    );
    expect(thread).toContain('aria-current="step"');
    expect(thread).toContain("is-done");
    expect(thread).toContain("is-contrast");

    const doneThread = await renderToString(
      h(PactThread, { stage: "transfer", completed: true }),
    );
    expect(doneThread).not.toContain('aria-current="step"');

    const indicator = await renderToString(
      h(StageIndicator, { current: 2, total: 4, hasDivergence: true }),
    );
    expect(indicator).toContain('role="group"');
    expect(indicator).toContain("Etapa 2 / 4");
    expect(indicator).toContain("is-done");
    expect(indicator).toContain("is-contrast");
  });

  it("PACTProgress mantiene los 4 pasos accesibles y marca completados", async () => {
    const html = await renderToString(h(PACTProgress, { stage: "contrast" }));
    expect(html).toContain('data-testid="stepper"');
    expect(html.match(/<li\b/g)).toHaveLength(4);
    expect(html).toContain("Predicción");
    expect(html).toContain("Análisis");
    expect(html).toContain("Contraste");
    expect(html).toContain("Transferencia");
    expect(html).toContain('aria-current="step"');
  });
});

describe("PredictionForm.vue", () => {
  const exercise = mainExerciseFor("RANGE");
  const code = getExercise(exercise.exerciseId)?.code ?? "";

  it("renderiza el formulario vacío sin fabricar respuestas ni fugas de HTML en revisión previa", async () => {
    const html = await renderToString(
      h(PredictionForm, { exercise, code, testIdPrefix: "prediction" }),
    );
    expect(html).toContain('data-testid="prediction-output"');
    expect(html).toContain('data-testid="prediction-explanation"');
    expect(html).toContain('data-testid="prediction-submit"');
    expect(html).toContain("Sin registrar");
    expect(html).not.toContain('&lt;span class="muted"&gt;');
  });

  it("muestra la predicción bloqueada con datos reales y marca opcionales ausentes como Sin registrar", async () => {
    const prediction = freezePrediction(
      {
        expectedOutput: "2, 3, 4, 5",
        expectedVariables: {},
        expectedIterations: [],
        explanation: "Empieza en 2 y termina antes de 6.",
        confidence: 75,
      },
      now,
    );
    const html = await renderToString(
      h(PredictionForm, { exercise, code, prediction, testIdPrefix: "prediction" }),
    );
    expect(html).toContain('data-testid="prediction-locked"');
    expect(html).toContain("2, 3, 4, 5");
    expect(html).toContain("75/100");
    expect(html).toContain("Sin registrar");
  });

  it("omite variables e iteraciones cuando el ejercicio no las define", async () => {
    const condExercise = mainExerciseFor("CONDICIONALES");
    const condCode = getExercise(condExercise.exerciseId)?.code ?? "";
    const html = await renderToString(
      h(PredictionForm, { exercise: condExercise, code: condCode, testIdPrefix: "prediction" }),
    );
    expect(html).not.toContain('data-testid="prediction-variables-fieldset"');
    expect(html).not.toContain('data-testid="prediction-iterations-field"');
  });
});

describe("AnalysisSummary.vue", () => {
  const exercise = mainExerciseFor("RANGE");
  const code = getExercise(exercise.exerciseId)?.code ?? "";

  it("muestra estado previo a la ejecución y al analizar muestra Doble Trazo sin inventar iteraciones omitidas", async () => {
    const predictionNoIter = freezePrediction(
      { ...rangePrediction, expectedIterations: [] },
      now,
    );
    const preRunHtml = await renderToString(
      h(AnalysisSummary, {
        exerciseId: exercise.exerciseId,
        title: exercise.title,
        code,
        purpose: exercise.purpose,
        prediction: predictionNoIter,
        status: "ready",
      }),
    );
    expect(preRunHtml).toContain('data-testid="run-main"');
    expect(preRunHtml).toContain("Sin registrar");

    const analysis = analyzeResult(predictionNoIter, rangeMainResult, exercise, now);
    const postRunHtml = await renderToString(
      h(AnalysisSummary, {
        exerciseId: exercise.exerciseId,
        title: exercise.title,
        code,
        purpose: exercise.purpose,
        prediction: predictionNoIter,
        analysis,
        result: rangeMainResult,
        status: "success",
      }),
    );
    expect(postRunHtml).toContain("Los dos trazos se funden");
    expect(postRunHtml).toContain("La predicción coincide con la ejecución observada.");
    expect(postRunHtml).toContain("Sin predicción registrada");
    expect(postRunHtml).toContain("1, 2, 3, 4");
    expect(postRunHtml).toContain("Estado final observado:");
  });

  it("distingue un error real de ejecución en rojo y no afirma recuperación de sesión", async () => {
    const prediction = freezePrediction(rangePrediction, now);
    const failedResult: ExecutionResult = {
      success: false,
      output: "",
      snapshots: [],
      error: "ZeroDivisionError: division by zero",
      errorKind: "runtime",
      errorLine: 2,
      durationMs: 3,
    };
    const analysis = analyzeResult(prediction, failedResult, exercise, now);
    const html = await renderToString(
      h(AnalysisSummary, {
        exerciseId: exercise.exerciseId,
        title: exercise.title,
        code,
        purpose: exercise.purpose,
        prediction,
        analysis,
        result: failedResult,
        status: "error",
        engineError: "ZeroDivisionError: division by zero (línea 2).",
      }),
    );
    expect(html).toContain('data-testid="execution-error"');
    expect(html).toContain("No se pudo completar la ejecución en Python.");
    expect(html).toContain("ZeroDivisionError");
    expect(html).not.toContain("La comparación se recuperó de tu sesión");
  });

  it("muestra divergencia con trazabilidad de línea y reconstrucción tras recarga", async () => {
    const divergentPrediction = freezePrediction(
      {
        ...rangePrediction,
        expectedOutput: "2, 3, 4",
        expectedVariables: { numero: 4 },
        expectedIterations: [1, 2, 3],
      },
      now,
    );
    const analysis = analyzeResult(divergentPrediction, rangeMainResult, exercise, now);

    const divergenceHtml = await renderToString(
      h(AnalysisSummary, {
        exerciseId: exercise.exerciseId,
        title: exercise.title,
        code,
        purpose: exercise.purpose,
        prediction: divergentPrediction,
        analysis,
        result: rangeMainResult,
        status: "success",
      }),
    );
    expect(divergenceHtml).toContain("Los dos trazos se separan");
    expect(divergenceHtml).toContain("Ver línea 1");
    expect(divergenceHtml).toContain("Línea aproximada: 1");
    expect(divergenceHtml).toContain("Variable numero");

    const recoveredHtml = await renderToString(
      h(AnalysisSummary, {
        exerciseId: exercise.exerciseId,
        title: exercise.title,
        code,
        purpose: exercise.purpose,
        prediction: divergentPrediction,
        analysis,
        result: null,
        status: "ready",
      }),
    );
    expect(recoveredHtml).toContain("Reconstruir traza");
    expect(recoveredHtml).toContain("La comparación se recuperó de tu sesión.");
  });
});

describe("DiagnosticPanel.vue, TransferStage.vue y CompletionSummary.vue", () => {
  it("DiagnosticPanel integra EvidenceChip y DoubleTrace en las evidencias de contraste", async () => {
    const session = completedRangeSession();
    const html = await renderToString(
      h(DiagnosticPanel, {
        patternName: "Límites de range",
        hypotheses: [
          {
            id: "H-RANGE-01",
            title: "Límite inclusivo",
            description: "Cree que incluye el límite final.",
            expectedBehavior: "Incluye stop",
            limitations: ["Solo range()"],
          },
          {
            id: "H-RANGE-02",
            title: "Límite exclusivo",
            description: "Se detiene antes del límite final.",
            expectedBehavior: "Excluye stop",
            limitations: ["Solo range()"],
          },
        ],
        selection: { action: "sufficient", reason: "Resuelto" },
        microtest: null,
        contrast: session.contrast,
        canComplete: true,
        engineStatus: "ready",
      }),
    );
    expect(html).toContain('data-testid="contrast-sufficient"');
    expect(html).toContain("contradicha");
    expect(html).toContain("apoyada");
    expect(html).toContain("Predicción");
    expect(html).toContain("Ejecución real");
  });

  it("TransferStage renderiza Doble Trazo tras ejecutar la transferencia", async () => {
    const transferExercise = transferExerciseFor("RANGE");
    const transferCode = getExercise(transferExercise.exerciseId)?.code ?? "";
    const prediction = freezePrediction(rangeTransferPrediction, now);
    const analysis = analyzeResult(prediction, rangeTransferResult, transferExercise, now);

    const html = await renderToString(
      h(TransferStage, {
        exercise: transferExercise,
        code: transferCode,
        prediction,
        analysis,
        result: rangeTransferResult,
        status: "success",
      }),
    );
    expect(html).toContain('data-testid="transfer-output"');
    expect(html).toContain("Predicción y ejecución coinciden");
    expect(html).toContain("5, 6, 7, 8");

    const failedTransfer: ExecutionResult = {
      success: false,
      output: "",
      snapshots: [],
      error: "NameError: name 'x' is not defined",
      errorKind: "runtime",
      errorLine: 1,
      durationMs: 2,
    };
    const failedAnalysis = analyzeResult(prediction, failedTransfer, transferExercise, now);
    const failedHtml = await renderToString(
      h(TransferStage, {
        exercise: transferExercise,
        code: transferCode,
        prediction,
        analysis: failedAnalysis,
        result: failedTransfer,
        status: "error",
        engineError: "NameError: name 'x' is not defined (línea 1).",
      }),
    );
    expect(failedHtml).toContain('data-testid="transfer-execution-error"');
    expect(failedHtml).toContain("No se pudo completar la ejecución de transferencia.");
  });

  it("CompletionSummary no fabrica 'no coincidió' cuando falta el análisis de transferencia", async () => {
    const incomplete = createPactSession({ patternId: "RANGE", now });
    const incompleteSummary = buildSessionSummary(incomplete);
    const incompleteHtml = await renderToString(
      h(CompletionSummary, {
        summary: incompleteSummary,
        exportJson: null,
        sessionId: incomplete.sessionId,
      }),
    );
    expect(incompleteHtml).toContain("sin ejecutar");
    expect(incompleteHtml).not.toContain("no coincidió");

    const completed = completedRangeSession();
    const completedSummary = buildSessionSummary(completed);
    const completedHtml = await renderToString(
      h(CompletionSummary, {
        summary: completedSummary,
        exportJson: "{}",
        sessionId: completed.sessionId,
      }),
    );
    expect(completedHtml).toContain("coincidió");
    expect(completedHtml).toContain("Doble Trazo · ejercicio principal");
    expect(completedHtml).toContain("Apoyadas: H-RANGE-02");
    expect(completedHtml).toContain('data-testid="summary-main-explanation"');
    expect(completedHtml).toContain("El límite superior 6 no se incluye");
    expect(completedHtml).toContain('data-testid="summary-transfer-prediction"');
    expect(completedHtml).toContain("Predijiste: 5, 6, 7, 8");
    expect(completedHtml).toContain('data-testid="summary-transfer-explanation"');
    expect(completedHtml).toContain("range(5, 9) termina antes de 9");
    expect(completedHtml).toContain("Predicción de transferencia y ejecución real");
    expect(completedHtml).toContain("Página 5");
  });
});
