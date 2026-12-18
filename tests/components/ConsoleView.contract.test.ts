import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import ConsoleView from "../../src/components/console/ConsoleView.vue";

const baseProps = {
  output: "",
  snapshots: [],
  activeLine: 0,
  isRunning: false,
  animationSpeed: 500,
};

async function render(overrides: Record<string, unknown> = {}): Promise<string> {
  return renderToString(h(ConsoleView, { ...baseProps, ...overrides }));
}

describe("ConsoleView · contratos actuales", () => {
  it("conserva la región y las clases estables del estado vacío", async () => {
    const html = await render();
    expect(html).toContain('class="console-view"');
    expect(html).toContain('role="region"');
    expect(html).toContain('class="console-header"');
    expect(html).toContain('class="console-empty"');
    expect(html).toContain('data-testid="console-output"');
    expect(html).toContain("Consola");
    expect(html).toContain("La salida aparecerá aquí al ejecutar el programa.");
    expect(html).toContain("Sin ejecutar");
  });

  it("no inventa salida cuando todavía no se ejecutó", async () => {
    const html = await render();
    expect(html).not.toContain('class="console-content"');
    expect(html).not.toContain("Hola mundo");
  });
});

describe("ConsoleView · estados y accesibilidad", () => {
  it("muestra la salida completa en success y conserva .console-content", async () => {
    const html = await render({ output: "Hola mundo\n", status: "success" });
    expect(html).toContain('class="console-content"');
    expect(html).toContain("Hola mundo");
    expect(html).not.toContain('class="console-empty"');
    expect(html).toContain("Completado");
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Salida del programa"');
    expect(html).toContain("Ejecución completada.");
  });

  it("explica una ejecución sin salida en lugar de dejarla vacía", async () => {
    const html = await render({ output: "", status: "success" });
    expect(html).toContain("El programa terminó sin imprimir nada.");
    expect(html).toContain("Completado");
  });

  it("distingue el error sin salida y anuncia el estado", async () => {
    const html = await render({ output: "", status: "error" });
    expect(html).toContain("El programa se detuvo antes de imprimir.");
    expect(html).toContain("Con error");
    expect(html).toContain("La ejecución terminó con error.");
  });

  it("distingue una cancelación y anuncia que se puede volver a intentar", async () => {
    const html = await render({ output: "", status: "cancelled" });
    expect(html).toContain("La ejecución se canceló antes de mostrar la salida.");
    expect(html).toContain("Cancelada");
    expect(html).toContain("Puedes volver a ejecutar el programa.");
    expect(html).toContain("La ejecución se canceló.");
  });

  it("muestra el estado running sin inyectar texto en la salida", async () => {
    const html = await render({ output: "", isRunning: true });
    expect(html).toContain("Ejecutando en tu navegador…");
    expect(html).toContain("Ejecutando");
    expect(html).toContain("Ejecutando en tu navegador.");
    expect(html).not.toContain("▸ Ejecutando...");
  });

  it("deduce success si un consumidor antiguo no pasa status", async () => {
    const html = await render({ output: "42\n" });
    expect(html).toContain("Completado");
    expect(html).toContain("42");
  });

  it("no conserva animación de typing, cursor ni CSS después de </style>", () => {
    const source = readFileSync(
      new URL("../../src/components/console/ConsoleView.vue", import.meta.url),
      "utf8",
    );
    expect(source).not.toContain("animatedOutput");
    expect(source).not.toContain("showCursor");
    expect(source).not.toContain("class=\"cursor\"");
    expect(source.trimEnd().endsWith("</style>")).toBe(true);
  });
});
