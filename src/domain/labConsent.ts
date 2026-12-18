/**
 * Consentimiento informado para ejecutar código libre en el Laboratorio.
 *
 * No es un control de seguridad: es un registro local de que la persona vio la
 * advertencia. La ejecución sigue ocurriendo en el Worker de Pyodide, que no
 * constituye un sandbox.
 */
export const LAB_CONSENT_KEY = "traza:lab-consent:v1";
export const LAB_CONSENT_VALUE = "accepted";

type ConsentStorage = Pick<Storage, "getItem" | "setItem">;

function browserStorage(): ConsentStorage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasLabConsent(storage: ConsentStorage | null = browserStorage()): boolean {
  try {
    return storage?.getItem(LAB_CONSENT_KEY) === LAB_CONSENT_VALUE;
  } catch {
    return false;
  }
}

export function grantLabConsent(storage: ConsentStorage | null = browserStorage()): boolean {
  try {
    storage?.setItem(LAB_CONSENT_KEY, LAB_CONSENT_VALUE);
    return Boolean(storage);
  } catch {
    return false;
  }
}
