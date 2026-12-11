import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import PythonEditor from "../../src/components/PythonEditor.vue";

describe("PythonEditor · contratos actuales", () => {
  it("conserva el textarea, su valor, su nombre accesible y la ayuda de teclado", async () => {
    const html = await renderToString(h(PythonEditor, {
      modelValue: 'print("hola")',
      label: "Tu código Python",
    }));
    expect(html).toContain('data-testid="python-editor"');
    expect(html).toContain('aria-label="Tu código Python"');
    expect(html).toContain('rows="6"');
    expect(html).toContain('print(&quot;hola&quot;)');
    expect(html).toContain("Ctrl+Enter ejecuta");
  });

  it("mantiene el textarea deshabilitado cuando se pide", async () => {
    const html = await renderToString(h(PythonEditor, {
      modelValue: "",
      label: "Código",
      disabled: true,
      rows: 10,
    }));
    expect(html).toContain('disabled');
    expect(html).toContain('rows="10"');
  });
});
