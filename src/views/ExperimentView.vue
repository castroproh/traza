<script setup lang="ts">
import { ref, computed, shallowRef, onBeforeUnmount, nextTick, watch } from "vue";
import { useTraceEngine } from "../composables/useTraceEngine";
import { getExercise, isExerciseId, type ExerciseId } from "../domain/exercises";
import PythonEditor from "../components/editor/PythonEditor.vue";
import ConsoleView from "../components/console/ConsoleView.vue";
import ExecutionControls from "../components/trace/ExecutionControls.vue";
import VariableMemoryView from "../components/trace/VariableMemoryView.vue";
import ProjectionWarning from "../components/trace/ProjectionWarning.vue";
import type { TraceSnapshot } from "../domain/types";
import { copy } from "../content/interface/copy.es";
import type { SourceRunReceipt } from "../engine/messages";
import { describeProgramError } from "../engine/errors";
import { grantLabConsent, hasLabConsent } from "../domain/labConsent";
import LabConsentDialog from "../components/layout/LabConsentDialog.vue";
import type { DiagnosisPatternId } from "../domain/diagnosis/hypotheses";

const props = withDefaults(defineProps<{ revealGuidedPractices?: boolean }>(), {
  revealGuidedPractices: false,
});
const emit = defineEmits<{
  (event: "start-pact", patternId: DiagnosisPatternId): void;
  (event: "guided-practices-ready"): void;
}>();

// El laboratorio es el primer lugar donde se necesita Python: precargarlo al
// entrar evita que la portada descargue el runtime sin usarlo.
const requestedProtocol = new URLSearchParams(window.location.search).get("engine");
const engine = useTraceEngine({
  eager: true,
  protocol: requestedProtocol === "v2" ? "v2" : "v1",
});

const code = ref(`print("Hola mundo")`);
const status = ref<"idle" | "running" | "success" | "error" | "cancelled">("idle");
const activeLine = ref(0);
const currentStep = ref(0);
const error = ref<string | null>(null);
const codeVersion = ref(1);
const activityId = "experiment:workspace";
const consentOpen = ref(false);
const labConsentGranted = ref(hasLabConsent());
const execution = shallowRef<SourceRunReceipt | null>(null);
const history = shallowRef<Array<{ execution: SourceRunReceipt; timestamp: number }>>([]);
const output = computed(() => execution.value?.result.output ?? "");
const snapshots = computed<TraceSnapshot[]>(() => execution.value?.result.snapshots ?? []);

const isPlaying = ref(false);
const speed = ref(500);
let playbackTimer: number | null = null;

const exercises: Array<{ id: ExerciseId; title: string }> = [
  { id: "suma-1-3", title: "Sumar varios números" },
  { id: "range-principal", title: "Mostrar una secuencia de números" },
  { id: "range-transferencia", title: "Numerar páginas" },
  { id: "acumuladores-transferencia", title: "Actualizar el saldo con depósitos" },
  { id: "condicionales-principal", title: "Elegir según dos condiciones" },
  { id: "condicionales-transferencia", title: "Elegir según una condición u otra" },
  { id: "funciones-principal", title: "Calcular un total con una función" },
  { id: "funciones-transferencia", title: "Crear un saludo reutilizable" },
];

const pactPractices: Array<{ id: DiagnosisPatternId; title: string; explanation: string; preparation: string; testId: string }> = [
  {
    id: "RANGE",
    title: "Recorrer una secuencia",
    explanation: "Observa cómo Python repite instrucciones para mostrar varios números y dónde se detiene.",
    preparation: "Conviene haber probado antes varias instrucciones una tras otra.",
    testId: "start-range",
  },
  {
    id: "ACUMULADORES",
    title: "Actualizar un total",
    explanation: "Sigue cómo un saldo conserva su valor y cambia cuando se suma cada depósito.",
    preparation: "Conviene conocer variables y operaciones de suma.",
    testId: "start-accumulators",
  },
  {
    id: "CONDICIONALES",
    title: "Elegir qué hacer según una situación",
    explanation: "Mira cómo Python toma un camino u otro cuando una condición se cumple.",
    preparation: "Conviene conocer comparaciones como mayor que e igual a.",
    testId: "start-condicionales",
  },
  {
    id: "FUNCIONES",
    title: "Crear una instrucción reutilizable",
    explanation: "Prueba instrucciones propias que reciben datos y devuelven un resultado.",
    preparation: "Conviene conocer variables y operaciones.",
    testId: "start-funciones",
  },
];

const selectedExercise = ref<ExerciseId | null>(null);
const guidedPractices = ref<HTMLDetailsElement | null>(null);

watch(
  () => props.revealGuidedPractices,
  async (reveal) => {
    if (!reveal) return;
    await nextTick();
    if (!guidedPractices.value) return;
    guidedPractices.value.open = true;
    guidedPractices.value.scrollIntoView({ block: "start", behavior: "auto" });
    guidedPractices.value.querySelector("summary")?.focus();
    emit("guided-practices-ready");
  },
  { immediate: true },
);

const currentSnapshot = computed<TraceSnapshot | null>(
  () => snapshots.value[currentStep.value] ?? null,
);

const eventLabel = computed(() => {
  switch (currentSnapshot.value?.event) {
    case "call":
      return "Inicio del programa";
    case "line":
      return "Instrucción ejecutada";
    case "return":
      return "Retorno de función";
    case "exception":
      return "Excepción";
    default:
      return "Sin evento activo";
  }
});

const stateLabel = computed(() => {
  if (status.value === "running") return "Ejecutando";
  if (status.value === "success") return "Ejecución completada";
  if (status.value === "cancelled") return "Ejecución cancelada";
  if (status.value === "error") return "Con error";
  return "Sin ejecutar";
});

const stateTone = computed(() => {
  if (status.value === "running") return "live";
  if (status.value === "success") return "ok";
  if (status.value === "error") return "danger";
  if (status.value === "cancelled") return "warn";
  return "idle";
});

function stopPlayback(): void {
  if (playbackTimer !== null) {
    window.clearInterval(playbackTimer);
    playbackTimer = null;
  }
}

function pausePlayback(): void {
  isPlaying.value = false;
  stopPlayback();
}

function nextStep(): void {
  if (currentStep.value >= snapshots.value.length - 1) return;
  currentStep.value += 1;
  activeLine.value = snapshots.value[currentStep.value]?.line ?? 0;
}

function beginPlayback(): void {
  if (snapshots.value.length <= 1) return;
  if (currentStep.value >= snapshots.value.length - 1) {
    currentStep.value = 0;
    activeLine.value = snapshots.value[0]?.line ?? 0;
  }
  isPlaying.value = true;
  stopPlayback();
  playbackTimer = window.setInterval(() => {
    if (currentStep.value >= snapshots.value.length - 1) {
      pausePlayback();
      return;
    }
    nextStep();
  }, speed.value);
}

function handleSpeedChange(nextSpeed: number): void {
  speed.value = nextSpeed;
  if (isPlaying.value) beginPlayback();
}

onBeforeUnmount(() => {
  pausePlayback();
  // No dejamos una ejecución de esta vista usando el Worker después de navegar.
  if (status.value === "running") engine.cancel();
});

function invalidateExecution(): void {
  pausePlayback();
  execution.value = null;
  error.value = null;
  status.value = "idle";
  activeLine.value = 0;
  currentStep.value = 0;
}

function handleCodeChange(nextCode: string): void {
  if (nextCode === code.value) return;
  pausePlayback();
  code.value = nextCode;
  codeVersion.value += 1;
  selectedExercise.value = null;
  invalidateExecution();
}

async function runCode(): Promise<void> {
  if (!code.value.trim() || status.value === "running") return;
  pausePlayback();
  const source = code.value;
  const version = codeVersion.value;
  status.value = "running";
  error.value = null;
  execution.value = null;
  activeLine.value = 0;
  currentStep.value = 0;
  try {
    const receipt = await engine.runSource({ activityId, codeVersion: version, source });
    if (!receipt) {
      if (engine.status.value === "cancelled") {
        status.value = "cancelled";
        error.value = engine.errorMessage.value;
        return;
      }
      status.value = "error";
      error.value = engine.errorMessage.value ?? "No se pudo ejecutar el programa.";
      return;
    }
    if (codeVersion.value !== version || receipt.source !== code.value) return;
    execution.value = receipt;
    // Inicializar currentStep y activeLine desde los snapshots recibidos
    // para que la salida y variables correspondan al mismo estado de ejecución
    if (receipt.result.snapshots.length > 0) {
      currentStep.value = 0;
      activeLine.value = receipt.result.snapshots[0]?.line ?? 0;
    } else {
      currentStep.value = 0;
      activeLine.value = 0;
    }
    status.value = receipt.result.success ? "success" : "error";
    if (!receipt.result.success) {
      error.value = describeProgramError(
        receipt.result.error ?? "",
        receipt.result.errorKind,
        receipt.result.errorLine,
      );
    }
    history.value.unshift({ execution: receipt, timestamp: Date.now() });
    if (history.value.length > 20) history.value.pop();
  } catch (cause) {
    if (engine.status.value === "cancelled") {
      status.value = "cancelled";
      error.value = engine.errorMessage.value;
      return;
    }
    error.value = cause instanceof Error ? cause.message : "Error al ejecutar el programa.";
    status.value = "error";
  }
}

function requestRun(): void {
  if (status.value === "running" || !code.value.trim()) return;
  if (!labConsentGranted.value) {
    consentOpen.value = true;
    return;
  }
  void runCode();
}

function acceptLabConsent(): void {
  grantLabConsent();
  labConsentGranted.value = true;
  consentOpen.value = false;
  void runCode();
}

function loadExercise(id: string): void {
  if (!isExerciseId(id)) return;
  const exercise = getExercise(id);
  if (!exercise) return;
  pausePlayback();
  selectedExercise.value = exercise.id;
  code.value = exercise.code;
  codeVersion.value += 1;
  invalidateExecution();
}

function handleExerciseSelection(event: Event): void {
  const id = (event.target as HTMLSelectElement).value;
  if (id) loadExercise(id);
}

function stepBack(): void {
  pausePlayback();
  if (currentStep.value > 0) {
    currentStep.value--;
    activeLine.value = snapshots.value[currentStep.value]?.line ?? 0;
  }
}

function stepForward(): void {
  pausePlayback();
  nextStep();
}

function jumpToStep(step: number): void {
  pausePlayback();
  currentStep.value = Math.max(0, Math.min(step, snapshots.value.length - 1));
  activeLine.value = snapshots.value[currentStep.value]?.line ?? 0;
}

function clearHistory(): void {
  history.value = [];
}

function useHistoryItem(item: (typeof history.value)[number]): void {
  pausePlayback();
  code.value = item.execution.source;
  codeVersion.value += 1;
  selectedExercise.value = null;
  invalidateExecution();
  requestRun();
}

function cancelExecution(): void {
  pausePlayback();
  engine.cancel();
  status.value = "cancelled";
  error.value = engine.errorMessage.value;
}
</script>

<template>
  <div class="experiment-view">
    <header class="lab-head">
      <div class="lab-head-copy">
        <p class="lab-eyebrow">Experimentar · estación de trabajo</p>
        <h1>Laboratorio libre</h1>
        <p class="lab-lead">
          Escribe código, ejecútalo y observa qué ocurre. La hoja, la evidencia y la regla
          comparten el mismo paso: no hay estados inventados.
        </p>
        <details class="lab-safety">
          <summary>{{ copy.experiment.safetyTitle }}</summary>
          <p>{{ copy.experiment.safetyBody }}</p>
        </details>
      </div>

      <div class="lab-head-tools">
        <label class="lab-example-field">
          <span>Ejemplo</span>
          <select
            class="exercise-select"
            :value="selectedExercise ?? ''"
            @change="handleExerciseSelection"
            aria-label="Ejercicio de ejemplo"
          >
            <option value="" disabled>Elegir ejemplo (opcional)</option>
            <option v-for="ex in exercises" :key="ex.id" :value="ex.id">{{ ex.title }}</option>
          </select>
        </label>
        <button
          type="button"
          class="btn btn-secondary"
          :disabled="selectedExercise === null"
          @click="selectedExercise && loadExercise(selectedExercise)"
        >
          Cargar ejemplo
        </button>
        <p class="load-hint">Carga un ejemplo o escribe tu propio código.</p>
      </div>
    </header>

    <div class="lab-bench">
      <section class="lab-panel lab-sheet" aria-labelledby="lab-sheet-title">
        <header class="lab-panel-head">
          <div>
            <p class="lab-kicker">Hoja</p>
            <h2 id="lab-sheet-title">Tu código</h2>
          </div>
          <div class="lab-sheet-actions">
            <span class="lab-state" :data-tone="stateTone">
              <span class="lab-state-dot" aria-hidden="true"></span>
              {{ stateLabel }}
            </span>
            <button
              type="button"
              class="btn btn-primary lab-run"
              :class="{ running: status === 'running' }"
              :disabled="status === 'running' || !code.trim()"
              :aria-busy="status === 'running'"
              @click="requestRun"
            >
              <span v-if="status === 'running'" class="btn-spinner" aria-hidden="true"></span>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <template v-if="status === 'running'">Ejecutando...</template>
              <template v-else>Ejecutar<span class="lab-run-hint"> (Ctrl+Enter)</span></template>
            </button>
          </div>
        </header>

        <PythonEditor
          :model-value="code"
          label="Tu código Python"
          :active-line="activeLine"
          :disabled="status === 'running'"
          @update:model-value="handleCodeChange"
          @run="requestRun"
        />

        <div v-if="status === 'running'" class="lab-running" role="status">
          <span class="lab-running-copy">Python está trabajando en tu navegador.</span>
          <button type="button" class="btn btn-secondary btn-sm" @click="cancelExecution">
            Detener ejecución
          </button>
        </div>

        <footer class="lab-sheet-foot">
          <span>Ctrl+Enter para ejecutar</span>
          <span>El código se ejecuta en tu navegador con Pyodide</span>
        </footer>
      </section>

      <section class="lab-panel lab-evidence" aria-labelledby="lab-evidence-title">
        <header class="lab-panel-head">
          <div>
            <p class="lab-kicker">Evidencia</p>
            <h2 id="lab-evidence-title">Salida y variables</h2>
          </div>
          <span class="lab-count">{{ snapshots.length }} {{ snapshots.length === 1 ? "paso" : "pasos" }}</span>
        </header>

        <ConsoleView
          :key="codeVersion"
          :output="output"
          :snapshots="snapshots"
          :active-line="activeLine"
          :is-running="status === 'running'"
          :animation-speed="speed"
          :status="status"
        />

        <ProjectionWarning
          v-if="execution?.result.projectionStatus === 'partial'"
          :warnings="execution.result.warnings ?? []"
        />

        <div v-if="error" class="lab-error" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p>{{ error }}</p>
        </div>

        <div v-if="snapshots.length" class="lab-variables">
          <h3>Variables en el paso seleccionado</h3>
          <VariableMemoryView
            :snapshots="snapshots"
            :current-step="currentStep"
            :active-line="activeLine"
            :show-history="false"
            compact
            @step-jump="jumpToStep"
          />
        </div>
        <div v-else class="lab-empty-evidence">
          <p>Cuando ejecutes un programa, aquí aparecerán la salida real y las variables observadas.</p>
          <p class="lab-empty-note">No se muestra ningún estado que Python no haya registrado.</p>
        </div>
        <div v-if="snapshots.length && snapshots.length <= 1" class="evidence-hint">
          <p>Este programa produce un solo paso: no hay una secuencia que reproducir.</p>
        </div>
      </section>

      <section v-if="snapshots.length > 1" class="lab-panel lab-rule" aria-labelledby="lab-rule-title">
        <header class="lab-panel-head">
          <div>
            <p class="lab-kicker">Regla</p>
            <h2 id="lab-rule-title">Recorrido de la ejecución</h2>
          </div>
          <span class="lab-count">Paso {{ currentStep + 1 }} de {{ snapshots.length }}</span>
        </header>

        <ExecutionControls
          :total-steps="snapshots.length"
          :current-step="currentStep"
          :is-playing="isPlaying"
          :can-step-back="currentStep > 0"
          :can-step-forward="currentStep < snapshots.length - 1"
          :speed="speed"
          @play="beginPlayback"
          @pause="pausePlayback"
          @step-back="stepBack"
          @step-forward="stepForward"
          @jump-to="jumpToStep"
          @speed-change="handleSpeedChange"
        />

        <div class="lab-rule-event" aria-live="polite">
          <span class="lab-event-kind">{{ eventLabel }}</span>
          <code v-if="currentSnapshot">
            línea {{ currentSnapshot.line }} · {{ currentSnapshot.event }}
            <template v-if="currentSnapshot.iteration"> · vuelta {{ currentSnapshot.iteration }}</template>
          </code>
          <span v-else>Sin evento activo.</span>
        </div>
      </section>
    </div>



    <details v-if="history.length" class="lab-history">
      <summary>Historial local de esta visita ({{ history.length }})</summary>
      <div class="history-list">
        <button
          v-for="(item, index) in history"
          :key="index"
          type="button"
          class="history-item"
          @click="useHistoryItem(item)"
        >
          <code>{{ item.execution.source.split('\n')[0] }}{{ item.execution.source.includes('\n') ? '…' : '' }}</code>
          <span class="history-time">{{ new Date(item.timestamp).toLocaleTimeString("es-MX") }}</span>
        </button>
        <button type="button" class="btn btn-ghost btn-sm" @click="clearHistory">Limpiar historial</button>
      </div>
    </details>

    <details ref="guidedPractices" class="pact-practices" data-testid="guided-practices">
      <summary class="pact-practices__summary">Prácticas guiadas PACT · elige uno de cuatro patrones</summary>
      <div class="pact-practices-intro">
        <h2>¿Ya probaste tus primeras instrucciones?</h2>
        <p>
          Estas prácticas te acompañan para anticipar qué hará Python, ejecutarlo, comparar lo que pensabas
          con el resultado y probar la idea en otro ejemplo. Cada una explica el tema antes de empezar.
        </p>
      </div>
      <div class="pact-practice-grid">
        <article v-for="practice in pactPractices" :key="practice.id" class="pact-practice-card">
          <h3>{{ practice.title }}</h3>
          <p>{{ practice.explanation }}</p>
          <p class="pact-practice-preparation">{{ practice.preparation }}</p>
          <button
            type="button"
            class="btn btn-secondary"
            :data-testid="practice.testId"
            @click="emit('start-pact', practice.id)"
          >
            Abrir práctica guiada
          </button>
        </article>
      </div>
    </details>

    <LabConsentDialog
      :open="consentOpen"
      @accept="acceptLabConsent"
      @cancel="consentOpen = false"
    />
  </div>
</template>

<style scoped>
.experiment-view {
  display: grid;
  gap: var(--space-5);
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
  min-width: 0;
}

.lab-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-5);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}

.lab-head-copy {
  max-width: 62ch;
}

.lab-eyebrow {
  margin: 0 0 var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--divergencia);
}

.lab-head h1 {
  margin: 0;
  font-size: clamp(1.7rem, 3.4vw, 2.7rem);
  letter-spacing: -0.04em;
  line-height: 1.02;
}

.lab-lead {
  margin: var(--space-2) 0 0;
  max-width: 56ch;
  color: var(--color-ink-soft);
  line-height: 1.6;
}

.lab-head-tools {
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
  flex-wrap: wrap;
  min-width: 0;
}

.lab-example-field {
  display: grid;
  gap: 0.25rem;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.exercise-select {
  min-height: 44px;
  max-width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem;
  border: 1px solid var(--color-line);
  border-radius: var(--r-2);
  background: var(--surface);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  text-transform: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8c88' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.7rem center;
}

.exercise-select:focus-visible {
  border-color: var(--color-prediccion);
  outline: 2px solid var(--color-prediccion);
  outline-offset: 2px;
}

.load-hint {
  flex-basis: 100%;
  margin: 0;
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lab-bench {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  grid-template-areas:
    "sheet evidence"
    "rule rule";
  gap: var(--space-5);
  align-items: start;
  min-width: 0;
}

.lab-panel {
  min-width: 0;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--surface);
  overflow: hidden;
}

.lab-sheet {
  grid-area: sheet;
}

.lab-evidence {
  grid-area: evidence;
}

.lab-rule {
  grid-area: rule;
}

.lab-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-line);
  background: var(--paper-2);
}

.lab-kicker {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.lab-panel-head h2 {
  margin: 0.1rem 0 0;
  font-size: var(--fs-18);
  line-height: 1.2;
}

.lab-count {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lab-sheet-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.lab-state {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lab-state-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.lab-state[data-tone="ok"] {
  color: var(--realidad);
}

.lab-state[data-tone="live"] {
  color: var(--prediccion);
}

.lab-state[data-tone="danger"] {
  color: var(--divergencia);
}

.lab-state[data-tone="warn"] {
  color: var(--color-warning);
}

.lab-run {
  min-height: 44px;
  white-space: nowrap;
}

.lab-run.running {
  background: var(--divergencia);
  border-color: var(--divergencia);
  color: var(--paper);
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin var(--dur-spin) var(--ease-linear) infinite;
}

.lab-sheet > :deep(.python-editor) {
  padding: var(--space-4);
}

.lab-running {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin: 0 var(--space-4) var(--space-4);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-prediccion);
  border-radius: var(--r-2);
  background: var(--color-prediccion-wash);
  color: var(--color-prediccion);
  font-size: var(--fs-14);
}

.lab-sheet-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  flex-wrap: wrap;
  padding: var(--space-2) var(--space-4) var(--space-3);
  border-top: 1px solid var(--color-line);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lab-evidence > :deep(.console-view) {
  margin: var(--space-4);
}

.lab-error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin: 0 var(--space-4) var(--space-4);
  padding: var(--space-3);
  border: 1px solid var(--color-danger-border);
  border-radius: var(--r-2);
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.lab-error p {
  margin: 0;
  flex: 1;
  font-size: var(--fs-14);
  line-height: 1.5;
}

.lab-variables {
  padding: 0 var(--space-4) var(--space-4);
}

.lab-variables h3 {
  margin: 0 0 var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.lab-empty-evidence {
  margin: 0 var(--space-4) var(--space-4);
  padding: var(--space-3);
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  color: var(--ink-2);
  font-size: var(--fs-14);
}

.lab-empty-evidence p {
  margin: 0;
}

.lab-empty-note {
  margin-top: var(--sp-1) !important;
  color: var(--ink-3);
  font-size: var(--fs-12);
}

.lab-rule :deep(.execution-controls) {
  border: 0;
  border-radius: 0;
  background: transparent;
}

.lab-rule-event {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  flex-wrap: wrap;
  padding: var(--space-2) var(--space-4) var(--space-3);
  border-top: 1px solid var(--color-line);
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.lab-rule-event code {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lab-event-kind {
  font-weight: 600;
  color: var(--ink);
}

.no-steps-hint {
  padding: var(--space-3) var(--space-4);
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  color: var(--ink-2);
  font-size: var(--fs-14);
}

.no-steps-hint p {
  margin: 0;
}

.lab-history {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--surface);
}

.lab-history > summary {
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  color: var(--ink-2);
  font-weight: 600;
}

.lab-history[open] > summary {
  border-bottom: 1px solid var(--color-line);
}

.history-list {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4) var(--space-4);
  justify-items: start;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-line);
  border-radius: var(--r-2);
  background: var(--color-bg-elevated);
  color: var(--color-ink-soft);
  font-size: var(--text-xs);
  text-align: left;
  cursor: pointer;
}

.history-item:hover {
  border-color: var(--color-prediccion);
  color: var(--color-ink);
}

.history-item code {
  font-size: var(--text-xs);
  color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
  padding: 0.1rem 0.3rem;
  border-radius: var(--r-1);
}

.history-time {
  font-family: var(--font-mono);
  color: var(--color-muted-light);
  white-space: nowrap;
}

.pact-practices {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--paper-2);
}

.pact-practices > summary {
  padding: var(--space-4) var(--space-5);
  color: var(--color-ink-soft);
  cursor: pointer;
  font-weight: var(--font-weight-semibold);
}

.pact-practices[open] > summary {
  border-bottom: 1px solid var(--color-line);
}

.pact-practices-intro {
  padding: var(--space-4) var(--space-5) 0;
}

.pact-practices-intro h2,
.pact-practice-card h3 {
  margin: 0;
}

.pact-practices-intro p,
.pact-practice-card p {
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.pact-practice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.pact-practice-card {
  display: grid;
  align-content: start;
  gap: var(--space-2);
  min-width: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
}

.pact-practice-card p {
  margin: 0;
  font-size: var(--text-sm);
}

.pact-practice-card .pact-practice-preparation {
  color: var(--color-muted);
}

.pact-practice-card .btn {
  min-height: 44px;
}

@media (max-width: 1100px) {
  .lab-bench {
    grid-template-columns: 1fr;
    grid-template-areas:
      "sheet"
      "rule"
      "evidence";
  }
}

@media (max-width: 760px) {
  .experiment-view {
    padding: var(--space-4) var(--space-3) var(--space-10);
  }

  .lab-head {
    flex-direction: column;
    align-items: stretch;
  }

  .lab-head-tools {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
  }

  .load-hint {
    flex-basis: auto;
  }

  .exercise-select {
    width: 100%;
    min-width: 0;
  }

  .lab-panel-head {
    align-items: flex-start;
  }

  .lab-sheet-actions {
    width: 100%;
  }

  .lab-run {
    flex: 1;
  }

  .pact-practice-grid {
    grid-template-columns: 1fr;
    padding-inline: var(--space-3);
  }

  .pact-practices > summary {
    padding-inline: var(--space-3);
  }
}

@media (max-width: 560px) {
  .lab-bench {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "sheet"
      "rule"
      "evidence";
  }
  .exercise-select {
    min-width: 0;
  }
  .lab-sheet-foot {
    flex-direction: column;
    align-items: flex-start;
  }
  .lab-run-hint {
    display: none;
  }
}

@media (max-width: 360px) {
  .lab-sheet > :deep(.python-editor) {
    padding: var(--sp-2);
  }
}
</style>
