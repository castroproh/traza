/**
 * Procedencia Fase 0:
 * [HECHO] Pruebas Vitest con almacenamiento en memoria ejecutadas en el estado actual.
 * [PROPUESTA] Cobertura de clave separada, migración explícita, conflictos, recuperación y descarte seguro.
 * [LÍMITE] No usa localStorage real ni cuotas reales de navegador.
 * [NO VERIFICADO] Comportamiento en navegadores con almacenamiento bloqueado/lleno.
 */
import { describe, expect, it } from "vitest";
import {
  PACT_STORAGE_KEY,
  serializePactSession,
  type StorageLike,
} from "../../../src/domain/pact/session";
import {
  PACT_V2_STORAGE_KEY,
  discardInvalidPactSessionV2Snapshot,
  discardPactSessionV2MigrationCopy,
  deserializePactSessionV2,
  clearPactSessionV2Snapshot,
  isValidPactSessionData,
  loadPactSessionV2,
  migratePactSessionV1ToV2Explicit,
  savePactSessionV2Snapshot,
  serializePactSessionV2,
} from "../../../src/domain/pact/sessionV2Storage";
import { completedRangeSession } from "./helpers";
import type { PactSession } from "../../../src/domain/pact/types";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Map<string, string>;
  failSet?: boolean;
  hideWrite?: boolean;
} {
  const data = new Map(Object.entries(initial));
  const storage: StorageLike & {
    data: Map<string, string>;
    failSet?: boolean;
    hideWrite?: boolean;
  } = {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      if (storage.failSet) throw new Error("cuota agotada");
      if (!storage.hideWrite) data.set(key, value);
    },
    removeItem: (key) => void data.delete(key),
  };
  return storage;
}

const now = new Date("2026-12-18T09:00:00.000Z");
const isString = (value: unknown): boolean => typeof value === "string";

describe("almacenamiento v2 separado y migración explícita (Fase 0)", () => {
  it("guarda y actualiza la instantánea de la misma sesión sin cambiar su fecha de origen", () => {
    const session = completedRangeSession();
    const storage = memoryStorage();
    const first = savePactSessionV2Snapshot(session, storage, now);
    expect(first.status).toBe("saved");
    const updated = { ...session, updatedAt: "2026-12-18T10:00:00.000Z" };
    const second = savePactSessionV2Snapshot(updated, storage, new Date("2026-12-18T11:00:00.000Z"));
    expect(second.status).toBe("saved");
    const loaded = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
    expect(loaded.status).toBe("ok");
    if (loaded.status !== "ok") throw new Error("No cargó la instantánea actualizada");
    expect(loaded.record.data.updatedAt).toBe(updated.updatedAt);
    expect(loaded.record.migratedAt).toBe(now.toISOString());
  });

  it("rechaza sobrescribir una instantánea de otra sesión y permite borrarla por id", () => {
    const storage = memoryStorage();
    const session = completedRangeSession();
    expect(savePactSessionV2Snapshot(session, storage, now).status).toBe("saved");
    const other = { ...session, sessionId: "local-other-session" };
    const conflict = savePactSessionV2Snapshot(other, storage, now);
    expect(conflict.status).toBe("conflict-v2");
    expect(clearPactSessionV2Snapshot(other.sessionId, storage)).toBe(false);
    expect(clearPactSessionV2Snapshot(session.sessionId, storage)).toBe(true);
    expect(loadPactSessionV2(storage)).toEqual({ status: "none" });
  });

  it("usa una clave separada y no toca `traza:pact-session`", () => {
    expect(PACT_STORAGE_KEY).toBe("traza:pact-session");
    expect(PACT_V2_STORAGE_KEY).toBe("traza:pact-session:v2");
    expect(PACT_V2_STORAGE_KEY).not.toBe(PACT_STORAGE_KEY);
  });

  it("devuelve none si no hay sesión v2 o almacenamiento", () => {
    expect(loadPactSessionV2(null)).toEqual({ status: "none" });
    expect(loadPactSessionV2(memoryStorage())).toEqual({ status: "none" });
  });

  it("migra explícitamente una sesión v1 válida sin modificar ni borrar la v1", () => {
    const session = completedRangeSession();
    const rawV1 = serializePactSession(session);
    const storage = memoryStorage({
      [PACT_STORAGE_KEY]: rawV1,
      "traza:otra-clave": "se-conserva",
    });
    const result = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: (source) => ({ migrated: source.sessionId, stage: source.stage }),
      isValidData: (value) =>
        typeof value === "object" && value !== null && !Array.isArray(value),
      now,
    });
    expect(result.status).toBe("migrated");
    if (result.status !== "migrated") throw new Error("No migró");
    expect(result.record).toMatchObject({
      schemaVersion: 2,
      sourceSchemaVersion: 1,
      sourceStorageKey: "traza:pact-session",
      migratedFromSessionId: "local-test-session",
      migratedAt: now.toISOString(),
      data: { migrated: "local-test-session", stage: "completed" },
    });
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(rawV1);
    expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(serializePactSessionV2(result.record));

    const loaded = loadPactSessionV2<{ migrated: string; stage: string }>(
      storage,
      (value) => typeof value === "object" && value !== null,
    );
    expect(loaded.status).toBe("ok");
    if (loaded.status !== "ok") throw new Error("No cargó");
    expect(loaded.record.data).toEqual({ migrated: "local-test-session", stage: "completed" });
  });

  it("no sobrescribe una v2 existente y devuelve conflict-v2", () => {
    const rawV1 = serializePactSession(completedRangeSession());
    const storage = memoryStorage({
      [PACT_STORAGE_KEY]: rawV1,
      [PACT_V2_STORAGE_KEY]: '"existente"',
    });
    const result = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: () => "nuevo",
      now,
    });
    expect(result.status).toBe("conflict-v2");
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe('"existente"');
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(rawV1);
  });

  it("informa no-v1, invalid-v1, transform-failed y storage-error sin efectos laterales", () => {
    expect(
      migratePactSessionV1ToV2Explicit({ storage: null, migrate: () => 1 }),
    ).toEqual({ status: "no-storage" });
    expect(
      migratePactSessionV1ToV2Explicit({ storage: memoryStorage(), migrate: () => 1 }),
    ).toEqual({ status: "no-v1" });

    const corruptStorage = memoryStorage({ [PACT_STORAGE_KEY]: "{no-json" });
    const invalid = migratePactSessionV1ToV2Explicit({
      storage: corruptStorage,
      migrate: () => 1,
    });
    expect(invalid.status).toBe("invalid-v1");
    expect(corruptStorage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();

    const storage = memoryStorage({ [PACT_STORAGE_KEY]: serializePactSession(completedRangeSession()) });
    const thrown = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: () => {
        throw new Error("transformación rota");
      },
    });
    expect(thrown).toMatchObject({ status: "transform-failed", message: "transformación rota" });
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();

    const rejected = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: () => 42,
      isValidData: isString,
    });
    expect(rejected.status).toBe("transform-failed");
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();

    const badDate = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: () => 1,
      now: new Date("fecha inválida"),
    });
    expect(badDate.status).toBe("transform-failed");

    const brokenRead: StorageLike = {
      getItem: () => {
        throw new Error("lectura bloqueada");
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    const readError = migratePactSessionV1ToV2Explicit({ storage: brokenRead, migrate: () => 1 });
    expect(readError).toMatchObject({ status: "storage-error", message: "lectura bloqueada" });
  });

  it("detecta fallos de escritura o de verificación posterior", () => {
    const rawV1 = serializePactSession(completedRangeSession());
    const failing = memoryStorage({ [PACT_STORAGE_KEY]: rawV1 });
    failing.failSet = true;
    const failed = migratePactSessionV1ToV2Explicit({
      storage: failing,
      migrate: () => ({ ok: true }),
      now,
    });
    expect(failed).toMatchObject({ status: "write-failed", message: "cuota agotada" });
    expect(failing.getItem(PACT_STORAGE_KEY)).toBe(rawV1);

    const hidden = memoryStorage({ [PACT_STORAGE_KEY]: rawV1 });
    hidden.hideWrite = true;
    const mismatch = migratePactSessionV1ToV2Explicit({
      storage: hidden,
      migrate: () => ({ ok: true }),
      now,
    });
    expect(mismatch.status).toBe("write-failed");
    if (mismatch.status !== "write-failed") throw new Error("Debía ser write-failed");
    expect(mismatch.message).toMatch(/no se pudo verificar/);
  });

  it("rechaza en deserialización esquemas incompatibles, campos desconocidos y datos corruptos", () => {
    const validRecord = {
      schemaVersion: 2,
      sourceSchemaVersion: 1,
      sourceStorageKey: "traza:pact-session",
      migratedFromSessionId: "local-1",
      migratedAt: now.toISOString(),
      data: { a: 1 },
    };
    expect(deserializePactSessionV2(JSON.stringify(validRecord)).status).toBe("ok");
    expect(deserializePactSessionV2("{no").status).toBe("corrupt");
    expect(deserializePactSessionV2("[]").status).toBe("corrupt");
    expect(deserializePactSessionV2(JSON.stringify({ ...validRecord, schemaVersion: 3 }))).toEqual({
      status: "incompatible",
      message: "La sesión v2 guardada pertenece a otro esquema.",
    });
    expect(
      deserializePactSessionV2(JSON.stringify({ ...validRecord, extra: true })).status,
    ).toBe("corrupt");
    expect(
      deserializePactSessionV2(JSON.stringify({ ...validRecord, sourceSchemaVersion: 2 })).status,
    ).toBe("corrupt");
    expect(
      deserializePactSessionV2(
        JSON.stringify({ ...validRecord, sourceStorageKey: "otra:clave" }),
      ).status,
    ).toBe("corrupt");
    expect(
      deserializePactSessionV2(JSON.stringify({ ...validRecord, migratedFromSessionId: "" })).status,
    ).toBe("corrupt");
    expect(
      deserializePactSessionV2(JSON.stringify({ ...validRecord, migratedAt: "no-es-fecha" })).status,
    ).toBe("corrupt");
    const withoutData = { ...validRecord } as Record<string, unknown>;
    delete withoutData["data"];
    expect(deserializePactSessionV2(JSON.stringify(withoutData)).status).toBe("corrupt");
    expect(
      deserializePactSessionV2(JSON.stringify(validRecord), () => false).status,
    ).toBe("corrupt");

    const corruptStorage: StorageLike = {
      getItem: () => {
        throw new Error("sin acceso");
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    expect(loadPactSessionV2(corruptStorage)).toMatchObject({
      status: "corrupt",
      message: "No se pudo leer el almacenamiento v2.",
    });
  });

  it("descarta solo una copia v2 de migración reconocible y conserva la v1", () => {
    const rawV1 = serializePactSession(completedRangeSession());
    const storage = memoryStorage({
      [PACT_STORAGE_KEY]: rawV1,
      "traza:ajustes": "otra-cosa",
    });
    migratePactSessionV1ToV2Explicit({ storage, migrate: () => ({ ok: true }), now });
    expect(discardPactSessionV2MigrationCopy(storage)).toBe(true);
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(rawV1);
    expect(storage.getItem("traza:ajustes")).toBe("otra-cosa");
    expect(discardPactSessionV2MigrationCopy(storage)).toBe(false);
    expect(discardPactSessionV2MigrationCopy(null)).toBe(false);

    const unexpected = memoryStorage({ [PACT_V2_STORAGE_KEY]: '"no-es-copia-v2"' });
    expect(discardPactSessionV2MigrationCopy(unexpected)).toBe(false);
    expect(unexpected.getItem(PACT_V2_STORAGE_KEY)).toBe('"no-es-copia-v2"');

    const readOnly = memoryStorage({ [PACT_V2_STORAGE_KEY]: serializePactSessionV2({
      schemaVersion: 2,
      sourceSchemaVersion: 1,
      sourceStorageKey: "traza:pact-session",
      migratedFromSessionId: "local-1",
      migratedAt: now.toISOString(),
      data: null,
    }) });
    readOnly.removeItem = () => {
      throw new Error("no se puede borrar");
    };
    expect(discardPactSessionV2MigrationCopy(readOnly)).toBe(false);

    const unreadable: StorageLike = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    expect(discardPactSessionV2MigrationCopy(unreadable)).toBe(false);
  });

  it("descarta solo una instantánea v2 corrupta o incompatible sin tocar copias válidas ni otras claves", () => {
    for (const rawInvalid of ["{json roto", JSON.stringify({ schemaVersion: 3 })]) {
      const storage = memoryStorage({
        [PACT_V2_STORAGE_KEY]: rawInvalid,
        "traza:otra-clave": "se-conserva",
      });
      expect(discardInvalidPactSessionV2Snapshot(storage)).toBe(true);
      expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
      expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
    }

    const invalidData = serializePactSessionV2({
      schemaVersion: 2,
      sourceSchemaVersion: 1,
      sourceStorageKey: "traza:pact-session",
      migratedFromSessionId: "local-1",
      migratedAt: now.toISOString(),
      data: { noEsUnaSesion: true },
    });
    const damagedData = memoryStorage({ [PACT_V2_STORAGE_KEY]: invalidData });
    expect(discardInvalidPactSessionV2Snapshot(damagedData)).toBe(true);
    expect(damagedData.getItem(PACT_V2_STORAGE_KEY)).toBeNull();

    const validStorage = memoryStorage();
    const session = completedRangeSession();
    expect(savePactSessionV2Snapshot(session, validStorage, now).status).toBe("saved");
    const rawValid = validStorage.getItem(PACT_V2_STORAGE_KEY);
    expect(discardInvalidPactSessionV2Snapshot(validStorage)).toBe(false);
    expect(validStorage.getItem(PACT_V2_STORAGE_KEY)).toBe(rawValid);

    expect(discardInvalidPactSessionV2Snapshot(null)).toBe(false);
    expect(discardInvalidPactSessionV2Snapshot(memoryStorage())).toBe(false);

    const unreadable: StorageLike = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    expect(discardInvalidPactSessionV2Snapshot(unreadable)).toBe(false);

    const readOnly = memoryStorage({ [PACT_V2_STORAGE_KEY]: "{json roto" });
    readOnly.removeItem = () => {
      throw new Error("no se puede borrar");
    };
    expect(discardInvalidPactSessionV2Snapshot(readOnly)).toBe(false);
    expect(readOnly.getItem(PACT_V2_STORAGE_KEY)).toBe("{json roto");

    const noopRemove = memoryStorage({ [PACT_V2_STORAGE_KEY]: "{json roto" });
    noopRemove.removeItem = () => undefined;
    expect(discardInvalidPactSessionV2Snapshot(noopRemove)).toBe(false);
    expect(noopRemove.getItem(PACT_V2_STORAGE_KEY)).toBe("{json roto");

    const verificationFails = memoryStorage({ [PACT_V2_STORAGE_KEY]: "{json roto" });
    const originalRemove = verificationFails.removeItem;
    const originalGetItem = verificationFails.getItem;
    let failVerification = false;
    verificationFails.getItem = (key) => {
      if (failVerification) throw new Error("verificación bloqueada");
      return originalGetItem(key);
    };
    verificationFails.removeItem = (key) => {
      originalRemove(key);
      failVerification = true;
    };
    expect(discardInvalidPactSessionV2Snapshot(verificationFails)).toBe(false);
    expect(verificationFails.data.has(PACT_V2_STORAGE_KEY)).toBe(false);
  });
});
