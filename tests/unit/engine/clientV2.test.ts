/**
 * Procedencia Fase 1B:
 * [HECHO] Pruebas unitarias del cliente v2 con un Worker simulado: validación
 * previa, correlación por requestId/runId/languageId/sourceId, respuestas
 * tardías o cruzadas, envelopes inválidos, errores, timeouts, cancelación,
 * reinicio y recuperación.
 * [PROPUESTA] Contrato del cliente v2 que usará el Worker real con Pyodide.
 * [LÍMITE] El Worker simulado no ejecuta Python; el Worker v2 real se cubre en
 * integración con Pyodide y en E2E con Chromium.
 * [NO VERIFICADO] Uso en producción, otros lenguajes y navegadores distintos.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TRACE_LIMITS } from "../../../src/domain/limits";
import type { TraceEnvelopeV2 } from "../../../src/domain/trace/v2/types";
import {
  parseWorkerResponseV2,
  type ExecutionOptionsV2,
  type WorkerRequestRunV2,
  type WorkerResponseV2,
  type WorkerResultV2,
} from "../../../src/engine/contracts/protocolV2";
import {
  EngineV2Error,
  TraceEngineV2Client,
  type ClientV2Options,
  type WorkerV2Like,
  type WorkerV2Message,
  type WorkerV2Request,
} from "../../../src/engine/clientV2";
import { validEnvelope } from "../trace/v2/helpers";

class FakeWorker implements WorkerV2Like {
  posted: WorkerV2Request[] = [];
  terminated = false;
  postError: Error | null = null;
  private onMessage: (response: WorkerV2Message) => void = () => undefined;
  private onFailure: (reason: string) => void = () => undefined;

  post(message: WorkerV2Request): void {
    if (this.postError !== null) throw this.postError;
    this.posted.push(message);
  }

  listen(
    onMessage: (response: WorkerV2Message) => void,
    onFailure: (reason: string) => void,
  ): void {
    this.onMessage = onMessage;
    this.onFailure = onFailure;
  }

  terminate(): void {
    this.terminated = true;
  }

  reply(raw: unknown): void {
    this.onMessage(raw as WorkerV2Message);
  }

  crash(reason: string): void {
    this.onFailure(reason);
  }
}

interface RunInput {
  runId: string;
  languageId: string;
  sourceId: string;
  source: string;
  options?: ExecutionOptionsV2;
}

function makeInput(overrides: Partial<RunInput> = {}): RunInput {
  return {
    runId: "run-1",
    languageId: "python",
    sourceId: "src-1",
    source: 'print("hola")\n',
    ...overrides,
  };
}

function makeEnvelope(
  runId = "run-1",
  languageId = "python",
  sourceId = "src-1",
): TraceEnvelopeV2 {
  return { ...validEnvelope(), runId, languageId, sourceId };
}

function makeResult(
  requestId: number,
  runId = "run-1",
  languageId = "python",
  sourceId = "src-1",
): WorkerResultV2 {
  return {
    type: "result-v2",
    protocolVersion: 2,
    requestId,
    runId,
    languageId,
    result: makeEnvelope(runId, languageId, sourceId),
  };
}

function makeError(
  requestId: number,
  message: string,
  runId = "run-1",
  languageId = "python",
): WorkerResponseV2 {
  return {
    type: "error-v2",
    protocolVersion: 2,
    requestId,
    runId,
    languageId,
    message,
  };
}

function runRequests(worker: FakeWorker | undefined): WorkerRequestRunV2[] {
  return (worker?.posted ?? []).filter(
    (message): message is WorkerRequestRunV2 => message.type === "run-v2",
  );
}

describe("TraceEngineV2Client", () => {
  let workers: FakeWorker[];

  const factory = (): FakeWorker => {
    const worker = new FakeWorker();
    workers.push(worker);
    return worker;
  };

  function createClient(options: ClientV2Options = {}): TraceEngineV2Client {
    return new TraceEngineV2Client(factory, options);
  }

  async function start(
    client: TraceEngineV2Client,
    input: RunInput = makeInput(),
  ): Promise<{
    promise: Promise<WorkerResultV2>;
    worker: FakeWorker;
    request: WorkerRequestRunV2;
  }> {
    const countBefore = workers.length;
    const promise = client.run(input);
    await vi.advanceTimersByTimeAsync(0);
    if (workers.length > countBefore) {
      workers[workers.length - 1]!.reply({ type: "status", status: "ready" });
      await vi.advanceTimersByTimeAsync(0);
    }
    const worker = workers[workers.length - 1]!;
    const request = runRequests(worker).at(-1);
    if (request === undefined) throw new Error("La solicitud run-v2 no se envió.");
    return { promise, worker, request };
  }

  beforeEach(() => {
    workers = [];
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("rechaza solicitudes inválidas antes de crear el Worker", async () => {
    const client = createClient();
    const invalid: Array<[unknown, RegExp]> = [
      [{ ...makeInput(), runId: "" }, /runId/],
      [{ ...makeInput(), languageId: 3 }, /languageId/],
      [{ ...makeInput(), source: 5 }, /source debe ser cadena/],
      [{ ...makeInput(), source: "x".repeat(TRACE_LIMITS.maxSourceBytes + 1) }, /excede maxSourceBytes/],
      [{ ...makeInput(), extra: true }, /campo desconocido "extra"/],
      [{ ...makeInput(), options: { maxSnapshots: 0 } }, /entero positivo seguro/],
      [
        { ...makeInput(), options: { maxOutputBytes: TRACE_LIMITS.maxOutputBytes + 1 } },
        /excede el límite permitido/,
      ],
    ];
    for (const [bad, pattern] of invalid) {
      const cause = await client.run(bad as RunInput).catch((error: unknown) => error);
      expect(cause).toBeInstanceOf(EngineV2Error);
      expect((cause as EngineV2Error).kind).toBe("validation");
      expect((cause as EngineV2Error).message).toMatch(pattern);
    }
    expect(workers).toHaveLength(0);

    const { promise, worker, request } = await start(client);
    expect(request.requestId).toBe(1);
    const assertion = expect(promise).resolves.toMatchObject({ requestId: 1 });
    worker.reply(makeResult(1));
    await assertion;
  });

  it("inicializa una vez, envía run-v2 validado y resuelve el result-v2 validado", async () => {
    const statuses: string[] = [];
    const client = createClient({ onStatus: (status) => statuses.push(status) });
    const first = client.init();
    const second = client.init();
    expect(workers).toHaveLength(1);
    expect(workers[0]!.posted).toEqual([{ type: "init" }]);
    workers[0]!.reply({ type: "status", status: "loading" });
    workers[0]!.reply({ type: "status", status: "ready" });
    await Promise.all([first, second]);
    expect(statuses).toEqual(["loading", "loading", "ready"]);

    const options: ExecutionOptionsV2 = { maxSnapshots: 5, maxDurationMs: 400 };
    const pending = client.run(makeInput({ options }));
    const assertion = expect(pending).resolves.toMatchObject({ requestId: 1, runId: "run-1" });
    await vi.advanceTimersByTimeAsync(0);
    const request = runRequests(workers[0])[0];
    expect(request).toEqual({
      type: "run-v2",
      protocolVersion: 2,
      requestId: 1,
      runId: "run-1",
      languageId: "python",
      sourceId: "src-1",
      source: 'print("hola")\n',
      options: { maxSnapshots: 5, maxDurationMs: 400 },
    });
    const response = makeResult(1);
    expect(parseWorkerResponseV2(response)).toEqual(response);
    workers[0]!.reply(response);
    await assertion;
    expect(workers[0]!.terminated).toBe(false);
  });

  it("correlaciona solicitudes concurrentes y respuestas fuera de orden", async () => {
    const client = createClient();
    const first = client.run(makeInput({ runId: "run-a" }));
    const second = client.run(makeInput({ runId: "run-b", sourceId: "src-b" }));
    await vi.advanceTimersByTimeAsync(0);
    expect(workers).toHaveLength(1);
    workers[0]!.reply({ type: "status", status: "ready" });
    await vi.advanceTimersByTimeAsync(0);

    const requests = runRequests(workers[0]);
    expect(requests.map((request) => [request.requestId, request.runId])).toEqual([
      [1, "run-a"],
      [2, "run-b"],
    ]);

    const firstAssertion = expect(first).resolves.toMatchObject({
      requestId: 1,
      runId: "run-a",
    });
    const secondAssertion = expect(second).resolves.toMatchObject({
      requestId: 2,
      runId: "run-b",
    });
    workers[0]!.reply(makeResult(2, "run-b", "python", "src-b"));
    workers[0]!.reply(makeResult(1, "run-a", "python", "src-1"));
    await Promise.all([firstAssertion, secondAssertion]);
    expect(workers[0]!.terminated).toBe(false);
  });

  it("rechaza respuestas con runId, languageId o sourceId incoherentes y recrea el Worker", async () => {
    const cases: Array<[string, (requestId: number) => WorkerResultV2]> = [
      ["runId", (requestId) => makeResult(requestId, "otro-run", "python", "src-1")],
      ["languageId", (requestId) => makeResult(requestId, "run-1", "java", "src-1")],
      ["sourceId", (requestId) => makeResult(requestId, "run-1", "python", "otro-source")],
    ];
    for (const [name, build] of cases) {
      workers = [];
      const client = createClient();
      const { promise, worker } = await start(client);
      const assertion = expect(promise).rejects.toMatchObject({ kind: "protocol" });
      worker.reply(build(1));
      await assertion;
      expect(worker.terminated, name).toBe(true);

      const retry = await start(client);
      expect(workers, name).toHaveLength(2);
      const retryAssertion = expect(retry.promise).resolves.toMatchObject({ requestId: 2 });
      retry.worker.reply(makeResult(2));
      await retryAssertion;
    }
  });

  it("rechaza error-v2 con identificadores incoherentes como error de protocolo", async () => {
    const client = createClient();
    const { promise, worker } = await start(client);
    const assertion = expect(promise).rejects.toMatchObject({ kind: "protocol" });
    worker.reply(makeError(1, "falló", "otro-run"));
    await assertion;
    expect(worker.terminated).toBe(true);
  });

  it("rechaza envelopes inválidos y mensajes malformados como error de protocolo", async () => {
    const invalidEnvelopes: unknown[] = [
      { ...makeEnvelope(), protocolVersion: 1 },
      { ...makeEnvelope(), events: [...makeEnvelope().events].reverse() },
      {
        ...makeEnvelope(),
        events: makeEnvelope().events.map((event, index) =>
          index === 1 ? { ...event, eventId: "e0" } : event,
        ),
      },
      { ...makeEnvelope(), status: "error" },
      { ...makeEnvelope(), extra: 1 },
    ];
    const invalidResponses: unknown[] = [
      ...invalidEnvelopes.map((envelope) => ({
        type: "result-v2",
        protocolVersion: 2,
        requestId: 1,
        runId: "run-1",
        languageId: "python",
        result: envelope,
      })),
      { ...makeError(1, "x"), message: "" },
      { ...makeError(1, "x"), message: "x".repeat(2001) },
      { ...makeError(1, "x"), extra: true },
      { type: "result", requestId: 1, result: {} },
      { type: "status", status: "raro" },
      { foo: "bar" },
      null,
    ];

    for (const raw of invalidResponses) {
      workers = [];
      const client = createClient();
      const { promise, worker } = await start(client);
      const assertion = expect(promise).rejects.toMatchObject({ kind: "protocol" });
      worker.reply(raw);
      await assertion;
      expect(worker.terminated).toBe(true);
    }
  });

  it("ignora respuestas tardías del Worker reemplazado, duplicadas o no solicitadas", async () => {
    const client = createClient({ runTimeoutMs: 1000 });
    const timedOut = client.run(makeInput());
    const timeoutAssertion = expect(timedOut).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(0);
    const oldWorker = workers[0]!;
    oldWorker.reply({ type: "status", status: "ready" });
    await vi.advanceTimersByTimeAsync(0);
    expect(runRequests(oldWorker)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1001);
    await timeoutAssertion;
    expect(oldWorker.terminated).toBe(true);

    // Respuesta tardía del Worker ya terminado: se ignora.
    oldWorker.reply(makeResult(1));

    const second = client.run(makeInput({ runId: "run-2" }));
    const secondAssertion = expect(second).resolves.toMatchObject({
      requestId: 2,
      runId: "run-2",
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(workers).toHaveLength(2);
    const newWorker = workers[1]!;
    newWorker.reply({ type: "status", status: "ready" });
    await vi.advanceTimersByTimeAsync(0);
    expect(runRequests(newWorker).map((request) => request.requestId)).toEqual([2]);

    // Respuesta cruzada del Worker viejo con el requestId nuevo: se ignora.
    oldWorker.reply(makeResult(2, "run-2"));
    newWorker.reply(makeResult(2, "run-2"));
    await secondAssertion;

    // Duplicado y requestId desconocido en el Worker vigente: se ignoran.
    newWorker.reply(makeResult(2, "run-2"));
    newWorker.reply(makeResult(99, "run-x"));
    const third = client.run(makeInput({ runId: "run-3" }));
    const thirdAssertion = expect(third).resolves.toMatchObject({
      requestId: 3,
      runId: "run-3",
    });
    await vi.advanceTimersByTimeAsync(0);
    newWorker.reply(makeResult(3, "run-3"));
    await thirdAssertion;
    expect(workers).toHaveLength(2);
    expect(newWorker.terminated).toBe(false);
  });

  it("aplica timeout global y options.maxDurationMs, termina el Worker y se recupera", async () => {
    const client = createClient({ runTimeoutMs: 1000 });
    const { promise, worker } = await start(client);
    const assertion = expect(promise).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(1001);
    await assertion;
    expect(worker.terminated).toBe(true);

    const retry = await start(client);
    expect(workers).toHaveLength(2);
    const retryAssertion = expect(retry.promise).resolves.toMatchObject({ requestId: 2 });
    retry.worker.reply(makeResult(2));
    await retryAssertion;

    const longClient = createClient({ runTimeoutMs: 5000 });
    workers = [];
    const limited = await start(
      longClient,
      makeInput({ runId: "run-limited", options: { maxDurationMs: 300 } }),
    );
    expect(limited.request.options).toEqual({ maxDurationMs: 300 });
    const limitedAssertion = expect(limited.promise).rejects.toMatchObject({
      kind: "timeout",
      message: expect.stringMatching(/maxDurationMs \(300 ms\)/),
    });
    await vi.advanceTimersByTimeAsync(299);
    expect(limited.worker.terminated).toBe(false);
    await vi.advanceTimersByTimeAsync(2);
    await limitedAssertion;
    expect(limited.worker.terminated).toBe(true);

    const recovered = await start(longClient, makeInput({ runId: "run-recovered" }));
    expect(workers).toHaveLength(2);
    expect(recovered.request.requestId).toBe(2);
    const recoveredAssertion = expect(recovered.promise).resolves.toMatchObject({
      requestId: 2,
      runId: "run-recovered",
    });
    recovered.worker.reply(makeResult(2, "run-recovered"));
    await recoveredAssertion;
  });

  it("error-v2 rechaza solo su solicitud y el Worker sigue disponible", async () => {
    const client = createClient();
    const first = await start(client, makeInput({ runId: "run-a" }));
    const second = client.run(makeInput({ runId: "run-b" }));
    const secondAssertion = expect(second).rejects.toMatchObject({
      kind: "run",
      message: /No hay adaptador/,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(workers).toHaveLength(1);
    expect(runRequests(first.worker).map((request) => request.requestId)).toEqual([1, 2]);

    first.worker.reply(makeError(2, "No hay adaptador v2 para este lenguaje.", "run-b"));
    await secondAssertion;
    expect(first.worker.terminated).toBe(false);

    first.worker.reply(makeResult(1, "run-a"));
    await expect(first.promise).resolves.toMatchObject({ requestId: 1, runId: "run-a" });

    const third = client.run(makeInput({ runId: "run-c" }));
    const thirdAssertion = expect(third).resolves.toMatchObject({
      requestId: 3,
      runId: "run-c",
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(workers).toHaveLength(1);
    first.worker.reply(makeResult(3, "run-c"));
    await thirdAssertion;
  });

  it("cancel, terminate y restart rechazan pendientes, terminan el Worker y permiten reintentar", async () => {
    const cancellations: Array<{
      name: string;
      action: (client: TraceEngineV2Client) => void;
      kind: "cancelled" | "worker";
      message: RegExp;
    }> = [
      {
        name: "cancel",
        action: (client) => client.cancel(),
        kind: "cancelled",
        message: /canceló/,
      },
      {
        name: "terminate",
        action: (client) => client.terminate(),
        kind: "worker",
        message: /cerró/,
      },
      {
        name: "restart",
        action: (client) => client.restart(),
        kind: "worker",
        message: /reinició/,
      },
    ];
    for (const { name, action, kind, message } of cancellations) {
      workers = [];
      const client = createClient();
      const { promise, worker } = await start(client);
      const assertion = expect(promise).rejects.toMatchObject({ kind, message });
      action(client);
      await assertion;
      expect(worker.terminated, name).toBe(true);

      // Tras cualquiera de las tres, el cliente se recupera con un Worker nuevo.
      const retry = await start(client);
      expect(workers, name).toHaveLength(2);
      expect(retry.worker.terminated, name).toBe(false);
      const retryAssertion = expect(retry.promise).resolves.toMatchObject({ requestId: 2 });
      retry.worker.reply(makeResult(2));
      await retryAssertion;
    }

    // restart o terminate con el cliente inactivo no crean Workers.
    workers = [];
    const idle = createClient();
    idle.restart();
    idle.terminate();
    expect(workers).toHaveLength(0);
  });

  it("inicialización: comparte promesa, maneja error, timeout y fallo del Worker", async () => {
    const client = createClient();
    const failed = client.init();
    const failedAssertion = expect(failed).rejects.toMatchObject({
      kind: "init",
      message: "wasm no encontrado",
    });
    workers[0]!.reply({ type: "error", phase: "init", message: "wasm no encontrado" });
    await failedAssertion;
    expect(workers[0]!.terminated).toBe(true);

    const retry = client.init();
    expect(workers).toHaveLength(2);
    const retryAssertion = expect(retry).resolves.toBeUndefined();
    workers[1]!.reply({ type: "status", status: "ready" });
    await retryAssertion;

    workers = [];
    const timed = createClient({ initTimeoutMs: 1000 });
    const timedRun = timed.run(makeInput());
    const timedAssertion = expect(timedRun).rejects.toMatchObject({ kind: "timeout" });
    await vi.advanceTimersByTimeAsync(1001);
    await timedAssertion;
    expect(workers[0]!.terminated).toBe(true);
    expect(workers[0]!.posted).toEqual([{ type: "init" }]);

    const recovered = await start(timed);
    expect(workers).toHaveLength(2);
    // El requestId de la ejecución que agotó la inicialización no se reutiliza.
    const recoveredAssertion = expect(recovered.promise).resolves.toMatchObject({ requestId: 2 });
    recovered.worker.reply(makeResult(2));
    await recoveredAssertion;

    workers = [];
    const crashed = createClient();
    const crashRun = crashed.run(makeInput());
    const crashAssertion = expect(crashRun).rejects.toMatchObject({
      kind: "worker",
      message: "se cayó",
    });
    await vi.advanceTimersByTimeAsync(0);
    workers[0]!.crash("se cayó");
    await crashAssertion;
    expect(workers[0]!.terminated).toBe(true);
  });

  it("maneja fallos al crear el Worker o al enviar mensajes sin dejar promesas colgadas", async () => {
    const noWorker = new TraceEngineV2Client(() => {
      throw new Error("sin soporte");
    });
    const noWorkerCause = await noWorker.run(makeInput()).catch((error: unknown) => error);
    expect(noWorkerCause).toBeInstanceOf(EngineV2Error);
    expect(noWorkerCause).toMatchObject({ kind: "init", message: "sin soporte" });

    workers = [];
    const initPostClient = new TraceEngineV2Client(() => {
      const worker = new FakeWorker();
      worker.postError = new Error("post init falló");
      workers.push(worker);
      return worker;
    });
    await expect(initPostClient.init()).rejects.toMatchObject({
      kind: "worker",
      message: "post init falló",
    });
    expect(workers[0]!.terminated).toBe(true);

    workers = [];
    const client = createClient();
    const ready = client.init();
    const readyAssertion = expect(ready).resolves.toBeUndefined();
    workers[0]!.reply({ type: "status", status: "ready" });
    await readyAssertion;
    workers[0]!.postError = new Error("post run falló");
    const runPost = client.run(makeInput());
    const runPostAssertion = expect(runPost).rejects.toMatchObject({
      kind: "worker",
      message: "post run falló",
    });
    await vi.advanceTimersByTimeAsync(0);
    await runPostAssertion;
    expect(workers[0]!.terminated).toBe(true);

    workers[0]!.postError = null;
    const retry = await start(client);
    expect(workers).toHaveLength(2);
    const retryAssertion = expect(retry.promise).resolves.toMatchObject({ requestId: 2 });
    retry.worker.reply(makeResult(2));
    await retryAssertion;
  });
});
