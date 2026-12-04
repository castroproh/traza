<script setup lang="ts">
import { computed } from "vue";

type PactStage = "prediction" | "analysis" | "contrast" | "transfer";

const props = withDefaults(
  defineProps<{
    stage: PactStage;
    completed?: boolean;
  }>(),
  { completed: false },
);

const STEPS: { id: PactStage; label: string }[] = [
  { id: "prediction", label: "Predicción" },
  { id: "analysis", label: "Análisis" },
  { id: "contrast", label: "Contraste" },
  { id: "transfer", label: "Transferencia" },
];

const currentIndex = computed(() => STEPS.findIndex((step) => step.id === props.stage));
</script>

<template>
  <ol class="pact-thread" aria-label="Hilo PACT">
    <li
      v-for="(step, index) in STEPS"
      :key="step.id"
      class="pact-thread__step"
      :class="{
        'is-active': !completed && index === currentIndex,
        'is-done': completed || index < currentIndex,
      }"
      :aria-current="!completed && index === currentIndex ? 'step' : undefined"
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
  gap: var(--sp-2);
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
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid var(--rule-strong);
  background: transparent;
}
.pact-thread__step.is-active {
  color: var(--color-prediccion);
  font-weight: 500;
}
.pact-thread__step.is-active .pact-thread__dot {
  background: var(--color-prediccion);
  border-color: var(--color-prediccion);
}
.pact-thread__step.is-done .pact-thread__dot {
  background: var(--color-realidad);
  border-color: var(--color-realidad);
}
/* Pista Doble: estados de la etapa PACT */
.pact-thread__step.is-contrast .pact-thread__dot {
  background: var(--color-divergencia);
  border-color: var(--color-divergencia);
}
/* Cuando la predicción y realidad coinciden, el punto se funde */
.pact-thread__step.is-funde .pact-thread__dot {
  background: var(--color-funde);
  border-color: var(--color-funde);
}
.pact-thread__step:focus-visible {
  outline: 2px solid var(--color-prediccion);
  outline-offset: var(--sp-1);
}
</style>