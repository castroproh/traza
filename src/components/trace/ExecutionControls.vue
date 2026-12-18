<script setup lang="ts">
import { computed, useId } from "vue";

interface Props {
  totalSteps: number;
  currentStep: number;
  isPlaying: boolean;
  canStepBack: boolean;
  canStepForward: boolean;
  speed: number;
  stepDescription?: string;
}

const props = withDefaults(defineProps<Props>(), {
  totalSteps: 0,
  currentStep: 0,
  isPlaying: false,
  canStepBack: false,
  canStepForward: false,
  speed: 500,
  stepDescription: "",
});

const emit = defineEmits<{
  (e: "play"): void;
  (e: "pause"): void;
  (e: "step-back"): void;
  (e: "step-forward"): void;
  (e: "jump-to", step: number): void;
  (e: "speed-change", speed: number): void;
}>();

const uid = useId();
const speeds = [2000, 1000, 500, 250, 100] as const;
const speedLabels: Record<number, string> = {
  2000: "0.25×",
  1000: "0.5×",
  500: "1×",
  250: "2×",
  100: "4×",
};

const progressPercent = computed(() => {
  if (props.totalSteps <= 1) return 0;
  return Math.round((props.currentStep / (props.totalSteps - 1)) * 100);
});

const positionText = computed<string>(() => {
  const base = `Paso ${props.currentStep + 1} de ${props.totalSteps}`;
  return props.stepDescription ? `${base}: ${props.stepDescription}` : base;
});

function handlePlay(): void {
  emit("play");
}

function handlePause(): void {
  emit("pause");
}

function handleTogglePlay(): void {
  if (props.isPlaying) handlePause();
  else handlePlay();
}

function handleStepBack(): void {
  if (props.canStepBack) emit("step-back");
}

function handleStepForward(): void {
  if (props.canStepForward) emit("step-forward");
}

function handleJump(event: Event): void {
  const target = event.target as HTMLInputElement;
  const step = Math.max(0, Math.min(props.totalSteps - 1, parseInt(target.value, 10)));
  emit("jump-to", step);
}

function handleSpeedChange(event: Event): void {
  const target = event.target as HTMLSelectElement;
  emit("speed-change", parseInt(target.value, 10));
}
</script>

<template>
  <div class="execution-controls" role="group" aria-label="Controles de ejecución" data-testid="execution-controls">
    <div class="controls-main">
      <button
        type="button"
        class="control-btn control-btn-main"
        :class="{ playing: isPlaying }"
        :aria-label="isPlaying ? 'Pausar' : 'Reproducir'"
        data-testid="execution-play"
        :disabled="totalSteps === 0"
        @click="handleTogglePlay"
      >
        <svg v-if="!isPlaying" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="5 3 19 12 5 21" />
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
      </button>

      <button
        type="button"
        class="control-btn"
        :disabled="!canStepBack"
        aria-label="Paso anterior"
        data-testid="execution-prev"
        @click="handleStepBack"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polygon points="19 20 9 12 19 4" />
          <line x1="5" y1="12" x2="17" y2="12" />
        </svg>
      </button>

      <button
        type="button"
        class="control-btn"
        :disabled="!canStepForward"
        aria-label="Paso siguiente"
        data-testid="execution-next"
        @click="handleStepForward"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polygon points="5 4 15 12 5 20" />
          <line x1="19" y1="12" x2="7" y2="12" />
        </svg>
      </button>
    </div>

    <div class="controls-progress">
      <label class="sr-only" :for="`${uid}-step-slider`">Paso actual</label>
      <input
        :id="`${uid}-step-slider`"
        type="range"
        class="step-slider"
        data-testid="execution-slider"
        :min="0"
        :max="Math.max(0, totalSteps - 1)"
        :value="currentStep"
        :disabled="totalSteps <= 1"
        :style="{ '--progress': progressPercent + '%' }"
        :aria-valuetext="positionText"
        aria-valuemin="0"
        :aria-valuemax="Math.max(0, totalSteps - 1)"
        :aria-valuenow="currentStep"
        @input="handleJump"
        @change="handleJump"
      >
      <span
        class="step-counter"
        data-testid="execution-position"
        :aria-live="isPlaying ? 'off' : 'polite'"
      >
        Paso {{ currentStep + 1 }} de {{ totalSteps }}
      </span>
    </div>

    <div class="controls-speed">
      <label :for="`${uid}-speed-select`" class="speed-label">Velocidad</label>
      <select
        :id="`${uid}-speed-select`"
        class="speed-select"
        data-testid="execution-speed"
        :value="speed"
        aria-label="Velocidad de reproducción"
        @change="handleSpeedChange"
      >
        <option v-for="s in speeds" :key="s" :value="s">{{ speedLabels[s] }}</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.execution-controls {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
  min-width: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  background: var(--surface);
}

.controls-main {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.control-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--rule-strong);
  border-radius: var(--r-1);
  background: var(--surface);
  color: var(--ink-2);
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-fast);
}

.control-btn:hover:not(:disabled) {
  background: var(--paper-2);
  color: var(--ink);
  border-color: var(--ink-3);
}

.control-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: var(--focus-offset);
}

.control-btn:active:not(:disabled) {
  transform: scale(0.94);
}

.control-btn:disabled {
  border-color: var(--rule);
  background: var(--surface);
  color: var(--ink-3);
  opacity: 0.6;
  cursor: not-allowed;
}

.control-btn-main {
  width: 48px;
  height: 48px;
  border: 2px solid var(--action);
  background: var(--action);
  color: var(--action-on);
  flex-shrink: 0;
  transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
}

.control-btn-main:hover:not(:disabled) {
  background: var(--action-strong);
  border-color: var(--action-strong);
  color: var(--action-on);
}

.control-btn-main.playing {
  background: var(--action-strong);
  border-color: var(--action-strong);
  color: var(--action-on);
}

.control-btn-main.playing:hover:not(:disabled) {
  background: var(--action);
  border-color: var(--action);
  color: var(--action-on);
}

/* Estados de loading */
.control-btn.loading,
.control-btn[aria-busy="true"] {
  pointer-events: none;
}

.control-btn.loading:hover:not(:disabled),
.control-btn[aria-busy="true"]:hover:not(:disabled) {
  background: var(--surface);
  color: var(--ink-2);
  border-color: var(--rule-strong);
  transform: none;
}

.control-btn.loading .spinner,
.control-btn[aria-busy="true"] .spinner {
  width: 20px;
  height: 20px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin var(--dur-spin) var(--ease-linear) infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Efecto de ripple para botón principal */
.control-btn-main:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
  border-radius: var(--r-1);
}

.controls-progress {
  flex: 1;
  min-width: 180px;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.step-slider {
  flex: 1;
  min-width: 120px;
  height: 44px;
  margin: 0;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

.step-slider::-webkit-slider-runnable-track {
  height: 6px;
  border: 1px solid var(--rule);
  border-radius: var(--radius-full);
  background:
    linear-gradient(
      to right,
      var(--action) 0,
      var(--action) var(--progress, 0%),
      var(--paper-2) var(--progress, 0%),
      var(--paper-2) 100%
    );
}

.step-slider::-moz-range-track {
  height: 6px;
  border: 1px solid var(--rule);
  border-radius: var(--radius-full);
  background: var(--paper-2);
}

.step-slider::-moz-range-progress {
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--action);
}

.step-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid var(--surface);
  border-radius: 50%;
  background: var(--action);
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.3);
  margin-top: -8px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.step-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 2px solid var(--surface);
  border-radius: 50%;
  background: var(--action);
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.3);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.step-slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
}

.step-slider::-moz-range-thumb:hover {
  transform: scale(1.1);
}

.step-slider:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-radius: var(--radius-full);
}

.step-slider:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.step-counter {
  flex: 0 0 auto;
  min-height: 28px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--action);
  color: var(--action-on);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: 20px;
  white-space: nowrap;
}

.controls-speed {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.speed-label {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-2);
  white-space: nowrap;
}

.speed-select {
  min-height: 44px;
  padding: 0.4rem 2rem 0.4rem 0.7rem;
  border: 1px solid var(--rule-strong);
  border-radius: var(--r-1);
  background-color: var(--surface);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%235f6473' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
}

.speed-select:hover {
  border-color: var(--ink-3);
}

.speed-select:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: var(--focus-offset);
  border-color: var(--action);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 760px) {
  .execution-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .controls-main {
    justify-content: center;
  }

  .controls-progress {
    min-width: 0;
  }

  .controls-speed {
    justify-content: center;
  }
}

@media (max-width: 390px) {
  .controls-main {
    gap: var(--space-1);
  }

  .step-counter {
    flex: 1 0 100%;
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .control-btn,
  .step-slider::-webkit-slider-thumb,
  .step-slider::-moz-range-thumb {
    transition: none;
  }

  .control-btn:active:not(:disabled) {
    transform: none;
  }

  .step-slider::-webkit-slider-thumb:hover,
  .step-slider::-moz-range-thumb:hover {
    transform: none;
  }
}
</style>
