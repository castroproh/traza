/**
 * Procedencia Fase 0:
 * [HECHO] 9 pruebas Vitest del parser v2 ejecutadas en el estado actual.
 * [PROPUESTA] Cobertura de rechazo estricto, límites, errores y capacidades.
 * [LÍMITE] No agota todos los valores JSON posibles ni valida semántica de ejecución.
 * [NO VERIFICADO] Envelopes producidos por adaptadores reales futuros.
 */
import { describe, expect, it } from "vitest";
import { TRACE_LIMITS } from "../../../../src/domain/limits";
import {
  parseLanguageCapabilities,
  parseSemanticTraceEvent,
  parseTraceEnvelopeV2,
  TraceV2ProtocolError,
} from "../../../../src/domain/trace/v2/parseTraceEnvelopeV2";
import { validCapabilities, validEnvelope } from "./helpers";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

describe("contrato semántico v2: parser estricto (Fase 0)", () => {
  it("acepta un envelope válido como objeto o como texto JSON y devuelve copia", () => {
    const input = validEnvelope();
    const parsed = parseTraceEnvelopeV2(JSON.stringify(input));
    expect(parsed.protocolVersion).toBe(2);
    expect(parsed.languageId).toBe("python-wrapped");
    expect(parsed.events).toHaveLength(3);
    expect(parsed.events[1]?.state?.variables).toEqual({ numero: 2 });
    expect(parsed.provenance.engine).toBe("observed");

    const cloneInput = clone(input);
    const original = clone(input);
    const parsedObject = parseTraceEnvelopeV2(cloneInput);
    expect(parsedObject).toEqual(original);
    cloneInput.events[1]!.state!.variables = { numero: 999 };
    expect(parsedObject.events[1]?.state?.variables).toEqual({ numero: 2 });
  });

  it("rechaza protocolVersion distinta de 2 y JSON inválido", () => {
    expect(() => parseTraceEnvelopeV2("{no")).toThrow(TraceV2ProtocolError);
    expect(() => parseTraceEnvelopeV2("{no")).toThrow(/JSON válido/);
    expect(() => parseTraceEnvelopeV2([])).toThrow(/objeto/);
    const bad = { ...validEnvelope(), protocolVersion: 1 };
    expect(() => parseTraceEnvelopeV2(bad)).toThrow(/protocolVersion debe ser 2/);
  });

  it("rechaza campos desconocidos y claves prohibidas en cualquier nivel", () => {
    const extraTop = { ...validEnvelope(), extra: true };
    expect(() => parseTraceEnvelopeV2(extraTop)).toThrow(/campo desconocido "extra"/);

    const extraEvent = validEnvelope();
    (extraEvent.events[0] as unknown as Record<string, unknown>)["extra"] = 1;
    expect(() => parseTraceEnvelopeV2(extraEvent)).toThrow(/Evento: campo desconocido "extra"/);

    const extraProvenance = validEnvelope();
    (extraProvenance.provenance as unknown as Record<string, unknown>)["extra"] = 1;
    expect(() => parseTraceEnvelopeV2(extraProvenance)).toThrow(/campo desconocido "extra"/);

    const protoKey = JSON.parse(
      '{"eventId":"e0","sequence":0,"kind":"call","line":0,"state":{"variables":{"__proto__":1}}}',
    ) as unknown;
    expect(() => parseSemanticTraceEvent(protoKey)).toThrow(/clave no permitida "__proto__"/);

    const protoTop = JSON.parse(
      JSON.stringify(validEnvelope()).replace('"runId":"run-1"', '"__proto__":{"x":1},"runId":"run-1"'),
    ) as unknown;
    expect(() => parseTraceEnvelopeV2(protoTop)).toThrow(/campo desconocido "__proto__"/);
  });

  it("rechaza secuencias rotas, eventId duplicado y tipos de evento desconocidos", () => {
    const broken = validEnvelope();
    broken.events[2]!.sequence = 5;
    expect(() => parseTraceEnvelopeV2(broken)).toThrow(/secuencia rota/);

    const duplicate = validEnvelope();
    duplicate.events[2]!.eventId = "e1";
    expect(() => parseTraceEnvelopeV2(duplicate)).toThrow(/eventId duplicado/);

    const unknownKind = validEnvelope();
    (unknownKind.events[1] as unknown as Record<string, unknown>)["kind"] = "teleport";
    expect(() => parseTraceEnvelopeV2(unknownKind)).toThrow(/kind desconocido/);

    const badLine = validEnvelope();
    badLine.events[1]!.line = -1;
    expect(() => parseTraceEnvelopeV2(badLine)).toThrow(/Evento.line/);

    const badColumn = validEnvelope();
    badColumn.events[1]!.column = 0;
    expect(() => parseTraceEnvelopeV2(badColumn)).toThrow(/column inválida/);

    const badIteration = validEnvelope();
    badIteration.events[1]!.iteration = 0;
    expect(() => parseTraceEnvelopeV2(badIteration)).toThrow(/iteration debe ser entero positivo/);
  });

  it("aplica los límites centrales de valores, salida y cantidad de eventos", () => {
    const longString = validEnvelope();
    longString.events[1]!.state = {
      variables: { texto: "a".repeat(TRACE_LIMITS.maxStringLength + 1) },
    };
    expect(() => parseTraceEnvelopeV2(longString)).toThrow(/cadena mayor que/);

    const deepArray: unknown = [[[[["fondo"]]]]];
    const deep = validEnvelope();
    (deep.events[1]!.state!.variables as Record<string, unknown>)["anidado"] = deepArray;
    expect(() => parseTraceEnvelopeV2(deep)).toThrow(/profundidad de valor excedida/);

    const manyItems = validEnvelope();
    manyItems.events[1]!.state = {
      variables: { lista: Array.from({ length: TRACE_LIMITS.maxItems + 1 }, (_, i) => i) },
    };
    expect(() => parseTraceEnvelopeV2(manyItems)).toThrow(/más de 50 elementos/);

    const bigOutput = validEnvelope();
    bigOutput.output = "x".repeat(TRACE_LIMITS.maxOutputBytes + 1);
    expect(() => parseTraceEnvelopeV2(bigOutput)).toThrow(/salida máxima/);

    const tooManyEvents = validEnvelope();
    tooManyEvents.events = Array.from({ length: TRACE_LIMITS.maxSnapshots + 1 }, (_, index) => ({
      eventId: `e${index}`,
      sequence: index,
      kind: "line" as const,
      line: 1,
    }));
    expect(() => parseTraceEnvelopeV2(tooManyEvents)).toThrow(/excede 2000 eventos/);

    const nonFinite = validEnvelope();
    nonFinite.events[1]!.state = { variables: { numero: Number.NaN } };
    expect(() => parseTraceEnvelopeV2(nonFinite)).toThrow(/número no finito/);
  });

  it("valida coherencia entre status y error, y referencias de error", () => {
    const successWithError = validEnvelope();
    successWithError.error = { kind: "runtime", message: "fallo" };
    expect(() => parseTraceEnvelopeV2(successWithError)).toThrow(/success no admite error/);

    const errorWithoutError = validEnvelope();
    errorWithoutError.status = "error";
    expect(() => parseTraceEnvelopeV2(errorWithoutError)).toThrow(/status error requiere/);

    const missingRef = validEnvelope();
    missingRef.status = "error";
    missingRef.error = { kind: "runtime", message: "fallo", eventId: "inexistente" };
    expect(() => parseTraceEnvelopeV2(missingRef)).toThrow(/referencia un evento inexistente/);

    const validError = validEnvelope();
    validError.status = "error";
    validError.error = {
      kind: "runtime",
      message: "ZeroDivisionError",
      line: 1,
      column: 2,
      languageErrorName: "ZeroDivisionError",
      eventId: "e1",
    };
    const parsed = parseTraceEnvelopeV2(validError);
    expect(parsed.status).toBe("error");
    expect(parsed.error).toMatchObject({
      kind: "runtime",
      line: 1,
      column: 2,
      eventId: "e1",
    });
  });

  it("valida capacidades: completas, sin contradicciones y sin pasos sin breakpoints reales", () => {
    expect(parseLanguageCapabilities(validCapabilities())).toEqual(validCapabilities());

    const missingKey = { ...validCapabilities() } as Record<string, unknown>;
    delete missingKey["offlineCold"];
    expect(() => parseLanguageCapabilities(missingKey)).toThrow(/offlineCold/);

    const unknownKey = { ...validCapabilities(), extra: "full" };
    expect(() => parseLanguageCapabilities(unknownKey)).toThrow(/campo desconocido "extra"/);

    const badValue = { ...validCapabilities(), trace: "maybe" };
    expect(() => parseLanguageCapabilities(badValue)).toThrow(/full, partial o none/);

    const stepsWithoutBreakpoints = {
      ...validCapabilities(),
      engineBreakpoints: "none",
      stepInto: "full",
    };
    expect(() => parseLanguageCapabilities(stepsWithoutBreakpoints)).toThrow(/contradictorias/i);

    const aliasesWithoutIdentity = {
      ...validCapabilities(),
      objectIdentity: "none",
      aliases: "partial",
    };
    expect(() => parseLanguageCapabilities(aliasesWithoutIdentity)).toThrow(/identidad de objetos/);
  });

  it("valida provenance observado y limita sus cadenas", () => {
    const notObserved = validEnvelope();
    (notObserved.provenance as unknown as Record<string, unknown>)["engine"] = "simulated";
    expect(() => parseTraceEnvelopeV2(notObserved)).toThrow(/provenance.engine/);

    const emptyLimitation = validEnvelope();
    emptyLimitation.provenance.limitations = [""];
    expect(() => parseTraceEnvelopeV2(emptyLimitation)).toThrow(/limitations\[0\]/);

    const extraLimitationField = validEnvelope();
    (extraLimitationField.provenance as unknown as Record<string, unknown>)["extra"] = 1;
    expect(() => parseTraceEnvelopeV2(extraLimitationField)).toThrow(/provenance: campo desconocido/);
  });

  it("valida observaciones de estado, condición y cambios incrementales", () => {
    const condition = validEnvelope();
    condition.events[1]!.condition = {
      id: "cond-1",
      line: 1,
      expression: "n > 2",
      result: true,
      hasElse: false,
      branch: "then",
      branchLine: 2,
      notExecuted: "else",
    };
    const parsed = parseTraceEnvelopeV2(condition);
    expect(parsed.events[1]?.condition?.branch).toBe("then");

    const badCondition = validEnvelope();
    badCondition.events[1]!.condition = {
      id: "cond-1",
      line: 1,
      expression: "n > 2",
      result: true,
      hasElse: "no" as unknown as boolean,
      branch: "then",
    };
    expect(() => parseTraceEnvelopeV2(badCondition)).toThrow(/hasElse debe ser booleano/);

    const badBranch = validEnvelope();
    (badBranch.events[1]!.condition as unknown as Record<string, unknown>) = {
      id: "cond-1",
      line: 1,
      expression: "n > 2",
      result: true,
      hasElse: false,
      branch: "maybe",
    };
    expect(() => parseTraceEnvelopeV2(badBranch)).toThrow(/branch desconocida/);

    const emptyChange = validEnvelope();
    emptyChange.events[1]!.state = { changes: [{ name: "numero" }] };
    expect(() => parseTraceEnvelopeV2(emptyChange)).toThrow(/no tiene estado previo ni posterior/);

    const emptyState = validEnvelope();
    emptyState.events[1]!.state = {};
    expect(() => parseTraceEnvelopeV2(emptyState)).toThrow(/observación vacía/);

    const badLimits = validEnvelope();
    (badLimits.limitsApplied as Record<string, unknown>)["objeto"] = { valor: 1 };
    expect(() => parseTraceEnvelopeV2(badLimits)).toThrow(/limitsApplied.objeto/);
  });
});
