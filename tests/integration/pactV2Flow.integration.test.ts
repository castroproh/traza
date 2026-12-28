// Verificación de flujo real: Python → envelope v2 → proyección v1 → PACT → persistencia v2.
import { describe, expect, it } from "vitest";
import { projectTraceV2ToLegacy } from "../../src/domain/trace/v2/projectToV1";
import { createPythonV1Adapter } from "../../src/engine/adapters/python/pythonV1Adapter";
import {
  createPactSession,
  recordAnalysis,
  submitPrediction,
  type StorageLike,
} from "../../src/domain/pact/session";
import {
  isValidPactSessionData,
  loadPactSessionV2,
  savePactSessionV2Snapshot,
  type PactSessionV2SaveResult,
} from "../../src/domain/pact/sessionV2Storage";
import type { PactSession } from "../../src/domain/pact/types";
import { runRealEngine } from "../characterization/realTracer";
import { rangePrediction } from "../unit/pact/helpers";

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe("flujo integrado Python v2 y PACT", () => {
  it("conserva la ejecución real al pasar por envelope, análisis y persistencia", async () => {
    const source = ["for numero in range(2, 6):", "    print(numero)"].join("\n");
    const adapter = createPythonV1Adapter({ run: runRealEngine });
    const envelope = await adapter.execute({
      runId: "run-pact-range",
      sourceId: "source-pact-range",
      source,
    });
    expect(envelope.status).toBe("success");
    expect(envelope.events.length).toBeGreaterThan(0);

    const projected = projectTraceV2ToLegacy(envelope);
    if (projected.status === "unavailable") throw new Error(projected.reasons.join("; "));
    expect(["projected", "partial"]).toContain(projected.status);

    const now = new Date("2026-12-26T16:20:00.000Z");
    let session = createPactSession({ patternId: "RANGE", sessionId: "local-integrated-v2", now });
    session = submitPrediction(session, rangePrediction, now);
    session = recordAnalysis(session, projected.result, now);
    expect(session.analysis?.allMatch).toBe(true);

    const storage = memoryStorage();
    const saved: PactSessionV2SaveResult = savePactSessionV2Snapshot(session, storage, now);
    expect(saved.status).toBe("saved");
    const loaded = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
    expect(loaded.status).toBe("ok");
    if (loaded.status !== "ok") throw new Error("La sesión integrada no se recuperó");
    expect(loaded.record.data.sessionId).toBe("local-integrated-v2");
    expect(loaded.record.data.analysis?.allMatch).toBe(true);
  });
});
