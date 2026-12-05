<script setup lang="ts">
import { computed } from "vue";
import type { PactStage } from "../../domain/pact/types";

const props = withDefaults(
  defineProps<{
    stage: PactStage;
    completed?: boolean;
    hasDivergence?: boolean;
    matched?: boolean;
  }>(),
  {
    completed: false,
    hasDivergence: false,
    matched: false,
  },
);

const STEPS: { id: Exclude<PactStage, "completed">; label: string }[] = [
  { id: "prediction", label: "Predicción" },
  { id: "analysis", label: "Análisis" },
  { id: "contrast", label: "Contraste" },
  { id: "transfer", label: "Transferencia" },
];

const isCompleted = computed(() => props.completed || props.stage === "completed");
const currentIndex = computed(() =>
  isCompleted.value ? STEPS.length : STEPS.findIndex((step) => step.id === props.stage),
);
</script>

<template>
  <ol class="pact-thread" aria-label="Hilo PACT">
    <li
      v-for="(step, index) in STEPS"
      :key="step.id"
      class="pact-thread__step"
      :class="{
        'is-active': !isCompleted && index === currentIndex,
        'is-done': isCompleted || index < currentIndex,
        'is-prediction': !isCompleted && index === currentIndex && step.id === 'prediction',
        'is-contrast': !isCompleted && index === currentIndex && (step.id === 'contrast' || hasDivergence),
        'is-funde': !isCompleted && index === currentIndex && matched && !hasDivergence,
      }"
      :aria-current="!isCompleted && index === currentIndex ? 'step' : undefined"
    >
      <span class="pact-thread__dot" aria-hidden="true"></span>
      <span class="pact-thread__label">{{ step.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.pact-thread {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-3);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.pact-thread__step {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
}
.pact-thread__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px dashed var(--rule-strong);
  background: transparent;
}
.pact-thread__step.is-active {
  color: var(--color-prediccion);
  font-weight: 600;
}
.pact-thread__step.is-active.is-prediction .pact-thread__dot {
  background: transparent;
  border: 2px dashed var(--color-prediccion);
}
.pact-thread__step.is-active .pact-thread__dot {
  background: var(--color-prediccion);
  border: 1.5px solid var(--color-prediccion);
}
.pact-thread__step.is-done {
  color: var(--color-realidad);
}
.pact-thread__step.is-done .pact-thread__dot {
  background: var(--color-realidad);
  border: 1.5px solid var(--color-realidad);
}
.pact-thread__step.is-active.is-contrast {
  color: var(--color-divergencia);
}
.pact-thread__step.is-active.is-contrast .pact-thread__dot {
  background: var(--color-divergencia);
  border: 1.5px solid var(--color-divergencia);
}
.pact-thread__step.is-active.is-funde {
  color: var(--color-realidad);
}
.pact-thread__step.is-active.is-funde .pact-thread__dot {
  background: var(--color-funde);
  border: 2px solid var(--color-realidad);
}
</style>
