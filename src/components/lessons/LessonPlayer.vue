<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { useTraceEngine } from "../../composables/useTraceEngine";
import LessonStep from "./LessonStep.vue";
import { LESSON_PHASES, getLesson, type LessonDefinition, type LessonPhase } from "../../content/lessons";
import type { ExecutionResult } from "../../domain/types";
import type { SourceRunReceipt } from "../../engine/messages";
import { describeProgramError } from "../../engine/errors";
import { copy } from "../../content/interface/copy.es";

interface Props { lessonId: string }
const props = defineProps<Props>();
const emit = defineEmits<{ (e: "lesson-complete", lessonId: string): void }>();

type Activity = "execute" | "experiment" | "check";

// La lección ejecuta código Python: la precarga se hace al abrir la lección.
const engine = useTraceEngine({ eager: true });
const lesson = ref<LessonDefinition | null>(null);
const currentPhaseIndex = ref(0);
const phaseCompleted = ref<Partial<Record<LessonPhase, boolean>>>({});
const prediction = ref<string | null>(null);
const experimentCode = ref("");
const checkCode = ref("");
const checkPassed = ref(false);
const error = ref<string | null>(null);
const runningActivity = ref<Activity | null>(null);
const executionAttempt = shallowRef<SourceRunReceipt | null>(null);
const experimentAttempt = shallowRef<SourceRunReceipt | null>(null);
const checkAttempt = shallowRef<SourceRunReceipt | null>(null);
const revisions = ref<Record<Activity, number>>({ execute: 1, experiment: 1, check: 1 });
const activeLine = ref(1);

onBeforeUnmount(() => {
  if (runningActivity.value !== null) engine.cancel();
});

const phases = LESSON_PHASES;
const currentPhase = computed<LessonPhase>(() => phases[currentPhaseIndex.value] ?? phases[0]);
const canGoNext = computed(() => phaseCompleted.value[currentPhase.value] ?? false);
const progressPercent = computed(() => Math.round(
  ((currentPhaseIndex.value + ((phaseCompleted.value[currentPhase.value] ?? false) ? 1 : 0)) / phases.length) * 100,
));
const phaseItems = computed(() => phases.map((phase, index) => ({ phase, index })));
const previousPhaseCompleted = computed(() => phaseItems.value.map((_, index) => {
  if (index === 0) return false;
  const previous = phaseItems.value[index - 1]?.phase;
  return previous ? (phaseCompleted.value[previous] ?? false) : false;
}));
const currentActivity = computed<Activity | null>(() => {
  if (currentPhase.value === "execute" || currentPhase.value === "experiment" || currentPhase.value === "check") {
    return currentPhase.value;
  }
  return null;
});
const currentAttempt = computed(() => {
  switch (currentPhase.value) {
    case "execute": return executionAttempt.value;
    case "experiment": return experimentAttempt.value;
    case "check": return checkAttempt.value;
    default: return null;
  }
});
const executionResult = computed<ExecutionResult | null>(() => currentAttempt.value?.result ?? null);
const isRunning = computed(() => currentActivity.value !== null && runningActivity.value === currentActivity.value);

function activityId(activity: Activity): string {
  return `lesson:${props.lessonId}:${activity}`;
}

function currentRevision(activity: Activity): number {
  return revisions.value[activity];
}

function clearAttempt(activity: Activity): void {
  if (activity === "execute") executionAttempt.value = null;
  if (activity === "experiment") experimentAttempt.value = null;
  if (activity === "check") checkAttempt.value = null;
  if (activity === "check") {
    checkPassed.value = false;
    phaseCompleted.value.check = false;
  }
  if (activity === "execute") phaseCompleted.value.execute = false;
  if (activity === "experiment") phaseCompleted.value.experiment = false;
  error.value = null;
}

function loadLesson(): void {
  // Las lecciones se registran al importar `LearnView`/`ProgressView`; este
  // registro evita un import dinámico que Vite no podía analizar y que
  // duplicaba el módulo en el bundle.
  const loaded = getLesson(props.lessonId);
  if (!loaded) {
    error.value = "La lección no existe.";
    return;
  }
  lesson.value = loaded;
  experimentCode.value = loaded.observe.code;
  checkCode.value = loaded.check.starterCode;
}

function handlePredictionSelect(value: string): void {
  prediction.value = value;
}

function handlePredictSubmit(value: string): void {
  prediction.value = value;
  completePhase("predict");
  nextPhase();
}

function evaluateCheck(result: ExecutionResult): boolean {
  const definition = lesson.value?.check;
  if (!definition || !result.success) return false;
  switch (definition.validation) {
    case "output-contains": {
      const hasPatterns = definition.validationConfig.requiredPatterns.every((pattern) => result.output.includes(pattern));
      const lines = result.output.split("\n").filter((line) => line.trim().length > 0);
      return hasPatterns && (definition.validationConfig.minLines === undefined || lines.length >= definition.validationConfig.minLines);
    }
    case "output-exact":
      return result.output.trimEnd() === definition.validationConfig.expectedOutput;
    case "pattern":
      try { return new RegExp(definition.validationConfig.pattern).test(result.output); }
      catch { return false; }
    case "custom":
      return false;
  }
}

async function runActivity(activity: Activity, source: string): Promise<SourceRunReceipt | null> {
  if (!lesson.value || runningActivity.value !== null) return null;
  const version = currentRevision(activity);
  const id = activityId(activity);
  runningActivity.value = activity;
  error.value = null;
  activeLine.value = 1;
  clearAttempt(activity);
  try {
    const receipt = await engine.runSource({ activityId: id, codeVersion: version, source });
    if (!receipt) {
      error.value = engine.errorMessage.value ?? "No se pudo ejecutar el programa.";
      return null;
    }
    if (receipt.activityId !== id || receipt.codeVersion !== version || receipt.source !== source || currentRevision(activity) !== version) {
      return null;
    }
    if (activity === "execute") executionAttempt.value = receipt;
    if (activity === "experiment") experimentAttempt.value = receipt;
    if (activity === "check") {
      checkAttempt.value = receipt;
      checkPassed.value = evaluateCheck(receipt.result);
      phaseCompleted.value.check = checkPassed.value;
    }
    if (!receipt.result.success) {
      error.value = describeProgramError(receipt.result.error ?? "", receipt.result.errorKind, receipt.result.errorLine);
    }
    if (activity === "execute" && receipt.result.success) completePhase("execute");
    if (activity === "experiment" && receipt.result.success) completePhase("experiment");
    return receipt;
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "No se pudo ejecutar el programa.";
    return null;
  } finally {
    if (runningActivity.value === activity) runningActivity.value = null;
  }
}

async function handleExecuteRun(): Promise<void> {
  const source = lesson.value?.observe.code;
  if (source !== undefined) await runActivity("execute", source);
}

function handleExperimentCodeChange(code: string): void {
  if (code === experimentCode.value) return;
  experimentCode.value = code;
  revisions.value.experiment += 1;
  clearAttempt("experiment");
}

async function handleExperimentRun(): Promise<void> {
  await runActivity("experiment", experimentCode.value);
}

function handleCheckCodeChange(code: string): void {
  if (code === checkCode.value) return;
  checkCode.value = code;
  revisions.value.check += 1;
  clearAttempt("check");
}

async function handleCheckRun(): Promise<void> {
  await runActivity("check", checkCode.value);
}

function retryCurrentActivity(): void {
  if (currentPhase.value === "execute") void handleExecuteRun();
  else if (currentPhase.value === "experiment") void handleExperimentRun();
  else if (currentPhase.value === "check") void handleCheckRun();
}

function cancelExecution(): void {
  if (!runningActivity.value) return;
  engine.cancel();
  error.value = engine.errorMessage.value;
  runningActivity.value = null;
}

function completePhase(phase: LessonPhase): void {
  phaseCompleted.value[phase] = true;
}

function nextPhase(): void {
  if (currentPhaseIndex.value < phases.length - 1) {
    currentPhaseIndex.value += 1;
    if (currentPhase.value === "observe" || currentPhase.value === "understand") {
      completePhase(currentPhase.value);
      nextTick(() => {
        if (currentPhase.value === "observe" || currentPhase.value === "understand") nextPhase();
      });
    }
  } else if (currentPhase.value === "check" && checkPassed.value && checkAttempt.value) {
    emit("lesson-complete", props.lessonId);
  }
}

function goToPhase(index: number): void {
  if (index >= 0 && index <= currentPhaseIndex.value && index < phases.length) currentPhaseIndex.value = index;
}

function resetLesson(): void {
  currentPhaseIndex.value = 0;
  phaseCompleted.value = {};
  prediction.value = null;
  executionAttempt.value = null;
  experimentAttempt.value = null;
  checkAttempt.value = null;
  experimentCode.value = lesson.value?.observe.code ?? "";
  checkCode.value = lesson.value?.check.starterCode ?? "";
  checkPassed.value = false;
  error.value = null;
  revisions.value = { execute: 1, experiment: 1, check: 1 };
  runningActivity.value = null;
}

watch(() => props.lessonId, async () => {
  resetLesson();
  await loadLesson();
});

onMounted(() => { void loadLesson(); });
</script>

<template>
  <div class="lesson-player" :data-lesson-id="props.lessonId">
    <header class="lesson-header" v-if="lesson">
      <div class="lesson-meta">
        <span class="lesson-level">Nivel {{ lesson.level }} · Lección {{ lesson.order }}</span>
        <h1>{{ lesson.title }}</h1>
        <p class="lesson-concept">{{ lesson.concept }}</p>
      </div>
      <div class="lesson-progress">
        <div class="progress-bar" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" :style="{ transform: `scaleX(${progressPercent / 100})` }"></div>
        </div>
        <span class="progress-text">{{ progressPercent }}%</span>
      </div>
    </header>

    <div v-if="error" class="lesson-error" role="alert">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <p>{{ error }}</p>
      <button v-if="lesson" type="button" class="btn btn-secondary btn-sm" @click="retryCurrentActivity">Reintentar</button>
    </div>

<nav class="phase-nav" aria-label="Fases de la lección" v-if="lesson">
      <ol class="phase-list">
        <li 
          v-for="item in phaseItems" 
          :key="item.phase"
          :class="[
            'phase-item',
            { active: item.index === currentPhaseIndex, completed: phaseCompleted[item.phase] ?? false }
          ]"
        >
          <button
            type="button"
            class="phase-button"
            :class="{ current: item.index === currentPhaseIndex }"
            :disabled="item.index > currentPhaseIndex && !previousPhaseCompleted[item.index]"
            @click="goToPhase(item.index)"
            :aria-current="item.index === currentPhaseIndex ? 'step' : undefined"
          >
            <span class="phase-indicator" aria-hidden="true">
              <span v-if="phaseCompleted[item.phase]" class="phase-check">✓</span>
              <span v-else-if="item.index === currentPhaseIndex" class="phase-dot"></span>
              <span v-else class="phase-number">{{ item.index + 1 }}</span>
            </span>
            <span class="phase-label">{{ copy.lessonPhases[item.phase] ?? item.phase }}</span>
          </button>
          <span v-if="item.index < phases.length - 1" class="phase-connector" :class="{ completed: phaseCompleted[item.phase] ?? false }" aria-hidden="true"></span>
        </li>
      </ol>
    </nav>

    <main class="lesson-content">
      <Transition name="phase-swap" mode="out-in">
      <LessonStep
        v-if="lesson"
        :key="currentPhase"
        :phase="currentPhase"
        :is-active="true"
        :is-completed="phaseCompleted[currentPhase] ?? false"
        :lesson="lesson"
        :prediction="prediction"
        :execution-result="executionResult"
        :is-running="isRunning"
        :active-line="activeLine"
        :experiment-code="experimentCode"
        :check-code="checkCode"
        :check-passed="checkPassed"
        @prediction-select="handlePredictionSelect"
        @predict-submit="handlePredictSubmit"
        @execute-run="handleExecuteRun"
        @experiment-code-change="handleExperimentCodeChange"
        @experiment-run="handleExperimentRun"
        @check-code-change="handleCheckCodeChange"
        @check-run="handleCheckRun"
        @execution-cancel="cancelExecution"
        @next-phase="nextPhase"
      />
      </Transition>
    </main>

    <footer class="lesson-footer" v-if="lesson">
      <button 
        v-if="currentPhaseIndex > 0"
        type="button" 
        class="btn btn-secondary"
        @click="goToPhase(currentPhaseIndex - 1)"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Fase anterior
      </button>
      <div class="footer-spacer" v-else></div>
      <button 
        v-if="canGoNext && currentPhase !== 'check'"
        type="button" 
        class="btn btn-primary"
        @click="nextPhase"
      >
        Siguiente fase
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
      <button 
        v-else-if="currentPhase === 'check' && checkPassed"
        type="button" 
        class="btn btn-signal"
        @click="nextPhase"
      >
        Lección completada
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>
    </footer>
  </div>
</template>

<style scoped>
.lesson-player {
  display: grid;
  gap: var(--space-4);
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  min-width: 0;
}

.lesson-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}

.lesson-meta {
  min-width: 0;
}

.lesson-level {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--action);
  background: var(--action-wash);
  border: 1px solid color-mix(in srgb, var(--action) 24%, transparent);
  padding: 0.2rem 0.5rem;
  border-radius: var(--radius-full);
  margin-bottom: var(--space-2);
}

.lesson-header h1 {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  letter-spacing: -0.02em;
}

.lesson-concept {
  margin: var(--space-2) 0 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.lesson-progress {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 180px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  border-radius: var(--radius-full);
  background: rgb(var(--ink-rgb) / 0.08);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background: var(--action);
  transform-origin: left;
  transition: transform var(--dur-slow) var(--ease-standard);
}

@media (prefers-reduced-motion: reduce) {
  .progress-fill {
    transition: none;
  }
}

.progress-text {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

.lesson-error {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger-border);
  border-radius: var(--radius-md);
  background: var(--color-danger-bg);
  color: var(--color-danger);
  flex-wrap: wrap;
}

.lesson-error p {
  margin: 0;
  flex: 1;
  min-width: 200px;
}

.phase-nav {
  overflow: hidden;
}

.phase-list {
  display: flex;
  align-items: center;
  gap: 0;
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}

.phase-item {
  flex: 0 0 auto;
  scroll-snap-align: start;
}

.phase-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  background: transparent;
  color: var(--color-muted);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast), transform var(--transition-fast);
  min-width: 80px;
  position: relative;
}

.phase-button:hover:not(:disabled) {
  color: var(--color-ink-soft);
  background: color-mix(in srgb, var(--ink) 4%, transparent);
}

.phase-button:active:not(:disabled) {
  transform: translateY(1px);
}

.phase-button:disabled {
  color: var(--ink-3);
  opacity: 1;
  cursor: not-allowed;
}

.phase-button.current {
  color: var(--action);
  background: var(--action-wash);
  border-color: color-mix(in srgb, var(--action) 28%, transparent);
  border-bottom-color: transparent;
}

.phase-button.completed {
  color: var(--color-success);
}

.phase-indicator {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  border: 1px solid currentColor;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  transition: background-color var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast), opacity var(--transition-fast);
}

.phase-button.current .phase-indicator {
  background: var(--action);
  color: var(--action-on);
  border-color: var(--action);
  box-shadow: 0 0 0 3px var(--action-wash);
  animation: phase-focus var(--dur-base) var(--ease-enter);
}

@keyframes phase-focus {
  from { transform: scale(0.86); }
  to { transform: scale(1); }
}

.phase-button.completed .phase-indicator {
  background: var(--color-success);
  color: var(--color-bg);
  border-color: var(--color-success);
}

.phase-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.phase-check {
  color: var(--color-bg);
}

.phase-label {
  white-space: nowrap;
}

.phase-connector {
  flex: 0 0 24px;
  height: 2px;
  background: var(--color-line);
  margin-bottom: 1.4rem;
  transition: background-color var(--transition-base);
}

.phase-connector.completed {
  background: var(--color-success);
}

.lesson-content {
  min-width: 0;
}

.phase-swap-enter-active {
  transition:
    opacity var(--dur-base) var(--ease-enter),
    transform var(--dur-base) var(--ease-enter);
}
.phase-swap-leave-active {
  transition: none;
}
.phase-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.phase-swap-leave-to {
  opacity: 0;
}

.lesson-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-line);
  flex-wrap: wrap;
}

.footer-spacer {
  flex: 1;
}

@media (max-width: 760px) {
  .lesson-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .lesson-progress {
    min-width: 0;
  }
  
  .phase-button {
    padding: var(--space-2) var(--space-3);
    min-width: 70px;
  }
  
  .phase-connector {
    flex: 0 0 16px;
  }
}
</style>
