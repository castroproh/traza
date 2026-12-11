import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import ExecutionControls from "../../src/components/core/ExecutionControls.vue";

const props = {
  totalSteps: 5,
  currentStep: 2,
  isPlaying: false,
  canStepBack: true,
  canStepForward: true,
  speed: 500,
};

describe("ExecutionControls · contratos actuales", () => {
  it("conserva el grupo y todos los test ids de reproducción", async () => {
    const html = await renderToString(h(ExecutionControls, props));
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Controles de ejecución"');
    for (const id of [
      "execution-controls",
      "execution-play",
      "execution-prev",
      "execution-next",
      "execution-slider",
      "execution-position",
      "execution-speed",
    ]) {
      expect(html).toContain(`data-testid="${id}"`);
    }
  });

  it("conserva etiquetas, límites y las cinco velocidades", async () => {
    const html = await renderToString(h(ExecutionControls, props));
    expect(html).toContain('aria-label="Reproducir"');
    expect(html).toContain('aria-label="Paso anterior"');
    expect(html).toContain('aria-label="Paso siguiente"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="4"');
    expect(html).toContain('aria-valuenow="2"');
    expect(html).toContain("Paso 3 de 5");
    expect(html).toContain("0.25×");
    expect(html).toContain("4×");
  });

  it("deshabilita los controles sin pasos", async () => {
    const html = await renderToString(h(ExecutionControls, {
      ...props,
      totalSteps: 1,
      currentStep: 0,
      canStepBack: false,
      canStepForward: false,
    }));
    expect(html).toContain("disabled");
    expect(html).toContain("Paso 1 de 1");
  });
});
