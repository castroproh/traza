import { afterEach, describe, expect, it, vi } from "vitest";
import { usePact } from "../../../src/composables/usePact";
import { completedRangeSession } from "./helpers";
import { PACT_STORAGE_KEY, deserializePactSession, type StorageLike } from "../../../src/domain/pact/session";
import { PACT_V2_STORAGE_KEY, loadPactSessionV2, savePactSessionV2Snapshot } from "../../../src/domain/pact/sessionV2Storage";

function memoryStorage(): StorageLike & { failNext: (key: string) => void } {
  const data = new Map<string, string>();
  let failKey: string | null = null;
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      if (key === failKey) {
        failKey = null;
        throw new Error("cuota agotada");
      }
      data.set(key, value);
    },
    removeItem: (key) => void data.delete(key),
    failNext: (key) => { failKey = key; },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("recuperación PACT desde v2", () => {
  it("recupera una copia v2 válida cuando la sesión v1 está dañada y lo informa", () => {
    const storage = memoryStorage();
    const session = completedRangeSession();
    storage.setItem(PACT_STORAGE_KEY, "{json roto");
    expect(savePactSessionV2Snapshot(session, storage).status).toBe("saved");
    vi.stubGlobal("localStorage", storage);

    const pact = usePact();

    expect(pact.session.value?.sessionId).toBe(session.sessionId);
    expect(pact.recoveredFromV2.value).toBe(true);
    expect(pact.loadState.value).toBe("corrupt");
    expect(pact.loadMessage.value).toContain("se recuperó la sesión desde la copia v2 local");
    expect(storage.getItem(PACT_STORAGE_KEY)).toBe("{json roto");
  });

  it("no cambia la sesión activa cuando falla la escritura de una sesión nueva", () => {
    const storage = memoryStorage();
    vi.stubGlobal("localStorage", storage);
    const pact = usePact();
    expect(pact.startSession("RANGE")).toBe(true);
    const previousId = pact.session.value?.sessionId;

    storage.failNext(PACT_STORAGE_KEY);
    expect(pact.startSession("FUNCIONES")).toBe(false);

    const v1 = deserializePactSession(storage.getItem(PACT_STORAGE_KEY) ?? "");
    const v2 = loadPactSessionV2<{ sessionId: string }>(storage);
    expect(pact.session.value?.sessionId).toBe(previousId);
    expect(v1.status === "ok" ? v1.session.sessionId : null).toBe(previousId);
    expect(v2.status === "ok" ? v2.record.data.sessionId : null).toBe(previousId);
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).not.toBeNull();
    expect(pact.persistenceWarning.value).toContain("Se conservó la sesión anterior");
  });
});
