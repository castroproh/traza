import { computed, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AiEvidenceLevel, AiFallbackReason, AiSuggestion } from "../../src/ai/contracts";
import type { PedagogicalAssistantStatus } from "../../src/composables/usePedagogicalAssistant";
import type { PactStage } from "../../src/domain/pact/types";

interface MockAssistantState {
  status: PedagogicalAssistantStatus;
  suggestion: AiSuggestion | null;
  usedFallback: boolean;
  fallbackReason?: AiFallbackReason;
  sessionStage: PactStage | null;
  evidenceLevel: AiEvidenceLevel | null;
  errorReason: "orchestration-failed" | null;
}

const mockState = vi.hoisted(() => ({ current: null as unknown }));

vi.mock("../../src/composables/usePedagogicalAssistant", () => ({
  usePedagogicalAssistant: () => {
    const state = mockState.current as MockAssistantState;
    return {
      status: computed(() => state.status),
      suggestion: computed(() => state.suggestion),
      usedFallback: computed(() => state.usedFallback),
      fallbackReason: computed(() => state.fallbackReason),
      sessionStage: computed(() => state.sessionStage),
      evidenceLevel: computed(() => state.evidenceLevel),
      errorReason: computed(() => state.errorReason),
    };
  },
}));

import PedagogicalPanel from "../../src/components/pedagogical/PedagogicalPanel.vue";

function suggestion(overrides: Partial<AiSuggestion> = {}): AiSuggestion {
  return {
    schemaVersion: 2,
    patternId: "RANGE",
    patternName: "Límite superior de range()",
    id: "rule:no-evidence",
    kind: "question",
    text: "Aún no hay evidencia registrada para interpretar esta sesión.",
    evidenceRefs: ["session.context"],
    uncertainty: "high",
    layer: "A",
    generatedBy: "local-rules",
    limitations: ["Límite local A.", "Límite local B."],
    readOnly: true,
    ...overrides,
  };
}

function setAssistant(overrides: Partial<MockAssistantState> = {}): void {
  mockState.current = {
    status: "ok",
    suggestion: suggestion(),
    usedFallback: false,
    sessionStage: "prediction",
    evidenceLevel: "none",
    errorReason: null,
    ...overrides,
  } satisfies MockAssistantState;
}

describe("PedagogicalPanel · transparencia del tutor local", () => {
  beforeEach(() => setAssistant());

  it("muestra la nota local/determinista/no generativa y las limitaciones de la sugerencia", async () => {
    const html = await renderToString(h(PedagogicalPanel, { enabled: true }));

    expect(html).toContain('data-testid="pedagogical-panel"');
    expect(html).toContain('data-testid="pedagogical-transparency"');
    expect(html).toMatch(
      /Tutor local y determinista: aplica reglas locales sin red; no es un modelo de IA generativa ni una IA conectada\./,
    );
    expect(html).toContain('data-testid="pedagogical-limitations"');
    expect(html).toContain("Limitaciones del tutor");
    expect(html.match(/<li\b/g)).toHaveLength(2);
    expect(html).toContain("Límite local A.");
    expect(html).toContain("Límite local B.");
    expect(html).toContain("Aún no hay evidencia suficiente");
    expect(html).toContain("Etapa actual: Predicción");
  });

  it("conserva evidencia parcial y fallback sin ocultar la transparencia", async () => {
    setAssistant({
      usedFallback: true,
      fallbackReason: "adaptive-layer-unavailable",
      evidenceLevel: "partial",
      sessionStage: "analysis",
    });
    const html = await renderToString(h(PedagogicalPanel, { enabled: true }));

    expect(html).toContain('data-testid="pedagogical-fallback"');
    expect(html).toContain("La capa adaptativa no está disponible; se aplicaron reglas locales.");
    expect(html).toContain("Evidencia parcial");
    expect(html).toContain("Etapa actual: Análisis");
    expect(html).toContain('data-testid="pedagogical-transparency"');
    expect(html).toContain('data-testid="pedagogical-limitations"');
  });

  it("omite la lista si la sugerencia no declara limitaciones, pero mantiene la nota local", async () => {
    setAssistant({ suggestion: suggestion({ limitations: [] }) });
    const html = await renderToString(h(PedagogicalPanel, { enabled: true }));

    expect(html).not.toContain('data-testid="pedagogical-limitations"');
    expect(html).not.toContain("Limitaciones del tutor");
    expect(html).toContain('data-testid="pedagogical-transparency"');
  });

  it("conserva los estados de carga/deshabilitado y error sin presentar el tutor", async () => {
    for (const status of ["loading", "disabled"] as const) {
      setAssistant({ status });
      const html = await renderToString(h(PedagogicalPanel, { enabled: true }));
      expect(html).not.toContain('data-testid="pedagogical-panel"');
      expect(html).not.toContain('data-testid="pedagogical-transparency"');
      expect(html).not.toContain('data-testid="pedagogical-error"');
    }

    setAssistant({ status: "error", suggestion: null, errorReason: "orchestration-failed" });
    const errorHtml = await renderToString(h(PedagogicalPanel, { enabled: true }));
    expect(errorHtml).toContain('data-testid="pedagogical-error"');
    expect(errorHtml).toContain("El acompañamiento no está disponible en este momento.");
    expect(errorHtml).not.toContain('data-testid="pedagogical-panel"');
    expect(errorHtml).not.toContain('data-testid="pedagogical-transparency"');
  });
});
