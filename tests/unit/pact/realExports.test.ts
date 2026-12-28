/**
 * Procedencia Fase 0:
 * [HECHO] Pruebas con exportaciones reales 0.8.0 capturadas desde la UI el
 * 2026-12-18 y guardadas en `tests/fixtures/exports/`: cuatro patrones
 * completados, una variante RANGE con evidencia insuficiente y transferencia
 * divergente, y cinco resúmenes de progreso (todas las etapas).
 * [PROPUESTA] Fixtures de compatibilidad v1→v2 y verificación de resumen derivado.
 * [LÍMITE] La exportación completa de la UI solo existe en etapa `completed`; no
 * hay exportaciones completas reales de etapas intermedias.
 * [NO VERIFICADO] Exportaciones reales de otros patrones, otros navegadores o
 * versiones distintas de 0.8.0.
 */
import { describe, expect, it } from "vitest";
import {
  deserializePactSession,
  serializePactSession,
  type StorageLike,
} from "../../../src/domain/pact/session";
import {
  PACT_V2_STORAGE_KEY,
  loadPactSessionV2,
  migratePactSessionV1ToV2Explicit,
} from "../../../src/domain/pact/sessionV2Storage";
import {
  buildSessionExport,
  buildSessionSummary,
  type PactSessionExport,
} from "../../../src/domain/pact/summary";
import rangeCompletedExportJson from "../../fixtures/exports/0.8.0-range-completed.session.json";
import accumulatorsCompletedExportJson from "../../fixtures/exports/0.8.0-acumuladores-completed.session.json";
import conditionalsCompletedExportJson from "../../fixtures/exports/0.8.0-condicionales-completed.session.json";
import functionsCompletedExportJson from "../../fixtures/exports/0.8.0-funciones-completed.session.json";
import rangeInsufficientCompletedExportJson from "../../fixtures/exports/0.8.0-range-insufficient-transfer-mismatch-completed.session.json";
import progressSummaryJson from "../../fixtures/exports/0.8.0-progress-summary.json";
import progressPredictionJson from "../../fixtures/exports/0.8.0-progress-prediction.json";
import progressAnalysisJson from "../../fixtures/exports/0.8.0-progress-analysis.json";
import progressContrastJson from "../../fixtures/exports/0.8.0-progress-contrast.json";
import progressTransferJson from "../../fixtures/exports/0.8.0-progress-transfer.json";

interface ProgressExport {
  pactSession: { patternId: string; stage: string; sessionId: string } | null;
  exportedAt: string;
}

const completedExport = rangeCompletedExportJson as unknown as PactSessionExport;
const progressExport = progressSummaryJson as unknown as ProgressExport;

function expectCurrentSummaryToPreserveHistoricalExport(exported: PactSessionExport): void {
  const initialReasoning = exported.session.prediction
    ? `Razonamiento inicial registrado: "${exported.session.prediction.explanation}".`
    : null;
  const transferPrediction = exported.session.transfer?.prediction
    ? `En la transferencia se predijo "${exported.session.transfer.prediction.expectedOutput}". ` +
      `Razonamiento registrado: "${exported.session.transfer.prediction.explanation}".`
    : null;
  const observations: string[] = [];
  for (const observation of exported.summary.observations) {
    if (observation.startsWith('En la transferencia "') && transferPrediction) {
      observations.push(transferPrediction);
    }
    observations.push(observation);
    if (observation.startsWith("Se registró una predicción inicial") && initialReasoning) {
      observations.push(initialReasoning);
    }
  }
  const expectedSummary = {
    ...exported.summary,
    observations,
  };

  expect(buildSessionSummary(exported.session)).toEqual(expectedSummary);
  expect(buildSessionExport(exported.session, new Date(exported.exportedAt))).toEqual({
    ...exported,
    summary: expectedSummary,
  });
}

const additionalCompletedExports = [
  {
    name: "ACUMULADORES",
    exported: accumulatorsCompletedExportJson as unknown as PactSessionExport,
    statuses: {
      "H-ACC-01": "supported",
      "H-ACC-02": "contradicted",
      "H-ACC-03": "contradicted",
    },
    supported: ["H-ACC-01"],
    contradicted: ["H-ACC-02", "H-ACC-03"],
    unresolved: [],
    answers: 2,
    transferCorrect: true,
  },
  {
    name: "CONDICIONALES",
    exported: conditionalsCompletedExportJson as unknown as PactSessionExport,
    statuses: {
      "H-COND-01": "contradicted",
      "H-COND-02": "contradicted",
      "H-COND-03": "contradicted",
    },
    supported: [],
    contradicted: ["H-COND-01", "H-COND-02", "H-COND-03"],
    unresolved: [],
    answers: 4,
    transferCorrect: true,
  },
  {
    name: "FUNCIONES",
    exported: functionsCompletedExportJson as unknown as PactSessionExport,
    statuses: {
      "H-FUNC-01": "contradicted",
      "H-FUNC-02": "contradicted",
      "H-FUNC-03": "contradicted",
    },
    supported: [],
    contradicted: ["H-FUNC-01", "H-FUNC-02", "H-FUNC-03"],
    unresolved: [],
    answers: 3,
    transferCorrect: true,
  },
  {
    name: "RANGE con evidencia insuficiente y transferencia divergente",
    exported: rangeInsufficientCompletedExportJson as unknown as PactSessionExport,
    statuses: {
      "H-RANGE-01": "insufficient",
      "H-RANGE-02": "insufficient",
    },
    supported: [],
    contradicted: [],
    unresolved: ["H-RANGE-01", "H-RANGE-02"],
    answers: 7,
    transferCorrect: false,
  },
] as const;

const intermediateProgressExports = [
  { stage: "prediction", data: progressPredictionJson as unknown as ProgressExport },
  { stage: "analysis", data: progressAnalysisJson as unknown as ProgressExport },
  { stage: "contrast", data: progressContrastJson as unknown as ProgressExport },
  { stage: "transfer", data: progressTransferJson as unknown as ProgressExport },
] as const;

const fixtureCases = additionalCompletedExports.map((item) => [item.name, item] as const);

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

function collectKeys(value: unknown, out: string[]): void {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, out);
  } else if (typeof value === "object" && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      out.push(key);
      collectKeys(child, out);
    }
  }
}

describe("fixtures reales de exportación 0.8.0 capturadas desde la UI (Fase 0)", () => {
  it("la exportación completa de sesión RANGE conserva esquema v1 y coincide con el resumen derivado", () => {
    expect(completedExport.schemaVersion).toBe(1);
    expect(completedExport.instrumentVersion).toBe("0.8.0");
    expect(completedExport.exportedAt).toBe("2026-12-18T15:03:22.761Z");
    const session = completedExport.session;
    expect(session.schemaVersion).toBe(1);
    expect(session.instrumentVersion).toBe("0.8.0");
    expect(session.patternId).toBe("RANGE");
    expect(session.stage).toBe("completed");
    expect(session.mainExerciseId).toBe("range-principal");
    expect(session.contrast.statuses).toEqual({
      "H-RANGE-01": "contradicted",
      "H-RANGE-02": "supported",
    });
    expect(completedExport.summary.supported).toEqual(["H-RANGE-02"]);
    expect(completedExport.summary.contradicted).toEqual(["H-RANGE-01"]);
    expect(completedExport.summary.unresolved).toEqual([]);

    // La captura histórica permanece intacta; el resumen actual añade los razonamientos registrados.
    expectCurrentSummaryToPreserveHistoricalExport(completedExport);
  });

  it("la sesión real RANGE se deserializa con el deserializador v1 y tolera campos desconocidos", () => {
    const raw = serializePactSession(completedExport.session);
    const loaded = deserializePactSession(raw);
    expect(loaded.status).toBe("ok");
    if (loaded.status !== "ok") throw new Error("No se cargó la sesión real");
    expect(loaded.session).toEqual(completedExport.session);

    const withUnknown = JSON.parse(raw) as Record<string, unknown>;
    withUnknown["campoFuturo"] = { no: "debe entrar" };
    const sanitized = deserializePactSession(JSON.stringify(withUnknown));
    expect(sanitized.status).toBe("ok");
    if (sanitized.status !== "ok") throw new Error("No se cargó la sesión saneada");
    expect(sanitized.session).toEqual(completedExport.session);
    expect("campoFuturo" in sanitized.session).toBe(false);
  });

  it("la exportación de progreso real de RANGE completado tiene la forma del botón Exportar progreso", () => {
    expect(Object.keys(progressExport).sort()).toEqual(["exportedAt", "pactSession"]);
    expect(Number.isNaN(Date.parse(progressExport.exportedAt))).toBe(false);
    expect(progressExport.pactSession).toEqual({
      patternId: "RANGE",
      stage: "completed",
      sessionId: completedExport.session.sessionId,
    });
  });

  it("la sesión real RANGE migra explícitamente a v2 sin tocar la clave v1 ni sobrescribir", () => {
    const rawV1 = serializePactSession(completedExport.session);
    const storage = memoryStorage({
      "traza:pact-session": rawV1,
      "traza:onboarding:v1": "seen",
      "traza:theme": "light",
    });
    const migrated = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: (source) => ({ sessionId: source.sessionId, stage: source.stage }),
      now: new Date("2026-12-18T15:10:00.000Z"),
    });
    expect(migrated.status).toBe("migrated");
    expect(storage.getItem("traza:pact-session")).toBe(rawV1);
    expect(storage.getItem("traza:onboarding:v1")).toBe("seen");
    expect(storage.getItem("traza:theme")).toBe("light");
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).not.toBeNull();
    const loaded = loadPactSessionV2<{ sessionId: string; stage: string }>(storage);
    expect(loaded.status).toBe("ok");
    if (loaded.status !== "ok") throw new Error("No se cargó la copia v2");
    expect(loaded.record.migratedFromSessionId).toBe(completedExport.session.sessionId);
    expect(loaded.record.data).toEqual({
      sessionId: completedExport.session.sessionId,
      stage: "completed",
    });

    const second = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: () => ({ sessionId: "otra", stage: "prediction" }),
    });
    expect(second.status).toBe("conflict-v2");
    expect(storage.getItem("traza:pact-session")).toBe(rawV1);
  });

  it.each(fixtureCases)(
    "la exportación completa real de %s conserva esquema, resumen y transferencia",
    (_name, item) => {
      const { exported } = item;
      expect(exported.schemaVersion).toBe(1);
      expect(exported.instrumentVersion).toBe("0.8.0");
      const session = exported.session;
      expect(session.schemaVersion).toBe(1);
      expect(session.instrumentVersion).toBe("0.8.0");
      expect(session.patternId).toBe(item.name === "RANGE con evidencia insuficiente y transferencia divergente" ? "RANGE" : item.name);
      expect(session.stage).toBe("completed");
      expect(session.contrast.statuses).toEqual(item.statuses);
      expect(session.contrast.answers).toHaveLength(item.answers);
      expect(session.transfer?.evidence?.correct).toBe(item.transferCorrect);
      expect(exported.summary.supported).toEqual(item.supported);
      expect(exported.summary.contradicted).toEqual(item.contradicted);
      expect(exported.summary.unresolved).toEqual(item.unresolved);

      expectCurrentSummaryToPreserveHistoricalExport(exported);
    },
  );

  it.each(fixtureCases)(
    "la exportación completa real de %s se deserializa y migra sin tocar la v1",
    (_name, item) => {
      const { exported } = item;
      const rawV1 = serializePactSession(exported.session);
      const loaded = deserializePactSession(rawV1);
      expect(loaded.status).toBe("ok");
      if (loaded.status !== "ok") throw new Error(`No se cargó ${_name}`);
      expect(loaded.session).toEqual(exported.session);

      const storage = memoryStorage({
        "traza:pact-session": rawV1,
        "traza:otra-clave": "se-conserva",
      });
      const migrated = migratePactSessionV1ToV2Explicit({
        storage,
        migrate: (source) => ({ sessionId: source.sessionId, stage: source.stage }),
        now: new Date("2026-12-18T15:50:00.000Z"),
      });
      expect(migrated.status).toBe("migrated");
      expect(storage.getItem("traza:pact-session")).toBe(rawV1);
      expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
      const loadedV2 = loadPactSessionV2<{ sessionId: string; stage: string }>(storage);
      expect(loadedV2.status).toBe("ok");
      if (loadedV2.status !== "ok") throw new Error(`No se cargó la v2 de ${_name}`);
      expect(loadedV2.record.migratedFromSessionId).toBe(exported.session.sessionId);
      expect(loadedV2.record.data).toEqual({
        sessionId: exported.session.sessionId,
        stage: "completed",
      });

      const second = migratePactSessionV1ToV2Explicit({
        storage,
        migrate: () => ({ sessionId: "otra", stage: "prediction" }),
      });
      expect(second.status).toBe("conflict-v2");
      expect(storage.getItem("traza:pact-session")).toBe(rawV1);
    },
  );

  it("las exportaciones reales de progreso cubren las cinco etapas y conservan la forma exacta", () => {
    const exports = [
      ...intermediateProgressExports.map((item) => item.data),
      progressExport,
    ];
    expect(exports.map((item) => item.pactSession?.stage)).toEqual([
      "prediction",
      "analysis",
      "contrast",
      "transfer",
      "completed",
    ]);
    for (const item of exports) {
      expect(Object.keys(item).sort()).toEqual(["exportedAt", "pactSession"]);
      expect(Number.isNaN(Date.parse(item.exportedAt))).toBe(false);
      expect(item.pactSession?.patternId).toBe("RANGE");
      expect(Object.keys(item.pactSession ?? {}).sort()).toEqual([
        "patternId",
        "sessionId",
        "stage",
      ]);
    }
    const intermediateSessionIds = new Set(
      intermediateProgressExports.map((item) => item.data.pactSession?.sessionId),
    );
    expect(intermediateSessionIds.size).toBe(1);
  });

  it("los fixtures reales no contienen claves de datos personales", () => {
    const fixtures: unknown[] = [
      completedExport,
      progressExport,
      ...additionalCompletedExports.map((item) => item.exported),
      ...intermediateProgressExports.map((item) => item.data),
    ];
    const keys: string[] = [];
    for (const fixture of fixtures) collectKeys(fixture, keys);
    const personalKey = /^(email|correo|correoElectronico|password|contraseña|nombre|apellidos?|telefono|dni)$/i;
    expect(keys.filter((key) => personalKey.test(key))).toEqual([]);
    for (const fixture of fixtures) {
      expect(JSON.stringify(fixture)).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    }
  });
});
