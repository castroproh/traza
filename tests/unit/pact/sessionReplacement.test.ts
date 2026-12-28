import { describe, expect, it } from "vitest";
import { PACT_STORAGE_KEY, deserializePactSession, type StorageLike } from "../../../src/domain/pact/session";
import {
  PACT_REPLACEMENT_JOURNAL_KEY,
  PACT_V2_STORAGE_KEY,
  loadPactSessionV2,
  recoverPactSessionReplacement,
  replacePactSessionSnapshots,
} from "../../../src/domain/pact/sessionV2Storage";
import { completedRangeSession } from "./helpers";
import type { PactSession } from "../../../src/domain/pact/types";

function storageWith(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const failures = new Map<string, number>();
  const storage: StorageLike & {
    data: Map<string, string>;
    failNext: (key: string, count?: number) => void;
  } = {
    data,
    failNext: (key, count = 1) => failures.set(key, count),
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      const remaining = failures.get(key) ?? 0;
      if (remaining > 0) {
        failures.set(key, remaining - 1);
        throw new Error("quota agotada");
      }
      data.set(key, value);
    },
    removeItem: (key) => void data.delete(key),
  };
  return storage;
}

function pairedStorage(session: PactSession) {
  const v1 = JSON.stringify(session);
  const storage = storageWith({ [PACT_STORAGE_KEY]: v1 });
  expect(replacePactSessionSnapshots(session, storage).status).toBe("saved");
  return storage;
}

function readV2Session(storage: StorageLike): PactSession | null {
  const result = loadPactSessionV2<PactSession>(storage);
  return result.status === "ok" ? result.record.data : null;
}

describe("reemplazo reversible de sesiones PACT v1/v2", () => {
  it("reemplaza ambas versiones con la sesión nueva y elimina el journal", () => {
    const previous = completedRangeSession();
    const storage = pairedStorage(previous);
    const next = { ...completedRangeSession(), sessionId: "local-new-session" };

    expect(replacePactSessionSnapshots(next, storage).status).toBe("saved");
    const v1 = deserializePactSession(storage.getItem(PACT_STORAGE_KEY) ?? "");
    expect(v1.status).toBe("ok");
    if (v1.status === "ok") expect(v1.session.sessionId).toBe(next.sessionId);
    expect(readV2Session(storage)?.sessionId).toBe(next.sessionId);
    expect(storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY)).toBeNull();
  });

  it("preserva ambas copias anteriores si falla la escritura v2", () => {
    const previous = completedRangeSession();
    const storage = pairedStorage(previous);
    const previousV1 = storage.getItem(PACT_STORAGE_KEY);
    const previousV2 = storage.getItem(PACT_V2_STORAGE_KEY);
    storage.failNext(PACT_V2_STORAGE_KEY);
    const next = { ...previous, sessionId: "local-v2-write-failure" };

    expect(replacePactSessionSnapshots(next, storage).status).toBe("write-failed");
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(previousV1);
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(previousV2);
    expect(storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY)).toBeNull();
  });

  it("revierte v2 si falla la escritura v1 después de guardar v2", () => {
    const previous = completedRangeSession();
    const storage = pairedStorage(previous);
    const previousV1 = storage.getItem(PACT_STORAGE_KEY);
    const previousV2 = storage.getItem(PACT_V2_STORAGE_KEY);
    storage.failNext(PACT_STORAGE_KEY);
    const next = { ...previous, sessionId: "local-v1-write-failure" };

    expect(replacePactSessionSnapshots(next, storage).status).toBe("write-failed");
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(previousV1);
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(previousV2);
  });

  it("deja el journal y recupera la pareja anterior si la reversión también falla", () => {
    const previous = completedRangeSession();
    const storage = pairedStorage(previous);
    const previousV1 = storage.getItem(PACT_STORAGE_KEY);
    const previousV2 = storage.getItem(PACT_V2_STORAGE_KEY);
    storage.failNext(PACT_STORAGE_KEY);
    storage.failNext(PACT_V2_STORAGE_KEY);
    const next = { ...previous, sessionId: "local-recover-journal" };

    expect(replacePactSessionSnapshots(next, storage).status).toBe("recovery-required");
    expect(storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY)).not.toBeNull();
    expect(recoverPactSessionReplacement(storage).status).toBe("restored");
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe(previousV1);
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(previousV2);
    expect(storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY)).toBeNull();
  });

  it("rechaza datos inválidos antes de alterar la sesión anterior", () => {
    const previous = completedRangeSession();
    const storage = pairedStorage(previous);
    const before = [storage.getItem(PACT_STORAGE_KEY), storage.getItem(PACT_V2_STORAGE_KEY)];
    const invalid = { ...previous, sessionId: "" };

    expect(replacePactSessionSnapshots(invalid, storage).status).toBe("invalid-data");
    expect([storage.getItem(PACT_STORAGE_KEY), storage.getItem(PACT_V2_STORAGE_KEY)]).toEqual(before);
  });
});
