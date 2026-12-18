/**
 * Procedencia Fase 0:
 * [HECHO] 6 pruebas Vitest del protocolo Worker v2 ejecutadas en el estado actual.
 * [PROPUESTA] Cobertura de solicitudes, respuestas, límites y frontera con v1.
 * [LÍMITE] Pruebas de contrato en Node, sin Worker real ni red.
 * [NO VERIFICADO] Despliegue del protocolo v2 en un Worker de navegador.
 */
import { describe, expect, it } from "vitest";
import { TRACE_LIMITS } from "../../../src/domain/limits";
import {
  isWorkerRequestV2,
  parseWorkerRequestV2,
  parseWorkerResponseV2,
  WorkerProtocolV2Error,
} from "../../../src/engine/contracts/protocolV2";
import { isWorkerRequest } from "../../../src/engine/messages";
import { validEnvelope } from "../trace/v2/helpers";

const validRequest = {
  type: "run-v2" as const,
  protocolVersion: 2 as const,
  requestId: 7,
  runId: "run-1",
  languageId: "python-wrapped",
  sourceId: "source-1",
  source: "for n in range(2, 6):\n    print(n)\n",
};

describe("protocolo Worker v2 (Fase 0)", () => {
  it("acepta solicitudes run-v2 válidas y limita opciones a los máximos centrales", () => {
    const parsed = parseWorkerRequestV2(validRequest);
    expect(parsed).toEqual(validRequest);
    expect(isWorkerRequestV2(validRequest)).toBe(true);

    const withOptions = parseWorkerRequestV2({
      ...validRequest,
      options: {
        maxSourceBytes: 1024,
        maxOutputBytes: 2048,
        maxSnapshots: 10,
        maxDurationMs: 500,
      },
    });
    expect(withOptions.options).toEqual({
      maxSourceBytes: 1024,
      maxOutputBytes: 2048,
      maxSnapshots: 10,
      maxDurationMs: 500,
    });
  });

  it("rechaza campos desconocidos, type incorrecto y protocolVersion incorrecta", () => {
    expect(() => parseWorkerRequestV2({ ...validRequest, extra: 1 })).toThrow(
      /campo desconocido "extra"/,
    );
    expect(() => parseWorkerRequestV2({ ...validRequest, type: "run" })).toThrow(
      /type debe ser "run-v2"/,
    );
    expect(() => parseWorkerRequestV2({ ...validRequest, protocolVersion: 1 })).toThrow(
      /protocolVersion debe ser 2/,
    );
    expect(() =>
      parseWorkerRequestV2(JSON.parse('{"__proto__":{"x":1},"type":"run-v2"}')),
    ).toThrow(WorkerProtocolV2Error);
    expect(isWorkerRequestV2({ ...validRequest, type: "run" })).toBe(false);
  });

  it("valida identificadores, fuente y opciones fuera de rango", () => {
    expect(() => parseWorkerRequestV2({ ...validRequest, requestId: 0 })).toThrow(/requestId/);
    expect(() => parseWorkerRequestV2({ ...validRequest, requestId: 1.5 })).toThrow(/requestId/);
    expect(() => parseWorkerRequestV2({ ...validRequest, runId: "" })).toThrow(/runId/);
    expect(() => parseWorkerRequestV2({ ...validRequest, languageId: 3 })).toThrow(/languageId/);
    expect(() => parseWorkerRequestV2({ ...validRequest, source: 3 })).toThrow(/source debe ser cadena/);
    expect(() =>
      parseWorkerRequestV2({ ...validRequest, source: "x".repeat(TRACE_LIMITS.maxSourceBytes + 1) }),
    ).toThrow(/excede maxSourceBytes/);

    expect(() => parseWorkerRequestV2({ ...validRequest, options: null })).toThrow(/options/);
    expect(() => parseWorkerRequestV2({ ...validRequest, options: { extra: 1 } })).toThrow(
      /campo desconocido "extra"/,
    );
    expect(() =>
      parseWorkerRequestV2({
        ...validRequest,
        options: { maxOutputBytes: TRACE_LIMITS.maxOutputBytes + 1 },
      }),
    ).toThrow(/excede el límite permitido/);
    expect(() =>
      parseWorkerRequestV2({ ...validRequest, options: { maxSnapshots: 0 } }),
    ).toThrow(/entero positivo seguro/);
  });

  it("valida respuestas result-v2 y comprueba coherencia con el envelope", () => {
    const envelope = validEnvelope();
    const response = {
      type: "result-v2" as const,
      protocolVersion: 2 as const,
      requestId: 7,
      runId: envelope.runId,
      languageId: envelope.languageId,
      result: envelope,
    };
    const parsed = parseWorkerResponseV2(response);
    expect(parsed.type).toBe("result-v2");
    if (parsed.type !== "result-v2") throw new Error("Tipo inesperado");
    expect(parsed.result.runId).toBe("run-1");
    expect(parsed.result.events).toHaveLength(3);

    expect(() => parseWorkerResponseV2({ ...response, runId: "otro" })).toThrow(/runId no coincide/);
    expect(() => parseWorkerResponseV2({ ...response, languageId: "otro" })).toThrow(
      /languageId no coincide/,
    );
    expect(() => parseWorkerResponseV2({ ...response, extra: 1 })).toThrow(/campo desconocido/);
    expect(() =>
      parseWorkerResponseV2({ ...response, result: { ...envelope, protocolVersion: 1 } }),
    ).toThrow(/protocolVersion debe ser 2/);
  });

  it("valida respuestas error-v2 y rechaza mensajes vacíos o demasiado largos", () => {
    const response = {
      type: "error-v2" as const,
      protocolVersion: 2 as const,
      requestId: 7,
      runId: "run-1",
      languageId: "python-wrapped",
      message: "El adaptador falló.",
    };
    expect(parseWorkerResponseV2(response)).toEqual(response);
    expect(() => parseWorkerResponseV2({ ...response, message: "" })).toThrow(/message/);
    expect(() => parseWorkerResponseV2({ ...response, message: "x".repeat(2001) })).toThrow(
      /message/,
    );
    expect(() => parseWorkerResponseV2({ ...response, extra: 1 })).toThrow(/campo desconocido/);
    expect(() =>
      parseWorkerResponseV2({ type: "result", requestId: 1, result: {} }),
    ).toThrow(/protocolVersion debe ser 2/);
  });

  it("mantiene la frontera v1/v2: los mensajes no se aceptan en el protocolo contrario", () => {
    const v1Request = {
      type: "run",
      requestId: 1,
      exerciseId: "range-principal",
    };
    expect(isWorkerRequest(v1Request)).toBe(true);
    expect(isWorkerRequestV2(v1Request)).toBe(false);
    expect(() => parseWorkerRequestV2(v1Request)).toThrow(/campo desconocido "exerciseId"/);

    expect(isWorkerRequest(validRequest)).toBe(false);
    expect(() => parseWorkerRequestV2({ type: "init" })).toThrow(WorkerProtocolV2Error);
    expect(parseWorkerRequestV2(validRequest).protocolVersion).toBe(2);
  });
});
