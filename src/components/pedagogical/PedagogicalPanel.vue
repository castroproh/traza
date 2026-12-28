<script setup lang="ts">
import { computed } from "vue";
import { usePedagogicalAssistant } from "../../composables/usePedagogicalAssistant";
import { PACT_STAGE_LABELS, PACT_STAGES, type PactSession, type PactStage } from "../../domain/pact/types";

const props = defineProps<{
  enabled?: boolean;
  visibleStages?: readonly PactStage[];
  session?: PactSession | null;
}>();

const assistant = usePedagogicalAssistant({
  enabled: computed(() => props.enabled ?? false),
  session: computed(() => props.session ?? null),
  visibleStages: computed(() => props.visibleStages ?? PACT_STAGES),
});

const stageLabel = computed(() => {
  const stage = assistant.sessionStage.value;
  return stage ? PACT_STAGE_LABELS[stage] : "";
});

const evidenceLabel = computed(() => {
  switch (assistant.evidenceLevel.value) {
    case "none": return "Aún no hay evidencia suficiente";
    case "partial": return "Evidencia parcial";
    case "sufficient": return "Evidencia registrada para esta sesión";
    default: return "";
  }
});

const fallbackLabel = computed(() => {
  switch (assistant.fallbackReason.value) {
    case "adaptive-layer-unavailable": return "La capa adaptativa no está disponible; se aplicaron reglas locales.";
    case "contextual-adapter-missing": return "No había adaptador contextual; se aplicaron reglas locales.";
    case "contextual-adapter-failed": return "El adaptador contextual falló; se aplicaron reglas locales.";
    case "contextual-output-rejected": return "La sugerencia contextual no pasó validación; se aplicaron reglas locales.";
    default: return "";
  }
});
</script>

<template>
  <section
    v-if="assistant.status.value === 'ok' && assistant.suggestion.value && assistant.sessionStage.value"
    class="pedagogical-panel"
    data-testid="pedagogical-panel"
    aria-labelledby="pedagogical-panel-title"
  >
    <header class="panel-header">
      <span class="panel-icon" aria-hidden="true">ℹ</span>
      <h2 id="pedagogical-panel-title" class="panel-title">Acompañamiento pedagógico</h2>
    </header>

    <p class="panel-transparency" data-testid="pedagogical-transparency">
      Tutor local y determinista: aplica reglas locales sin red; no es un modelo de IA generativa ni una IA conectada.
    </p>

    <p class="panel-pattern">{{ assistant.suggestion.value.patternName }}</p>
    <p class="panel-text">{{ assistant.suggestion.value.text }}</p>

    <p class="panel-evidence" data-testid="pedagogical-evidence-level">{{ evidenceLabel }}</p>
    <p v-if="assistant.usedFallback.value" class="panel-fallback" data-testid="pedagogical-fallback">
      {{ fallbackLabel }}
    </p>

    <div
      v-if="assistant.suggestion.value.limitations.length > 0"
      class="panel-limitations"
      data-testid="pedagogical-limitations"
    >
      <h3 class="panel-limitations-title">Limitaciones del tutor</h3>
      <ul class="panel-limitations-list">
        <li v-for="(limitation, index) in assistant.suggestion.value.limitations" :key="index">
          {{ limitation }}
        </li>
      </ul>
    </div>

    <p class="panel-stage">Etapa actual: {{ stageLabel }}</p>
  </section>

  <p
    v-else-if="assistant.status.value === 'error'"
    class="pedagogical-error"
    role="status"
    data-testid="pedagogical-error"
  >
    El acompañamiento no está disponible en este momento.
  </p>
</template>

<style scoped>
.pedagogical-panel {
  max-width: 100%;
  margin: var(--space-2, 0.5rem) 0;
  padding: var(--space-3, 1rem);
  border: 1px solid var(--line, #d8d5ce);
  border-radius: var(--radius-md, 0.75rem);
  background: var(--surface-raised, #fffefa);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: var(--space-2, 0.5rem);
  margin-bottom: var(--space-2, 0.5rem);
}

.panel-icon {
  color: var(--ink-2, #40515b);
}

.panel-title {
  margin: 0;
  color: var(--ink, #17242b);
  font-size: var(--fs-14, 0.875rem);
}

.panel-transparency,
.panel-pattern,
.panel-evidence,
.panel-fallback,
.panel-stage,
.pedagogical-error {
  margin: var(--space-1, 0.25rem) 0 0;
  color: var(--ink-2, #40515b);
  font-size: var(--fs-12, 0.75rem);
}

.panel-transparency {
  margin-top: var(--space-2, 0.5rem);
  line-height: var(--leading-relaxed, 1.5);
}

.panel-text {
  margin: var(--space-2, 0.5rem) 0 0;
  color: var(--ink, #17242b);
  line-height: var(--leading-relaxed, 1.5);
}

.panel-limitations {
  margin-top: var(--space-3, 1rem);
  padding-top: var(--space-2, 0.5rem);
  border-top: 1px solid var(--line, #d8d5ce);
  color: var(--ink-2, #40515b);
  font-size: var(--fs-12, 0.75rem);
  line-height: var(--leading-relaxed, 1.5);
}

.panel-limitations-title {
  margin: 0;
  color: var(--ink, #17242b);
  font-size: var(--fs-12, 0.75rem);
  font-weight: 600;
}

.panel-limitations-list {
  margin: var(--space-1, 0.25rem) 0 0;
  padding-left: 1.15rem;
}

.panel-limitations-list li + li {
  margin-top: var(--space-1, 0.25rem);
}

.panel-stage {
  margin-top: var(--space-3, 1rem);
  text-align: right;
}

.pedagogical-error {
  padding: var(--space-2, 0.5rem) var(--space-3, 1rem);
  border-left: 3px solid var(--warning, #946200);
}
</style>
