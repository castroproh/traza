/**
 * Procedencia Fase 1B:
 * [HECHO] Integración real del gestor `run-v2` con Pyodide y `src/python/tracer.py`
 * en Node: 34 programas caracterizados, validación previa, límites por solicitud,
 * errores, proyección v2→v1 y comprobación de la ruta v1.
 * [PROPUESTA] Contrato del gestor que el Worker real expone en el navegador.
 * [LÍMITE] No usa navegador ni Worker real (se cubren en E2E con Chromium);
 * `maxDurationMs` se comprueba con una duración controlada para evitar flakiness.
 * [NO VERIFICADO] Otros lenguajes, trazas v1 de terceros y código hostil.
 */
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import baselineJson from "../characterization/baseline.json";
import {
  programSource,
  readPrograms,
  runRealEngine,
  type CharacterizationProgram,
} from "../characterization/realTracer";
import type { RawEngineResult } from "../../src/domain/parseTrace";
import {
  parseWorkerResponseV2,
  type WorkerResponseV2,
} from "../../src/engine/contracts/protocolV2";
import {
  PYTHON_V1_CAPABILITIES,
  PYTHON_V1_LIMITS_APPLIED,
} from "../../src/engine/adapters/python/pythonV1Projection";
import { createPythonV1Adapter } from "../../src/engine/adapters/python/pythonV1Adapter";
import { createWorkerV2Handler } from "../../src/engine/workerV2";
import { parseTraceEnvelopeV2 } from "../../src/domain/trace/v2/parseTraceEnvelopeV2";
import { projectTraceV2ToLegacy } from "../../src/domain/trace/v2/projectToV1";

interface BaselineProgram {
  sourceSha256: string;
  output: string;
  error: string | null;
  errorKind: string | null;
  errorLine: number | null;
  snapshotCount: number;
  eventCounts: Record<string, number>;
  snapshotsDigest: string;
}

interface BaselineFile {
  tracerSha256: string;
  note: string;
  programs: Record<string, BaselineProgram>;
}

const baseline = baselineJson as unknown as BaselineFile;
const programs = readPrograms();
const byId = new Map<string, CharacterizationProgram>(
  programs.map((program) => [program.id, program]),
);
const V1_PARSER_REJECTED = "funcion_definida_en_bucle";
const V2_VALIDATION_REJECTED = "limite_fuente";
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

function runRequest(
  id: string,
  index: number,
  options?: Record<string, number>,
): Record<string, unknown> {
  return {
    type: "run-v2",
    protocolVersion: 2,
    requestId: index + 1,
    runId: `run-${id}`,
    languageId: "python",
    sourceId: `src-${id}`,
    source: sourceOf(id),
    ...(options === undefined ? {} : { options }),
  };
}

function expectValidResponse(
  response: WorkerResponseV2 | null,
  expectedType: "result-v2" | "error-v2",
  correlation: { requestId: number; runId: string; languageId: string },
): WorkerResponseV2 {
  expect(response).not.toBeNull();
  const parsed = parseWorkerResponseV2(response);
  expect(parsed).toEqual(response);
  expect(parsed.type).toBe(expectedType);
  expect(parsed).toMatchObject(correlation);
  return parsed;
}

describe("Worker v2 con motor real (integración Node, sin navegador)", () => {
  it("atiende los 34 programas reales y declara las dos discrepancias del borde v2", async () => {
    const run = vi.fn((source: string) => runRealEngine(source));
    const handler = createWorkerV2Handler({ run });

    const resultIds: string[] = [];
    for (const [index, program] of programs.entries()) {
      const id = program.id;
      const source = sourceOf(id);
      const request = runRequest(id, index);
      const response = await handler(request);
      const correlation = {
        requestId: index + 1,
        runId: `run-${id}`,
        languageId: "python",
      };

      if (id === V1_PARSER_REJECTED) {
        const error = expectValidResponse(response, "error-v2", correlation);
        if (error.type !== "error-v2") throw new Error("Se esperaba error-v2.");
        expect(error.message).toMatch(/iteración inválida/);
        expect(run).toHaveBeenCalledWith(source);
        continue;
      }
      if (id === V2_VALIDATION_REJECTED) {
        const error = expectValidResponse(response, "error-v2", correlation);
        if (error.type !== "error-v2") throw new Error("Se esperaba error-v2.");
        expect(error.message).toMatch(/excede maxSourceBytes/);
        // La solicitud inválida no llega a ejecutar el motor real.
        expect(run).not.toHaveBeenCalledWith(source);
        continue;
      }

      const result = expectValidResponse(response, "result-v2", correlation);
      if (result.type !== "result-v2") throw new Error("Se esperaba result-v2.");
      resultIds.push(id);
      const envelope = result.result;
      const expected = baseline.programs[id];
      expect(expected, id).toBeDefined();
      expect(parseTraceEnvelopeV2(envelope), id).toEqual(envelope);

      expect(envelope, id).toMatchObject({
        protocolVersion: 2,
        runId: `run-${id}`,
        languageId: "python",
        sourceId: `src-${id}`,
        adapterVersion: "1.0.0",
        languageProfileVersion: "traza-python-v1",
        sourceHash: sha256(source),
        limitsApplied: { ...PYTHON_V1_LIMITS_APPLIED },
        capabilities: PYTHON_V1_CAPABILITIES,
        output: expected!.output,
      });
      expect(envelope.sourceHash, id).toBe(expected!.sourceSha256);
      expect(Number.isFinite(envelope.durationMs), id).toBe(true);
      expect(envelope.durationMs, id).toBeGreaterThanOrEqual(0);

      const expectedStatus =
        expected!.error === null
          ? "success"
          : expected!.errorKind === "resource"
            ? "limit"
            : "error";
      expect(envelope.status, id).toBe(expectedStatus);
      if (expected!.error === null) {
        expect(envelope.error, id).toBeUndefined();
      } else {
        expect(envelope.error?.kind, id).toBe(expected!.errorKind ?? "runtime");
        expect(envelope.error?.line, id).toBe(expected!.errorLine ?? undefined);
        const expectedName = /^([A-Za-z_][A-Za-z0-9_]*)(?::|$)/.exec(expected!.error)?.[1];
        expect(envelope.error?.languageErrorName, id).toBe(expectedName);
        if (id === "error_mensaje_largo") {
          expect(envelope.error?.message).toHaveLength(2000);
          expect(envelope.error?.message.endsWith("…")).toBe(true);
        } else if (SPECIAL_LIMITATIONS[id] === undefined) {
          expect(envelope.error?.message, id).toBe(expected!.error);
        }
      }
      expect(envelope.outputTruncated, id).toBe(id === "limite_salida" ? true : undefined);

      // Secuencias e identificadores de evento estrictos y conteos fieles.
      expect(envelope.events, id).toHaveLength(expected!.snapshotCount);
      envelope.events.forEach((event, eventIndex) => {
        expect(event.sequence, `${id}[${eventIndex}]`).toBe(eventIndex);
        expect(event.eventId, `${id}[${eventIndex}]`).toBe(`py1-evt-${eventIndex}`);
      });
      const counts: Record<string, number> = {};
      for (const event of envelope.events) {
        counts[event.kind] = (counts[event.kind] ?? 0) + 1;
      }
      expect(counts, id).toEqual(expected!.eventCounts);

      // Procedencia honesta: observado por el motor v1, con limitaciones declaradas.
      expect(envelope.provenance.engine, id).toBe("observed");
      expect(envelope.provenance.limitations.length, id).toBeGreaterThan(0);
      expect(envelope.provenance.limitations.length, id).toBeLessThanOrEqual(50);
      for (const limitation of envelope.provenance.limitations) {
        expect(limitation.length, id).toBeGreaterThan(0);
        expect(limitation.length, id).toBeLessThanOrEqual(500);
      }
      const limitationText = envelope.provenance.limitations.join(" ");
      expect(limitationText, id).toMatch(/sys\.settrace/);
      expect(limitationText, id).toMatch(/correspondencia 1:1/);
      expect(limitationText, id).toMatch(/state\.changes/);
      const expectedTruncated =
        SPECIAL_LIMITATIONS[id] !== undefined ||
        (expected!.errorKind === "resource" && expected!.snapshotCount > 0);
      expect(envelope.provenance.truncated, id).toBe(expectedTruncated);
      for (const pattern of SPECIAL_LIMITATIONS[id] ?? []) {
        expect(limitationText, id).toMatch(pattern);
      }
      if (expected!.errorKind === "resource" && expected!.snapshotCount > 0) {
        expect(limitationText, id).toMatch(/se detuvo por un límite/);
      }
    }

    // 34 programas = 32 resultados v2 + 2 rechazos explícitos antes del envelope.
    expect(resultIds).toHaveLength(32);
    expect(programs).toHaveLength(34);
    // El runner se invocó 33 veces: los 32 resultados y el rechazo del parser v1;
    // nunca para la fuente que excede maxSourceBytes.
    expect(run).toHaveBeenCalledTimes(33);
    expect(run).not.toHaveBeenCalledWith(sourceOf(V2_VALIDATION_REJECTED));
  });

  it("no ejecuta el motor ante solicitudes malformadas, sin adaptador o fuera de límites", async () => {
    const run = vi.fn((source: string) => runRealEngine(source));
    const handler = createWorkerV2Handler({ run });
    const valid = runRequest("asignacion_secuencia", 0);

    const ignored: unknown[] = [
      null,
      "run-v2",
      { type: "init" },
      { type: "run", requestId: 1, exerciseId: "suma-1-3" },
      { type: "run-source", requestId: 1, activityId: "a", codeVersion: 1, source: "x" },
    ];
    for (const raw of ignored) {
      await expect(handler(raw)).resolves.toBeNull();
    }

    const rejectedWithoutCorrelation: unknown[] = [
      { ...valid, protocolVersion: 1 },
      { ...valid, requestId: 0 },
      { ...valid, requestId: 1.25 },
      { ...valid, runId: "" },
      { ...valid, languageId: "l".repeat(201) },
    ];
    for (const raw of rejectedWithoutCorrelation) {
      await expect(handler(raw)).resolves.toBeNull();
    }

    const rejectedWithCorrelation: Array<[Record<string, unknown>, RegExp]> = [
      [{ ...valid, extra: true }, /campo desconocido "extra"/],
      [{ ...valid, source: 123 }, /source debe ser cadena/],
      [{ ...valid, options: null }, /options/],
      [{ ...valid, options: { maxSnapshots: 0 } }, /entero positivo seguro/],
      [{ ...valid, options: { maxDurationMs: 1.5 } }, /entero positivo seguro/],
      [{ ...valid, options: { maxOutputBytes: 65_537 } }, /excede el límite permitido/],
      [
        { ...valid, source: "print('x')\n".repeat(2000) },
        /excede maxSourceBytes/,
      ],
      [{ ...valid, options: { maxSourceBytes: 10 } }, /excede maxSourceBytes \(10\)/],
      [{ ...valid, languageId: "javascript", runId: "run-js" }, /No hay adaptador v2 registrado/],
      [{ ...valid, languageId: "python-otro" }, /No hay adaptador v2 registrado/],
    ];
    for (const [raw, pattern] of rejectedWithCorrelation) {
      const response = expectValidResponse(await handler(raw), "error-v2", {
        requestId: Number(raw["requestId"]),
        runId: String(raw["runId"]),
        languageId: String(raw["languageId"]),
      });
      if (response.type !== "error-v2") throw new Error("Se esperaba error-v2.");
      expect(response.message).toMatch(pattern);
    }
    expect(run).not.toHaveBeenCalled();

    // La misma instancia del gestor sigue atendiendo una solicitud válida.
    const ok = expectValidResponse(await handler(valid), "result-v2", {
      requestId: 1,
      runId: "run-asignacion_secuencia",
      languageId: "python",
    });
    if (ok.type !== "result-v2") throw new Error("Se esperaba result-v2.");
    expect(ok.result.output).toBe("6\n");
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("aplica maxOutputBytes y maxSnapshots sobre ejecuciones reales y declara el recorte", async () => {
    const run = vi.fn((source: string) => runRealEngine(source));
    const handler = createWorkerV2Handler({ run });
    const source = 'print("a" * 200)\n';
    const request = {
      type: "run-v2",
      protocolVersion: 2,
      requestId: 9,
      runId: "run-limits",
      languageId: "python",
      sourceId: "src-limits",
      source,
      options: { maxOutputBytes: 50, maxSnapshots: 1 },
    };
    const response = expectValidResponse(await handler(request), "result-v2", {
      requestId: 9,
      runId: "run-limits",
      languageId: "python",
    });
    if (response.type !== "result-v2") throw new Error("Se esperaba result-v2.");
    const envelope = response.result;
    expect(run).toHaveBeenCalledTimes(1);
    expect(envelope.status).toBe("limit");
    expect(envelope.output).toBe("a".repeat(50));
    expect(new TextEncoder().encode(envelope.output).length).toBe(50);
    expect(envelope.outputTruncated).toBe(true);
    expect(envelope.error).toMatchObject({
      kind: "resource",
      languageErrorName: "TraceLimitError",
    });
    expect(envelope.error?.message).toMatch(/maxOutputBytes|salida supero el limite solicitado/);
    expect(envelope.error?.line).toBeUndefined();
    expect(envelope.error?.eventId).toBeUndefined();
    expect(envelope.events).toHaveLength(1);
    expect(envelope.events[0]).toMatchObject({ eventId: "py1-evt-0", sequence: 0, kind: "call" });
    expect(envelope.limitsApplied).toMatchObject({
      maxSourceBytes: 16_384,
      maxOutputBytes: 50,
      maxSnapshots: 1,
      maxCallDepth: 8,
      maxCalls: 200,
    });
    expect(envelope.provenance.truncated).toBe(true);
    const text = envelope.provenance.limitations.join(" ");
    expect(text).toMatch(/maxOutputBytes solicitado/);
    expect(text).toMatch(/maxSnapshots solicitado/);
    expect(text).toMatch(/la ejecución no se interrumpió/);

    // Límites holgados: no se recorta ni se cambia el estado.
    const loose = expectValidResponse(
      await handler({
        ...request,
        requestId: 10,
        options: { maxOutputBytes: 65_536, maxSnapshots: 2000, maxSourceBytes: 16_384 },
      }),
      "result-v2",
      { requestId: 10, runId: "run-limits", languageId: "python" },
    );
    if (loose.type !== "result-v2") throw new Error("Se esperaba result-v2.");
    expect(loose.result.status).toBe("success");
    expect(loose.result.output).toBe(`${"a".repeat(200)}\n`);
    expect(loose.result.outputTruncated).toBeUndefined();
    expect(loose.result.error).toBeUndefined();
    expect(loose.result.events.length).toBeGreaterThan(1);
    expect(loose.result.provenance.truncated).toBe(false);
    expect(loose.result.limitsApplied).toMatchObject({
      maxOutputBytes: 65_536,
      maxSnapshots: 2000,
      maxSourceBytes: 16_384,
    });
  });

  it("declara maxDurationMs y rechaza el resultado si la duración observada lo supera", async () => {
    const handler = createWorkerV2Handler({ run: (source) => runRealEngine(source) });
    const within = expectValidResponse(
      await handler({
        type: "run-v2",
        protocolVersion: 2,
        requestId: 1,
        runId: "run-dur-ok",
        languageId: "python",
        sourceId: "src-dur-ok",
        source: sourceOf("asignacion_secuencia"),
        options: { maxDurationMs: 15_000 },
      }),
      "result-v2",
      { requestId: 1, runId: "run-dur-ok", languageId: "python" },
    );
    if (within.type !== "result-v2") throw new Error("Se esperaba result-v2.");
    expect(within.result.status).toBe("success");
    expect(within.result.limitsApplied.maxDurationMs).toBe(15_000);

    // Duración controlada posterior al motor real para probar el corte sin flakiness.
    const slow = createWorkerV2Handler({
      run: async (source) => {
        const raw: RawEngineResult = await runRealEngine(source);
        return { ...raw, pythonMs: 12_345 };
      },
    });
    const exceeded = expectValidResponse(
      await slow({
        type: "run-v2",
        protocolVersion: 2,
        requestId: 2,
        runId: "run-dur-bad",
        languageId: "python",
        sourceId: "src-dur-bad",
        source: sourceOf("asignacion_secuencia"),
        options: { maxDurationMs: 5000 },
      }),
      "error-v2",
      { requestId: 2, runId: "run-dur-bad", languageId: "python" },
    );
    if (exceeded.type !== "error-v2") throw new Error("Se esperaba error-v2.");
    expect(exceeded.message).toMatch(/superó maxDurationMs \(5000 ms\)/);
  });

  it("proyecta a v1 los resultados v2 del gestor y conserva la ruta v1 real", async () => {
    const handler = createWorkerV2Handler({ run: (source) => runRealEngine(source) });

    const execute = async (id: string) => {
      const response = await handler(runRequest(id, 0));
      const parsed = expectValidResponse(response, "result-v2", {
        requestId: 1,
        runId: `run-${id}`,
        languageId: "python",
      });
      if (parsed.type !== "result-v2") throw new Error("Se esperaba result-v2.");
      return parsed.result;
    };

    const okEnvelope = await execute("asignacion_secuencia");
    const okProjected = projectTraceV2ToLegacy(okEnvelope);
    expect(okProjected.status).toBe("partial");
    if (okProjected.status === "unavailable") {
      throw new Error(okProjected.reasons.join("; "));
    }
    expect(okProjected.result.success).toBe(true);
    expect(okProjected.result.output).toBe("6\n");
    expect(okProjected.result.durationMs).toBe(okEnvelope.durationMs);
    expect(okProjected.result.snapshots).toHaveLength(6);
    expect(okProjected.result.snapshots[0]).toMatchObject({
      sequence: 0,
      line: 0,
      event: "call",
      before: {},
      callType: "program",
      depth: 0,
      callId: 1,
      scope: "module",
    });
    expect(okProjected.result.snapshots.every((snapshot) => snapshot.after === undefined)).toBe(true);
    expect(okProjected.warnings.join(" ")).toMatch(/cambios incrementales/);

    const errorEnvelope = await execute("error_no_capturado");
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
    });

    const limitEnvelope = await execute("limite_salida");
    expect(limitEnvelope.status).toBe("limit");
    const limitProjected = projectTraceV2ToLegacy(limitEnvelope);
    expect(limitProjected.status).toBe("partial");
    if (limitProjected.status === "unavailable") {
      throw new Error(limitProjected.reasons.join("; "));
    }
    expect(limitProjected.result.success).toBe(false);
    expect(limitProjected.result.errorKind).toBe("resource");
    expect(limitProjected.result.snapshots).toHaveLength(3);

    // La ruta v1 original sigue intacta: mismos resultados que la línea base y
    // el mismo rechazo del parser v1 para iteration 0.
    for (const id of ["asignacion_secuencia", "error_no_capturado", "limite_salida"] as const) {
      const raw = await runRealEngine(sourceOf(id));
      const expected = baseline.programs[id]!;
      expect(raw.output, id).toBe(expected.output);
      expect(raw.error, id).toBe(expected.error ?? undefined);
      expect(raw.errorKind, id).toBe(expected.errorKind ?? undefined);
      expect(raw.snapshots, id).toHaveLength(expected.snapshotCount);
    }
    await expect(runRealEngine(sourceOf(V1_PARSER_REJECTED))).rejects.toThrow(/iteración inválida/);

    // La proyección directa del adaptador Fase 1A coincide con la del gestor
    // para un programa sin recortes, salvo la duración medida.
    const directAdapter = createPythonV1Adapter({ run: (source) => runRealEngine(source) });
    const direct = await directAdapter.execute({
      runId: "run-asignacion_secuencia",
      sourceId: "src-asignacion_secuencia",
      source: sourceOf("asignacion_secuencia"),
    });
    expect({ ...direct, durationMs: 0 }).toEqual({ ...okEnvelope, durationMs: 0 });
  });
});
