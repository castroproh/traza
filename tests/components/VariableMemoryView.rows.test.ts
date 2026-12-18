import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import VariableMemoryView from "../../src/components/trace/VariableMemoryView.vue";
import { parseEngineJson } from "../../src/domain/parseTrace";

// Traza mínima con una variable que nace en la línea 1 y otra en la línea 2.
const traceJson = JSON.stringify({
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
      after: { a: 1 },
    },
    {
      line: 2,
      event: "line",
      before: { a: 1 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 2,
      after: { a: 1, b: 2 },
    },
    {
      line: 3,
      event: "line",
      before: { a: 1, b: 2 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 3,
      after: { a: 5, b: 2 },
    },
    {
      line: 3,
      event: "return",
      before: { a: 5, b: 2 },
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      sequence: 4,
    },
  ],
  error: null,
  pythonMs: 0.1,
});

const trace = parseEngineJson(traceJson).snapshots;

describe("VariableMemoryView · variante rows del laboratorio", () => {
  it("mantiene la cuadrícula de tarjetas por defecto", async () => {
    const html = await renderToString(
      h(VariableMemoryView, { snapshots: trace, currentStep: 1 }),
    );
    expect(html).toContain("cards-grid");
    expect(html).toContain("var-card-a");
    expect(html).not.toContain("var-row-list");
    expect(html).toContain("Memoria de variables");
  });

  it("no inventa variables no nacidas sin includeUnborn", async () => {
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: trace,
        currentStep: 1,
        variant: "rows",
      }),
    );
    expect(html).toContain("var-card-a");
    expect(html).not.toContain("var-card-b");
    expect(html).toContain("is-rows");
  });

  it("registra variables no nacidas con includeUnborn y variant rows", async () => {
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: trace,
        currentStep: 1,
        variant: "rows",
        includeUnborn: true,
        title: "Registro de variables",
      }),
    );
    expect(html).toContain("is-rows");
    expect(html).toContain("var-row-list");
    expect(html).toContain('aria-label="Registro de variables"');
    expect(html).toContain("Registro de variables");
    expect(html).toContain("var-card-a");
    expect(html).toContain("var-card-b");
    expect(html).toContain('data-status="UNBORN"');
    expect(html).toContain("Aún no creada");
    expect(html).toContain("Variable b, tipo —, valor sin valor");
    expect(html).not.toContain("cards-grid");
    expect(html).not.toContain("Memoria vacía");
  });

  it("describe el cambio de valor en la etiqueta accesible de la fila", async () => {
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: trace,
        currentStep: 3,
        variant: "rows",
        includeUnborn: true,
      }),
    );
    expect(html).toContain(
      "Variable a, tipo int, valor 1 a 5, estado Cambia",
    );
    expect(html).toContain("aria-pressed=\"false\"");
    expect(html).toContain("Cambia");
    expect(html).toContain("val-prev");
    expect(html).toContain("val-new");
  });

  it("conserva una región de estado para anunciar la selección", async () => {
    const html = await renderToString(
      h(VariableMemoryView, {
        snapshots: trace,
        currentStep: 3,
        variant: "rows",
        includeUnborn: true,
      }),
    );
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
  });
});
