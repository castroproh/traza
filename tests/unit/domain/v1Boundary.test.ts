/**
 * Procedencia Fase 0:
 * [HECHO] Pruebas Vitest de la frontera v1/v2 y de `parseEngineJson`.
 * [PROPUESTA] Verifica que los nuevos contratos no alteran los v1 existentes.
 * [LÍMITE] No sustituye pruebas de regresión E2E ni de seguridad.
 * [NO VERIFICADO] Compatibilidad con artefactos persistidos de versiones futuras.
 */
import { describe, expect, it } from "vitest";
import demo from "../../fixtures/demo-trace.cpython.json";
import { EngineProtocolError, parseEngineJson } from "../../../src/domain/parseTrace";
import { PACT_STORAGE_KEY } from "../../../src/domain/pact/session";
import { PACT_SCHEMA_VERSION } from "../../../src/domain/pact/types";
import { isWorkerRequest } from "../../../src/engine/messages";
import { isWorkerRequestV2 } from "../../../src/engine/contracts/protocolV2";
import { validEnvelope } from "../trace/v2/helpers";

describe("frontera de contrato v1 (Fase 0): sin cambios ni mezcla con v2", () => {
  it("mantiene constantes y protocolo v1 intactos", () => {
    expect(PACT_SCHEMA_VERSION).toBe(1);
    expect(PACT_STORAGE_KEY).toBe("traza:pact-session");
    expect(
      isWorkerRequest({ type: "run", requestId: 1, exerciseId: "range-principal" }),
    ).toBe(true);
    expect(
      isWorkerRequest({ type: "run-source", requestId: 2, activityId: "a", codeVersion: 1, source: "x" }),
    ).toBe(true);
    expect(isWorkerRequest({ type: "init" })).toBe(true);
  });

  it("parseEngineJson sigue interpretando la traza v1 real del fixture", () => {
    const parsed = parseEngineJson(JSON.stringify(demo));
    expect(parsed.output).toContain("6");
    expect(parsed.snapshots[0]?.event).toBe("call");
    expect(parsed.snapshots.every((snapshot, index) => snapshot.sequence === index)).toBe(true);
  });

  it("parseEngineJson no acepta el envelope v2 como si fuera v1", () => {
    const envelope = validEnvelope();
    expect(envelope.protocolVersion).toBe(2);
    expect(() => parseEngineJson(JSON.stringify(envelope))).toThrow(EngineProtocolError);
    expect(() => parseEngineJson(JSON.stringify(envelope))).toThrow(/Falta la lista de eventos/);
  });

  it("los mensajes v2 no se confunden con solicitudes v1 ni al contrario", () => {
    const requestV2 = {
      type: "run-v2",
      protocolVersion: 2,
      requestId: 1,
      runId: "run-1",
      languageId: "python-wrapped",
      sourceId: "source-1",
      source: "print(1)",
    };
    expect(isWorkerRequest(requestV2)).toBe(false);
    expect(isWorkerRequestV2(requestV2)).toBe(true);
    expect(
      isWorkerRequestV2({ type: "run", requestId: 1, exerciseId: "range-principal" }),
    ).toBe(false);
  });
});
