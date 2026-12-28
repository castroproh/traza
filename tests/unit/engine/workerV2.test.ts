/**
 * Procedencia Fase 1B:
 * [HECHO] Pruebas unitarias del gestor `run-v2`: validación, adaptador
 * inexistente, errores del runner, envelope inválido y límites por solicitud.
 * [PROPUESTA] Contrato del gestor que conecta el protocolo v2 con el adaptador
 * Python de Fase 1A dentro del Worker.
 * [LÍMITE] Usan un runner y adaptadores simulados; la integración real con
 * Pyodide y el Worker de navegador se prueba aparte.
 * [NO VERIFICADO] Otros lenguajes, trazas v1 de terceros y aislamiento.
 */
import { describe, expect, it, vi } from "vitest";
import { TRACE_LIMITS } from "../../../src/domain/limits";
import type { RawEngineResult } from "../../../src/domain/parseTrace";
import type { TraceEnvelopeV2 } from "../../../src/domain/trace/v2/types";
import type { TraceSnapshot } from "../../../src/domain/types";
import type { LanguageAdapter } from "../../../src/engine/contracts/LanguageAdapter";
import {
  parseWorkerResponseV2,
  type WorkerRequestRunV2,
} from "../../../src/engine/contracts/protocolV2";
import { createPythonV1Adapter } from "../../../src/engine/adapters/python/pythonV1Adapter";
import {
  buildWorkerErrorV2,
  createWorkerV2Handler,
  isRunV2Candidate,
} from "../../../src/engine/workerV2";

function baseSnapshots(count: number): TraceSnapshot[] {
  return Array.from({ length: count }, (_, index) => {
    const event: TraceSnapshot["event"] =
      index === 0 ? "call" : index === count - 1 ? "return" : "line";
    const snapshot: TraceSnapshot = {
      sequence: index,
      line: index === 0 ? 0 : index,
      event,
      before: { contador: index },
    };
    if (event === "line") snapshot.after = { contador: index + 1 };
    return snapshot;
  });
}

function makeResult(overrides: Partial<RawEngineResult> = {}): RawEngineResult {
  return {
    output: "hola\n",
    snapshots: baseSnapshots(4),
    pythonMs: 12,
    ...overrides,
  };
}

function makeRequest(overrides: Partial<WorkerRequestRunV2> = {}): WorkerRequestRunV2 {
  return {
    type: "run-v2",
    protocolVersion: 2,
    requestId: 7,
    runId: "run-1",
    languageId: "python",
    sourceId: "source-1",
    source: "print('hola')\n",
    ...overrides,
  };
}

function expectResult(response: Awaited<ReturnType<ReturnType<typeof createWorkerV2Handler>>>) {
  expect(response).not.toBeNull();
  const parsed = parseWorkerResponseV2(response);
  expect(parsed).toEqual(response);
  if (parsed.type !== "result-v2") throw new Error("Se esperaba result-v2.");
  return parsed;
}

function expectError(response: Awaited<ReturnType<ReturnType<typeof createWorkerV2Handler>>>) {
  expect(response).not.toBeNull();
  const parsed = parseWorkerResponseV2(response);
  expect(parsed).toEqual(response);
  if (parsed.type !== "error-v2") throw new Error("Se esperaba error-v2.");
  return parsed;
}

describe("gestor Worker v2 (run-v2)", () => {
  it("atiende una solicitud válida y devuelve un result-v2 validado con el envelope", async () => {
    const run = vi.fn(async () => makeResult());
    const handler = createWorkerV2Handler({ run });
    const request = makeRequest();
    const response = expectResult(await handler(request));

    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith(request.source);
    expect(response).toMatchObject({
      type: "result-v2",
      protocolVersion: 2,
      requestId: 7,
      runId: "run-1",
      languageId: "python",
    });
    expect(response.result).toMatchObject({
      runId: "run-1",
      languageId: "python",
      sourceId: "source-1",
      adapterVersion: "1.0.0",
      languageProfileVersion: "traza-python-v1",
      status: "success",
      output: "hola\n",
      durationMs: 12,
    });
    expect(response.result.events.map((event) => event.eventId)).toEqual([
      "py1-evt-0",
      "py1-evt-1",
      "py1-evt-2",
      "py1-evt-3",
    ]);
    expect(response.result.events.map((event) => event.sequence)).toEqual([0, 1, 2, 3]);
    expect(response.result.sourceHash).toMatch(/^[0-9a-f]{64}$/);
    expect(response.result.provenance.engine).toBe("observed");
  });

  it("ignora mensajes que no son run-v2 sin invocar al runner", async () => {
    const run = vi.fn(async () => makeResult());
    const handler = createWorkerV2Handler({ run });
    expect(isRunV2Candidate({ type: "run-v2" })).toBe(true);
    expect(isRunV2Candidate({ type: "run-source" })).toBe(false);
    expect(isRunV2Candidate(null)).toBe(false);

    for (const message of [
      { type: "init" },
      { type: "run", requestId: 1, exerciseId: "suma-1-3" },
      { type: "run-source", requestId: 1, activityId: "a", codeVersion: 1, source: "x" },
      { type: "otro" },
      null,
      "texto",
      42,
    ]) {
      await expect(handler(message)).resolves.toBeNull();
    }
    expect(run).not.toHaveBeenCalled();
  });

  it("rechaza solicitudes malformadas antes de ejecutar y solo responde si puede correlacionar", async () => {
    const run = vi.fn(async () => makeResult());
    const handler = createWorkerV2Handler({ run });
    const tooLongSource = "x".repeat(TRACE_LIMITS.maxSourceBytes + 1);

    const correlatable: Array<[Record<string, unknown>, RegExp]> = [
      [{ ...makeRequest(), extra: 1 }, /campo desconocido "extra"/],
      [{ ...makeRequest(), source: 42 }, /source debe ser cadena/],
      [{ ...makeRequest(), options: null }, /options/],
      [{ ...makeRequest(), options: { extra: 1 } }, /campo desconocido "extra"/],
      [{ ...makeRequest(), options: { maxSnapshots: 0 } }, /entero positivo seguro/],
      [
        { ...makeRequest(), options: { maxOutputBytes: TRACE_LIMITS.maxOutputBytes + 1 } },
        /excede el límite permitido/,
      ],
      [{ ...makeRequest(), source: tooLongSource }, /excede maxSourceBytes/],
      [
        { ...makeRequest({ source: "print(1)\n" }), options: { maxSourceBytes: 4 } },
        /excede maxSourceBytes \(4\)/,
      ],
    ];
    for (const [raw, pattern] of correlatable) {
      const response = expectError(await handler(raw));
      expect(response.message).toMatch(pattern);
      expect(response).toMatchObject({ requestId: 7, runId: "run-1", languageId: "python" });
    }

    const uncorrelatable: unknown[] = [
      { ...makeRequest(), requestId: 0 },
      { ...makeRequest(), requestId: 1.5 },
      { ...makeRequest(), protocolVersion: 1 },
      { ...makeRequest(), runId: "" },
      { ...makeRequest(), runId: "r".repeat(201) },
      { ...makeRequest(), languageId: 3 },
      { ...makeRequest(), type: "run" },
      null,
    ];
    for (const raw of uncorrelatable) {
      await expect(handler(raw)).resolves.toBeNull();
    }
    expect(run).not.toHaveBeenCalled();
  });

  it("devuelve error-v2 si no hay adaptador registrado para el languageId", async () => {
    const run = vi.fn(async () => makeResult());
    const handler = createWorkerV2Handler({ run });
    const response = expectError(
      await handler(makeRequest({ languageId: "javascript", runId: "run-js" })),
    );
    expect(response).toMatchObject({
      requestId: 7,
      runId: "run-js",
      languageId: "javascript",
    });
    expect(response.message).toMatch(
      /No hay adaptador v2 registrado para el lenguaje "javascript"/,
    );
    expect(run).not.toHaveBeenCalled();
  });

  it("traduce errores del runner a error-v2 correlacionado y trunca mensajes largos", async () => {
    let call = 0;
    const run = vi.fn(async () => {
      call += 1;
      if (call === 1) throw new Error("Pyodide falló al ejecutar.");
      if (call === 2) throw "fallo de texto";
      throw new Error("x".repeat(2500));
    });
    const handler = createWorkerV2Handler({ run });

    const first = expectError(await handler(makeRequest({ requestId: 1 })));
    expect(first).toMatchObject({ requestId: 1, runId: "run-1", languageId: "python" });
    expect(first.message).toBe("Pyodide falló al ejecutar.");

    const second = expectError(await handler(makeRequest({ requestId: 2 })));
    expect(second.message).toBe("fallo de texto");

    const third = expectError(await handler(makeRequest({ requestId: 3 })));
    expect(third.message).toHaveLength(2000);
    expect(third.message.endsWith("…")).toBe(true);
  });

  it("rechaza envelopes con identificadores incoherentes o contrato inválido", async () => {
    const base = createPythonV1Adapter({ run: async () => makeResult() });
    const variants: Array<{
      name: string;
      execute: (request: Parameters<LanguageAdapter["execute"]>[0]) => Promise<TraceEnvelopeV2>;
      pattern: RegExp;
    }> = [
      {
        name: "runId",
        execute: (request) => base.execute({ ...request, runId: "otro-run" }),
        pattern: /no corresponde a los identificadores/,
      },
      {
        name: "sourceId",
        execute: (request) => base.execute({ ...request, sourceId: "otro-source" }),
        pattern: /no corresponde a los identificadores/,
      },
      {
        name: "languageId",
        execute: async (request) => ({
          ...(await base.execute(request)),
          languageId: "otro-lenguaje",
        }),
        pattern: /no corresponde a los identificadores/,
      },
      {
        name: "secuencia",
        execute: async (request) => {
          const envelope = await base.execute(request);
          return { ...envelope, events: [...envelope.events].reverse() };
        },
        pattern: /secuencia rota/,
      },
    ];

    for (const variant of variants) {
      const adapter: LanguageAdapter = { ...base, execute: variant.execute };
      const handler = createWorkerV2Handler({ run: async () => makeResult(), adapters: [adapter] });
      const response = expectError(await handler(makeRequest()));
      expect(response.message, variant.name).toMatch(variant.pattern);
      expect(response).toMatchObject({ requestId: 7, runId: "run-1", languageId: "python" });
    }
  });

  it("aplica maxOutputBytes y maxSnapshots tras ejecutar y lo declara sin inventar hechos", async () => {
    const run = vi.fn(async () =>
      makeResult({ output: `${"á".repeat(10)}fin\n`, snapshots: baseSnapshots(4) }),
    );
    const handler = createWorkerV2Handler({ run });
    const response = expectResult(
      await handler(makeRequest({ options: { maxOutputBytes: 6, maxSnapshots: 2 } })),
    );
    const envelope = response.result;

    expect(run).toHaveBeenCalledTimes(1);
    expect(envelope.output).toBe("ááá");
    expect(new TextEncoder().encode(envelope.output).length).toBe(6);
    expect(envelope.outputTruncated).toBe(true);
    expect(envelope.status).toBe("limit");
    expect(envelope.error).toMatchObject({
      kind: "resource",
      languageErrorName: "TraceLimitError",
    });
    expect(envelope.error?.message).toMatch(/maxOutputBytes|limite solicitado/);
    expect(envelope.events).toHaveLength(2);
    expect(envelope.events.map((event) => event.sequence)).toEqual([0, 1]);
    expect(envelope.events.map((event) => event.eventId)).toEqual(["py1-evt-0", "py1-evt-1"]);
    expect(envelope.limitsApplied).toMatchObject({ maxOutputBytes: 6, maxSnapshots: 2 });
    expect(envelope.provenance.truncated).toBe(true);
    const text = envelope.provenance.limitations.join(" ");
    expect(text).toMatch(/maxOutputBytes solicitado/);
    expect(text).toMatch(/maxSnapshots solicitado/);
    expect(envelope.provenance.limitations.length).toBeLessThanOrEqual(50);
  });

  it("no altera resultados que respetan los topes y conserva errores previos al recortar", async () => {
    const handler = createWorkerV2Handler({ run: async () => makeResult() });
    const ok = expectResult(
      await handler(makeRequest({ options: { maxOutputBytes: 1000, maxSnapshots: 10 } })),
    );
    expect(ok.result.status).toBe("success");
    expect(ok.result.output).toBe("hola\n");
    expect(ok.result.events).toHaveLength(4);
    expect(ok.result.outputTruncated).toBeUndefined();
    expect(ok.result.provenance.truncated).toBe(false);
    expect(ok.result.limitsApplied).toMatchObject({ maxOutputBytes: 1000, maxSnapshots: 10 });

    const failing = createWorkerV2Handler({
      run: async () =>
        makeResult({
          output: "abcdef",
          error: "ZeroDivisionError: division by zero",
          errorKind: "runtime",
          errorLine: 2,
        }),
    });
    const limited = expectResult(
      await failing(makeRequest({ options: { maxOutputBytes: 2, maxSnapshots: 1 } })),
    );
    expect(limited.result.status).toBe("error");
    expect(limited.result.error).toMatchObject({
      kind: "runtime",
      message: "ZeroDivisionError: division by zero",
      line: 2,
      languageErrorName: "ZeroDivisionError",
    });
    expect(limited.result.output).toBe("ab");
    expect(limited.result.outputTruncated).toBe(true);
    expect(limited.result.events).toHaveLength(1);
    expect(limited.result.provenance.truncated).toBe(true);
    expect(limited.result.provenance.limitations.join(" ")).toMatch(/maxOutputBytes solicitado/);
  });

  it("declara maxDurationMs y rechaza resultados cuya duración observada lo supera", async () => {
    const handler = createWorkerV2Handler({ run: async () => makeResult({ pythonMs: 12 }) });
    const within = expectResult(await handler(makeRequest({ options: { maxDurationMs: 500 } })));
    expect(within.result.limitsApplied.maxDurationMs).toBe(500);
    expect(within.result.status).toBe("success");

    const slow = createWorkerV2Handler({ run: async () => makeResult({ pythonMs: 501 }) });
    const exceeded = expectError(await slow(makeRequest({ options: { maxDurationMs: 500 } })));
    expect(exceeded.message).toMatch(/superó maxDurationMs \(500 ms\)/);
  });

  it("construye errores correlacionables solo con identificadores válidos", () => {
    const raw = {
      type: "run-v2",
      protocolVersion: 2,
      requestId: 3,
      runId: "run-3",
      languageId: "python",
    };
    expect(buildWorkerErrorV2(raw, "boom")).toEqual({
      type: "error-v2",
      protocolVersion: 2,
      requestId: 3,
      runId: "run-3",
      languageId: "python",
      message: "boom",
    });
    expect(buildWorkerErrorV2({ ...raw, runId: "" }, "boom")).toBeNull();
    expect(buildWorkerErrorV2({ ...raw, protocolVersion: 1 }, "boom")).toBeNull();
    expect(buildWorkerErrorV2({ type: "run-source" }, "boom")).toBeNull();
    const emptyCause = buildWorkerErrorV2(raw, "");
    expect(emptyCause?.type).toBe("error-v2");
    if (emptyCause?.type === "error-v2") {
      expect(emptyCause.message).toBe("Error desconocido en el Worker v2.");
    }
  });
});
