import { describe, expect, it } from "vitest";
import {
  LAB_CONSENT_KEY,
  LAB_CONSENT_VALUE,
  grantLabConsent,
  hasLabConsent,
} from "../../../src/domain/labConsent";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    read: (key: string) => values.get(key),
  };
}

describe("consentimiento del Laboratorio libre", () => {
  it("no hay consentimiento por defecto", () => {
    expect(hasLabConsent(null)).toBe(false);
    expect(hasLabConsent(memoryStorage())).toBe(false);
  });

  it("registra y recuerda la aceptación", () => {
    const storage = memoryStorage();
    expect(grantLabConsent(storage)).toBe(true);
    expect(storage.read(LAB_CONSENT_KEY)).toBe(LAB_CONSENT_VALUE);
    expect(hasLabConsent(storage)).toBe(true);
  });

  it("solo acepta el valor explícito", () => {
    expect(hasLabConsent(memoryStorage({ [LAB_CONSENT_KEY]: "seen" }))).toBe(false);
  });

  it("tolera un almacenamiento bloqueado o que lanza", () => {
    const blocked = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
    };
    expect(hasLabConsent(blocked)).toBe(false);
    expect(() => grantLabConsent(blocked)).not.toThrow();
    expect(grantLabConsent(blocked)).toBe(false);
  });
});
