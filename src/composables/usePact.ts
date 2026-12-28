/**
 * Composable del recorrido PACT (misión 0.7.0).
 *
 * Mantiene el estado de sesión y delega todas las reglas en `src/domain/pact`.
 * La interfaz nunca cambia la etapa por su cuenta: solo llama a transiciones
 * validadas. Cada cambio se persiste en localStorage.
 */

import { computed, ref } from "vue";
import { patternHypotheses, type DiagnosisPatternId } from "../domain/diagnosis/hypotheses";
import { getMicrotest, type DiagnosticMicrotest } from "../domain/diagnosis/microtests";
import type { SelectionResult } from "../domain/diagnosis/selection";
import { buildSessionExportJson, buildSessionSummary, type SessionSummary } from "../domain/pact/summary";
import {
  PACT_STORAGE_KEY,
  canCompleteContrast as domainCanCompleteContrast,
  completeContrast,
  completeSession,
  contrastSelection,
  createPactSession,
  enterContrast,
  loadPactSession,
  recordAnalysis,
  recordContrastAnswer,
  recordTransferAnalysis,
  savePactSession,
  submitPrediction,
  submitTransferPrediction as submitTransferPredictionDomain,
  type StorageLike,
} from "../domain/pact/session";
import {
  clearPactSessionV2Snapshot,
  discardInvalidPactSessionV2Snapshot,
  isValidPactSessionData,
  loadPactSessionV2,
  migratePactSessionV1ToV2Explicit,
  recoverPactSessionReplacement,
  replacePactSessionSnapshots,
  savePactSessionV2Snapshot,
} from "../domain/pact/sessionV2Storage";
import {
  mainExerciseFor,
  pactExerciseById,
  transferExerciseFor,
  type PactExerciseDefinition,
} from "../domain/pact/exercises";
import type {
  PactSession,
  PredictionInput,
} from "../domain/pact/types";
import type { ExecutionResult } from "../domain/types";

export type LoadState = "none" | "ok" | "legacy" | "incompatible" | "corrupt";

function browserStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const DISCARD_SESSION_ERROR =
  "No se pudo descartar la sesión guardada. Comprueba el almacenamiento del navegador e inténtalo de nuevo.";

function removeStoredPactSession(storage: StorageLike): boolean {
  try {
    storage.removeItem(PACT_STORAGE_KEY);
    return storage.getItem(PACT_STORAGE_KEY) === null;
  } catch {
    return false;
  }
}

export function usePact() {
  const storage = browserStorage();
  const replacementRecovery = recoverPactSessionReplacement(storage);
  const loaded = loadPactSession(storage);
  const v2Loaded =
    replacementRecovery.status !== "recovery-required" && (loaded.status === "none" || loaded.status === "corrupt")
      ? loadPactSessionV2<PactSession>(storage, isValidPactSessionData)
      : null;
  const recoveredV2 = v2Loaded?.status === "ok" ? v2Loaded.record.data : null;
  const initialSession = replacementRecovery.status === "recovery-required"
    ? null
    : loaded.status === "ok" ? loaded.session : recoveredV2;
  const initialLoadState: LoadState =
    replacementRecovery.status === "recovery-required"
      ? "corrupt"
      : loaded.status !== "none"
      ? loaded.status
      : v2Loaded?.status === "corrupt"
        ? "corrupt"
        : v2Loaded?.status === "incompatible"
          ? "incompatible"
          : initialSession
            ? "ok"
            : "none";
  const session = ref<PactSession | null>(initialSession);
  const loadState = ref<LoadState>(initialLoadState);
  const resumed = ref(initialSession !== null);
  const loadMessage = ref<string | null>(
    replacementRecovery.status === "recovery-required"
      ? replacementRecovery.message
      : loaded.status === "legacy" || loaded.status === "incompatible" || loaded.status === "corrupt"
      ? recoveredV2 && loaded.status === "corrupt"
        ? "La copia principal v1 está dañada; se recuperó la sesión desde la copia v2 local. La copia principal original se conserva."
        : loaded.message
      : v2Loaded?.status === "corrupt" || v2Loaded?.status === "incompatible"
          ? v2Loaded.message
          : null,
  );
  const recoveredFromV2 = ref(recoveredV2 !== null);
  const error = ref<string | null>(null);
  const persistenceWarning = ref<string | null>(null);

  function persist(next: PactSession): void {
    const saved = savePactSession(next, storage);
    const savedV2 = savePactSessionV2Snapshot(next, storage);
    if (!saved) {
      persistenceWarning.value =
        "No se pudo guardar la sesión en este navegador. Puedes continuar, pero no se recuperará al recargar.";
    } else if (savedV2.status !== "saved" && savedV2.status !== "no-storage") {
      persistenceWarning.value =
        "La sesión v1 se guardó, pero la copia v2 no se actualizó: " + savedV2.message;
    } else {
      persistenceWarning.value = null;
    }
  }

  function apply(action: () => PactSession): boolean {
    try {
      const next = action();
      session.value = next;
      error.value = null;
      persist(next);
      return true;
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : "No se pudo completar la acción.";
      return false;
    }
  }

  function startSession(patternId: DiagnosisPatternId): boolean {
    const next = createPactSession({ patternId });
    const replaced = replacePactSessionSnapshots(next, storage);
    if (replaced.status === "no-storage") {
      session.value = next;
      error.value = null;
      loadState.value = "ok";
      resumed.value = false;
      loadMessage.value = null;
      persistenceWarning.value = replaced.message + " La sesión actual solo estará disponible hasta salir o recargar.";
      return true;
    }
    if (replaced.status !== "saved") {
      persistenceWarning.value = replaced.message;
      return false;
    }
    session.value = next;
    error.value = null;
    loadState.value = "ok";
    resumed.value = false;
    loadMessage.value = null;
    persistenceWarning.value = replaced.warning ?? null;
    return true;
  }

  /** Descarta solo la sesión PACT; no toca otras claves del navegador. */
  function discardSavedSession(): boolean {
    error.value = null;
    if (storage) {
      if (!removeStoredPactSession(storage)) {
        error.value = DISCARD_SESSION_ERROR;
        return false;
      }

      const sessionId = session.value?.sessionId;
      const snapshotBefore = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
      if (
        sessionId &&
        snapshotBefore.status === "ok" &&
        snapshotBefore.record.data.sessionId === sessionId &&
        !clearPactSessionV2Snapshot(sessionId, storage)
      ) {
        error.value = DISCARD_SESSION_ERROR;
        return false;
      }

      discardInvalidPactSessionV2Snapshot(storage);
      const snapshotAfter = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
      if (snapshotAfter.status === "corrupt" || snapshotAfter.status === "incompatible") {
        error.value = DISCARD_SESSION_ERROR;
        return false;
      }
    }
    session.value = null;
    loadState.value = "none";
    resumed.value = false;
    loadMessage.value = null;
    error.value = null;
    return true;
  }

  /** Solicita explícitamente la copia v2 de la sesión v1 actual. */
  function migrateSavedSessionToV2(): boolean {
    const current = session.value;
    if (!current) {
      error.value = "No hay una sesión activa para migrar.";
      return false;
    }
    const existing = loadPactSessionV2<PactSession>(storage, isValidPactSessionData);
    if (existing.status === "ok" && existing.record.data.sessionId === current.sessionId) {
      return true;
    }
    const result = migratePactSessionV1ToV2Explicit({
      storage,
      migrate: (source) => source,
      isValidData: isValidPactSessionData,
    });
    if (result.status === "migrated") {
      error.value = null;
      return true;
    }
    error.value = "No se pudo migrar la sesión a v2: " + ("message" in result ? result.message : result.status);
    return false;
  }

  function restartSession(): boolean {
    if (!session.value) {
      discardSavedSession();
      return false;
    }
    return startSession(session.value.patternId);
  }

  function submitMainPrediction(input: PredictionInput): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return submitPrediction(session.value, input);
    });
  }

  function recordMainAnalysis(result: ExecutionResult): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return recordAnalysis(session.value, result);
    });
  }

  function goToContrast(): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return enterContrast(session.value);
    });
  }

  function answerContrast(input: {
    microtestId: string;
    response: string;
    observedOutput: string;
  }): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return recordContrastAnswer(session.value, input);
    });
  }

  function finishContrast(): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return completeContrast(session.value);
    });
  }

  function submitTransferPrediction(input: PredictionInput): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return submitTransferPredictionDomain(session.value, input);
    });
  }

  function recordTransferResult(result: ExecutionResult): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return recordTransferAnalysis(session.value, result);
    });
  }

  function finishSession(): boolean {
    return apply(() => {
      if (!session.value) throw new Error("No hay sesión activa.");
      return completeSession(session.value);
    });
  }

  const stage = computed(() => session.value?.stage ?? null);

  const hypotheses = computed(() =>
    session.value
      ? patternHypotheses(session.value.patternId).map((hypothesis) => ({
          id: hypothesis.id,
          title: hypothesis.title,
          description: hypothesis.description,
          expectedBehavior: hypothesis.expectedBehavior,
          limitations: hypothesis.limitations,
        }))
      : [],
  );

  const mainExercise = computed<PactExerciseDefinition | null>(() =>
    session.value ? pactExerciseById(session.value.mainExerciseId) ?? null : null,
  );

  const transferExercise = computed<PactExerciseDefinition | null>(() =>
    session.value?.transfer ? pactExerciseById(session.value.transfer.exerciseId) ?? null : null,
  );

  const selection = computed<SelectionResult>(() =>
    session.value
      ? contrastSelection(session.value)
      : { action: "selected", reason: "Inicia una sesión para comenzar." },
  );

  const currentMicrotest = computed<DiagnosticMicrotest | null>(() => {
    if (!session.value || session.value.stage !== "contrast") return null;
    const id = selection.value.microtestId;
    return id ? getMicrotest(id) ?? null : null;
  });

  const canCompleteContrast = computed(() =>
    session.value ? domainCanCompleteContrast(session.value) : false,
  );

  const summary = computed<SessionSummary | null>(() =>
    session.value ? buildSessionSummary(session.value) : null,
  );

  function exportJson(): string | null {
    return session.value ? buildSessionExportJson(session.value) : null;
  }

  function mainExerciseForPattern(patternId: DiagnosisPatternId): PactExerciseDefinition {
    return mainExerciseFor(patternId);
  }

  function transferExerciseForPattern(patternId: DiagnosisPatternId): PactExerciseDefinition {
    return transferExerciseFor(patternId);
  }

  return {
    session,
    stage,
    hypotheses,
    mainExercise,
    transferExercise,
    selection,
    currentMicrotest,
    canCompleteContrast,
    summary,
    loadState,
    resumed,
    recoveredFromV2,
    loadMessage,
    error,
    persistenceWarning,
    startSession,
    discardSavedSession,
    migrateSavedSessionToV2,
    restartSession,
    submitMainPrediction,
    recordMainAnalysis,
    goToContrast,
    answerContrast,
    finishContrast,
    submitTransferPrediction,
    recordTransferResult,
    finishSession,
    exportJson,
    mainExerciseForPattern,
    transferExerciseForPattern,
  };
}
