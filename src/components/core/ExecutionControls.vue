<script setup lang="ts">
import { computed, useId } from "vue";

interface Props {
  totalSteps: number;
  currentStep: number;
  isPlaying: boolean;
  canStepBack: boolean;
  canStepForward: boolean;
  speed: number;
}

const props = withDefaults(defineProps<Props>(), {
  totalSteps: 0,
  currentStep: 0,
  isPlaying: false,
  canStepBack: false,
  canStepForward: false,
  speed: 500,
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
        aria-keyshortcuts="Space"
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
        aria-keyshortcuts="ArrowLeft"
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
        aria-keyshortcuts="ArrowRight"
        data-testid="execution-next"
        @click="handleStepForward"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polygon points="5 4 15 12 5 20" />
          <line x1="19" y1="12" x2="7" y2="12" />
        </svg>
      </button>
    </div>

    <div class="controls-progress" aria-label="Progreso de ejecución">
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
        @input="handleJump"
        @change="handleJump"
        aria-valuemin="0"
        :aria-valuemax="Math.max(0, totalSteps - 1)"
        :aria-valuenow="currentStep"
      >
      <div class="progress-fill" :style="{ width: progressPercent + '%' }" aria-hidden="true"></div>
      <span class="step-counter" data-testid="execution-position" aria-live="polite">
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
        @change="handleSpeedChange"
        aria-label="Velocidad de reproducción"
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
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-bg-elevated);
  min-width: 0;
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
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-sm);
  background: var(--color-bg-elevated);
  color: var(--color-ink-soft);
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    box-shadow var(--transition-fast),
    transform var(--transition-fast);
}

.control-btn:hover:not(:disabled) {
  background: var(--color-bg-hover);
  color: var(--color-ink);
  border-color: var(--color-line-strong);
}

.control-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.control-btn-main {
  width: 48px;
  height: 48px;
  border: 2px solid var(--color-line);
  background: var(--paper);
  color: var(--ink);
  box-shadow: none;
  flex-shrink: 0;
}

.control-btn-main:hover:not(:disabled) {
  background: var(--surface);
  color: var(--ink);
  border-color: var(--color-line-strong);
}

.control-btn-main.playing {
  border-color: var(--color-realidad);
  background: var(--realidad-wash);
  color: var(--color-realidad);
  box-shadow: none;
}

.control-btn-main.playing:hover:not(:disabled) {
  background: var(--realidad-wash);
  color: var(--color-realidad);
  border-color: var(--color-realidad);
}

/* Pista doble visual: botones de control con colores de predicción/realidad */
.control-btn.prediction {
  color: var(--color-prediccion);
}

.control-btn.prediction:hover:not(:disabled) {
  background: var(--color-prediccion-wash);
  border-color: var(--color-prediccion);
  color: var(--color-prediccion);
}

/* Estado "jugando" usa el tono realidad */
.control-btn.playing {
  color: var(--color-realidad);
}

.controls-progress {
  flex: 1;
  min-width: 180px;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  position: relative;
}

.step-slider {
  flex: 1;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

.step-slider::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--color-bg-deep);
  border: 1px solid var(--color-line);
}

.step-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-brand);
  border: 2px solid var(--color-bg);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
  margin-top: -6px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.step-slider::-webkit-slider-thumb:hover {
  transform: scale(1.15);
  box-shadow: 0 4px 12px rgba(91, 124, 255, 0.5);
}

.step-slider:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.progress-fill {
  position: absolute;
  left: 9px;
  right: 9px;
  height: 6px;
  border-radius: var(--radius-full);
  background: linear-gradient(90deg, var(--color-brand), var(--color-signal));
  pointer-events: none;
  z-index: -1;
}

.step-counter {
  flex: 0 0 7.5rem;
  text-align: right;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

.controls-speed {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.speed-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}

.speed-select {
  min-height: 36px;
  padding: 0.4rem 2rem 0.4rem 0.7rem;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-xs);
  background: var(--color-bg-elevated);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8c88' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
}

.speed-select:focus {
  border-color: var(--color-brand);
  outline: none;
  box-shadow: 0 0 0 3px rgba(91, 124, 255, 0.14);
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
</style>