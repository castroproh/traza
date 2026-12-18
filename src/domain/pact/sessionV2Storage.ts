/**
 * Procedencia Fase 0:
 * [HECHO] Clave v2 separada, migración explícita reversible y descarte seguro;
 * cubiertos por pruebas unitarias y por la exportación real 0.8.0.
 * [PROPUESTA] Frontera de almacenamiento v2 para fases posteriores; aún sin UI.
 * [LÍMITE] No garantiza persistencia si el navegador bloquea o desaloja localStorage.
 * [NO VERIFICADO] Migración en navegadores reales con datos de usuarios y cuotas llenas.
 */
/**
 * Almacenamiento v2 separado de las sesiones PACT v1 (Fase 0).
 *
 * `traza:pact-session` sigue siendo exclusivamente v1. El deserializador v1
 * reconstruye la sesión campo por campo y descarta campos desconocidos, por lo
 * que v2 no puede añadirse dentro de ese objeto. Este módulo no se integra aún
 * en la interfaz: expone la frontera y la migración explícita para probarla.
 */

import {
  PACT_STORAGE_KEY,
  deserializePactSession,
  type StorageLike,
} from "./session";
import type { PactSession } from "./types";

export const PACT_V2_STORAGE_KEY = "traza:pact-session:v2";
export const PACT_V2_SCHEMA_VERSION = 2 as const;
export const PACT_V2_SOURCE_SCHEMA_VERSION = 1 as const;

export interface PactSessionV2MigrationRecord<T = unknown> {
  schemaVersion: 2;
  sourceSchemaVersion: 1;
  sourceStorageKey: "traza:pact-session";
  migratedFromSessionId: string;
  migratedAt: string;
  data: T;
}

export type PactSessionV2LoadResult<T = unknown> =
  | { status: "ok"; record: PactSessionV2MigrationRecord<T> }
  | { status: "none" }
  | { status: "incompatible"; message: string }
  | { status: "corrupt"; message: string };

export type PactSessionV2MigrationResult<T = unknown> =
  | { status: "migrated"; record: PactSessionV2MigrationRecord<T> }
  | { status: "no-storage" }
  | { status: "no-v1" }
  | { status: "invalid-v1"; message: string }
  | { status: "conflict-v2"; message: string }
  | { status: "transform-failed"; message: string }
  | { status: "storage-error"; message: string }
  | { status: "write-failed"; message: string };

const RECORD_KEYS = [
  "schemaVersion",
  "sourceSchemaVersion",
  "sourceStorageKey",
  "migratedFromSessionId",
  "migratedAt",
  "data",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function serializePactSessionV2<T>(record: PactSessionV2MigrationRecord<T>): string {
  return JSON.stringify(record);
}

export function deserializePactSessionV2<T = unknown>(
  json: string,
  isValidData?: (value: unknown) => boolean,
): PactSessionV2LoadResult<T> {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { status: "corrupt", message: "La sesión v2 no es un JSON válido." };
  }
  if (!isRecord(raw)) {
    return { status: "corrupt", message: "La sesión v2 tiene un formato inesperado." };
  }
  if (raw["schemaVersion"] !== PACT_V2_SCHEMA_VERSION) {
    return {
      status: "incompatible",
      message: "La sesión v2 guardada pertenece a otro esquema.",
    };
  }
  const keys = Object.keys(raw);
  if (keys.some((key) => !(RECORD_KEYS as readonly string[]).includes(key))) {
    return { status: "corrupt", message: "La sesión v2 contiene campos desconocidos." };
  }
  if (raw["sourceSchemaVersion"] !== PACT_V2_SOURCE_SCHEMA_VERSION) {
    return { status: "corrupt", message: "La sesión v2 no declara un origen v1 válido." };
  }
  if (raw["sourceStorageKey"] !== PACT_STORAGE_KEY) {
    return { status: "corrupt", message: "La sesión v2 declara una clave de origen inesperada." };
  }
  if (
    typeof raw["migratedFromSessionId"] !== "string" ||
    raw["migratedFromSessionId"].length === 0
  ) {
    return { status: "corrupt", message: "La sesión v2 no tiene identificador de origen." };
  }
  if (
    typeof raw["migratedAt"] !== "string" ||
    Number.isNaN(Date.parse(raw["migratedAt"]))
  ) {
    return { status: "corrupt", message: "La fecha de migración v2 no es válida." };
  }
  if (!("data" in raw) || raw["data"] === undefined) {
    return { status: "corrupt", message: "La sesión v2 no contiene datos." };
  }
  if (isValidData && !isValidData(raw["data"])) {
    return { status: "corrupt", message: "Los datos v2 no cumplen el validador del llamador." };
  }
  return {
    status: "ok",
    record: {
      schemaVersion: PACT_V2_SCHEMA_VERSION,
      sourceSchemaVersion: PACT_V2_SOURCE_SCHEMA_VERSION,
      sourceStorageKey: "traza:pact-session",
      migratedFromSessionId: raw["migratedFromSessionId"],
      migratedAt: raw["migratedAt"],
      data: raw["data"] as T,
    },
  };
}

export function loadPactSessionV2<T = unknown>(
  storage: StorageLike | null = null,
  isValidData?: (value: unknown) => boolean,
): PactSessionV2LoadResult<T> {
  if (!storage) return { status: "none" };
  let raw: string | null;
  try {
    raw = storage.getItem(PACT_V2_STORAGE_KEY);
  } catch {
    return { status: "corrupt", message: "No se pudo leer el almacenamiento v2." };
  }
  if (!raw) return { status: "none" };
  return deserializePactSessionV2<T>(raw, isValidData);
}

/**
 * Copia una sesión v1 válida a la clave v2 únicamente si el llamador lo pide.
 * Nunca sobrescribe una v2 existente ni modifica o borra la v1. Si la copia no
 * puede verificarse, devuelve `write-failed`.
 */
export function migratePactSessionV1ToV2Explicit<T>(input: {
  storage: StorageLike | null;
  migrate: (source: PactSession) => T;
  isValidData?: (value: unknown) => boolean;
  now?: Date;
}): PactSessionV2MigrationResult<T> {
  const { storage, migrate, isValidData } = input;
  if (!storage) return { status: "no-storage" };
  let rawV1: string | null;
  let existingV2: string | null;
  try {
    rawV1 = storage.getItem(PACT_STORAGE_KEY);
    existingV2 = storage.getItem(PACT_V2_STORAGE_KEY);
  } catch (error) {
    return {
      status: "storage-error",
      message: error instanceof Error ? error.message : "No se pudo leer el almacenamiento.",
    };
  }
  if (!rawV1) return { status: "no-v1" };
  if (existingV2 !== null) {
    return {
      status: "conflict-v2",
      message: "Ya existe una sesión v2; no se sobrescribe automáticamente.",
    };
  }
  const source = deserializePactSession(rawV1);
  if (source.status !== "ok") {
    return {
      status: "invalid-v1",
      message: `La sesión v1 no es válida (${source.status}).`,
    };
  }
  let data: T;
  try {
    data = migrate(source.session);
  } catch (error) {
    return {
      status: "transform-failed",
      message: error instanceof Error ? error.message : "La transformación v2 falló.",
    };
  }
  if (isValidData && !isValidData(data)) {
    return { status: "transform-failed", message: "Los datos v2 no superan la validación." };
  }
  const now = input.now ?? new Date();
  if (Number.isNaN(now.getTime())) {
    return { status: "transform-failed", message: "La fecha de migración no es válida." };
  }
  const record: PactSessionV2MigrationRecord<T> = {
    schemaVersion: PACT_V2_SCHEMA_VERSION,
    sourceSchemaVersion: PACT_V2_SOURCE_SCHEMA_VERSION,
    sourceStorageKey: "traza:pact-session",
    migratedFromSessionId: source.session.sessionId,
    migratedAt: now.toISOString(),
    data,
  };
  const serialized = serializePactSessionV2(record);
  try {
    storage.setItem(PACT_V2_STORAGE_KEY, serialized);
    if (storage.getItem(PACT_V2_STORAGE_KEY) !== serialized) {
      return { status: "write-failed", message: "La copia v2 no se pudo verificar tras escribir." };
    }
  } catch (error) {
    return {
      status: "write-failed",
      message: error instanceof Error ? error.message : "No se pudo escribir la copia v2.",
    };
  }
  return { status: "migrated", record };
}

/**
 * Cancela una copia v2 de migración sin tocar la sesión v1 ni otras claves.
 * Devuelve false si no existe una copia de migración reconocible.
 */
export function discardPactSessionV2MigrationCopy(storage: StorageLike | null): boolean {
  if (!storage) return false;
  let raw: string | null;
  try {
    raw = storage.getItem(PACT_V2_STORAGE_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;
  const parsed = deserializePactSessionV2(raw);
  if (parsed.status !== "ok") return false;
  try {
    storage.removeItem(PACT_V2_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
