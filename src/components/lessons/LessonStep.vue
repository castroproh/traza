<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import CodeWindow from "../editor/CodeWindow.vue";
import ConsoleView from "../console/ConsoleView.vue";
import ExecutionControls from "../trace/ExecutionControls.vue";
import VariableMemoryView from "../trace/VariableMemoryView.vue";
import PythonEditor from "../editor/PythonEditor.vue";
import type { ExecutionResult, TraceSnapshot } from "../../domain/types";
import type {
  ExperimentSuggestion,
  LessonDefinition,
  LessonPhase,
  LessonVisualization,
  MemoryVisualizationConfig,
} from "../../content/lessons";

interface Props {
  phase: LessonPhase;
  isActive: boolean;
  isCompleted: boolean;
  lesson: LessonDefinition;
  prediction: string | null;
  executionResult: ExecutionResult | null;
  isRunning: boolean;
  activeLine: number;
  experimentCode: string;
  checkCode: string;
  checkPassed: boolean;
  onInit?: (api: {
    currentStep: { value: number };
    stepActiveLine: { value: number };
    selectedVariable: { value: string | null };
    effectiveVisualization: { value: LessonVisualization };
    handleStepForward: () => void;
    handleStepBack: () => void;
    handleJumpTo: (step: number) => void;
    handleMemoryStepJump: (seq: number) => void;
    handleVariableSelect: (name: string) => void;
    findIndexForSequence: (seq: number, snaps: readonly TraceSnapshot[]) => number;
  }) => void;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "prediction-select", prediction: string): void;
  (e: "predict-submit", prediction: string): void;
  (e: "execute-run"): void;
  (e: "experiment-code-change", code: string): void;
  (e: "experiment-run"): void;
  (e: "check-code-change", code: string): void;
  (e: "check-run"): void;
  (e: "execution-cancel"): void;
  (e: "next-phase"): void;
}>();

type Phase = LessonPhase;

const phaseLabels: Record<Phase, { label: string; icon: string; description: string }> = {
  discover: {
    label: "Descubre",
    icon: "💡",
    description: "Conoce la idea principal",
  },
  observe: {
    label: "Observa",
    icon: "👁️",
    description: "Mira el código y su explicación",
  },
  predict: {
    label: "Predece",
    icon: "🤔",
    description: "¿Qué crees que pasará?",
  },
  execute: {
    label: "Ejecuta",
    icon: "▶️",
    description: "Ejecuta y observa el resultado",
  },
  understand: {
    label: "Comprende",
    icon: "✨",
    description: "Conecta lo visto con la explicación",
  },
  experiment: {
    label: "Experimenta",
    icon: "🧪",
    description: "Cambia el código y prueba",
  },
  check: {
    label: "Comprueba",
    icon: "✅",
    description: "Verifica lo que has aprendido",
  },
};

const currentPhaseInfo = computed((): { label: string; icon: string; description: string } => {
  const info = phaseLabels[props.phase];
  if (info) return info;
  return phaseLabels.discover;
});

function handlePredictSubmit(): void {
  if (props.prediction !== null) {
    emit("predict-submit", props.prediction);
  }
}

function handlePredictionSelect(event: Event): void {
  emit("prediction-select", (event.target as HTMLInputElement).value);
}

function handleExecuteRun(): void {
  emit("execute-run");
}

function handleExperimentRun(): void {
  emit("experiment-run");
}

function handleNextPhase(): void {
  emit("next-phase");
}

function applySuggestion(suggestion: ExperimentSuggestion): void {
  emit("experiment-code-change", suggestion.codeChange.newText);
}

function handleExperimentCodeChange(code: string): void {
  emit("experiment-code-change", code);
}

function handleCheckCodeChange(code: string): void {
  emit("check-code-change", code);
}

const effectiveVisualization = computed<LessonVisualization>(() => {
  return props.lesson.execute?.visualization ?? "console";
});

const memoryConfig = computed<MemoryVisualizationConfig>(() => {
  if (props.lesson.execute?.visualization === "memory") {
    return props.lesson.execute.visualizationConfig ?? {};
  }
  return {};
});

const memoryFocusVariables = computed(() => memoryConfig.value.focusVariables ?? []);
const memoryShowHistory = computed(() => memoryConfig.value.showHistory ?? true);
const memoryMode = computed(() => memoryConfig.value.mode ?? "auto");

const currentSnapshots = computed<readonly TraceSnapshot[]>(() => {
  return props.executionResult?.snapshots ?? [];
});

const currentStep = ref(0);
const isPlaying = ref(false);
const playbackSpeed = ref(500);
let playTimer: ReturnType<typeof setTimeout> | null = null;

function clearPlayTimer(): void {
  if (playTimer !== null) {
    clearTimeout(playTimer);
    playTimer = null;
  }
}

function handlePlay(): void {
  isPlaying.value = true;
  scheduleNextStep();
}

function handlePause(): void {
  isPlaying.value = false;
  clearPlayTimer();
}

function scheduleNextStep(): void {
  clearPlayTimer();
  if (!isPlaying.value) return;
  if (currentStep.value >= currentSnapshots.value.length - 1) {
    isPlaying.value = false;
    return;
  }
  playTimer = setTimeout(() => {
    if (!isPlaying.value) return;
    if (currentStep.value < currentSnapshots.value.length - 1) {
      handleStepForward();
      scheduleNextStep();
    } else {
      isPlaying.value = false;
    }
  }, playbackSpeed.value);
}

function handleStepForward(): void {
  if (currentStep.value < currentSnapshots.value.length - 1) {
    currentStep.value += 1;
  }
}

function handleStepBack(): void {
  if (currentStep.value > 0) {
    currentStep.value -= 1;
  }
}

function handleJumpTo(step: number): void {
  const maxStep = Math.max(0, currentSnapshots.value.length - 1);
  currentStep.value = Math.max(0, Math.min(step, maxStep));
}

function handleSpeedChange(speed: number): void {
  playbackSpeed.value = speed;
}

function findIndexForSequence(sequence: number, snapshots: readonly TraceSnapshot[]): number {
  const exactIndex = snapshots.findIndex((s) => s.sequence === sequence);
  if (exactIndex !== -1) {
    return exactIndex;
  }
  for (let i = snapshots.length - 1; i >= 0; i--) {
    const s = snapshots[i];
    if (s && s.sequence <= sequence) {
      return i;
    }
  }
  return 0;
}

function handleMemoryStepJump(sequence: number): void {
  const targetIndex = findIndexForSequence(sequence, currentSnapshots.value);
  handleJumpTo(targetIndex);
}

const stepActiveLine = computed(() => {
  const snaps = currentSnapshots.value;
  if (snaps.length > 0 && currentStep.value >= 0 && currentStep.value < snaps.length) {
    const snapLine = snaps[currentStep.value]?.line;
    if (snapLine !== undefined && snapLine > 0) {
      return snapLine;
    }
  }
  return props.activeLine || props.lesson.observe.focusLines[0] || 1;
});

const selectedVariable = ref<string | null>(null);

function handleVariableSelect(name: string): void {
  selectedVariable.value = selectedVariable.value === name ? null : name;
}

const codeWindowHint = computed(() => {
  if (selectedVariable.value) {
    return `Variable observada: ${selectedVariable.value}`;
  }
  return "";
});

watch(
  () => props.executionResult,
  () => {
    handlePause();
    selectedVariable.value = null;
    currentStep.value = 0;
  },
);

watch(
  () => props.phase,
  () => {
    handlePause();
    selectedVariable.value = null;
    currentStep.value = 0;
  },
);

onBeforeUnmount(() => {
  handlePause();
});

if (props.onInit) {
  props.onInit({
    currentStep,
    stepActiveLine,
    selectedVariable,
    effectiveVisualization,
    handleStepForward,
    handleStepBack,
    handleJumpTo,
    handleMemoryStepJump,
    handleVariableSelect,
    findIndexForSequence,
  });
}

defineExpose({
  currentStep,
  stepActiveLine,
  selectedVariable,
  effectiveVisualization,
  handleStepForward,
  handleStepBack,
  handleJumpTo,
  handleMemoryStepJump,
  handleVariableSelect,
  findIndexForSequence,
});
</script>

<template>
  <section 
    class="lesson-step" 
    :class="[phase, { active: isActive, completed: isCompleted }]"
    :data-phase="phase"
    role="region"
    :aria-label="`Fase: ${currentPhaseInfo.label}`"
  >
    <header class="step-header">
      <div class="step-marker">
        <span class="step-icon" aria-hidden="true">{{ currentPhaseInfo.icon }}</span>
        <span class="step-number" v-if="!isActive && !isCompleted" aria-hidden="true">○</span>
        <span class="step-check" v-if="isCompleted" aria-hidden="true">✓</span>
      </div>
      <div class="step-title">
        <h3>{{ currentPhaseInfo.label }}</h3>
        <p class="step-description">{{ currentPhaseInfo.description }}</p>
      </div>
      <div class="step-status" v-if="isCompleted" aria-label="Completado">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
    </header>

    <div class="step-content" v-show="isActive || isCompleted">
      <!-- DESCUBRE -->
      <div v-if="phase === 'discover'" class="phase-discover">
        <div class="discover-idea">
          <p>{{ lesson.discover.idea }}</p>
        </div>
        <div class="discover-analogy">
          <svg class="analogy-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <p>{{ lesson.discover.analogy }}</p>
        </div>
        <div v-if="lesson.discover.illustration" class="discover-illustration">
          <component :is="lesson.discover.illustration" />
        </div>
        <button 
          type="button" 
          class="btn btn-primary btn-continue" 
          @click="handleNextPhase"
        >
          Continuar
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- OBSERVA -->
      <div v-else-if="phase === 'observe'" class="phase-observe">
        <div class="code-with-annotations">
          <CodeWindow
            :code="lesson.observe.code"
            title="programa.py"
            :active-line="lesson.observe.focusLines[0]"
            :annotations="lesson.observe.annotations"
            hint="Lee cada línea y su explicación. Haz clic en una línea para ver su detalle."
          />
        </div>
        <button 
          type="button" 
          class="btn btn-primary btn-continue" 
          @click="handleNextPhase"
        >
          Continuar a Predece
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- PREDECE -->
      <div v-else-if="phase === 'predict'" class="phase-predict">
        <div class="predict-question">
          <p>{{ lesson.predict.question }}</p>
        </div>
        <div class="predict-options">
          <label 
            v-for="option in lesson.predict.options" 
            :key="option.value" 
            class="predict-option"
            :class="{ uncertain: option.isUncertain, selected: prediction === option.value }"
          >
            <input 
              type="radio" 
              :name="`predict-${lesson.id}`" 
              :value="option.value" 
              :checked="prediction === option.value"
              :disabled="prediction !== null"
              @change="handlePredictionSelect"
            >
            <span class="option-content">
              <span class="option-label">{{ option.label }}</span>
              <span v-if="option.isUncertain" class="uncertain-badge">Opción válida</span>
            </span>
          </label>
        </div>
        <div class="predict-hint" v-if="prediction === null">
          <p>Selecciona una opción. No hay respuesta incorrecta: es tu predicción antes de ver el resultado.</p>
        </div>
        <button 
          type="button" 
          class="btn btn-primary btn-continue" 
          :disabled="prediction === null"
          @click="handlePredictSubmit"
        >
          Guardar predicción y ejecutar
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- EJECUTA -->
      <div v-else-if="phase === 'execute'" class="phase-execute">
        <div class="execute-layout">
          <div class="execute-code-side">
            <CodeWindow
              :code="lesson.observe.code"
              title="programa.py"
              :active-line="stepActiveLine"
              :annotations="lesson.observe.annotations"
              :hint="codeWindowHint"
              compact
            />
          </div>
          <div class="execute-visual-side">
            <template v-if="effectiveVisualization === 'memory'">
              <VariableMemoryView
                :snapshots="currentSnapshots"
                :current-step="currentStep"
                :active-line="stepActiveLine"
                :focus-variables="memoryFocusVariables"
                :mode="memoryMode"
                :show-history="memoryShowHistory"
                @variable-select="handleVariableSelect"
                @step-jump="handleMemoryStepJump"
              />
              <ExecutionControls
                v-if="currentSnapshots.length > 1"
                :total-steps="currentSnapshots.length"
                :current-step="currentStep"
                :is-playing="isPlaying"
                :can-step-back="currentStep > 0"
                :can-step-forward="currentStep < currentSnapshots.length - 1"
                :speed="playbackSpeed"
                @play="handlePlay"
                @pause="handlePause"
                @step-back="handleStepBack"
                @step-forward="handleStepForward"
                @jump-to="handleJumpTo"
                @speed-change="handleSpeedChange"
              />
            </template>
            <template v-else>
              <ConsoleView
                :key="executionResult?.output ?? 'empty'"
                :output="executionResult?.output ?? ''"
                :snapshots="currentSnapshots"
                :active-line="stepActiveLine"
                :is-running="isRunning"
                :animation-speed="500"
              />
            </template>
            <button v-if="isRunning" type="button" class="btn btn-secondary" @click="emit('execution-cancel')">
              Detener ejecución
            </button>
            <div v-if="!executionResult && !isRunning" class="execute-prompt">
              <p>Pulsa «Ejecutar» para ver qué hace Python con tu código.</p>
              <button 
                type="button" 
                class="btn btn-primary btn-lg" 
                @click="handleExecuteRun"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
                Ejecutar programa
              </button>
            </div>
          </div>
        </div>
        <button 
          v-if="executionResult?.success" 
          type="button" 
          class="btn btn-signal btn-continue" 
          @click="handleNextPhase"
        >
          Ver explicación
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- COMPRENDE -->
      <div v-else-if="phase === 'understand'" class="phase-understand">
        <div class="understand-explanation">
          <p v-for="para in lesson.understand.explanation.split('\n\n')" :key="para" class="explanation-paragraph">
            {{ para }}
          </p>
        </div>
        <div v-if="lesson.understand.technicalTerms.length" class="understand-terms">
          <h4>Conceptos que acabas de aprender</h4>
          <div class="terms-grid">
            <div v-for="term in lesson.understand.technicalTerms" :key="term.term" class="term-card">
              <div class="term-header">
                <code class="term-name">{{ term.term }}</code>
              </div>
              <p class="term-definition">{{ term.definition }}</p>
              <p class="term-example"><code>{{ term.example }}</code></p>
            </div>
          </div>
        </div>
        <button 
          type="button" 
          class="btn btn-primary btn-continue" 
          @click="handleNextPhase"
        >
          Continuar a Experimenta
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- EXPERIMENTA -->
      <div v-else-if="phase === 'experiment'" class="phase-experiment">
        <div class="experiment-intro">
          <p>Modifica el código y ejecuta de nuevo para ver qué cambia.</p>
        </div>
        <div class="experiment-suggestions">
          <div v-for="suggestion in lesson.experiment.suggestions" :key="suggestion.description" class="suggestion-card">
            <p class="suggestion-desc">{{ suggestion.description }}</p>
            <button 
              type="button" 
              class="btn btn-ghost btn-sm suggestion-apply"
              @click="applySuggestion(suggestion)"
            >
              Probar esto
            </button>
            <p class="suggestion-expect">{{ suggestion.expectedObservation }}</p>
          </div>
        </div>
        <div class="experiment-editor">
          <PythonEditor
            :model-value="experimentCode"
            label="Edita tu programa Python"
            :disabled="isRunning"
            :rows="4"
            @update:model-value="handleExperimentCodeChange"
            @run="handleExperimentRun"
          />
          <button 
            type="button" 
            class="btn btn-primary" 
            :disabled="isRunning || !experimentCode.trim()"
            @click="handleExperimentRun"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
            Ejecutar mi versión
          </button>
        </div>
        <template v-if="effectiveVisualization === 'memory'">
          <VariableMemoryView
            :snapshots="currentSnapshots"
            :current-step="currentStep"
            :active-line="stepActiveLine"
            :focus-variables="memoryFocusVariables"
            :mode="memoryMode"
            :show-history="memoryShowHistory"
            @variable-select="handleVariableSelect"
            @step-jump="handleMemoryStepJump"
          />
          <ExecutionControls
            v-if="currentSnapshots.length > 1"
            :total-steps="currentSnapshots.length"
            :current-step="currentStep"
            :is-playing="isPlaying"
            :can-step-back="currentStep > 0"
            :can-step-forward="currentStep < currentSnapshots.length - 1"
            :speed="playbackSpeed"
            @play="handlePlay"
            @pause="handlePause"
            @step-back="handleStepBack"
            @step-forward="handleStepForward"
            @jump-to="handleJumpTo"
            @speed-change="handleSpeedChange"
          />
        </template>
        <template v-else>
          <ConsoleView
            :key="executionResult?.output ?? 'empty'"
            :output="executionResult?.output ?? ''"
            :snapshots="currentSnapshots"
            :active-line="stepActiveLine"
            :is-running="isRunning"
            :animation-speed="500"
          />
        </template>
        <button v-if="isRunning" type="button" class="btn btn-secondary" @click="emit('execution-cancel')">
          Detener ejecución
        </button>
        <p v-if="executionResult && !executionResult.success" class="lesson-run-error" role="alert">
          {{ executionResult.error }}
        </p>
        <button 
          type="button" 
          class="btn btn-primary btn-continue" 
          :disabled="!executionResult?.success"
          @click="handleNextPhase"
        >
          Continuar a Comprueba
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- COMPRUEBA -->
      <div v-else-if="phase === 'check'" class="phase-check">
        <div class="check-task">
          <h4>Ejercicio</h4>
          <p>{{ lesson.check.task }}</p>
        </div>
        <div v-if="lesson.check.hint" class="check-hint">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          <p>{{ lesson.check.hint }}</p>
        </div>
        <div class="check-editor">
          <PythonEditor
            :model-value="checkCode"
            label="Escribe tu solución"
            :disabled="isRunning"
            :rows="4"
            @update:model-value="handleCheckCodeChange"
            @run="emit('check-run')"
          />
          <button 
            type="button" 
            class="btn btn-signal" 
            :disabled="isRunning || !checkCode.trim()"
            @click="emit('check-run')"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Verificar mi respuesta
          </button>
        </div>
        <ConsoleView
          :output="executionResult?.output ?? ''"
          :snapshots="executionResult?.snapshots ?? []"
          :active-line="activeLine"
          :is-running="isRunning"
          :animation-speed="500"
        />
        <button v-if="isRunning" type="button" class="btn btn-secondary" @click="emit('execution-cancel')">
          Detener ejecución
        </button>
        <p v-if="executionResult && !executionResult.success" class="lesson-run-error" role="alert">
          {{ executionResult.error }}
        </p>
        <div v-if="checkPassed" class="check-success">
          <svg class="success-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="16 8 12 12 8 16" />
          </svg>
          <p>{{ lesson.check.successMessage }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lesson-step {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--color-bg-elevated);
  transition: border-color var(--transition-base), background-color var(--transition-base), box-shadow var(--transition-base);
}

.lesson-step.active {
  border-color: color-mix(in srgb, var(--action) 40%, var(--color-line));
  box-shadow: 0 0 0 1px var(--action-wash), var(--shadow-md);
}

.lesson-step.completed {
  border-color: var(--color-success-border);
}

.step-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-line);
  background: var(--color-bg-subtle);
}

.step-marker {
  position: relative;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-line);
}

.step-icon {
  font-size: 1.1rem;
  z-index: 1;
}

.step-number {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.step-check {
  color: var(--color-success);
  font-weight: bold;
}

.lesson-step.active .step-marker {
  border-color: var(--action);
  background: var(--action-wash);
  animation: step-focus var(--dur-base) var(--ease-enter) both;
}

.lesson-step.completed .step-marker {
  border-color: var(--color-success);
  background: var(--color-success-bg);
}

@keyframes step-focus {
  from { transform: scale(0.96); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* Transition for phase content swap */
.phase-swap-enter-active {
  transition: opacity var(--dur-base) var(--ease-enter), transform var(--dur-base) var(--ease-enter);
}

.phase-swap-leave-active {
  transition: opacity var(--dur-base) var(--ease-exit), transform var(--dur-base) var(--ease-exit);
}

.phase-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.phase-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.step-title {
  flex: 1;
  min-width: 0;
}

.step-title h3 {
  margin: 0;
  font-size: var(--text-base);
  font-weight: 600;
}

.step-description {
  margin: 0.15rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
}

.step-status {
  color: var(--color-success);
  flex-shrink: 0;
}

.step-content {
  padding: var(--space-5);
  display: grid;
  gap: var(--space-4);
}

.btn-continue {
  width: 100%;
  justify-content: center;
  margin-top: var(--space-2);
}

/* Fase: descubrir */
.phase-discover {
  display: grid;
  gap: var(--space-4);
  text-align: center;
  padding: var(--space-4) 0;
}

.discover-idea p {
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-ink);
  margin: 0;
}

.discover-analogy {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-md);
  background: var(--paper-2);
  text-align: left;
}

.analogy-icon {
  flex-shrink: 0;
  color: var(--color-brand);
  margin-top: 0.15rem;
}

.discover-analogy p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

/* Fase: observar */
.phase-observe {
  display: grid;
  gap: var(--space-4);
}

.code-with-annotations {
  min-width: 0;
}

/* Fase: predecir */
.phase-predict {
  display: grid;
  gap: var(--space-4);
  max-width: 480px;
}

.predict-question p {
  font-size: var(--text-base);
  color: var(--color-ink);
  line-height: var(--leading-relaxed);
}

.predict-options {
  display: grid;
  gap: var(--space-2);
}

.predict-option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-bg-elevated);
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-fast), color var(--transition-fast);
}

.predict-option:hover {
  border-color: var(--action);
  background: color-mix(in srgb, var(--action) 5%, transparent);
}

.predict-option.selected {
  border-color: var(--action);
  background: var(--action-wash);
}

.predict-option input {
  accent-color: var(--action);
}

.option-content {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
}

.option-label {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-ink);
}

.uncertain-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--action);
  background: var(--action-wash);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-full);
}

.predict-hint p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}

/* Fase: ejecutar */
.phase-execute {
  display: grid;
  gap: var(--space-4);
}

.execute-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.8fr);
  gap: var(--space-5);
  align-items: start;
}

.execute-code-side {
  position: sticky;
  top: calc(var(--header-height) + var(--space-5));
}

.execute-visual-side {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.execute-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-md);
  text-align: center;
  background: var(--paper-2);
}

.execute-prompt p {
  margin: 0;
  color: var(--color-muted);
}

.btn-lg {
  padding: 1rem 2rem;
  font-size: var(--text-base);
}

/* Fase: comprender */
.phase-understand {
  display: grid;
  gap: var(--space-5);
}

.understand-explanation {
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}

.explanation-paragraph {
  margin: 0;
}

.understand-terms h4 {
  margin: 0 0 var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.terms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-3);
}

.term-card {
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--paper-2);
}

.term-header {
  margin-bottom: var(--space-2);
}

.term-name {
  font-size: var(--text-sm);
  color: var(--action);
  background: var(--action-wash);
  padding: 0.2rem 0.5rem;
  border-radius: var(--radius-xs);
}

.term-definition {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-normal);
}

.term-example code {
  font-size: var(--text-xs);
  color: var(--color-muted);
  background: rgb(var(--ink-rgb) / 0.05);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-xs);
}

/* Fase: probar */
.phase-experiment {
  display: grid;
  gap: var(--space-5);
}

.experiment-intro p {
  margin: 0;
  color: var(--color-muted);
}

.experiment-suggestions {
  display: grid;
  gap: var(--space-3);
}

.suggestion-card {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--paper-2);
}

.suggestion-desc {
  margin: 0;
  font-weight: 500;
  color: var(--color-ink);
}

.suggestion-apply {
  justify-self: start;
}

.suggestion-expect {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  font-style: italic;
}

.experiment-editor {
  display: grid;
  gap: var(--space-3);
}

/* Fase: comprobar */
.phase-check {
  display: grid;
  gap: var(--space-4);
}

.check-task h4 {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.check-task p {
  margin: 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.check-hint {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-warning-border);
  border-radius: var(--radius-md);
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.check-hint svg {
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.check-hint p {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.check-editor {
  display: grid;
  gap: var(--space-3);
}

.check-success {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-6);
  border: 1px solid var(--color-success-border);
  border-radius: var(--radius-lg);
  background: var(--color-success-bg);
  text-align: center;
}

.success-icon {
  color: var(--color-success);
}

.check-success p {
  margin: 0;
  color: var(--color-ink);
  line-height: var(--leading-relaxed);
}

@media (max-width: 1024px) {
  .execute-layout {
    grid-template-columns: 1fr;
  }
  
  .execute-code-side {
    position: static;
  }
}

@media (max-width: 760px) {
  .step-header {
    padding: var(--space-3);
  }
  
  .step-content {
    padding: var(--space-4);
  }
  
  .terms-grid {
    grid-template-columns: 1fr;
  }
}
</style>
