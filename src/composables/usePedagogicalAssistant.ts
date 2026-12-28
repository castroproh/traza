import {
  computed,
  onScopeDispose,
  shallowRef,
  unref,
  watch,
  type ComputedRef,
  type Ref,
} from "vue";
import type {
  AiAssistantErrorReason,
  AiConfig,
  AiEvidenceLevel,
  AiFallbackReason,
  AiSuggestion,
} from "../ai/contracts";
import { buildEvidencePacket } from "../ai/evidence";
import { runPedagogicalAssistant } from "../ai/orchestrator";
import { assessEvidence } from "../ai/rules";
import { PACT_STAGES, type PactSession, type PactStage } from "../domain/pact/types";

export type PedagogicalAssistantStatus = "disabled" | "loading" | "ok" | "error";

export type PedagogicalAssistantInput = {
  enabled?: boolean | Readonly<Ref<boolean>>;
  session?: Readonly<Ref<PactSession | null>>;
  visibleStages?: readonly PactStage[] | Readonly<Ref<readonly PactStage[]>>;
  config?: Partial<AiConfig>;
  /** Inyección determinista para pruebas o adaptadores locales aprobados. */
  contextualAdapter?: Parameters<typeof runPedagogicalAssistant>[0]["contextualAdapter"];
};

type AssistantViewState =
  | { status: "disabled"; reason: string }
  | { status: "loading" }
  | {
      status: "ok";
      suggestion: AiSuggestion;
      usedFallback: boolean;
      fallbackReason?: AiFallbackReason;
    }
  | { status: "error"; reason: AiAssistantErrorReason };

export interface PedagogicalAssistantResult {
  status: ComputedRef<PedagogicalAssistantStatus>;
  suggestion: ComputedRef<AiSuggestion | null>;
  usedFallback: ComputedRef<boolean>;
  fallbackReason: ComputedRef<AiFallbackReason | undefined>;
  sessionStage: ComputedRef<PactStage | null>;
  evidenceLevel: ComputedRef<AiEvidenceLevel | null>;
  errorReason: ComputedRef<AiAssistantErrorReason | null>;
}

export function usePedagogicalAssistant(
  input: PedagogicalAssistantInput = {},
): PedagogicalAssistantResult {
  const sessionStage = computed(() => input.session?.value?.stage ?? null);
  const enabled = computed(
    () => input.config?.enabled ?? unref(input.enabled) ?? false,
  );
  const visibleStages = computed<readonly PactStage[]>(() => {
    const stages = input.visibleStages ? unref(input.visibleStages) : PACT_STAGES;
    return stages ?? PACT_STAGES;
  });

  const requestContext = computed(() => {
    const session = input.session?.value ?? null;
    if (!session) return null;
    try {
      return {
        sessionId: session.sessionId,
        patternId: session.patternId,
        stage: session.stage,
        packet: buildEvidencePacket(session),
      };
    } catch {
      return {
        sessionId: session.sessionId,
        patternId: session.patternId,
        stage: session.stage,
        packet: null,
      };
    }
  });

  const evidenceLevel = computed<AiEvidenceLevel | null>(() => {
    const packet = requestContext.value?.packet;
    return packet ? assessEvidence(packet).level : null;
  });
  const state = shallowRef<AssistantViewState>({ status: "disabled", reason: "Sin sesión activa." });
  const currentState = computed(() => state.value);
  let requestVersion = 0;

  watch(
    [requestContext, enabled, visibleStages],
    async ([context, isEnabled, allowedStages]) => {
      const version = ++requestVersion;
      if (!isEnabled) {
        state.value = { status: "disabled", reason: "Asistencia deshabilitada." };
        return;
      }
      if (!context) {
        state.value = { status: "disabled", reason: "Sin sesión activa." };
        return;
      }
      if (!allowedStages.includes(context.stage)) {
        state.value = { status: "disabled", reason: "La etapa actual no muestra asistencia." };
        return;
      }
      if (!context.packet) {
        state.value = { status: "error", reason: "orchestration-failed" };
        return;
      }

      state.value = { status: "loading" };
      try {
        const result = await runPedagogicalAssistant({
          session: input.session!.value!,
          config: { ...input.config, enabled: true },
          contextualAdapter: input.contextualAdapter,
        });
        if (version !== requestVersion) return;
        if (result.status === "disabled") {
          state.value = { status: "disabled", reason: result.reason };
        } else if (result.status === "error") {
          state.value = { status: "error", reason: result.reason };
        } else {
          state.value = {
            status: "ok",
            suggestion: result.suggestion,
            usedFallback: result.usedFallback,
            fallbackReason: result.fallbackReason,
          };
        }
      } catch {
        if (version === requestVersion) {
          state.value = { status: "error", reason: "orchestration-failed" };
        }
      }
    },
    { immediate: true, deep: true, flush: "sync" },
  );

  onScopeDispose(() => {
    requestVersion += 1;
  });

  return {
    status: computed(() => currentState.value.status),
    suggestion: computed(() =>
      currentState.value.status === "ok" ? currentState.value.suggestion : null,
    ),
    usedFallback: computed(() =>
      currentState.value.status === "ok" ? currentState.value.usedFallback : false,
    ),
    fallbackReason: computed(() =>
      currentState.value.status === "ok" ? currentState.value.fallbackReason : undefined,
    ),
    sessionStage,
    evidenceLevel,
    errorReason: computed(() =>
      currentState.value.status === "error" ? currentState.value.reason : null,
    ),
  };
}
