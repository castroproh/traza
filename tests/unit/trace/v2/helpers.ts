/**
 * Procedencia Fase 0:
 * [HECHO] Helpers sintéticos de envelope v2 usados por las pruebas unitarias v2.
 * [PROPUESTA] Datos de ejemplo para probar contratos, no resultados reales de motor.
 * [LÍMITE] No representan una ejecución de Pyodide ni de otro lenguaje.
 * [NO VERIFICADO] Valores equivalentes en trazas reales futuras.
 */
import type {
  LanguageCapabilities,
  TraceEnvelopeV2,
} from "../../../../src/domain/trace/v2/types";

export function validCapabilities(): LanguageCapabilities {
  return {
    syntaxHighlight: "full",
    trace: "full",
    sourceMap: "partial",
    variablesAndTypes: "full",
    conditions: "full",
    loops: "full",
    functions: "full",
    recursion: "none",
    callStack: "full",
    objectIdentity: "partial",
    aliases: "partial",
    input: "none",
    exceptions: "full",
    replayDebug: "partial",
    engineBreakpoints: "none",
    stepInto: "none",
    stepOver: "none",
    stepOut: "none",
    offlineCold: "full",
  };
}

export function validEnvelope(): TraceEnvelopeV2 {
  return {
    protocolVersion: 2,
    runId: "run-1",
    languageId: "python-wrapped",
    adapterVersion: "0.1.0",
    languageProfileVersion: "py-subset-1",
    sourceId: "source-1",
    sourceHash: "sha256:abc123",
    capabilities: validCapabilities(),
    limitsApplied: {
      maxSourceBytes: 16384,
      maxOutputBytes: 65536,
      maxSnapshots: 2000,
      maxDurationMs: 15000,
      mode: "strict",
      truncated: false,
    },
    status: "success",
    output: "2\n3\n",
    events: [
      {
        eventId: "e0",
        sequence: 0,
        kind: "call",
        line: 0,
        callType: "program",
        functionName: "<module>",
        state: { variables: {} },
      },
      {
        eventId: "e1",
        sequence: 1,
        kind: "line",
        line: 1,
        iteration: 1,
        state: {
          variables: { numero: 2 },
          changes: [{ name: "numero", after: 2 }],
        },
      },
      {
        eventId: "e2",
        sequence: 2,
        kind: "return",
        line: 0,
        state: { variables: {} },
      },
    ],
    durationMs: 12,
    provenance: {
      engine: "observed",
      truncated: false,
      limitations: ["Cobertura del subconjunto Python envuelto."],
    },
  };
}
