import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import TraceTable from "../../src/components/trace/TraceTable.vue";
import type { TraceSnapshot } from "../../src/domain/types";

const snapshots: TraceSnapshot[] = [
  {
    sequence: 0,
    line: 0,
    event: "call",
    before: {},
    function: "<module>",
    callType: "program",
    depth: 0,
    callId: 1,
    scope: "module",
  },
  {
    sequence: 1,
    line: 1,
    event: "line",
    before: { numero: 2 },
    after: { numero: 2 },
    function: "<module>",
    depth: 0,
    callId: 1,
    scope: "module",
  },
];

describe("TraceTable: semántica de fila actual", () => {
  it("usa aria-current en la fila actual, no aria-selected", async () => {
    const html = await renderToString(
      h(TraceTable, { snapshots, code: "for numero in range(2, 4):\n    print(numero)" }),
    );

    expect(html).toContain('aria-current="step"');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain("aria-selected");
    expect(html).toContain('role="region"');
    expect(html).toContain("Tabla de seguimiento de ejecución");
  });

  it("mantiene una alternativa de teclado para recorrer los pasos", async () => {
    const html = await renderToString(
      h(TraceTable, { snapshots, code: "for numero in range(2, 4):\n    print(numero)" }),
    );

    expect(html).toContain('aria-label="Seleccionar paso de ejecución"');
    expect(html).toContain("Ir a un paso");
    expect(html).toContain("Enter");
    expect(html).toContain("Espacio");
    expect(html).toContain('aria-live="polite"');
  });
});
