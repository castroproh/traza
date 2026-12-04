<script setup lang="ts">
import { computed } from "vue";
import type { PactStage } from "../domain/pact/types";

const props = defineProps<{ stage: PactStage }>();

const steps: { id: Exclude<PactStage, "completed">; label: string; short: string }[] = [
  { id: "prediction", label: "Predicción", short: "Lo que crees" },
  { id: "analysis", label: "Análisis", short: "Ver qué pasó" },
  { id: "contrast", label: "Contraste", short: "Comparar pistas" },
  { id: "transfer", label: "Transferencia", short: "Probar en otro caso" },
];

const order = steps.map((step) => step.id);
const currentIndex = computed(() => order.indexOf(props.stage as (typeof order)[number]));

function stepStatus(stepId: PactStage): "completed" | "current" | "upcoming" {
  if (stepId === props.stage) return "current";
  const index = order.indexOf(stepId as (typeof order)[number]);
  if (index === -1) return "completed";
  if (currentIndex.value === -1 || currentIndex.value === 4) return "completed";
  return index < currentIndex.value ? "completed" : "upcoming";
}

const progress = computed(() => {
  if (props.stage === "completed") return 100;
  const index = currentIndex.value === -1 ? 0 : currentIndex.value;
  return Math.round(((index + 0.4) / order.length) * 100);
});
</script>

<template>
  <nav class="pact-progress" aria-label="Etapas del recorrido PACT" data-testid="stepper">
    <div class="stepper-rail" aria-hidden="true">
      <span class="stepper-rail-fill" :style="{ transform: `scaleX(${progress / 100})` }"></span>
    </div>
    <ol class="progress-steps">
      <li
        v-for="(step, index) in steps"
        :key="step.id"
        class="progress-step"
        :class="[stepStatus(step.id), `stage-${step.id}`]"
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
}
.stepper-rail {
  position: absolute;
  top: 21px;
  left: 7%;
  right: 7%;
  height: 1px;
  background: var(--color-line);
  overflow: hidden;
}
.stepper-rail-fill {
  display: block;
  width: 100%;
  height: 100%;
  transform: scaleX(0);
  transform-origin: left center;
  background: linear-gradient(90deg, var(--color-brand), rgba(111, 141, 255, 0.55));
  transition: transform var(--transition-slow);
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
  gap: 0.6rem;
  padding: 0.2rem 0.4rem;
}
.stage-circle {
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid var(--color-line-strong);
  border-radius: 50%;
  background: var(--color-bg-deep);
  color: var(--color-muted);
  transition:
    border-color var(--transition-base),
    background-color var(--transition-base),
    color var(--transition-base),
    box-shadow var(--transition-base);
}
.stage-number {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
}
.stage-copy {
  display: grid;
  gap: 0.1rem;
  min-width: 0;
}
.stage-label {
  font-size: var(--text-xs);
  font-weight: var(--font-weight-semibold);
  color: var(--color-muted);
  white-space: nowrap;
}
.stage-short {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted-light);
  white-space: nowrap;
}
.progress-step.current .stage-circle {
  border-color: var(--color-prediccion);
  color: var(--color-prediccion);
  box-shadow: 0 0 0 4px rgb(var(--paper-rgb) / 0.1), 0 0 22px -6px rgb(var(--ink-rgb) / 0.65);
}
.progress-step.current .stage-label {
  color: var(--color-ink);
}
.progress-step.current .stage-short {
  color: var(--color-prediccion);
}
.progress-step.completed .stage-circle {
  border-color: var(--color-success-border);
  color: var(--color-success);
  background: var(--color-success-bg);
}
.progress-step.completed .stage-label {
  color: var(--color-ink-soft);
}
.progress-step.upcoming .stage-circle {
  border-color: var(--color-line);
  color: var(--color-muted-light);
}

@media (max-width: 900px) {
  .stage-copy {
    display: none;
  }
  .progress-step {
    gap: 0;
  }
  .stage-circle {
    width: 34px;
    height: 34px;
    flex-basis: 34px;
  }
  .stepper-rail {
    top: 18px;
    left: 10%;
    right: 10%;
  }
}

@media (max-width: 480px) {
  .stage-circle {
    width: 30px;
    height: 30px;
    flex-basis: 30px;
  }
  .stage-number {
    font-size: var(--text-xs);
  }
  .stepper-rail {
    top: 16px;
  }
}
</style>
