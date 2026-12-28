/**
 * Procedencia Fase 1A:
 * [HECHO] Pruebas unitarias del adaptador Python v1→v2 aislado con datos
 * construidos, sin Pyodide ni integración en UI/Worker.
 * [PROPUESTA] Contrato, saneo de límites, errores, determinismo y hash.
 * [LÍMITE] Los casos construidos documentan el contrato, no ejecución real.
 * [NO VERIFICADO] Navegador o trazas v1 de terceros.
 */
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { TRACE_LIMITS } from "../../../src/domain/limits";
import type { RawEngineResult } from "../../../src/domain/parseTrace";
import { parseTraceEnvelopeV2 } from "../../../src/domain/trace/v2/parseTraceEnvelopeV2";
import type { TraceEnvelopeV2 } from "../../../src/domain/trace/v2/types";
import type { TraceSnapshot, TraceValue, VariableState } from "../../../src/domain/types";
import {
  AdapterContractError,
  assertLanguageAdapter,
} from "../../../src/engine/contracts/LanguageAdapter";
import {
  createPythonV1Adapter,
  formatPythonTraceValue,
  validatePythonV1Source,
} from "../../../src/engine/adapters/python/pythonV1Adapter";
import {
  projectPythonV1ToV2,
  PYTHON_V1_ADAPTER_VERSION,
  PYTHON_V1_CAPABILITIES,
  PYTHON_V1_LANGUAGE_PROFILE,
  PYTHON_V1_LIMITS_APPLIED,
} from "../../../src/engine/adapters/python/pythonV1Projection";

const HASH = "a".repeat(64);

function baseSnapshots(): TraceSnapshot[] {
  return [
    {
      sequence: 0,
      line: 0,
      event: "call",
      callType: "program",
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      before: {},
    },
    {
      sequence: 1,
      line: 1,
      event: "line",
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      before: {},
      after: { x: 1 },
    },
    {
      sequence: 2,
      line: 1,
      event: "return",
      function: "<module>",
      depth: 0,
      callId: 1,
      scope: "module",
      before: { x: 1 },
    },
  ];
}

function makeResult(overrides: Partial<RawEngineResult> = {}): RawEngineResult {
  return { output: "1\n", snapshots: baseSnapshots(), pythonMs: 12.5, ...overrides };
}

function project(
  result: RawEngineResult,
  overrides: { runId?: string; sourceId?: string; sourceHash?: string } = {},
): TraceEnvelopeV2 {
  return parseTraceEnvelopeV2(
    projectPythonV1ToV2({
      result,
      sourceHash: overrides.sourceHash ?? HASH,
      runId: overrides.runId ?? "run-1",
      sourceId: overrides.sourceId ?? "src-1",
    }),
  );
}

function reconstructAfter(envelope: TraceEnvelopeV2, index: number): VariableState | undefined {
  const event = envelope.events[index]!;
  if (event.state?.variables === undefined) return undefined;
  if (event.state.changes === undefined) return { ...event.state.variables };
  const out: VariableState = { ...event.state.variables };
  for (const change of event.state.changes) {
    if (change.after === undefined) {
      delete out[change.name];
    } else {
      out[change.name] = change.after;
    }
  }
  return out;
}

function findStrings(value: TraceValue, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => findStrings(item, out));
  else if (typeof value === "object" && value !== null) {
    Object.values(value).forEach((item) => findStrings(item, out));
  }
  return out;
}

describe("adaptador Python v1→v2 aislado (unidad)", () => {
  it("satisface el contrato LanguageAdapter con capacidades reales declaradas", () => {
    const adapter = createPythonV1Adapter({ run: async () => makeResult() });
    expect(() => assertLanguageAdapter(adapter)).not.toThrow();
    expect(adapter.languageId).toBe("python");
    expect(adapter.displayName).toBe("Python (TRAZA v1)");
    expect(adapter.adapterVersion).toBe(PYTHON_V1_ADAPTER_VERSION);
    expect(adapter.capabilities).toEqual(PYTHON_V1_CAPABILITIES);
    expect(adapter.capabilities.trace).toBe("full");
    expect(adapter.capabilities.engineBreakpoints).toBe("none");
    expect(adapter.capabilities.objectIdentity).toBe("none");
    expect(adapter.capabilities.input).toBe("none");
  });

  it("proyecta un resultado correcto con procedencia, hash y límites explícitos", async () => {
    const source = "x = 1\n";
    const run = vi.fn(async () => makeResult());
    const adapter = createPythonV1Adapter({ run });
    const envelope = await adapter.execute({ runId: "run-9", sourceId: "src-9", source });
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith(source);
    expect(parseTraceEnvelopeV2(envelope)).toEqual(envelope);
    expect(envelope).toMatchObject({
      protocolVersion: 2,
      runId: "run-9",
      sourceId: "src-9",
      languageId: "python",
      adapterVersion: PYTHON_V1_ADAPTER_VERSION,
      languageProfileVersion: PYTHON_V1_LANGUAGE_PROFILE,
      sourceHash: createHash("sha256").update(source, "utf8").digest("hex"),
      status: "success",
      output: "1\n",
      durationMs: 12.5,
      limitsApplied: { ...PYTHON_V1_LIMITS_APPLIED },
      capabilities: PYTHON_V1_CAPABILITIES,
    });
    expect(envelope.error).toBeUndefined();
    expect(envelope.outputTruncated).toBeUndefined();
    expect(envelope.provenance.engine).toBe("observed");
    expect(envelope.provenance.truncated).toBe(false);
    expect(envelope.provenance.limitations.length).toBeGreaterThan(0);
    expect(envelope.provenance.limitations.join(" ")).toMatch(/sys\.settrace/);
    expect(envelope.provenance.limitations.join(" ")).toMatch(/state\.changes/);
    expect(envelope.events.map((event) => event.eventId)).toEqual([
      "py1-evt-0",
      "py1-evt-1",
      "py1-evt-2",
    ]);
    expect(envelope.events.map((event) => [event.sequence, event.kind, event.line])).toEqual([
      [0, "call", 0],
      [1, "line", 1],
      [2, "return", 1],
    ]);
    expect(envelope.events[1]!.state).toEqual({
      variables: {},
      changes: [{ name: "x", after: 1 }],
    });
    expect(envelope.events[2]!.state?.changes).toBeUndefined();
  });

  it("reconstruye el estado posterior observado con variables + changes", () => {
    const result = makeResult({
      snapshots: [
        baseSnapshots()[0]!,
        {
          sequence: 1,
          line: 1,
          event: "line",
          before: { a: 1, b: 2 },
          after: { a: 1, c: 3 },
        },
        {
          sequence: 2,
          line: 2,
          event: "line",
          before: { a: 1, c: 3 },
          after: { a: 1, c: 3 },
        },
      ],
    });
    const envelope = project(result);
    expect(reconstructAfter(envelope, 1)).toEqual({ a: 1, c: 3 });
    expect(reconstructAfter(envelope, 2)).toEqual({ a: 1, c: 3 });
    expect(envelope.events[1]!.state?.changes).toEqual([
      { name: "b", before: 2 },
      { name: "c", after: 3 },
    ]);
    expect(envelope.events[2]!.state?.changes).toBeUndefined();
  });

  it("mapea errores runtime y resource con status, línea y nombre de error", () => {
    const runtime = project(
      makeResult({
        output: "",
        error: "ZeroDivisionError: division by zero",
        errorKind: "runtime",
        errorLine: 2,
      }),
    );
    expect(runtime.status).toBe("error");
    expect(runtime.error).toEqual({
      kind: "runtime",
      message: "ZeroDivisionError: division by zero",
      line: 2,
      languageErrorName: "ZeroDivisionError",
    });
    expect(runtime.provenance.truncated).toBe(false);

    const limited = project(
      makeResult({
        output: "",
        error: "TraceLimitError: La salida supero el limite de 64 KiB",
        errorKind: "resource",
      }),
    );
    expect(limited.status).toBe("limit");
    expect(limited.error).toMatchObject({
      kind: "resource",
      languageErrorName: "TraceLimitError",
    });
    expect(limited.outputTruncated).toBe(true);
    expect(limited.provenance.truncated).toBe(true);
    expect(limited.provenance.limitations.join(" ")).toMatch(/se detuvo por un límite/);

    const noEvents = project(
      makeResult({
        output: "",
        snapshots: [],
        error: "TraceLimitError: El codigo supera el limite de 16 KiB",
        errorKind: "resource",
      }),
    );
    expect(noEvents.status).toBe("limit");
    expect(noEvents.outputTruncated).toBeUndefined();
    expect(noEvents.provenance.truncated).toBe(false);
  });

  it("clasifica errores sin errorKind o sin mensaje y duraciones inválidas sin ocultarlo", () => {
    const noKind = project(
      makeResult({ error: "fallo sin tipo", errorKind: undefined, pythonMs: Number.NaN }),
    );
    expect(noKind.status).toBe("error");
    expect(noKind.error).toMatchObject({ kind: "runtime", message: "fallo sin tipo" });
    expect(noKind.durationMs).toBe(0);
    expect(noKind.provenance.truncated).toBe(true);
    expect(noKind.provenance.limitations.join(" ")).toMatch(/errorKind/);
    expect(noKind.provenance.limitations.join(" ")).toMatch(/pythonMs/);

    const empty = project(makeResult({ error: "", errorKind: "runtime" }));
    expect(empty.error?.message).toBe("Error sin mensaje");
    expect(empty.provenance.truncated).toBe(true);
    expect(empty.provenance.limitations.join(" ")).toMatch(/Error sin mensaje/);
  });

  it("rechaza límites por solicitud no soportados y fuentes mayores que 16 KiB", async () => {
    const run = vi.fn(async () => makeResult());
    const adapter = createPythonV1Adapter({ run });
    await expect(
      adapter.execute({
        runId: "r",
        sourceId: "s",
        source: "x = 1",
        limits: { maxSnapshots: 10 },
      }),
    ).rejects.toBeInstanceOf(AdapterContractError);
    expect(run).not.toHaveBeenCalled();

    expect(validatePythonV1Source("a".repeat(TRACE_LIMITS.maxSourceBytes))).toEqual({ ok: true });
    const tooLong = validatePythonV1Source("a".repeat(TRACE_LIMITS.maxSourceBytes + 1));
    expect(tooLong.ok).toBe(false);
    expect(tooLong.message).toMatch(/16 KiB/);
    expect(validatePythonV1Source("é".repeat(8192))).toEqual({ ok: true });
    expect(validatePythonV1Source("é".repeat(8193)).ok).toBe(false);

    // execute no duplica la validación: deja que el motor real informe el límite.
    const longSource = "a".repeat(TRACE_LIMITS.maxSourceBytes + 1);
    const envelope = await adapter.execute({ runId: "r", sourceId: "s", source: longSource });
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith(longSource);
    expect(envelope.status).toBe("success");
  });

  it("formatea valores normalizados sin interpretarlos", () => {
    expect(formatPythonTraceValue(null)).toBe("None");
    expect(formatPythonTraceValue(true)).toBe("True");
    expect(formatPythonTraceValue(false)).toBe("False");
    expect(formatPythonTraceValue(2.5)).toBe("2.5");
    expect(formatPythonTraceValue("hola")).toBe("hola");
    expect(formatPythonTraceValue([1, true, null, "x"])).toBe("[1, True, None, x]");
    expect(formatPythonTraceValue({ a: [1], "b c": false })).toBe('{"a": [1], "b c": False}');
    expect(formatPythonTraceValue({ unsupported: "function" })).toBe(
      '{"unsupported": function}',
    );
  });

  it("sanea cadenas, profundidad y claves prohibidas declarándolo en procedencia", () => {
    const longString = `${"x".repeat(200)}y`;
    const rawState: VariableState = {
      texto: longString,
      anidado: [[[[1]]]],
      constructor: 1,
      prototype: 2,
      normal: "ok",
    };
    const result = makeResult({
      snapshots: [
        baseSnapshots()[0]!,
        {
          sequence: 1,
          line: 1,
          event: "line",
          before: rawState,
          after: rawState,
        },
      ],
    });
    const beforeCopy = JSON.stringify(result);
    const envelope = project(result);
    expect(JSON.stringify(result)).toBe(beforeCopy);
    expect(parseTraceEnvelopeV2(envelope)).toEqual(envelope);
    const state = envelope.events[1]!.state!;
    expect(Object.keys(state.variables ?? {})).toEqual(["texto", "anidado", "normal"]);
    const texto = state.variables?.["texto"];
    expect(typeof texto).toBe("string");
    expect(texto).toHaveLength(200);
    expect((texto as string).endsWith("…")).toBe(true);
    // El cuarto nivel (contenedor en profundidad 3) se sustituye por texto para v2.
    expect(state.variables?.["anidado"]).toEqual([
      [["[valor no representable en v2: profundidad máxima]"]],
    ]);
    expect(findStrings(state.variables?.["anidado"] as TraceValue)).toContain(
      "[valor no representable en v2: profundidad máxima]",
    );
    expect(envelope.provenance.truncated).toBe(true);
    const text = envelope.provenance.limitations.join(" ");
    expect(text).toMatch(/cadena observada/);
    expect(text).toMatch(/tres niveles/);
    expect(text).toMatch(/claves de estado prohibidas/);
  });

  it("limita estados con más de 50 variables y omite cambios excesivos o con nombre largo", () => {
    const manyBefore: VariableState = {};
    for (let index = 0; index < 60; index += 1) manyBefore[`v${index}`] = index;
    const truncated = project(
      makeResult({
        snapshots: [baseSnapshots()[0]!, {
          sequence: 1,
          line: 1,
          event: "line",
          before: manyBefore,
          after: manyBefore,
        }],
      }),
    );
    expect(Object.keys(truncated.events[1]!.state?.variables ?? {})).toHaveLength(50);
    expect(truncated.provenance.limitations.join(" ")).toMatch(/más de 50 entradas/);

    const oldNames: VariableState = {};
    const newNames: VariableState = {};
    for (let index = 0; index < 50; index += 1) {
      oldNames[`v${index}`] = index;
      newNames[`n${index}`] = index;
    }
    const omitted = project(
      makeResult({
        snapshots: [baseSnapshots()[0]!, {
          sequence: 1,
          line: 1,
          event: "line",
          before: oldNames,
          after: newNames,
        }],
      }),
    );
    expect(omitted.events[1]!.state?.changes).toBeUndefined();
    expect(omitted.provenance.limitations.join(" ")).toMatch(/superaban 50 entradas/);

    const longName = "a".repeat(250);
    const longChange = project(
      makeResult({
        snapshots: [baseSnapshots()[0]!, {
          sequence: 1,
          line: 1,
          event: "line",
          before: { [longName]: 1 },
          after: { [longName]: 2 },
        }],
      }),
    );
    expect(Object.keys(longChange.events[1]!.state?.variables ?? {})).toEqual([longName]);
    expect(longChange.events[1]!.state?.changes).toBeUndefined();
    expect(longChange.provenance.limitations.join(" ")).toMatch(/nombre de variable excedía 200/);
  });

  it("recorta condición, detalle, función, mensaje de error e iteración 0", () => {
    const longCondition = "a".repeat(600);
    const snapshots: TraceSnapshot[] = [
      baseSnapshots()[0]!,
      {
        sequence: 1,
        line: 1,
        event: "line",
        function: "f".repeat(250),
        iteration: 0,
        before: {},
        after: {},
        detail: "d".repeat(2500),
        condition: {
          id: "c".repeat(250),
          line: 1,
          expression: longCondition,
          result: true,
          hasElse: false,
          branch: "none",
        },
      },
      {
        sequence: 2,
        line: 2,
        event: "return",
        before: {},
      },
    ];
    const envelope = project(
      makeResult({
        snapshots,
        error: `${"E".repeat(2100)}: fallo`,
        errorKind: "runtime",
      }),
    );
    const event = envelope.events[1]!;
    expect(event.iteration).toBeUndefined();
    expect(event.functionName).toHaveLength(200);
    expect(event.detail).toHaveLength(2000);
    expect(event.condition?.id).toHaveLength(200);
    expect(event.condition?.expression).toHaveLength(500);
    expect(envelope.error?.message).toHaveLength(2000);
    expect(envelope.provenance.truncated).toBe(true);
    const text = envelope.provenance.limitations.join(" ");
    expect(text).toMatch(/iteration no positivo/);
    expect(text).toMatch(/nombre de función/);
    expect(text).toMatch(/expresión de condición/);
    expect(text).toMatch(/detalle de excepción/);
    expect(text).toMatch(/mensaje de error/);
  });

  it("es determinista y no comparte referencias con la entrada", () => {
    const result = makeResult();
    const first = project(result);
    const second = project(result);
    expect(second).toEqual(first);
    expect(JSON.stringify(project(result))).toBe(JSON.stringify(first));
  });
});
