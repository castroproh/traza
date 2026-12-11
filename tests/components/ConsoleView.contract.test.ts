import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import ConsoleView from "../../src/components/core/ConsoleView.vue";

const props = {
  output: "",
  snapshots: [],
  activeLine: 0,
  isRunning: false,
  animationSpeed: 500,
};

describe("ConsoleView · contratos actuales", () => {
  it("conserva la región y las clases estables del estado vacío", async () => {
    const html = await renderToString(h(ConsoleView, props));
    expect(html).toContain('class="console-view"');
    expect(html).toContain('role="region"');
    expect(html).toContain('class="console-header"');
    expect(html).toContain('class="console-content"');
    expect(html).toContain('class="console-empty"');
    expect(html).toContain('data-testid="console-output"');
    expect(html).toContain("Consola");
    expect(html).toContain("La salida aparecerá aquí al ejecutar el programa");
  });

  it("no inventa salida cuando todavía no se ejecutó", async () => {
    const html = await renderToString(h(ConsoleView, props));
    expect(html).toContain('class="console-content"');
    expect(html).not.toContain("Hola mundo");
  });
});
