/**
 * Procedencia Fase 0:
 * [HECHO] 6 pruebas Vitest de la proyección v2→v1 ejecutadas en el estado actual.
 * [PROPUESTA] Cobertura de estados projected/partial/unavailable y copia profunda.
 * [LÍMITE] No prueba integración con vistas v1 reales.
 * [NO VERIFICADO] Trazas v2 de otros lenguajes o motores.
 */
import { describe, expect, it } from "vitest";
import { parseTraceEnvelopeV2 } from "../../../../src/domain/trace/v2/parseTraceEnvelopeV2";
import { projectTraceV2ToLegacy } from "../../../../src/domain/trace/v2/projectToV1";
import { validEnvelope } from "./helpers";

describe("proyección conservadora v2 → v1 (Fase 0)", () => {
  it("proyecta un envelope representable en v1 sin inventar campos", () => {
    const envelope = validEnvelope();
    const projected = projectTraceV2ToLegacy(envelope);
    expect(projected.status).toBe("partial");
    if (projected.status === "unavailable") throw new Error("No debería ser unavailable");
    expect(projected.result.success).toBe(true);
    expect(projected.result.output).toBe("2\n3\n");
    expect(projected.result.durationMs).toBe(12);
    expect(projected.result.snapshots).toHaveLength(3);
    expect(projected.result.snapshots[0]).toMatchObject({
      sequence: 0,
      line: 0,
      event: "call",
      callType: "program",
      function: "<module>",
      before: {},
    });
    expect(projected.result.snapshots[1]).toMatchObject({
      sequence: 1,
      line: 1,
      event: "line",
      iteration: 1,
      before: { numero: 2 },
    });
    expect(projected.warnings.join(" ")).toMatch(/cambios incrementales/);
    expect(projected.result.error).toBeUndefined();
    expect(projected.result.errorLine).toBeUndefined();
  });

  it("devuelve projected cuando no hay pérdida de metadatos opcionales", () => {
    const envelope = validEnvelope();
    envelope.events[1]!.state = { variables: { numero: 2 } };
    const projected = projectTraceV2ToLegacy(envelope);
    expect(projected.status).toBe("projected");
    if (projected.status === "unavailable") throw new Error("No debería ser unavailable");
    expect(projected.warnings).toEqual([]);
    expect(projected.result.snapshots[1]?.before).toEqual({ numero: 2 });
  });

  it("marca partial si la proyección pierde columnas, marcos o callId no numérico", () => {
    const envelope = validEnvelope();
    envelope.events[1] = {
      eventId: "e1",
      sequence: 1,
      kind: "line",
      line: 1,
      column: 4,
      frameId: "frame-1",
      callId: "call-abc",
      outputDelta: "2\n",
      state: { frameId: "frame-1", variables: { numero: 2 } },
    };
    const projected = projectTraceV2ToLegacy(envelope);
    expect(projected.status).toBe("partial");
    if (projected.status === "unavailable") throw new Error("No debería ser unavailable");
    expect(projected.result.snapshots[1]?.callId).toBeUndefined();
    expect(projected.warnings.join(" ")).toMatch(/frameId/);
    expect(projected.warnings.join(" ")).toMatch(/column/);
    expect(projected.warnings.join(" ")).toMatch(/outputDelta/);
    expect(projected.warnings.join(" ")).toMatch(/callId no numérico/);
  });

  it("proyecta errores v1 representables y advierte metadatos no representados", () => {
    const envelope = parseTraceEnvelopeV2({
      ...validEnvelope(),
      status: "error",
      output: "",
      error: {
        kind: "runtime",
        message: "falta variable",
        line: 2,
        column: 3,
        languageErrorName: "NameError",
        eventId: "e1",
      },
    });
    const projected = projectTraceV2ToLegacy(envelope);
    expect(projected.status).toBe("partial");
    if (projected.status === "unavailable") throw new Error("No debería ser unavailable");
    expect(projected.result.success).toBe(false);
    expect(projected.result.error).toBe("falta variable");
    expect(projected.result.errorKind).toBe("runtime");
    expect(projected.result.errorLine).toBe(2);
    expect(projected.warnings.join(" ")).toMatch(/Error.column/);
    expect(projected.warnings.join(" ")).toMatch(/languageErrorName/);
    expect(projected.warnings.join(" ")).toMatch(/eventId/);
  });

  it("devuelve unavailable si hay eventos o errores no representables en v1", () => {
    const branchEvent = validEnvelope();
    branchEvent.events.push({
      eventId: "e3",
      sequence: 3,
      kind: "branch",
      line: 2,
      condition: {
        id: "cond-1",
        line: 2,
        expression: "n > 1",
        result: true,
        hasElse: false,
        branch: "then",
      },
      state: { variables: { numero: 2 } },
    });
    const unavailable = projectTraceV2ToLegacy(branchEvent);
    expect(unavailable.status).toBe("unavailable");
    if (unavailable.status !== "unavailable") throw new Error("Debía ser unavailable");
    expect(unavailable.reasons.join(" ")).toMatch(/"branch"/);

    const timeout = validEnvelope();
    timeout.status = "timeout";
    timeout.error = { kind: "timeout", message: "tiempo agotado" };
    const timeoutProjection = projectTraceV2ToLegacy(timeout);
    expect(timeoutProjection.status).toBe("unavailable");
    if (timeoutProjection.status !== "unavailable") throw new Error("Debía ser unavailable");
    expect(timeoutProjection.reasons.join(" ")).toMatch(/timeout/);

    const noVariables = validEnvelope();
    delete noVariables.events[1]!.state;
    const missing = projectTraceV2ToLegacy(noVariables);
    expect(missing.status).toBe("unavailable");
    if (missing.status !== "unavailable") throw new Error("Debía ser unavailable");
    expect(missing.reasons.join(" ")).toMatch(/state\.variables/);
  });

  it("copia valores y condiciones sin compartir referencias con el envelope", () => {
    const envelope = validEnvelope();
    envelope.events[1]!.condition = {
      id: "cond-1",
      line: 1,
      expression: "x > 0",
      result: true,
      hasElse: true,
      branch: "then",
    };
    envelope.events[1]!.state = {
      variables: { lista: [1, 2], objeto: { a: 3 } },
    };
    const projected = projectTraceV2ToLegacy(envelope);
    if (projected.status === "unavailable") throw new Error("No debería ser unavailable");
    const snapshot = projected.result.snapshots[1]!;
    expect(snapshot.condition).toEqual({
      id: "cond-1",
      line: 1,
      expression: "x > 0",
      result: true,
      hasElse: true,
      branch: "then",
    });
    (snapshot.before["lista"] as number[]).push(99);
    expect(envelope.events[1]?.state?.variables?.["lista"]).toEqual([1, 2]);
    snapshot.condition!.expression = "otro";
    expect(envelope.events[1]?.condition?.expression).toBe("x > 0");
  });
});
