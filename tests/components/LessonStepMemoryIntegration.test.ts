import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import LessonStep from "../../src/components/lesson/LessonStep.vue";
import { lesson01 } from "../../src/content/lessons/0.1";
import type { LessonDefinition } from "../../src/content/lessons";
import type { ExecutionResult, TraceSnapshot } from "../../src/domain/types";
import { parseEngineJson } from "../../src/domain/parseTrace";

if (typeof window === "undefined") {
  (globalThis as unknown as { window: typeof globalThis }).window = globalThis;
}

// Fixture REAL generado por src/python/tracer.py
const traceEdadJson = JSON.stringify({
  output: "17\n",
  snapshots: [
    {
      line: 0,
      event: "call",
      callType: "program",
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      before: {},
      sequence: 0,
    },
    {
      line: 1,
      event: "line",
      before: {},
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 1,
      after: { edad: 16 },
    },
    {
      line: 2,
      event: "line",
      before: { edad: 16 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 2,
      after: { edad: 17 },
    },
    {
      line: 3,
      event: "line",
      before: { edad: 17 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 3,
      after: { edad: 17 },
    },
    {
      line: 3,
      event: "return",
      before: { edad: 17 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 4,
    },
  ],
  error: null,
  pythonMs: 0.366,
});

const traceEdad = parseEngineJson(traceEdadJson).snapshots;

const memoryLessonDef: LessonDefinition = {
  id: "test.memory",
  level: 1,
  order: 1,
  title: "Lección de variables",
  concept: "Variables y asignación",
  prerequisites: [],
  discover: { idea: "Guardar valores", analogy: "Una caja" },
  observe: {
    code: "edad = 16\nedad = 17\nprint(edad)",
    focusLines: [1, 2],
    annotations: [],
  },
  predict: {
    question: "¿Qué imprimirá?",
    options: [{ label: "17", value: "17", isUncertain: false }],
    allowCustom: false,
  },
  execute: {
    visualization: "memory",
    visualizationConfig: {
      focusVariables: ["edad"],
      showHistory: true,
      mode: "guided",
    },
    autoPlay: false,
  },
  understand: { explanation: "Explicación", technicalTerms: [] },
  experiment: { suggestions: [], editableLines: [1, 2] },
  check: {
    task: "Escribe edad = 20",
    starterCode: "edad = 20",
    validation: "output-exact",
    validationConfig: { expectedOutput: "20" },
    successMessage: "¡Correcto!",
  },
};

function createExecutionResult(snapshots: readonly TraceSnapshot[], output = ""): ExecutionResult {
  return {
    success: true,
    output,
    snapshots: [...snapshots],
    durationMs: 10,
  };
}

interface LessonStepApi {
  currentStep: { value: number };
  stepActiveLine: { value: number };
  selectedVariable: { value: string | null };
  effectiveVisualization: { value: string };
  handleStepForward: () => void;
  handleStepBack: () => void;
  handleJumpTo: (step: number) => void;
  handleMemoryStepJump: (seq: number) => void;
  handleVariableSelect: (name: string) => void;
  findIndexForSequence: (seq: number, snaps: readonly TraceSnapshot[]) => number;
}

async function renderStep(props: Record<string, unknown>): Promise<{ html: string; api: LessonStepApi }> {
  let api: LessonStepApi | null = null;
  const html = await renderToString(
    h(LessonStep, {
      ...props,
      onInit: (exposedApi: Record<string, unknown>) => {
        api = exposedApi as unknown as LessonStepApi;
      },
    }),
  );
  return { html, api: api! };
}

describe("Integración LessonStep con VariableMemoryView (Fase 2)", () => {
  // 1. La visualización de consola continúa funcionando por defecto
  it("1. la visualización de consola continúa funcionando por defecto en lecciones sin memory", async () => {
    const { html } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: lesson01,
      prediction: "Hola mundo",
      executionResult: createExecutionResult([], "Hola mundo\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: 'print("Hola mundo")',
      checkCode: 'print("Mi nombre es ___")',
      checkPassed: false,
    });

    // Debe renderizar la consola y NO la vista de memoria
    expect(html).toContain("console-view");
    expect(html).toContain("Hola mundo");
    expect(html).not.toContain("variable-memory-view");
  });

  // 2. Una configuración de memoria activa VariableMemoryView
  it("2. una configuración de memoria activa VariableMemoryView en la fase execute", async () => {
    const { html } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    expect(html).toContain("variable-memory-view");
    expect(html).toContain("Memoria de variables");
    // Al haber múltiples snapshots, debe incluir ExecutionControls
    expect(html).toContain("execution-controls");
  });

  // 3. Los snapshots reales llegan al componente
  it("3. los snapshots reales llegan correctamente a VariableMemoryView", async () => {
    const { html } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    // El componente debe reflejar la variable real "edad"
    expect(html).toContain("var-card-edad");
    expect(html).toContain("edad");
  });

  // 4. Avanzar un paso actualiza la memoria visual
  it("4. avanzar un paso actualiza el índice de paso y la memoria visual", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    expect(api.currentStep.value).toBe(0);
    // Avanzar a paso 1 (línea 1: edad = 16)
    api.handleStepForward();
    expect(api.currentStep.value).toBe(1);
    expect(api.stepActiveLine.value).toBe(1);

    // Avanzar a paso 2 (línea 2: edad = 17)
    api.handleStepForward();
    expect(api.currentStep.value).toBe(2);
    expect(api.stepActiveLine.value).toBe(2);
  });

  // 5. Retroceder un paso restaura el estado anterior
  it("5. retroceder un paso restaura el estado y la línea anterior", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    api.handleStepForward(); // paso 1
    api.handleStepForward(); // paso 2
    expect(api.currentStep.value).toBe(2);

    api.handleStepBack(); // vuelve a paso 1
    expect(api.currentStep.value).toBe(1);
    expect(api.stepActiveLine.value).toBe(1);
  });

  // 6. La línea activa permanece sincronizada con el paso actual
  it("6. la línea activa permanece sincronizada bidireccionalmente con el snapshot", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    // Salto directo a paso 3 (print(edad), línea 3)
    api.handleJumpTo(3);
    expect(api.currentStep.value).toBe(3);
    expect(api.stepActiveLine.value).toBe(3);

    // Salto directo a paso 1 (edad = 16, línea 1)
    api.handleJumpTo(1);
    expect(api.currentStep.value).toBe(1);
    expect(api.stepActiveLine.value).toBe(1);
  });

  // 7. Pulsar un elemento del historial navega al snapshot correcto
  it("7. pulsar un elemento del historial en VariableMemoryView navega al snapshot correcto", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    // En el paso 3, el usuario pulsa en el historial el valor inicial (sequence 1)
    api.handleJumpTo(3);
    expect(api.currentStep.value).toBe(3);

    api.handleMemoryStepJump(1);
    expect(api.currentStep.value).toBe(1);
    expect(api.stepActiveLine.value).toBe(1);
  });

  // 8. La traducción de sequence a índice funciona incluso cuando los valores no coinciden
  it("8. la traducción de sequence a índice no asume coincidencia 1:1", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult([], ""),
      isRunning: false,
      activeLine: 1,
      experimentCode: "",
      checkCode: "",
      checkPassed: false,
    });

    // Snapshots con numeración de secuencia no contigua
    const sparseSnapshots = [
      { sequence: 100, line: 1, event: "call", before: {} },
      { sequence: 250, line: 2, event: "line", before: {} },
      { sequence: 999, line: 3, event: "return", before: {} },
    ] as unknown as TraceSnapshot[];

    // sequence 250 está en el índice 1, NO en el índice 250
    expect(api.findIndexForSequence(250, sparseSnapshots)).toBe(1);
    // sequence 999 está en el índice 2
    expect(api.findIndexForSequence(999, sparseSnapshots)).toBe(2);
    // sequence 100 está en el índice 0
    expect(api.findIndexForSequence(100, sparseSnapshots)).toBe(0);
    // sequence intermedio 500 debe devolver el más cercano previo (índice 1, sequence 250)
    expect(api.findIndexForSequence(500, sparseSnapshots)).toBe(1);
  });

  // 9. focusVariables y showHistory se respetan
  it("9. focusVariables y showHistory se transmiten y respetan en VariableMemoryView", async () => {
    const customConfigLesson: LessonDefinition = {
      ...memoryLessonDef,
      execute: {
        visualization: "memory",
        visualizationConfig: {
          focusVariables: ["edad"],
          showHistory: false,
          mode: "guided",
        },
        autoPlay: false,
      },
    };

    const { html } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: customConfigLesson,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: customConfigLesson.observe.code,
      checkCode: customConfigLesson.check.starterCode,
      checkPassed: false,
    });

    // Debe mostrar edad pero NO la sección de trayectoria porque showHistory es false
    expect(html).toContain("var-card-edad");
    expect(html).not.toContain("Trayectoria:");
  });

  // 10. Las lecciones existentes conservan su comportamiento
  it("10. las lecciones existentes (0.1) conservan su comportamiento íntegro sin regresiones", async () => {
    const { html } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: lesson01,
      prediction: "Hola mundo",
      executionResult: createExecutionResult([], "Hola mundo\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: lesson01.observe.code,
      checkCode: lesson01.check.starterCode,
      checkPassed: false,
    });

    expect(html).toContain("Hola mundo");
    expect(html).toContain("console-view");
    expect(html).not.toContain("variable-memory-view");
  });

  // Test adicional de variableSelect
  it("conecta variableSelect con la indicación en CodeWindow sin alterar la línea activa", async () => {
    const { api } = await renderStep({
      phase: "execute",
      isActive: true,
      isCompleted: false,
      lesson: memoryLessonDef,
      prediction: "17",
      executionResult: createExecutionResult(traceEdad, "17\n"),
      isRunning: false,
      activeLine: 1,
      experimentCode: memoryLessonDef.observe.code,
      checkCode: memoryLessonDef.check.starterCode,
      checkPassed: false,
    });

    expect(api.selectedVariable.value).toBeNull();
    api.handleVariableSelect("edad");
    expect(api.selectedVariable.value).toBe("edad");

    // No debe alterar la línea activa
    expect(api.stepActiveLine.value).toBe(1);

    // Deseleccionar al volver a pulsar
    api.handleVariableSelect("edad");
    expect(api.selectedVariable.value).toBeNull();
  });
});
