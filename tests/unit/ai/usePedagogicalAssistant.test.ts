import { effectScope, nextTick, ref, type Ref } from "vue";
import { describe, expect, it } from "vitest";
import { AI_SCHEMA_VERSION, type AiEvidencePacket, type ContextualAiAdapter } from "../../../src/ai/contracts";
import { getPedagogicalPatternContext } from "../../../src/ai/catalog";
import { usePedagogicalAssistant } from "../../../src/composables/usePedagogicalAssistant";
import type { PactSession } from "../../../src/domain/pact/types";
import { createPactSession } from "../../../src/domain/pact/session";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function suggestion(packet: AiEvidencePacket, id: string) {
  const pattern = getPedagogicalPatternContext(packet.patternId);
  return {
    schemaVersion: AI_SCHEMA_VERSION,
    ...pattern,
    id,
    kind: "question",
    text: "¿Qué dato de la traza te ayudaría a revisar esta predicción?",
    evidenceRefs: ["session.context"],
    uncertainty: "high",
    layer: "B",
    generatedBy: "contextual-adapter",
    limitations: ["Sugerencia contextual acotada a la evidencia disponible."],
    readOnly: true,
  };
}

function session(patternId: PactSession["patternId"] = "RANGE"): PactSession {
  return createPactSession({
    patternId,
    sessionId: `session-${patternId}`,
    now: new Date("2026-12-18T09:00:00.000Z"),
  });
}

async function flushAsync(): Promise<void> {
  await Promise.resolve();
  await nextTick();
  await Promise.resolve();
}

describe("usePedagogicalAssistant", () => {
  it.each(["session", "pattern", "stage"] as const)(
    "ignora una respuesta obsoleta cuando cambia %s",
    async (changed) => {
      const active = ref<PactSession | null>(session());
      const pending: Array<ReturnType<typeof deferred<unknown>>> = [];
      const adapter: ContextualAiAdapter = {
        adapterId: "deferred-test-adapter",
        generate: () => {
          const request = deferred<unknown>();
          pending.push(request);
          return request.promise;
        },
      };
      const scope = effectScope();
      const assistant = scope.run(() => usePedagogicalAssistant({
        enabled: true,
        session: active as Readonly<Ref<PactSession | null>>,
        config: { enabled: true, contextualLayerEnabled: true },
        contextualAdapter: adapter,
      }))!;

      expect(pending).toHaveLength(1);
      const before = active.value!;
      if (changed === "session") active.value = { ...session("RANGE"), sessionId: "session-new" };
      if (changed === "pattern") active.value = session("ACUMULADORES");
      if (changed === "stage") active.value = { ...before, stage: "analysis" };
      expect(pending).toHaveLength(2);

      const currentPacket: AiEvidencePacket = {
        schemaVersion: 1,
        patternId: active.value!.patternId,
        stage: active.value!.stage,
        evidence: [{
          id: "session.context",
          kind: "session_context",
          patternId: active.value!.patternId,
          stage: active.value!.stage,
        }],
      };
      pending[1]!.resolve(suggestion(currentPacket, "ctx:current"));
      await flushAsync();
      expect(assistant.status.value).toBe("ok");
      expect(assistant.suggestion.value?.id).toBe("ctx:current");

      const oldPacket: AiEvidencePacket = {
        schemaVersion: 1,
        patternId: before.patternId,
        stage: before.stage,
        evidence: [{
          id: "session.context",
          kind: "session_context",
          patternId: before.patternId,
          stage: before.stage,
        }],
      };
      pending[0]!.resolve(suggestion(oldPacket, "ctx:obsolete"));
      await flushAsync();
      expect(assistant.suggestion.value?.id).toBe("ctx:current");
      scope.stop();
    },
  );

  it("no ejecuta ni muestra el tutor en una etapa no permitida", async () => {
    let calls = 0;
    const adapter: ContextualAiAdapter = {
      adapterId: "must-not-run",
      generate: () => {
        calls += 1;
        return {};
      },
    };
    const active = ref<PactSession | null>({ ...session(), stage: "analysis" });
    const scope = effectScope();
    const assistant = scope.run(() => usePedagogicalAssistant({
      enabled: true,
      session: active,
      visibleStages: ["prediction"],
      config: { enabled: true, contextualLayerEnabled: true },
      contextualAdapter: adapter,
    }))!;
    await flushAsync();
    expect(calls).toBe(0);
    expect(assistant.status.value).toBe("disabled");
    expect(assistant.suggestion.value).toBeNull();
    scope.stop();
  });

  it("ignora una respuesta pendiente después de deshabilitarse", async () => {
    const enabled = ref(true);
    const active = ref<PactSession | null>(session());
    const pending = deferred<unknown>();
    const adapter: ContextualAiAdapter = {
      adapterId: "deferred-test-adapter",
      generate: () => pending.promise,
    };
    const scope = effectScope();
    const assistant = scope.run(() => usePedagogicalAssistant({
      enabled,
      session: active,
      config: { contextualLayerEnabled: true },
      contextualAdapter: adapter,
    }))!;
    enabled.value = false;
    expect(assistant.status.value).toBe("disabled");
    pending.resolve(suggestion({
      schemaVersion: 1,
      patternId: "RANGE",
      stage: "prediction",
      evidence: [{ id: "session.context", kind: "session_context", patternId: "RANGE", stage: "prediction" }],
    }, "ctx:disabled"));
    await flushAsync();
    expect(assistant.suggestion.value).toBeNull();
    scope.stop();
  });

  it("expone un error tipado cuando el orquestador no puede validar la sesión", async () => {
    const active = ref<PactSession | null>({ ...session(), patternId: "invalid" as PactSession["patternId"] });
    const scope = effectScope();
    const assistant = scope.run(() => usePedagogicalAssistant({ enabled: true, session: active }))!;
    await flushAsync();
    expect(assistant.status.value).toBe("error");
    expect(assistant.errorReason.value).toBe("orchestration-failed");
    expect(assistant.suggestion.value).toBeNull();
    scope.stop();
  });
});
