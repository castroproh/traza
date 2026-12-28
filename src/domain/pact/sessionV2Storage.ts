/**
 * Procedencia Fase 0:
 * [HECHO] Clave v2 separada, migración explícita reversible, recuperación y
 * descarte seguro; cubiertos por pruebas unitarias, E2E y la exportación real 0.8.0.
 * [LÍMITE] No garantiza persistencia si el navegador bloquea o desaloja localStorage.
 * [NO VERIFICADO] Migración en navegadores reales con datos de usuarios y cuotas llenas.
 */
/**
 * Almacenamiento v2 separado de las sesiones PACT v1 (Fase 0).
 *
 * `traza:pact-session` sigue siendo exclusivamente v1. El deserializador v1
 * reconstruye la sesión campo por campo y descarta campos desconocidos, por lo
 * que v2 no puede añadirse dentro de ese objeto. La interfaz usa esta copia
 * para recuperar sesiones y descartar instantáneas inválidas mediante acciones
 * explícitas; la migración v1→v2 sigue siendo una operación explícita.
 */

import {
  PACT_STORAGE_KEY,
  deserializePactSession,
  serializePactSession,
  type StorageLike,
} from "./session";
import type { PactSession } from "./types";

export const PACT_V2_STORAGE_KEY = "traza:pact-session:v2";
export const PACT_V2_SCHEMA_VERSION = 2 as const;
export const PACT_V2_SOURCE_SCHEMA_VERSION = 1 as const;
export const PACT_REPLACEMENT_JOURNAL_KEY = "traza:pact-session:replacement-journal:v1";

interface PactReplacementJournal {
  version: 1;
  nextSessionId: string;
  previousV1: string | null;
  previousV2: string | null;
}

export type PactSnapshotReplacementResult =
  | { status: "saved"; warning?: string }
  | { status: "no-storage" | "invalid-data" | "write-failed" | "recovery-required"; message: string };

export type PactReplacementRecoveryResult =
  | { status: "none" | "committed" | "restored" }
  | { status: "recovery-required"; message: string };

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

export type PactSessionV2SaveResult =
  | { status: "saved"; record: PactSessionV2MigrationRecord<PactSession> }
  | { status: "no-storage" }
  | { status: "invalid-data"; message: string }
  | { status: "conflict-v2"; message: string }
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

/** Valida una sesión v1 que llega como `data` dentro del sobre v2. */
export function isValidPactSessionData(value: unknown): value is PactSession {
  if (!isRecord(value)) return false;
  try {
    return deserializePactSession(JSON.stringify(value)).status === "ok";
  } catch {
    return false;
  }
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
 * Guarda una instantánea v2 de la sesión activa sin reemplazar otra sesión.
 * La clave v1 continúa siendo la fuente de compatibilidad; esta copia se usa
 * para recuperar una sesión cuando la clave v1 ya no está disponible.
 */
export function savePactSessionV2Snapshot(
  session: PactSession,
  storage: StorageLike | null,
  now = new Date(),
): PactSessionV2SaveResult {
  if (!storage) return { status: "no-storage" };
  if (!isValidPactSessionData(session)) {
    return { status: "invalid-data", message: "La sesión no supera la validación v1." };
  }
  if (Number.isNaN(now.getTime())) {
    return { status: "invalid-data", message: "La fecha de persistencia v2 no es válida." };
  }

  let existing: PactSessionV2LoadResult<PactSession>;
  try {
    const raw = storage.getItem(PACT_V2_STORAGE_KEY);
    existing = raw
      ? deserializePactSessionV2<PactSession>(raw, isValidPactSessionData)
      : { status: "none" };
  } catch (error) {
    return {
      status: "storage-error",
      message: error instanceof Error ? error.message : "No se pudo leer la sesión v2.",
    };
  }

  if (existing.status !== "none" && existing.status !== "ok") {
    return { status: "conflict-v2", message: "La clave v2 contiene datos incompatibles; no se sobrescribe." };
  }
  if (existing.status === "ok" && existing.record.data.sessionId !== session.sessionId) {
    return { status: "conflict-v2", message: "La clave v2 pertenece a otra sesión; no se sobrescribe." };
  }

  const record: PactSessionV2MigrationRecord<PactSession> = {
    schemaVersion: PACT_V2_SCHEMA_VERSION,
    sourceSchemaVersion: PACT_V2_SOURCE_SCHEMA_VERSION,
    sourceStorageKey: "traza:pact-session",
    migratedFromSessionId: session.sessionId,
    migratedAt: existing.status === "ok" ? existing.record.migratedAt : now.toISOString(),
    data: session,
  };
  const serialized = serializePactSessionV2(record);
  try {
    storage.setItem(PACT_V2_STORAGE_KEY, serialized);
    if (storage.getItem(PACT_V2_STORAGE_KEY) !== serialized) {
      return { status: "write-failed", message: "La sesión v2 no se pudo verificar tras escribir." };
    }
  } catch (error) {
    return {
      status: "write-failed",
      message: error instanceof Error ? error.message : "No se pudo escribir la sesión v2.",
    };
  }
  return { status: "saved", record };
}

function writeRawSnapshot(storage: StorageLike, key: string, value: string | null): boolean {
  try {
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
    return storage.getItem(key) === value;
  } catch {
    return false;
  }
}

function parseReplacementJournal(raw: string): PactReplacementJournal | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    if (
      record["version"] !== 1 ||
      typeof record["nextSessionId"] !== "string" ||
      record["nextSessionId"].length === 0 ||
      !(record["previousV1"] === null || typeof record["previousV1"] === "string") ||
      !(record["previousV2"] === null || typeof record["previousV2"] === "string")
    ) return null;
    return record as unknown as PactReplacementJournal;
  } catch {
    return null;
  }
}

/** Completa o revierte un reemplazo interrumpido antes de cargar una sesión. */
export function recoverPactSessionReplacement(
  storage: StorageLike | null,
): PactReplacementRecoveryResult {
  if (!storage) return { status: "none" };
  let rawJournal: string | null;
  try {
    rawJournal = storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY);
  } catch {
    return { status: "recovery-required", message: "No se pudo leer el registro de reemplazo PACT." };
  }
  if (rawJournal === null) return { status: "none" };
  const journal = parseReplacementJournal(rawJournal);
  if (!journal) {
    return { status: "recovery-required", message: "El registro de reemplazo PACT está dañado; se conservaron las copias guardadas." };
  }

  try {
    const v1Raw = storage.getItem(PACT_STORAGE_KEY);
    const v2Raw = storage.getItem(PACT_V2_STORAGE_KEY);
    const v1 = v1Raw === null ? { status: "none" as const } : deserializePactSession(v1Raw);
    const v2 = v2Raw === null
      ? { status: "none" as const }
      : deserializePactSessionV2<PactSession>(v2Raw, isValidPactSessionData);
    if (
      v1.status === "ok" && v1.session.sessionId === journal.nextSessionId &&
      v2.status === "ok" && v2.record.data.sessionId === journal.nextSessionId
    ) {
      try { storage.removeItem(PACT_REPLACEMENT_JOURNAL_KEY); } catch { /* se limpiará al volver a cargar */ }
      return { status: "committed" };
    }
  } catch {
    return { status: "recovery-required", message: "No se pudo comprobar el reemplazo; las copias anteriores siguen en el registro local." };
  }

  const restoredV1 = writeRawSnapshot(storage, PACT_STORAGE_KEY, journal.previousV1);
  const restoredV2 = writeRawSnapshot(storage, PACT_V2_STORAGE_KEY, journal.previousV2);
  if (!restoredV1 || !restoredV2) {
    return { status: "recovery-required", message: "No se pudo restaurar automáticamente la sesión anterior. Su registro de recuperación se conserva para otro intento." };
  }
  try {
    storage.removeItem(PACT_REPLACEMENT_JOURNAL_KEY);
    if (storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY) !== null) {
      return { status: "recovery-required", message: "La sesión anterior se restauró, pero no se pudo cerrar el registro de recuperación." };
    }
  } catch {
    return { status: "recovery-required", message: "La sesión anterior se restauró, pero no se pudo cerrar el registro de recuperación." };
  }
  return { status: "restored" };
}

/** Sustituye ambas versiones con journal y verificación; nunca sobrescribe en silencio. */
export function replacePactSessionSnapshots(
  session: PactSession,
  storage: StorageLike | null,
  now = new Date(),
): PactSnapshotReplacementResult {
  if (!storage) return { status: "no-storage", message: "El almacenamiento local no está disponible." };
  if (!isValidPactSessionData(session) || Number.isNaN(now.getTime())) {
    return { status: "invalid-data", message: "La nueva sesión no superó la validación para guardar." };
  }

  let previousV1: string | null;
  let previousV2: string | null;
  try {
    previousV1 = storage.getItem(PACT_STORAGE_KEY);
    previousV2 = storage.getItem(PACT_V2_STORAGE_KEY);
  } catch {
    return { status: "write-failed", message: "No se pudieron leer las sesiones actuales; no se reemplazó ningún dato." };
  }
  let existingJournal: string | null;
  try { existingJournal = storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY); } catch {
    return { status: "write-failed", message: "No se pudo comprobar el registro de recuperación; no se reemplazó ningún dato." };
  }
  if (existingJournal !== null) {
    return { status: "recovery-required", message: "Hay un reemplazo anterior pendiente de recuperación. Recarga la aplicación antes de iniciar otra sesión." };
  }

  const journal: PactReplacementJournal = {
    version: 1,
    nextSessionId: session.sessionId,
    previousV1,
    previousV2,
  };
  const journalRaw = JSON.stringify(journal);
  if (!writeRawSnapshot(storage, PACT_REPLACEMENT_JOURNAL_KEY, journalRaw)) {
    return { status: "write-failed", message: "No se pudo preparar una copia reversible; la sesión anterior sigue intacta." };
  }

  const nextV1 = serializePactSession(session);
  const nextV2 = serializePactSessionV2({
    schemaVersion: PACT_V2_SCHEMA_VERSION,
    sourceSchemaVersion: PACT_V2_SOURCE_SCHEMA_VERSION,
    sourceStorageKey: PACT_STORAGE_KEY,
    migratedFromSessionId: session.sessionId,
    migratedAt: now.toISOString(),
    data: session,
  });
  const savedV2 = writeRawSnapshot(storage, PACT_V2_STORAGE_KEY, nextV2);
  const savedV1 = savedV2 && writeRawSnapshot(storage, PACT_STORAGE_KEY, nextV1);
  if (!savedV2 || !savedV1) {
    const restoredV1 = writeRawSnapshot(storage, PACT_STORAGE_KEY, previousV1);
    const restoredV2 = writeRawSnapshot(storage, PACT_V2_STORAGE_KEY, previousV2);
    if (restoredV1 && restoredV2) {
      try { storage.removeItem(PACT_REPLACEMENT_JOURNAL_KEY); } catch { /* journal puede cerrar recuperación al iniciar */ }
      return { status: "write-failed", message: "No se pudo guardar la nueva sesión. Se conservó la sesión anterior." };
    }
    return { status: "recovery-required", message: "Falló el guardado y la restauración inmediata. La sesión anterior permanece en el registro local para recuperarse al recargar." };
  }

  try {
    storage.removeItem(PACT_REPLACEMENT_JOURNAL_KEY);
    if (storage.getItem(PACT_REPLACEMENT_JOURNAL_KEY) !== null) {
      return { status: "saved", warning: "La sesión nueva se guardó en v1 y v2; queda pendiente cerrar su registro de recuperación." };
    }
  } catch {
    return { status: "saved", warning: "La sesión nueva se guardó en v1 y v2; queda pendiente cerrar su registro de recuperación." };
  }
  return { status: "saved" };
}

/** Borra solo la instantánea v2 que corresponde a la sesión indicada. */
export function clearPactSessionV2Snapshot(
  sessionId: string,
  storage: StorageLike | null,
): boolean {
  if (!storage) return false;
  const loaded = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
  if (loaded.status !== "ok" || loaded.record.data.sessionId !== sessionId) return false;
  try {
    storage.removeItem(PACT_V2_STORAGE_KEY);
    return storage.getItem(PACT_V2_STORAGE_KEY) === null;
  } catch {
    return false;
  }
}

/**
 * Descarta explícitamente una instantánea v2 corrupta o incompatible.
 * No elimina una copia v2 válida ni otras claves, y no intenta borrar si la
 * lectura o la verificación del borrado fallan.
 */
export function discardInvalidPactSessionV2Snapshot(storage: StorageLike | null): boolean {
  if (!storage) return false;
  let raw: string | null;
  try {
    raw = storage.getItem(PACT_V2_STORAGE_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;
  const parsed = deserializePactSessionV2<PactSession>(raw, isValidPactSessionData);
  if (parsed.status !== "corrupt" && parsed.status !== "incompatible") return false;
  try {
    storage.removeItem(PACT_V2_STORAGE_KEY);
    return storage.getItem(PACT_V2_STORAGE_KEY) === null;
  } catch {
    return false;
  }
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
