import { afterEach, describe, expect, it, vi } from "vitest";
import { usePact } from "../../../src/composables/usePact";
import { completedRangeSession } from "./helpers";
import {
  PACT_STORAGE_KEY,
  deserializePactSession,
  savePactSession,
  type StorageLike,
} from "../../../src/domain/pact/session";
import { PACT_V2_STORAGE_KEY, loadPactSessionV2, savePactSessionV2Snapshot } from "../../../src/domain/pact/sessionV2Storage";

function memoryStorage(): StorageLike & {
  data: Map<string, string>;
  failNext: (key: string) => void;
} {
  const data = new Map<string, string>();
  let failKey: string | null = null;
  return {
    data,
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

  it.each([
    ["corrupta", "{json roto", "corrupt", /no es un JSON válido/i],
    ["incompatible", JSON.stringify({ schemaVersion: 3 }), "incompatible", /otro esquema/i],
  ] as const)(
    "descarta explícitamente una copia v2 %s sin v1 activa y no reaparece al recargar",
    (_, rawV2, expectedState, expectedMessage) => {
      const storage = memoryStorage();
      storage.setItem(PACT_V2_STORAGE_KEY, rawV2);
      storage.setItem("traza:otra-clave", "se-conserva");
      vi.stubGlobal("localStorage", storage);

      const pact = usePact();
      expect(pact.session.value).toBeNull();
      expect(pact.loadState.value).toBe(expectedState);
      expect(pact.loadMessage.value).toMatch(expectedMessage);
      expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(rawV2);

      expect(pact.discardSavedSession()).toBe(true);
      expect(pact.session.value).toBeNull();
      expect(pact.loadState.value).toBe("none");
      expect(pact.loadMessage.value).toBeNull();
      expect(pact.error.value).toBeNull();
      expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
      expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");

      const reloaded = usePact();
      expect(reloaded.session.value).toBeNull();
      expect(reloaded.loadState.value).toBe("none");
      expect(reloaded.loadMessage.value).toBeNull();
    },
  );

  it("descarta v1 corrupta junto con la copia v2 inválida sin tocar otras claves", () => {
    const storage = memoryStorage();
    storage.setItem(PACT_STORAGE_KEY, "{json roto");
    storage.setItem(PACT_V2_STORAGE_KEY, JSON.stringify({ schemaVersion: 3 }));
    storage.setItem("traza:otra-clave", "se-conserva");
    vi.stubGlobal("localStorage", storage);

    const pact = usePact();
    expect(pact.session.value).toBeNull();
    expect(pact.loadState.value).toBe("corrupt");

    expect(pact.discardSavedSession()).toBe(true);
    expect(pact.error.value).toBeNull();
    expect(storage.getItem(PACT_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
    expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");

    const reloaded = usePact();
    expect(reloaded.loadState.value).toBe("none");
    expect(reloaded.loadMessage.value).toBeNull();
  });

  it("descarta v1 y v2 válidas de la sesión activa y conserva otras claves", () => {
    const storage = memoryStorage();
    const session = completedRangeSession();
    expect(savePactSession(session, storage)).toBe(true);
    expect(savePactSessionV2Snapshot(session, storage).status).toBe("saved");
    storage.setItem("traza:otra-clave", "se-conserva");
    vi.stubGlobal("localStorage", storage);

    const pact = usePact();
    expect(pact.session.value?.sessionId).toBe(session.sessionId);
    expect(pact.discardSavedSession()).toBe(true);
    expect(pact.session.value).toBeNull();
    expect(pact.loadState.value).toBe("none");
    expect(pact.error.value).toBeNull();
    expect(storage.getItem(PACT_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
    expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
  });

  it("conserva la sesión activa si falla el borrado de v1 y permite reintentar", () => {
    const storage = memoryStorage();
    const session = completedRangeSession();
    expect(savePactSession(session, storage)).toBe(true);
    expect(savePactSessionV2Snapshot(session, storage).status).toBe("saved");
    vi.stubGlobal("localStorage", storage);
    const pact = usePact();
    const originalRemove = storage.removeItem;
    let failRemove = true;
    storage.removeItem = (key) => {
      if (failRemove && key === PACT_STORAGE_KEY) throw new Error("no se puede borrar");
      originalRemove(key);
    };

    expect(pact.discardSavedSession()).toBe(false);
    expect(pact.session.value?.sessionId).toBe(session.sessionId);
    expect(pact.loadState.value).toBe("ok");
    expect(pact.error.value).toMatch(/No se pudo descartar la sesión guardada/);
    expect(storage.getItem(PACT_STORAGE_KEY)).not.toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).not.toBeNull();

    failRemove = false;
    expect(pact.discardSavedSession()).toBe(true);
    expect(pact.session.value).toBeNull();
    expect(pact.loadState.value).toBe("none");
    expect(pact.error.value).toBeNull();
    expect(storage.getItem(PACT_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
  });

  it.each([
    ["lanza", "throw"],
    ["no elimina el dato", "noop"],
  ] as const)(
    "no confirma el descarte de la v2 inválida si removeItem %s y permite reintentar",
    (_, mode) => {
      const storage = memoryStorage();
      storage.setItem(PACT_V2_STORAGE_KEY, "{json roto");
      storage.setItem("traza:otra-clave", "se-conserva");
      vi.stubGlobal("localStorage", storage);
      const pact = usePact();
      const initialMessage = pact.loadMessage.value;
      const originalRemove = storage.removeItem;
      let failRemove = true;
      storage.removeItem = (key) => {
        if (failRemove && key === PACT_V2_STORAGE_KEY) {
          if (mode === "throw") throw new Error("no se puede borrar");
          return;
        }
        originalRemove(key);
      };

      expect(pact.discardSavedSession()).toBe(false);
      expect(pact.loadState.value).toBe("corrupt");
      expect(pact.loadMessage.value).toBe(initialMessage);
      expect(pact.error.value).toMatch(/No se pudo descartar la sesión guardada/);
      expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe("{json roto");
      expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");

      failRemove = false;
      expect(pact.discardSavedSession()).toBe(true);
      expect(pact.loadState.value).toBe("none");
      expect(pact.loadMessage.value).toBeNull();
      expect(pact.error.value).toBeNull();
      expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
      expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
    },
  );

  it("no confirma el descarte si falla la verificación posterior y permite reintentar", () => {
    const storage = memoryStorage();
    storage.setItem(PACT_V2_STORAGE_KEY, "{json roto");
    vi.stubGlobal("localStorage", storage);
    const pact = usePact();
    const initialMessage = pact.loadMessage.value;
    const originalGetItem = storage.getItem;
    const originalRemove = storage.removeItem;
    let failVerification = false;
    storage.getItem = (key) => {
      if (failVerification && key === PACT_V2_STORAGE_KEY) {
        throw new Error("verificación bloqueada");
      }
      return originalGetItem(key);
    };
    storage.removeItem = (key) => {
      originalRemove(key);
      if (key === PACT_V2_STORAGE_KEY) failVerification = true;
    };

    expect(pact.discardSavedSession()).toBe(false);
    expect(pact.loadState.value).toBe("corrupt");
    expect(pact.loadMessage.value).toBe(initialMessage);
    expect(pact.error.value).toMatch(/No se pudo descartar la sesión guardada/);
    expect(storage.data.has(PACT_V2_STORAGE_KEY)).toBe(false);

    failVerification = false;
    expect(pact.discardSavedSession()).toBe(true);
    expect(pact.loadState.value).toBe("none");
    expect(pact.loadMessage.value).toBeNull();
    expect(pact.error.value).toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBeNull();
  });

  it("conserva una v2 válida de otra sesión al descartar la sesión activa", () => {
    const storage = memoryStorage();
    const active = completedRangeSession();
    const other = { ...active, sessionId: "local-otra-sesion" };
    expect(savePactSession(active, storage)).toBe(true);
    expect(savePactSessionV2Snapshot(other, storage).status).toBe("saved");
    const rawOtherV2 = storage.getItem(PACT_V2_STORAGE_KEY);
    storage.setItem("traza:otra-clave", "se-conserva");
    vi.stubGlobal("localStorage", storage);

    const pact = usePact();
    expect(pact.session.value?.sessionId).toBe(active.sessionId);
    expect(pact.discardSavedSession()).toBe(true);
    expect(pact.session.value).toBeNull();
    expect(pact.loadState.value).toBe("none");
    expect(pact.error.value).toBeNull();
    expect(storage.getItem(PACT_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(PACT_V2_STORAGE_KEY)).toBe(rawOtherV2);
    expect(storage.getItem("traza:otra-clave")).toBe("se-conserva");
  });
});
