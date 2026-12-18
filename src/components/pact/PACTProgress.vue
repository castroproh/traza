<script setup lang="ts">
import { computed } from "vue";
import type { PactStage } from "../../domain/pact/types";
import StageIndicator from "./StageIndicator.vue";

const props = withDefaults(
  defineProps<{
    stage: PactStage;
    hasDivergence?: boolean;
  }>(),
  {
    hasDivergence: false,
  },
);

const steps: { id: Exclude<PactStage, "completed">; label: string; short: string }[] = [
  { id: "prediction", label: "Predicción", short: "Lo que crees" },
  { id: "analysis", label: "Análisis", short: "Ver qué pasó" },
  { id: "contrast", label: "Contraste", short: "Comparar pistas" },
  { id: "transfer", label: "Transferencia", short: "Probar en otro caso" },
];

const order = steps.map((step) => step.id);
const currentIndex = computed(() => order.indexOf(props.stage as (typeof order)[number]));

function stepStatus(stepId: PactStage): "completed" | "current" | "upcoming" {
  if (props.stage === "completed") return "completed";
  if (stepId === props.stage) return "current";
  const index = order.indexOf(stepId as (typeof order)[number]);
  if (index === -1 || currentIndex.value === -1) return "upcoming";
  return index < currentIndex.value ? "completed" : "upcoming";
}

const currentStepNumber = computed(() => {
  if (props.stage === "completed") return order.length;
  return currentIndex.value >= 0 ? currentIndex.value + 1 : 1;
});

const progress = computed(() => {
  if (props.stage === "completed") return 100;
  const index = currentIndex.value === -1 ? 0 : currentIndex.value;
  return Math.round(((index + 0.5) / order.length) * 100);
});
</script>

<template>
  <nav class="pact-progress" aria-label="Etapas del recorrido PACT" data-testid="stepper">
    <div class="stepper-summary">
      <StageIndicator
        :current="currentStepNumber"
        :total="steps.length"
        :has-divergence="hasDivergence"
        :completed="stage === 'completed'"
      />
    </div>
    <div class="stepper-rail" aria-hidden="true">
      <span class="stepper-rail-fill" :style="{ transform: `scaleX(${progress / 100})` }"></span>
    </div>
    <ol class="progress-steps">
      <li
        v-for="(step, index) in steps"
        :key="step.id"
        class="progress-step"
        :class="[stepStatus(step.id), `stage-${step.id}`, { 'has-divergence': stepStatus(step.id) === 'current' && hasDivergence }]"
        :aria-current="stage === step.id ? 'step' : undefined"
      >
        <span class="stage-circle" aria-hidden="true">
          <svg
            v-if="stepStatus(step.id) === 'completed'"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.6"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else class="stage-number">{{ String(index + 1).padStart(2, "0") }}</span>
        </span>
        <span class="stage-copy">
          <span class="stage-label">{{ step.label }}</span>
          <span class="stage-short">{{ step.short }}</span>
        </span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.pact-progress {
  position: relative;
  width: 100%;
  min-width: 0;
  display: grid;
  gap: var(--sp-2);
}

.stepper-summary {
  display: none;
}

.stepper-rail {
  position: absolute;
  top: 21px;
  left: 7%;
  right: 7%;
  height: 2px;
  background: var(--rule);
  overflow: hidden;
}

.stepper-rail-fill {
  display: block;
  width: 100%;
  height: 100%;
  transform: scaleX(0);
  transform-origin: left center;
  background: var(--color-realidad);
  transition: transform var(--dur-base, 240ms) var(--ease-standard, ease);
}

.progress-steps {
  display: flex;
  align-items: flex-start;
  list-style: none;
  padding: 0;
  margin: 0;
  position: relative;
}

.progress-step {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  padding: var(--sp-1) var(--sp-2);
}

.stage-circle {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1.5px dashed var(--rule-strong);
  border-radius: 50%;
  background: var(--surface);
  color: var(--ink-3);
  transition:
    border-color var(--dur-base, 240ms) ease,
    background-color var(--dur-base, 240ms) ease,
    color var(--dur-base, 240ms) ease,
    transform var(--dur-base, 240ms) var(--ease-standard, ease);
}

.stage-circle svg {
  animation: stage-check var(--dur-fast, 160ms) var(--ease-enter, ease-out) both;
}

.progress-step.current .stage-circle {
  animation: stage-focus var(--dur-base, 240ms) var(--ease-enter, ease-out);
}

@keyframes stage-focus {
  from { transform: scale(0.88); }
  to { transform: scale(1); }
}

@keyframes stage-check {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.stage-number {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
}

.stage-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.stage-label {
  font-size: var(--fs-12);
  font-weight: 600;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stage-short {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
  white-space: nowrap;
}

/* Predicción activa: índigo + contorno discontinuo hueco */
.progress-step.current .stage-circle {
  border: 2px dashed var(--color-prediccion);
  background: var(--color-prediccion-wash);
  color: var(--color-prediccion);
}

.progress-step.current .stage-label {
  color: var(--ink);
}

.progress-step.current .stage-short {
  color: var(--color-prediccion);
}

/* Contraste o divergencia activa: ámbar */
.progress-step.current.stage-contrast .stage-circle,
.progress-step.current.has-divergence .stage-circle {
  border-style: solid;
  border-color: var(--color-divergencia);
  background: var(--color-divergencia-wash);
  color: var(--color-divergencia);
}

.progress-step.current.stage-contrast .stage-short,
.progress-step.current.has-divergence .stage-short {
  color: var(--color-divergencia);
}

/* Etapa completada: verde azulado sólido */
.progress-step.completed .stage-circle {
  border: 1.5px solid var(--color-realidad);
  color: var(--color-realidad);
  background: var(--color-realidad-wash);
}

.progress-step.completed .stage-label {
  color: var(--ink);
}

.progress-step.upcoming .stage-circle {
  border: 1px dashed var(--rule-strong);
  color: var(--ink-3);
}

@media (max-width: 900px) {
  .stepper-summary {
    display: flex;
    justify-content: flex-start;
  }
  .stepper-rail {
    display: none;
  }
  .progress-step {
    flex-direction: column;
    gap: var(--sp-1);
    text-align: center;
    padding: var(--sp-1);
  }
  .stage-circle {
    width: 32px;
    height: 32px;
    flex-basis: 32px;
  }
  .stage-short {
    display: none;
  }
  .stage-label {
    font-size: 11px;
    white-space: normal;
    line-height: 1.2;
  }
}
</style>
