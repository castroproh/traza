import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import VariableMemoryView from "../../src/components/trace/VariableMemoryView.vue";
import { parseEngineJson } from "../../src/domain/parseTrace";
import functionsAndConditionsFixture from "../fixtures/demo-functions-cond.cpython.json";

// Fixture REAL generado por src/python/tracer.py para:
// edad = 16
// edad = 17
// print(edad)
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

// Fixture REAL generado por src/python/tracer.py para múltiples variables y tipos:
// x = 10
// y = "hola"
// activo = True
// x = 25
const traceMultiJson = JSON.stringify({
  output: "",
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
      after: { x: 10 },
    },
    {
      line: 2,
      event: "line",
      before: { x: 10 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 2,
      after: { x: 10, y: "hola" },
    },
    {
      line: 3,
      event: "line",
      before: { x: 10, y: "hola" },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 3,
      after: { x: 10, y: "hola", activo: true },
    },
    {
      line: 4,
      event: "line",
      before: { x: 10, y: "hola", activo: true },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 4,
      after: { x: 25, y: "hola", activo: true },
    },
    {
      line: 4,
      event: "return",
      before: { x: 25, y: "hola", activo: true },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 5,
    },
  ],
  error: null,
  pythonMs: 0.088,
});

const traceMulti = parseEngineJson(traceMultiJson).snapshots;

// Fixture REAL para variedad de tipos Python
const traceTypesJson = JSON.stringify({
  output: "",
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
      after: {
        i: 42,
        f: 3.14,
        s: "texto",
        b: true,
        n: null,
        lst: [1, 2],
        dct: { k: "v" },
      },
    },
  ],
  error: null,
  pythonMs: 0.477,
});

const traceTypes = parseEngineJson(traceTypesJson).snapshots;

// Fixture REAL de funciones y globales (CPython 3.13)
const traceFn = parseEngineJson(JSON.stringify(functionsAndConditionsFixture)).snapshots;

describe("VariableMemoryView.vue", () => {
  // 1. Memoria vacía
  it("1. muestra el estado de memoria vacía al inicio o sin snapshots", async () => {
    const htmlEmptySnapshots = await renderToString(
      h(VariableMemoryView, { snapshots: [], currentStep: 0 }),
    );
    expect(htmlEmptySnapshots).toContain("Memoria vacía");
    expect(htmlEmptySnapshots).toContain("0 activas");
    expect(htmlEmptySnapshots).toContain("No hay datos de ejecución disponibles.");

    // En paso 0 (call) de un programa donde todavía no se ha creado ninguna variable:
    const htmlStepZero = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 0 }),
    );
    expect(htmlStepZero).toContain("Memoria vacía");
    expect(htmlStepZero).toContain("El programa está iniciando. La memoria está vacía.");
    expect(htmlStepZero).toContain("0 activas");
  });

  // 2. Nacimiento de variable
  it("2. visualiza el nacimiento de una variable (CREATED)", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 1 }),
    );
    expect(html).toContain("status-created");
    expect(html).toContain("edad");
    expect(html).toContain("16");
    expect(html).toContain("Nace");
    expect(html).toContain("Python creó la variable edad con el valor 16.");
    expect(html).toContain("1 activas");
  });

  // 3. Modificación de valor
  it("3. visualiza la modificación de valor (UPDATED) mostrando valor previo y nuevo", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 2 }),
    );
    expect(html).toContain("status-updated");
    expect(html).toContain("Cambia");
    expect(html).toContain("16");
    expect(html).toContain("17");
    expect(html).toContain("val-prev");
    expect(html).toContain("val-new");
    expect(html).toContain("Python sustituyó el valor anterior de edad por 17.");
  });

  // 4. Valor sin cambios
  it("4. visualiza el estado en reposo/conservado (IDLE) sin afirmar que fue leída", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 3 }),
    );
    expect(html).toContain("status-idle");
    expect(html).toContain("Conserva");
    expect(html).toContain("17");
    // Verificación estricta: NO debe afirmar "Python leyó"
    expect(html).not.toContain("Python leyó");
    expect(html).toContain("El valor de edad sigue siendo 17.");
  });

  // 5. Historial acumulado
  it("5. registra el historial acumulado con los sequence reales del tracer", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 3, showHistory: true }),
    );
    expect(html).toContain("Trayectoria:");
    expect(html).toContain("history-track");
    // En el paso 3, edad tiene trayectoria con 16 y 17
    expect(html).toContain("16");
    expect(html).toContain("17");
    expect(html).toContain("is-current");
  });

  // 6. Cambio de currentStep
  it("6. reacciona correctamente al avance secuencial de currentStep", async () => {
    const step1 = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 1 }),
    );
    expect(step1).toContain("paso 2"); // sequence 1 es el segundo paso
    expect(step1).toContain("status-created");

    const step2 = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 2 }),
    );
    expect(step2).toContain("paso 3");
    expect(step2).toContain("status-updated");

    const step4 = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 4 }),
    );
    expect(step4).toContain("paso 5");
    expect(step4).toContain("status-idle");
  });

  // 7. Variables múltiples
  it("7. gestiona múltiples variables simultáneas con sus respectivos estados", async () => {
    // Paso 4: x se actualiza a 25, y sigue en "hola", activo sigue en true
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceMulti, currentStep: 4 }),
    );
    expect(html).toContain("3 activas");
    expect(html).toContain("var-card-x");
    expect(html).toContain("var-card-y");
    expect(html).toContain("var-card-activo");

    // x debe estar en status-updated
    expect(html).toContain('data-testid="var-card-x" data-status="UPDATED"');
    // y debe estar en status-idle
    expect(html).toContain('data-testid="var-card-y" data-status="IDLE"');
    // activo debe estar en status-idle
    expect(html).toContain('data-testid="var-card-activo" data-status="IDLE"');
    expect(html).toContain("Python sustituyó el valor anterior de x por 25.");
  });

  // 8. Variables inexistentes (UNBORN)
  it("8. clasifica como UNBORN a variables no creadas todavía", async () => {
    // En modo guided, si se pide 'futura' que nunca existió o aún no nació:
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: traceEdad,
        currentStep: 1,
        mode: "guided",
        focusVariables: ["edad", "futura"],
      }),
    );
    expect(html).toContain("var-card-futura");
    expect(html).toContain("status-unborn");
    expect(html).toContain("Aún no creada");
  });

  // 9. Valores de distintos tipos
  it("9. identifica y formatea con precisión los distintos tipos de datos Python", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceTypes, currentStep: 1 }),
    );
    // int
    expect(html).toContain('data-type="int"');
    expect(html).toContain("42");
    // float
    expect(html).toContain('data-type="float"');
    expect(html).toContain("3.14");
    // str
    expect(html).toContain('data-type="str"');
    expect(html).toContain("&#39;texto&#39;");
    // bool
    expect(html).toContain('data-type="bool"');
    expect(html).toContain("True");
    // NoneType
    expect(html).toContain('data-type="NoneType"');
    expect(html).toContain("None");
    // list
    expect(html).toContain('data-type="list"');
    expect(html).toContain("[1, 2]");
    // dict
    expect(html).toContain('data-type="dict"');
    expect(html).toContain("{&#39;k&#39;: &#39;v&#39;}");
  });

  // 10. Eventos `call` y `return` del motor.
  it("10. maneja adecuadamente los eventos call y return sin perder el estado", async () => {
    // Evento call (inicio)
    const callHtml = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 0 }),
    );
    expect(callHtml).toContain("El programa está iniciando. La memoria está vacía.");

    // `return` conserva el valor final observado.
    const returnHtml = await renderToString(
      h(VariableMemoryView, { snapshots: traceEdad, currentStep: 4 }),
    );
    expect(returnHtml).toContain("Fin de la ejecución. La memoria conserva el último estado observado.");
    expect(returnHtml).toContain("17");
  });

  // 11. Ámbitos de función y variables globales
  it("11. separa variables locales y globales sin mezclarlas dentro de funciones", async () => {
    // Paso 4 en la traza de funciones: dentro de clasificar()
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceFn, currentStep: 4 }),
    );
    // Debe mostrar la sección de variables locales
    expect(html).toContain("Variables locales · clasificar()");
    expect(html).toContain("var-card-edad");
    expect(html).toContain("20");

    // Debe mostrar la sección de variables globales
    expect(html).toContain("Variables globales (módulo)");
    expect(html).toContain("var-card-global-clasificar");
  });

  // 12. Modo guided
  it("12. en modo guided filtra exactamente las variables indicadas", async () => {
    // En traceMulti hay x, y, activo. Pedimos solo y:
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: traceMulti,
        currentStep: 4,
        mode: "guided",
        focusVariables: ["y"],
      }),
    );
    expect(html).toContain("var-card-y");
    expect(html).not.toContain("var-card-x");
    expect(html).not.toContain("var-card-activo");
  });

  // 13. Modo auto
  it("13. en modo auto incluye todas las variables nacidas hasta el paso actual", async () => {
    // En paso 2 de traceMulti, x e y ya nacieron, pero activo aún no
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: traceMulti, currentStep: 2, mode: "auto" }),
    );
    expect(html).toContain("var-card-x");
    expect(html).toContain("var-card-y");
    expect(html).not.toContain("var-card-activo");
  });

  // 14. Emisión de variableSelect
  it("14. emite variableSelect al seleccionar una variable", async () => {
    let selectedEmitted: string | null = null;
    let api: { selectVariable: (name: string) => void; selectedVariable: { value: string | null } } | null = null;

    await renderToString(
      h(VariableMemoryView, {
        snapshots: traceEdad,
        currentStep: 1,
        mode: "auto",
        onInit: (exposed) => {
          api = exposed;
        },
        onVariableSelect: (name) => {
          selectedEmitted = name;
        },
      }),
    );

    expect(api).not.toBeNull();
    expect(api!.selectedVariable.value).toBeNull();
    api!.selectVariable("edad");
    expect(selectedEmitted).toBe("edad");
    expect(api!.selectedVariable.value).toBe("edad");

    // Volver a pulsar deselecciona
    api!.selectVariable("edad");
    expect(api!.selectedVariable.value).toBeNull();
  });

  // 15. Emisión de stepJump
  it("15. emite stepJump con el sequence real del snapshot", async () => {
    let jumpEmitted: number | null = null;
    let api: { handleStepJump: (seq: number) => void } | null = null;

    await renderToString(
      h(VariableMemoryView, {
        snapshots: traceEdad,
        currentStep: 2,
        mode: "auto",
        onInit: (exposed) => {
          api = exposed;
        },
        onStepJump: (seq) => {
          jumpEmitted = seq;
        },
      }),
    );

    expect(api).not.toBeNull();
    api!.handleStepJump(1);
    expect(jumpEmitted).toBe(1);

    api!.handleStepJump(3);
    expect(jumpEmitted).toBe(3);
  });
});
