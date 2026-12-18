import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import PythonEditor from "../../src/components/editor/PythonEditor.vue";

describe("PythonEditor · contratos actuales", () => {
  it("conserva el textarea, su valor, su nombre accesible y la ayuda de teclado", async () => {
    const html = await renderToString(
      h(PythonEditor, {
        modelValue: 'print("hola")',
        label: "Tu código Python",
      }),
    );
    expect(html).toContain('data-testid="python-editor"');
    expect(html).toContain('aria-label="Tu código Python"');
    expect(html).toContain('wrap="off"');
    expect(html).toContain('rows="6"');
    expect(html).toContain('print(&quot;hola&quot;)');
    expect(html).toContain("Ctrl+Enter ejecuta");
  });

  it("mantiene el textarea deshabilitado cuando se pide", async () => {
    const html = await renderToString(
      h(PythonEditor, {
        modelValue: "",
        label: "Código",
        disabled: true,
        rows: 10,
      }),
    );
    expect(html).toContain("disabled");
    expect(html).toContain('rows="10"');
  });
});

describe("PythonEditor · línea activa", () => {
  it("no muestra marca cuando activeLine es 0", async () => {
    const html = await renderToString(
      h(PythonEditor, { modelValue: "a = 1", label: "Código" }),
    );
    expect(html).not.toContain('data-testid="editor-active-line"');
    expect(html).not.toContain("is-active");
    expect(html).not.toContain("aria-describedby");
  });

  it("marca la línea del paso sin modificar el código", async () => {
    const code = "total = 0\ntotal = total + 1\nprint(total)";
    const html = await renderToString(
      h(PythonEditor, {
        modelValue: code,
        label: "Código",
        activeLine: 3,
      }),
    );
    expect(html).toContain('data-testid="editor-active-line"');
    expect(html).toContain("Línea activa del recorrido: 3");
    expect(html).toContain("aria-describedby");
    expect(html).toContain("is-active");
    expect(html).toContain("print(total)");
  });

  it("conserva el atajo Ctrl/Cmd+Enter en el template", () => {
    const source = readFileSync(
      new URL("../../src/components/editor/PythonEditor.vue", import.meta.url),
      "utf8",
    );
    expect(source).toContain("@keydown.ctrl.enter.prevent=\"emit('run')\"");
    expect(source).toContain("@keydown.meta.enter.prevent=\"emit('run')\"");
    expect(source).not.toContain("editor-run-btn");
  });
});
