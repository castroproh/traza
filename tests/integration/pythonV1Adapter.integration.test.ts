/**
 * Procedencia Fase 1A:
 * [HECHO] Pruebas de integración del adaptador aislado con Pyodide y
 * `src/python/tracer.py` reales; sin UI ni Worker.
 * [PROPUESTA] Verificación de equivalencia v1→v2, procedencia, límites y determinismo.
 * [LÍMITE] El caso iteration 0 sigue rechazado por el parser v1 antes del adaptador.
 * [NO VERIFICADO] Navegador, Worker real o trazas v1 de terceros.
 */
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { RawEngineResult } from "../../src/domain/parseTrace";
import {
  parseTraceEnvelopeV2,
  TraceV2ProtocolError,
} from "../../src/domain/trace/v2/parseTraceEnvelopeV2";
import { projectTraceV2ToLegacy } from "../../src/domain/trace/v2/projectToV1";
import type {
  SemanticTraceEvent,
  TraceEnvelopeV2,
  TraceProvenance,
} from "../../src/domain/trace/v2/types";
import type { TraceSnapshot, TraceValue, VariableState } from "../../src/domain/types";
import { assertLanguageAdapter } from "../../src/engine/contracts/LanguageAdapter";
import {
  createPythonV1Adapter,
  validatePythonV1Source,
} from "../../src/engine/adapters/python/pythonV1Adapter";
import {
  projectPythonV1ToV2,
  PYTHON_V1_CAPABILITIES,
  PYTHON_V1_LIMITS_APPLIED,
} from "../../src/engine/adapters/python/pythonV1Projection";
import {
  programSource,
  readPrograms,
  runRawTracer,
  runRealEngine,
  type CharacterizationProgram,
} from "../characterization/realTracer";

const programs = readPrograms();
const byId = new Map<string, CharacterizationProgram>(
  programs.map((program) => [program.id, program]),
);
const V1_REJECTED = "funcion_definida_en_bucle";

const SPECIAL_LIMITATIONS: Record<string, RegExp[]> = {
  valores_truncados: [/cadena observada/, /tres niveles/],
  condicion_larga: [/expresión de condición/],
  identificador_largo: [/nombre de variable excedía 200/],
  error_mensaje_largo: [/mensaje de error/],
  muchas_variables: [/más de 50 entradas/],
  nombres_prohibidos: [/claves de estado prohibidas/],
};

function sourceOf(id: string): string {
  const program = byId.get(id);
  if (!program) throw new Error(`Programa desconocido: ${id}`);
  return programSource(program);
}

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function reconstructAfter(event: SemanticTraceEvent): VariableState | undefined {
  const variables = event.state?.variables;
  if (variables === undefined) return undefined;
  const out: VariableState = { ...variables };
  for (const change of event.state?.changes ?? []) {
    if (change.after === undefined) {
      delete out[change.name];
    } else {
      out[change.name] = change.after;
    }
  }
  return out;
}

function expectExactProjection(envelope: TraceEnvelopeV2, raw: RawEngineResult): void {
  expect(envelope.events).toHaveLength(raw.snapshots.length);
  raw.snapshots.forEach((snapshot: TraceSnapshot, index: number) => {
    const event = envelope.events[index]!;
    expect(event).toMatchObject({
      eventId: `py1-evt-${index}`,
      sequence: index,
      kind: snapshot.event,
      line: snapshot.line,
    });
    expect(event.iteration).toBe(snapshot.iteration);
    expect(event.functionName).toBe(snapshot.function);
    expect(event.callType).toBe(snapshot.callType);
    expect(event.stackDepth).toBe(snapshot.depth);
    expect(event.callId).toBe(
      snapshot.callId === undefined ? undefined : String(snapshot.callId),
    );
    expect(event.scope).toBe(snapshot.scope);
    expect(event.detail).toBe(snapshot.detail);
    expect(event.condition).toEqual(snapshot.condition);
    expect(event.globals).toEqual(snapshot.globals);
    expect(event.returnValue).toEqual(snapshot.returnValue);
    expect(event.state?.variables).toEqual(snapshot.before);
    if (snapshot.after !== undefined) {
      expect(reconstructAfter(event)).toEqual(snapshot.after);
    } else {
      expect(event.state?.changes).toBeUndefined();
    }
  });
}

function expectProvenanceValid(provenance: TraceProvenance): void {
  expect(provenance.engine).toBe("observed");
  expect(provenance.limitations.length).toBeGreaterThan(0);
  expect(provenance.limitations.length).toBeLessThanOrEqual(50);
  for (const limitation of provenance.limitations) {
    expect(limitation.length).toBeGreaterThan(0);
    expect(limitation.length).toBeLessThanOrEqual(500);
  }
  const text = provenance.limitations.join(" ");
  expect(text).toMatch(/sys\.settrace/);
  expect(text).toMatch(/correspondencia 1:1/);
  expect(text).toMatch(/state\.changes/);
}

function findValueStrings(value: TraceValue, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => findValueStrings(item, out));
  else if (typeof value === "object" && value !== null) {
    Object.values(value).forEach((item) => findValueStrings(item, out));
  }
  return out;
}

describe("adaptador Python v1→v2 con motor real (integración aislada)", () => {
  it("proyecta los 33 programas admitidos por el parser v1 con equivalencia 1:1", async () => {
    const runner = async (source: string) => runRealEngine(source);
    const adapter = createPythonV1Adapter({ run: runner });
    expect(() => assertLanguageAdapter(adapter)).not.toThrow();

    for (const program of programs) {
      if (program.id === V1_REJECTED) continue;
      const source = programSource(program);
      const capture: { result?: RawEngineResult } = {};
      const capturing = createPythonV1Adapter({
        run: async (code) => {
          const result = await runner(code);
          capture.result = result;
          return result;
        },
      });
      const envelope = await capturing.execute({
        runId: `run-${program.id}`,
        sourceId: `src-${program.id}`,
        source,
      });
      const raw = capture.result;
      if (!raw) throw new Error(`No se capturó el resultado de ${program.id}`);
      expect(parseTraceEnvelopeV2(envelope), program.id).toEqual(envelope);
      expect(envelope).toMatchObject({
        protocolVersion: 2,
        runId: `run-${program.id}`,
        sourceId: `src-${program.id}`,
        languageId: "python",
        adapterVersion: "1.0.0",
        languageProfileVersion: "traza-python-v1",
        sourceHash: sha256(source),
        limitsApplied: { ...PYTHON_V1_LIMITS_APPLIED },
        capabilities: PYTHON_V1_CAPABILITIES,
        output: raw.output,
        durationMs: raw.pythonMs,
      });

      const expectedStatus =
        raw.error === undefined ? "success" : raw.errorKind === "resource" ? "limit" : "error";
      expect(envelope.status, program.id).toBe(expectedStatus);
      if (raw.error === undefined) {
        expect(envelope.error, program.id).toBeUndefined();
      } else {
        expect(envelope.error?.kind, program.id).toBe(raw.errorKind ?? "runtime");
        expect(envelope.error?.line, program.id).toBe(raw.errorLine);
        const expectedName = /^([A-Za-z_][A-Za-z0-9_]*)(?::|$)/.exec(raw.error)?.[1];
        expect(envelope.error?.languageErrorName, program.id).toBe(expectedName);
        if (SPECIAL_LIMITATIONS[program.id] === undefined) {
          expect(envelope.error?.message, program.id).toBe(raw.error);
        }
      }
      expect(envelope.outputTruncated, program.id).toBe(
        program.id === "limite_salida" ? true : undefined,
      );

      expectProvenanceValid(envelope.provenance);
      const expectedTruncated =
        SPECIAL_LIMITATIONS[program.id] !== undefined ||
        (raw.errorKind === "resource" && raw.snapshots.length > 0);
      expect(envelope.provenance.truncated, program.id).toBe(expectedTruncated);
      for (const pattern of SPECIAL_LIMITATIONS[program.id] ?? []) {
        expect(envelope.provenance.limitations.join(" "), program.id).toMatch(pattern);
      }
      if (raw.errorKind === "resource" && raw.snapshots.length > 0) {
        expect(envelope.provenance.limitations.join(" "), program.id).toMatch(
          /se detuvo por un límite/,
        );
      }

      if (SPECIAL_LIMITATIONS[program.id] === undefined) {
        expectExactProjection(envelope, raw);
      } else {
        expect(envelope.events).toHaveLength(raw.snapshots.length);
      }
    }
  });

  it("sanea los casos límite reales que el contrato v2 no puede representar literalmente", async () => {
    const adapter = createPythonV1Adapter({ run: runRealEngine });

    const longCondition = await adapter.execute({
      runId: "r-cond",
      sourceId: "s-cond",
      source: sourceOf("condicion_larga"),
    });
    const condition = longCondition.events.find((event) => event.condition)?.condition;
    expect(condition?.expression).toHaveLength(500);
    expect(condition?.expression.endsWith("…")).toBe(true);
    expect(longCondition.provenance.truncated).toBe(true);

    const longIdentifier = await adapter.execute({
      runId: "r-id",
      sourceId: "s-id",
      source: sourceOf("identificador_largo"),
    });
    expect(longIdentifier.events[1]!.state?.changes).toBeUndefined();
    const idEvent = longIdentifier.events[2]!;
    expect(Object.keys(idEvent.state?.variables ?? {})[0]).toHaveLength(250);
    expect(longIdentifier.provenance.truncated).toBe(true);

    const longError = await adapter.execute({
      runId: "r-err",
      sourceId: "s-err",
      source: sourceOf("error_mensaje_largo"),
    });
    expect(longError.status).toBe("error");
    expect(longError.error?.message).toHaveLength(2000);
    expect(longError.error?.message.endsWith("…")).toBe(true);
    expect(longError.error?.languageErrorName).toBe("KeyError");
    expect(longError.error?.line).toBe(1);
    expect(longError.provenance.truncated).toBe(true);

    const manyVariables = await adapter.execute({
      runId: "r-many",
      sourceId: "s-many",
      source: sourceOf("muchas_variables"),
    });
    const maxKeys = Math.max(
      ...manyVariables.events.map((event) => Object.keys(event.state?.variables ?? {}).length),
    );
    expect(maxKeys).toBe(50);
    expect(manyVariables.provenance.truncated).toBe(true);

    const forbidden = await adapter.execute({
      runId: "r-keys",
      sourceId: "s-keys",
      source: sourceOf("nombres_prohibidos"),
    });
    for (const event of forbidden.events) {
      const names = Object.keys(event.state?.variables ?? {});
      expect(names).not.toContain("constructor");
      expect(names).not.toContain("prototype");
      expect(names).not.toContain("__proto__");
    }
    expect(forbidden.output).toBe("3\n");
    expect(forbidden.provenance.truncated).toBe(true);

    const truncatedValues = await adapter.execute({
      runId: "r-values",
      sourceId: "s-values",
      source: sourceOf("valores_truncados"),
    });
    const afterIndex = truncatedValues.events.findIndex((event) =>
      JSON.stringify(event.state?.variables).includes("muchos"),
    );
    expect(afterIndex).toBeGreaterThanOrEqual(0);
    const valueStrings = findValueStrings(
      truncatedValues.events[3]!.state?.variables?.["texto"] as TraceValue,
    );
    expect(valueStrings).toHaveLength(1);
    expect(valueStrings[0]).toHaveLength(200);
    expect(valueStrings[0]!.endsWith("…")).toBe(true);
    const nested = truncatedValues.events
      .flatMap((event) => findValueStrings(event.state?.variables?.["anidado"] as TraceValue))
      .filter((text) => text.includes("profundidad máxima"));
    expect(nested.length).toBeGreaterThan(0);
    expect(nested.every((text) => text === "[valor no representable en v2: profundidad máxima]")).toBe(true);
    expect(truncatedValues.provenance.truncated).toBe(true);
  });

  it("documenta que el parser v1 rechaza iteration 0 antes de llegar al adaptador", async () => {
    const source = sourceOf(V1_REJECTED);
    await expect(runRealEngine(source)).rejects.toThrow(/iteración inválida/);

    // La proyección directa sí sabe omitir el valor no representable, pero el
    // flujo v1 real no entrega este resultado al adaptador.
    const raw = await runRawTracer(source);
    const direct: RawEngineResult = {
      output: raw.output,
      snapshots: raw.snapshots as unknown as TraceSnapshot[],
      pythonMs: raw.pythonMs ?? 0,
    };
    const envelope = parseTraceEnvelopeV2(
      projectPythonV1ToV2({
        result: direct,
        sourceHash: sha256(source),
        runId: "r-loop",
        sourceId: "s-loop",
      }),
    );
    expect(envelope.events[8]!.iteration).toBeUndefined();
    expect(envelope.provenance.truncated).toBe(true);
    expect(envelope.provenance.limitations.join(" ")).toMatch(/iteration no positivo/);
  });

  it("conserva el límite de fuente observado por el motor como status limit", async () => {
    const source = sourceOf("limite_fuente");
    expect(validatePythonV1Source(source).ok).toBe(false);
    const adapter = createPythonV1Adapter({ run: runRealEngine });
    const envelope = await adapter.execute({ runId: "r-src", sourceId: "s-src", source });
    expect(envelope.status).toBe("limit");
    expect(envelope.outputTruncated).toBeUndefined();
    expect(envelope.events).toEqual([]);
    expect(envelope.error?.kind).toBe("resource");
    expect(envelope.error?.message).toBe("TraceLimitError: El codigo supera el limite de 16 KiB");
    expect(envelope.error?.line).toBeUndefined();
    expect(envelope.provenance.truncated).toBe(false);
  });

  it("la proyección v2→v1 existente conserva lo representable y declara advertencias", async () => {
    const adapter = createPythonV1Adapter({ run: runRealEngine });
    const source = sourceOf("asignacion_secuencia");
    const envelope = await adapter.execute({ runId: "r-eq", sourceId: "s-eq", source });
    const projected = projectTraceV2ToLegacy(envelope);
    expect(projected.status).toBe("partial");
    if (projected.status === "unavailable") throw new Error(projected.reasons.join("; "));
    expect(projected.result.success).toBe(true);
    expect(projected.result.output).toBe("6\n");
    expect(projected.result.durationMs).toBe(envelope.durationMs);
    expect(projected.result.snapshots).toHaveLength(6);
    expect(projected.result.snapshots[0]).toMatchObject({
      sequence: 0,
      line: 0,
      event: "call",
      before: {},
      callType: "program",
      depth: 0,
      callId: 1,
      scope: "module",
    });
    expect(projected.result.snapshots[1]).toMatchObject({
      sequence: 1,
      line: 1,
      event: "line",
      before: {},
    });
    expect(projected.result.snapshots.every((snapshot) => snapshot.after === undefined)).toBe(true);
    expect(projected.warnings.join(" ")).toMatch(/cambios incrementales/);

    const errorEnvelope = await adapter.execute({
      runId: "r-eq-err",
      sourceId: "s-eq-err",
      source: sourceOf("error_no_capturado"),
    });
    const errorProjected = projectTraceV2ToLegacy(errorEnvelope);
    expect(errorProjected.status).toBe("partial");
    if (errorProjected.status === "unavailable") {
      throw new Error(errorProjected.reasons.join("; "));
    }
    expect(errorProjected.result.success).toBe(false);
    expect(errorProjected.result.error).toBe("ZeroDivisionError: division by zero");
    expect(errorProjected.result.errorKind).toBe("runtime");
    expect(errorProjected.result.errorLine).toBe(2);
    expect(errorProjected.result.snapshots).toHaveLength(4);
    expect(errorProjected.result.snapshots[3]).toMatchObject({
      sequence: 3,
      line: 2,
      event: "exception",
      detail: "ZeroDivisionError: division by zero",
    });
    expect(errorProjected.warnings.join(" ")).toMatch(/languageErrorName/);

    const limitEnvelope = await adapter.execute({
      runId: "r-eq-limit",
      sourceId: "s-eq-limit",
      source: sourceOf("limite_fuente"),
    });
    const limitProjected = projectTraceV2ToLegacy(limitEnvelope);
    expect(limitProjected.status).toBe("partial");
    if (limitProjected.status === "unavailable") throw new Error(limitProjected.reasons.join("; "));
    expect(limitProjected.result.success).toBe(false);
    expect(limitProjected.result.errorKind).toBe("resource");
    expect(limitProjected.result.snapshots).toEqual([]);
  });

  it("es determinista con el motor real y equivalente a proyectar el resultado capturado", async () => {
    const source = sourceOf("for_range");
    const capture: { result?: RawEngineResult } = {};
    const adapter = createPythonV1Adapter({
      run: async (code) => {
        const result = await runRealEngine(code);
        capture.result = result;
        return result;
      },
    });
    const first = await adapter.execute({ runId: "r-det", sourceId: "s-det", source });
    const raw = capture.result;
    if (!raw) throw new Error("Sin resultado capturado");
    const direct = parseTraceEnvelopeV2(
      projectPythonV1ToV2({
        result: raw,
        sourceHash: sha256(source),
        runId: "r-det",
        sourceId: "s-det",
      }),
    );
    expect(direct).toEqual(first);

    const repeated = await adapter.execute({ runId: "r-det", sourceId: "s-det", source });
    expect({ ...repeated, durationMs: first.durationMs }).toEqual(first);
    expect(first.sourceHash).toHaveLength(64);
    expect(first.events.map((event) => event.eventId)).toEqual(
      repeated.events.map((event) => event.eventId),
    );
  });

  it("rechaza un envelope manipulado que incumpla el contrato v2", () => {
    expect(() => parseTraceEnvelopeV2({ protocolVersion: 2 })).toThrow(TraceV2ProtocolError);
    expect(() => parseTraceEnvelopeV2("no-json")).toThrow(TraceV2ProtocolError);
    expect(Object.keys(PYTHON_V1_LIMITS_APPLIED)).toHaveLength(8);
  });
});
