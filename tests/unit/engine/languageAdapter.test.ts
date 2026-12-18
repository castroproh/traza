/**
 * Procedencia Fase 0:
 * [HECHO] 5 pruebas Vitest del contrato de adaptadores ejecutadas en el estado actual.
 * [PROPUESTA] Valida identidad, métodos, capacidades y separación replay/depuración.
 * [LÍMITE] Usa adaptadores falsos; no ejecuta Python/JS/TS reales.
 * [NO VERIFICADO] Adaptadores concretos futuros y depuración real de motores.
 */
import { describe, expect, it } from "vitest";
import { parseTraceEnvelopeV2 } from "../../../src/domain/trace/v2/parseTraceEnvelopeV2";
import type { TraceEnvelopeV2 } from "../../../src/domain/trace/v2/types";
import {
  AdapterContractError,
  assertLanguageAdapter,
  type LanguageAdapter,
} from "../../../src/engine/contracts/LanguageAdapter";
import { validCapabilities, validEnvelope } from "../trace/v2/helpers";

function fakeAdapter(overrides: Partial<LanguageAdapter> = {}): LanguageAdapter {
  return {
    languageId: "python-wrapped",
    displayName: "Python envuelto",
    adapterVersion: "0.1.0",
    capabilities: validCapabilities(),
    formatValue: (value) => JSON.stringify(value),
    validateSource: (source) =>
      source.includes("for") ? { ok: true } : { ok: false, message: "Sin bucle" },
    execute: async () => validEnvelope(),
    ...overrides,
  };
}

describe("contrato de adaptadores de lenguaje (Fase 0)", () => {
  it("acepta un adaptador que declara capacidades completas y métodos reales", () => {
    const adapter = fakeAdapter();
    expect(() => assertLanguageAdapter(adapter)).not.toThrow();
    expect(adapter.validateSource("for n in range(2): pass").ok).toBe(true);
    expect(adapter.validateSource("print(1)")).toEqual({ ok: false, message: "Sin bucle" });
    expect(adapter.formatValue({ a: 1 })).toBe('{"a":1}');
  });

  it("rechaza identidad, versión y métodos ausentes o inválidos", () => {
    expect(() => assertLanguageAdapter(fakeAdapter({ languageId: "" }))).toThrow(AdapterContractError);
    expect(() => assertLanguageAdapter(fakeAdapter({ displayName: "" }))).toThrow(AdapterContractError);
    expect(() => assertLanguageAdapter(fakeAdapter({ adapterVersion: "" }))).toThrow(
      AdapterContractError,
    );
    expect(() =>
      assertLanguageAdapter(fakeAdapter({ formatValue: null as unknown as LanguageAdapter["formatValue"] })),
    ).toThrow(/formatValue/);
    expect(() =>
      assertLanguageAdapter(
        fakeAdapter({ validateSource: 3 as unknown as LanguageAdapter["validateSource"] }),
      ),
    ).toThrow(/validateSource/);
    expect(() =>
      assertLanguageAdapter(fakeAdapter({ execute: "no" as unknown as LanguageAdapter["execute"] })),
    ).toThrow(/execute/);
  });

  it("propaga el rechazo de capacidades contradictorias como error de contrato", () => {
    const contradictory = {
      ...validCapabilities(),
      engineBreakpoints: "none" as const,
      stepInto: "full" as const,
    };
    expect(() => assertLanguageAdapter(fakeAdapter({ capabilities: contradictory }))).toThrow(
      AdapterContractError,
    );
    expect(() => assertLanguageAdapter(fakeAdapter({ capabilities: contradictory }))).toThrow(
      /contradictorias/i,
    );
  });

  it("separa reproducción de trazas de depuración real del motor", () => {
    const replayOnly = fakeAdapter({
      capabilities: {
        ...validCapabilities(),
        replayDebug: "full",
        engineBreakpoints: "none",
        stepInto: "none",
        stepOver: "none",
        stepOut: "none",
      },
    });
    expect(() => assertLanguageAdapter(replayOnly)).not.toThrow();
    expect(replayOnly.capabilities.replayDebug).toBe("full");
    expect(replayOnly.capabilities.engineBreakpoints).toBe("none");

    const debuggerAdapter = fakeAdapter({
      capabilities: {
        ...validCapabilities(),
        replayDebug: "full",
        engineBreakpoints: "full",
        stepInto: "full",
        stepOver: "full",
        stepOut: "full",
      },
    });
    expect(() => assertLanguageAdapter(debuggerAdapter)).not.toThrow();
  });

  it("el resultado de un adaptador falso debe seguir siendo un envelope v2 válido", async () => {
    const adapter = fakeAdapter();
    const result = await adapter.execute({
      runId: "run-1",
      sourceId: "source-1",
      source: "for n in range(2, 6): print(n)",
    });
    const parsed = parseTraceEnvelopeV2(result);
    expect(parsed.provenance.engine).toBe("observed");
    expect(parsed.capabilities.replayDebug).toBe("partial");

    const invalid = fakeAdapter({
      execute: async () => ({ protocolVersion: 2 } as unknown as TraceEnvelopeV2),
    });
    const invalidResult = await invalid.execute({
      runId: "run-1",
      sourceId: "source-1",
      source: "x",
    });
    expect(() => parseTraceEnvelopeV2(invalidResult)).toThrow(/runId/);
    expect(() => parseTraceEnvelopeV2({ protocolVersion: 2 })).toThrow(/runId/);
  });
});
