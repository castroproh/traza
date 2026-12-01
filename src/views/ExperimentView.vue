<script setup lang="ts">
import { ref, computed, shallowRef } from "vue";
import { useTraceEngine } from "../composables/useTraceEngine";
import { getExercise, isExerciseId, type ExerciseId } from "../domain/exercises";
import PythonEditor from "../components/PythonEditor.vue";
import ConsoleView from "../components/core/ConsoleView.vue";
import ExecutionControls from "../components/core/ExecutionControls.vue";
import type { TraceSnapshot } from "../domain/types";
import { copy } from "../ui/copy.es";
import type { SourceRunReceipt } from "../engine/messages";
import { describeProgramError } from "../engine/errors";
import type { DiagnosisPatternId } from "../domain/diagnosis/hypotheses";

const emit = defineEmits<{ (event: "start-pact", patternId: DiagnosisPatternId): void }>();

const engine = useTraceEngine();

const code = ref(`print("Hola mundo")`);
const status = ref<"idle" | "running" | "success" | "error">("idle");
const activeLine = ref(1);
const currentStep = ref(0);
const error = ref<string | null>(null);
const codeVersion = ref(1);
const activityId = "experiment:workspace";
const execution = shallowRef<SourceRunReceipt | null>(null);
const history = shallowRef<Array<{ execution: SourceRunReceipt; timestamp: number }>>([]);
const output = computed(() => execution.value?.result.output ?? "");
const snapshots = computed<TraceSnapshot[]>(() => execution.value?.result.snapshots ?? []);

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

function invalidateExecution(): void {
  execution.value = null;
  error.value = null;
  status.value = "idle";
  activeLine.value = 1;
  currentStep.value = 0;
}

function handleCodeChange(nextCode: string): void {
  if (nextCode === code.value) return;
  code.value = nextCode;
  codeVersion.value += 1;
  selectedExercise.value = null;
  invalidateExecution();
}

async function runCode(): Promise<void> {
  if (!code.value.trim() || status.value === "running") return;
  const source = code.value;
  const version = codeVersion.value;
  status.value = "running";
  error.value = null;
  execution.value = null;
  activeLine.value = 1;
  currentStep.value = 0;
  try {
    const receipt = await engine.runSource({ activityId, codeVersion: version, source });
    if (!receipt) {
      status.value = "error";
      error.value = engine.errorMessage.value ?? "No se pudo ejecutar el programa.";
      return;
    }
    if (codeVersion.value !== version || receipt.source !== code.value) return;
    execution.value = receipt;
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
    error.value = cause instanceof Error ? cause.message : "Error al ejecutar el programa.";
    status.value = "error";
  }
}

function loadExercise(id: string): void {
  if (!isExerciseId(id)) return;
  const exercise = getExercise(id);
  if (!exercise) return;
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
  if (currentStep.value > 0) {
    currentStep.value--;
    activeLine.value = snapshots.value[currentStep.value]?.line ?? 1;
  }
}

function stepForward(): void {
  if (currentStep.value < snapshots.value.length - 1) {
    currentStep.value++;
    activeLine.value = snapshots.value[currentStep.value]?.line ?? 1;
  }
}

function jumpToStep(step: number): void {
  currentStep.value = step;
  activeLine.value = snapshots.value[step]?.line ?? 1;
}

function clearHistory(): void {
  history.value = [];
}

function useHistoryItem(item: (typeof history.value)[number]): void {
  code.value = item.execution.source;
  codeVersion.value += 1;
  selectedExercise.value = null;
  invalidateExecution();
  void runCode();
}

function cancelExecution(): void {
  engine.cancel();
  status.value = "error";
  error.value = engine.errorMessage.value;
}
</script>

<template>
  <div class="experiment-view">
    <header class="experiment-header">
      <div class="header-content">
        <p class="header-eyebrow">Experimentar</p>
        <h1>Laboratorio libre</h1>
        <p class="header-desc">
          Escribe código, ejecútalo y observa qué ocurre. 
          Elige un ejercicio de ejemplo o escribe el tuyo.
        </p>
        <details class="lab-safety">
          <summary>{{ copy.experiment.safetyTitle }}</summary>
          <p>{{ copy.experiment.safetyBody }}</p>
        </details>
      </div>
      <div class="header-actions">
        <select
          class="exercise-select" 
          :value="selectedExercise ?? ''"
          @change="handleExerciseSelection"
          aria-label="Ejercicio de ejemplo"
        >
          <option value="" disabled>Elegir ejemplo (opcional)</option>
          <option v-for="ex in exercises" :key="ex.id" :value="ex.id">{{ ex.title }}</option>
        </select>
        <button 
          type="button" 
          class="btn btn-secondary" 
          :disabled="selectedExercise === null"
          @click="selectedExercise && loadExercise(selectedExercise)"
        >
          Cargar ejemplo
        </button>
        <p class="load-hint">Elige un ejemplo para cargarlo en el editor; si prefieres, escribe tu propio código.</p>
      </div>
    </header>

    <div class="experiment-layout">
      <aside class="experiment-sidebar">
        <section class="sidebar-section">
          <h3>Tu código</h3>
          <PythonEditor
            :model-value="code"
            label="Tu código Python"
            :disabled="status === 'running'"
            @update:model-value="handleCodeChange"
            @run="runCode"
          />
        </section>

        <section class="sidebar-section">
          <div class="run-area">
            <button
              type="button"
              class="btn btn-primary btn-run"
              :class="{ running: status === 'running' }"
              :disabled="status === 'running' || !code.trim()"
              @click="runCode"
            >
              <span v-if="status === 'running'" class="btn-spinner" aria-hidden="true"></span>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              {{ status === 'running' ? 'Ejecutando...' : 'Ejecutar (Ctrl+Enter)' }}
            </button>
            <p class="run-hint">Ctrl+Enter para ejecutar · El código se ejecuta en tu navegador con Pyodide</p>
            <button v-if="status === 'running'" type="button" class="btn btn-secondary" @click="cancelExecution">
              Detener ejecución
            </button>
          </div>
        </section>

        <section class="sidebar-section" v-if="history.length">
          <div class="section-header-row">
            <h3>Historial</h3>
            <button type="button" class="btn btn-ghost btn-sm" @click="clearHistory">Limpiar</button>
          </div>
          <div class="history-list">
            <button
              v-for="(item, index) in history"
              :key="index"
              type="button"
              class="history-item"
              @click="useHistoryItem(item)"
            >
              <code>{{ item.execution.source.split('\n')[0] }}{{ item.execution.source.includes('\n') ? '…' : '' }}</code>
              <span class="history-time">{{ new Date(item.timestamp).toLocaleTimeString() }}</span>
            </button>
          </div>
        </section>
      </aside>

      <main class="experiment-main">
        <div v-if="!output && status !== 'running'" class="empty-state">
          <p>Escribe código a la izquierda y pulsa Ejecutar (Ctrl+Enter) para ver aquí el resultado real de Python.</p>
        </div>
        <ConsoleView
          :key="codeVersion"
          :output="output"
          :snapshots="snapshots"
          :active-line="activeLine"
          :is-running="status === 'running'"
          :animation-speed="500"
        />

        <div v-if="error" class="experiment-error" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p>{{ error }}</p>
        </div>

        <ExecutionControls
          v-if="snapshots.length > 1"
          :total-steps="snapshots.length"
          :current-step="currentStep"
          :is-playing="false"
          :can-step-back="currentStep > 0"
          :can-step-forward="currentStep < snapshots.length - 1"
          :speed="500"
          @step-back="stepBack"
          @step-forward="stepForward"
          @jump-to="jumpToStep"
        />

        <div v-if="snapshots.length && snapshots.length <= 1" class="no-steps-hint">
          <p>Ejecuta un programa con bucles o múltiples líneas para ver los controles de paso a paso.</p>
        </div>
      </main>
    </div>

    <section class="pact-practices">
      <summary class="pact-practices__summary">Prácticas guiadas PACT para profundizar</summary>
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
    </section>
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

@media (max-width: 760px) {
  .pact-practice-grid {
    grid-template-columns: 1fr;
    padding-inline: var(--space-3);
  }
}

.experiment-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}

.header-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-signal);
  margin-bottom: var(--space-2);
}

.experiment-header h1 {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
}

.header-desc {
  margin: var(--space-2) 0 0;
  color: var(--color-ink-soft);
  max-width: 50ch;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.exercise-select {
  min-width: 220px;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: var(--color-bg-elevated);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8c88' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.7rem center;
}

.exercise-select:focus {
  border-color: var(--color-brand);
  outline: none;
  box-shadow: 0 0 0 3px var(--paper-2);
}

.experiment-layout {
  display: grid;
  grid-template-columns: minmax(320px, 0.55fr) 1fr;
  gap: var(--space-5);
  align-items: start;
}

.experiment-sidebar {
  display: grid;
  gap: var(--space-5);
  position: sticky;
  top: calc(var(--header-height) + var(--space-5));
}

.sidebar-section {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  background: var(--surface);
}

.sidebar-section h3 {
  margin: 0 0 var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.section-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.run-area {
  display: grid;
  gap: var(--space-3);
}

.btn-run {
  width: 100%;
  justify-content: center;
}

.btn-run.running {
  background: var(--discrepancia-wash);
  border-color: var(--color-signal);
  color: var(--color-signal);
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.run-hint {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  text-align: center;
}

.history-list {
  display: grid;
  gap: var(--space-2);
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: var(--color-bg-elevated);
  color: var(--color-ink-soft);
  font-size: var(--text-xs);
  text-align: left;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.history-item:hover {
  border-color: var(--color-brand);
  color: var(--color-ink);
}

.history-item code {
  font-size: var(--text-xs);
  color: var(--color-brand);
  background: var(--paper-2);
  padding: 0.1rem 0.3rem;
  border-radius: var(--radius-xs);
}

.history-time {
  font-family: var(--font-mono);
  color: var(--color-muted-light);
  white-space: nowrap;
}

.experiment-main {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.experiment-error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger-border);
  border-radius: var(--radius-md);
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.experiment-error p {
  margin: 0;
  flex: 1;
}

.no-steps-hint {
  padding: var(--space-4);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-md);
  text-align: center;
  color: var(--color-muted);
  font-size: var(--text-sm);
}

@media (max-width: 1024px) {
  .experiment-layout {
    grid-template-columns: 1fr;
  }
  
  .experiment-sidebar {
    position: static;
    grid-template-columns: 1fr 1fr;
  }
  
  .sidebar-section:first-child {
    grid-column: span 2;
  }
}

@media (max-width: 760px) {
  .experiment-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .exercise-select {
    width: 100%;
  }
  
  .experiment-sidebar {
    grid-template-columns: 1fr;
  }
  
  .sidebar-section:first-child {
    position: static;
  }
}

.pact-practices__summary {
  padding: var(--sp-4) var(--sp-5);
  border-bottom: 1px solid var(--color-line);
  color: var(--ink);
  font-weight: 600;
  cursor: default;
  list-style: none;
}
.pact-practices__summary::-webkit-details-marker {
  display: none;
}
.load-hint {
  margin: var(--sp-2) 0 0;
  font-size: var(--fs-12);
  color: var(--ink-3);
}
.empty-state {
  padding: var(--sp-6);
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  color: var(--ink-2);
  text-align: center;
}
@media (max-width: 640px) {
  .run-area {
    position: sticky;
    bottom: 0;
    z-index: var(--z-sticky);
    background: var(--surface);
    padding: var(--sp-3) 0;
  }
}
.lab-safety {
  margin-top: var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-muted);
}
.lab-safety summary {
  cursor: pointer;
  font-weight: 500;
}
.lab-safety p {
  margin: var(--space-2) 0 0;
  max-width: 60ch;
}
</style>
