<script setup lang="ts">
import { computed } from "vue";
import type { PactAnalysis, PactPrediction } from "../../domain/pact/types";
import type { PactExerciseDefinition } from "../../domain/pact/exercises";
import type { EngineStatus, ExecutionResult } from "../../domain/types";
import { describeProgramError } from "../../engine/errors";
import CodeWindow from "../editor/CodeWindow.vue";
import PredictionForm from "../editor/PredictionForm.vue";
import TraceTable from "../trace/TraceTable.vue";
import ProjectionWarning from "../trace/ProjectionWarning.vue";
import DoubleTrace, { type DoubleTraceRow } from "../layout/DoubleTrace.vue";

const props = withDefaults(
  defineProps<{
    exercise: PactExerciseDefinition;
    code: string;
    prediction?: PactPrediction | null;
    analysis?: PactAnalysis | null;
    result?: ExecutionResult | null;
    status?: EngineStatus;
    engineError?: string | null;
    accent?: string;
  }>(),
  {
    prediction: null,
    analysis: null,
    result: null,
    status: "idle",
    engineError: null,
    accent: "var(--color-prediccion)",
  },
);

const emit = defineEmits<{
  submit: [input: { expectedOutput: string; expectedVariables: Record<string, number>; expectedIterations: number[]; explanation: string; confidence: number }];
  run: [];
  complete: [];
  retryEngine: [];
}>();

const busy = computed(() => props.status === "running" || props.status === "loading");
// `idle` también permite ejecutar: `run()` inicializa Pyodide bajo demanda.
// Así una recarga en la etapa de transferencia no deja el botón bloqueado.
const canRun = computed(
  () =>
    Boolean(props.prediction) &&
    !props.analysis &&
    !busy.value &&
    (props.status === "idle" || props.status === "ready" || props.status === "success" || props.status === "cancelled"),
);
const hasExecutionError = computed(
  () =>
    (props.result !== null && props.result.success === false) ||
    ((props.analysis !== null || props.status === "cancelled") && Boolean(props.engineError)),
);
const executionErrorMessage = computed(() => {
  if (props.result && !props.result.success) {
    return describeProgramError(
      props.result.error ?? "",
      props.result.errorKind,
      props.result.errorLine,
    );
  }
  return props.engineError;
});

const allMatch = computed(() => Boolean(props.analysis?.allMatch) && !hasExecutionError.value);
const message = computed(() => {
  if (hasExecutionError.value) return "No se pudo completar la ejecución de transferencia.";
  return allMatch.value
    ? "La predicción de transferencia coincide con la ejecución observada."
    : "La predicción de transferencia no coincide con la ejecución observada.";
});

const doubleTraceRows = computed<DoubleTraceRow[]>(() => {
  const analysis = props.analysis;
  if (!analysis) return [];
  const rows: DoubleTraceRow[] = [
    {
      label: "Salida",
      expected: analysis.expectedOutput,
      observed: formatOutput(analysis.observedOutput),
      matches: analysis.outputMatches && !hasExecutionError.value,
      executionError: hasExecutionError.value,
      note: hasExecutionError.value
        ? "La ejecución se detuvo con un error real."
        : analysis.outputMatches
          ? undefined
          : "La salida observada difiere de lo que anticipaste.",
    },
  ];
  if (analysis.iterationsPredicted) {
    rows.push({
      label: "Iteraciones",
      expected: analysis.expectedIterations.join(", "),
      observed: analysis.observedIterations.length ? analysis.observedIterations.join(", ") : "Sin iteraciones",
      matches: analysis.iterationsMatch && !hasExecutionError.value,
      executionError: hasExecutionError.value,
      note: analysis.iterationsMatch ? undefined : "Las iteraciones observadas no coinciden con las previstas.",
    });
  } else if (analysis.observedIterations.length > 0) {
    rows.push({
      label: "Iteraciones",
      expected: null,
      hasPrediction: false,
      status: "unpredicted",
      observed: analysis.observedIterations.join(", "),
      matches: true,
      note: "No registraste iteraciones en la predicción; se muestran solo las observadas.",
    });
  }
  for (const diff of analysis.variableDiffs) {
    rows.push({
      label: `Variable ${diff.name}`,
      expected: String(diff.expected),
      observed: diff.actual === undefined ? "No existe al terminar" : String(diff.actual),
      matches: diff.matches && !hasExecutionError.value,
      executionError: hasExecutionError.value,
      note: diff.matches ? undefined : `El valor final de ${diff.name} difiere de tu predicción.`,
    });
  }
  return rows;
});

function formatOutput(text: string | undefined): string {
  return text && text.length > 0 ? text : "(sin salida)";
}
</script>

<template>
  <section class="transfer-stage" data-testid="transfer-stage" :style="{ '--stage-accent': accent }">
    <header class="transfer-head">
      <div>
        <p class="eyebrow">Transferencia · otro contexto</p>
        <h2>{{ exercise.title }}</h2>
        <p class="transfer-purpose">{{ exercise.purpose }}</p>
      </div>
      <span class="transfer-badge">Sin andamiaje</span>
    </header>

    <div class="transfer-grid">
      <aside class="transfer-context">
        <CodeWindow
          v-if="code"
          :code="code"
          title="transferencia.py"
          hint="Los valores cambiaron: aplica el mismo concepto sin repetir el ejemplo anterior."
          compact
        />
        <div class="transfer-note">
          <span class="note-index">Cómo se evalúa</span>
          <p>
            Esta etapa observa una aplicación puntual del concepto. Un acierto no demuestra dominio
            consolidado; un desacierto abre una oportunidad de revisión.
          </p>
        </div>
      </aside>

      <div class="transfer-main">
        <PredictionForm
          :exercise="exercise"
          :code="code"
          :prediction="prediction"
          test-id-prefix="transfer"
          submit-label="Guardar predicción de transferencia"
          @submit="emit('submit', $event)"
        />

        <section v-if="prediction && !analysis" class="transfer-run" aria-labelledby="transfer-run-title">
          <header class="transfer-run-head">
            <div>
              <span class="run-kicker">Ejecución de transferencia</span>
              <h3 id="transfer-run-title">Comprueba tu predicción con Python</h3>
            </div>
            <span class="run-state" :data-tone="status === 'error' ? 'danger' : status === 'cancelled' ? 'warn' : status === 'ready' ? 'ok' : 'live'">
              <span class="status-dot" :data-tone="status === 'error' ? 'danger' : status === 'cancelled' ? 'warn' : status === 'ready' ? 'ok' : 'live'"></span>
              {{ status === "ready" || status === "cancelled" ? "lista" : status === "error" ? "error" : status === "running" ? "ejecutando" : "esperando" }}
            </span>
          </header>

          <div v-if="engineError" class="alert alert-danger transfer-alert" role="alert">
            <div class="alert-content">
              <p class="alert-message">{{ engineError }}</p>
              <button type="button" class="btn btn-secondary btn-sm" @click="emit('retryEngine')">
                Reintentar motor
              </button>
            </div>
          </div>

          <div class="transfer-run-actions">
            <button
              type="button"
              class="btn btn-primary btn-lg"
              data-testid="run-transfer"
              :disabled="!canRun"
              :aria-busy="busy"
              @click="emit('run')"
            >
              <span v-if="busy" class="btn-spinner" aria-hidden="true"></span>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              {{ busy ? "Ejecutando…" : "Ejecutar transferencia" }}
            </button>
            <p class="run-hint">Tu predicción ya está congelada. La ejecución solo añade la observación real.</p>
          </div>
        </section>

        <template v-else-if="analysis">
          <section
            class="transfer-result"
            :class="hasExecutionError ? 'is-error' : allMatch ? 'is-match' : 'is-different'"
            aria-live="polite"
          >
            <header class="transfer-result-head">
              <div>
                <span class="run-kicker">Observación de transferencia</span>
                <h3>{{ message }}</h3>
              </div>
              <span class="result-pill">{{ analysis.durationMs }} ms</span>
            </header>

            <div v-if="hasExecutionError && executionErrorMessage" class="alert alert-danger transfer-alert" role="alert" data-testid="transfer-execution-error">
              <div class="alert-content">
                <p class="alert-title">Error real de ejecución</p>
                <p class="alert-message">{{ executionErrorMessage }}</p>
              </div>
            </div>

            <pre class="transfer-output" data-testid="transfer-output"><code>{{ formatOutput(analysis.observedOutput) }}</code></pre>
            <p class="transfer-compare">
              Esperabas <code>{{ formatOutput(analysis.expectedOutput) }}</code>.
              <span class="transfer-evidence-note">Es una observación puntual, no una etiqueta de dominio.</span>
            </p>
          </section>

          <section class="transfer-double-trace" aria-label="Comparación Doble Trazo de transferencia">
            <DoubleTrace
              :rows="doubleTraceRows"
              :title="hasExecutionError ? 'Ejecución interrumpida' : allMatch ? 'Predicción y ejecución coinciden' : 'Diferencia en transferencia'"
              :subtitle="hasExecutionError
                ? 'La ejecución real terminó con un error.'
                : 'Comparación directa entre lo que anticipaste y lo observado en Python.'"
              :divergence-line="analysis.divergence.line"
              :has-execution-error="hasExecutionError"
            />
          </section>

          <ProjectionWarning
            v-if="result?.projectionStatus === 'partial'"
            :warnings="result.warnings ?? []"
          />
          <section v-if="result?.snapshots.length" class="transfer-trace">
            <TraceTable :snapshots="result.snapshots" :code="code" />
          </section>

          <div class="transfer-actions">
            <button type="button" class="btn btn-primary btn-lg" data-testid="complete-session" @click="emit('complete')">
              Finalizar y ver resumen
              <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.transfer-stage {
  display: grid;
  gap: var(--sp-6);
  min-width: 0;
}

.transfer-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--sp-4);
  flex-wrap: wrap;
}

.transfer-head h2 {
  margin: var(--sp-1) 0 0;
  font-size: clamp(1.5rem, 2.4vw, 2.1rem);
  color: var(--ink);
}

.transfer-purpose {
  max-width: 44rem;
  margin: var(--sp-2) 0 0;
  color: var(--ink-2);
  font-size: var(--fs-14);
}

.transfer-badge {
  padding: var(--sp-1) var(--sp-3);
  border: 1px dashed var(--color-prediccion);
  border-radius: var(--r-1);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
}

.transfer-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.55fr);
  gap: var(--sp-6);
  align-items: start;
}

.transfer-context {
  position: sticky;
  top: calc(var(--header-height) + var(--sp-4));
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.transfer-note {
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
}

.note-index {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-prediccion);
}

.transfer-note p {
  margin: var(--sp-2) 0 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.55;
}

.transfer-main {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.transfer-run,
.transfer-result,
.transfer-double-trace {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
  min-width: 0;
}

.transfer-run-head,
.transfer-result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
  margin-bottom: var(--sp-3);
}

.transfer-run-head h3,
.transfer-result-head h3 {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.run-kicker {
  display: block;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.run-state {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-2);
}

.run-state[data-tone="ok"] {
  color: var(--color-realidad);
}

.run-state[data-tone="danger"] {
  color: var(--color-danger);
}

.transfer-run-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  flex-wrap: wrap;
}

.run-hint {
  margin: 0;
  max-width: 24rem;
  font-size: var(--fs-12);
  color: var(--ink-2);
  line-height: 1.5;
}

.transfer-alert {
  margin: 0 0 var(--sp-3);
}

.transfer-result.is-match {
  border-color: var(--color-realidad);
  background: var(--color-funde);
}

.transfer-result.is-different {
  border-color: var(--color-divergencia);
  background: var(--color-divergencia-wash);
}

.transfer-result.is-error {
  border-color: var(--color-danger);
  background: var(--color-danger-bg);
}

.result-pill {
  padding: 2px var(--sp-2);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  background: var(--surface);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
  white-space: nowrap;
}

.transfer-output {
  margin: 0;
  padding: var(--sp-4);
  border: 1px solid var(--color-realidad);
  border-radius: var(--r-1);
  background: var(--code-bg, #0f1424);
  color: var(--code-text, #e6ebf5);
  font-size: var(--fs-14);
  line-height: 1.65;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

.transfer-output code {
  font-family: var(--font-code);
}

.transfer-compare {
  margin: var(--sp-3) 0 0;
  font-size: var(--fs-14);
  color: var(--ink);
  line-height: 1.55;
}

.transfer-compare code {
  font-family: var(--font-code);
  padding: 2px var(--sp-1);
  border-radius: var(--r-1);
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
  color: var(--ink);
}

.transfer-evidence-note {
  display: block;
  margin-top: var(--sp-1);
  color: var(--ink-2);
  font-size: var(--fs-12);
}

.transfer-actions {
  padding-top: var(--sp-2);
}

.btn-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin var(--dur-spin) var(--ease-linear) infinite;
}

@media (max-width: 1080px) {
  .transfer-grid {
    grid-template-columns: 1fr;
  }
  .transfer-context {
    position: static;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  }
}

@media (max-width: 700px) {
  .transfer-context {
    grid-template-columns: 1fr;
  }
  .transfer-run-actions .btn,
  .transfer-actions .btn {
    width: 100%;
  }
}
</style>
