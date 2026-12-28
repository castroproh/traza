<script setup lang="ts">
import { computed, ref } from "vue";
import { readableFinalState } from "../../domain/pact/analysis";
import type { PactAnalysis, PactPrediction } from "../../domain/pact/types";
import type { EngineStatus, ExecutionResult } from "../../domain/types";
import { describeProgramError } from "../../engine/errors";
import CodeWindow from "../editor/CodeWindow.vue";
import PythonConsole from "../console/PythonConsole.vue";
import TraceTable from "../trace/TraceTable.vue";
import ProjectionWarning from "../trace/ProjectionWarning.vue";
import DoubleTrace, { type DoubleTraceRow } from "../layout/DoubleTrace.vue";

const traceRef = ref<InstanceType<typeof TraceTable> | null>(null);
const traceSection = ref<HTMLElement | null>(null);
const activeTraceLine = ref<number>(0);

function scrollToTrace(): void {
  traceSection.value?.scrollIntoView({ block: "start" });
  traceRef.value?.focus();
}

function handleTraceStep(payload: { line: number }): void {
  activeTraceLine.value = payload && payload.line > 0 ? payload.line : 0;
}

function handleCodeLine(line: number): void {
  if (line <= 0) return;
  activeTraceLine.value = line;
  traceRef.value?.selectByLine(line);
}

function navigateToLine(line: number): void {
  if (line <= 0) return;
  handleCodeLine(line);
  scrollToTrace();
}

const props = withDefaults(
  defineProps<{
    exerciseId: string;
    title?: string;
    code?: string;
    purpose?: string;
    prediction: PactPrediction;
    analysis?: PactAnalysis | null;
    result?: ExecutionResult | null;
    status?: EngineStatus;
    engineError?: string | null;
    accent?: string;
  }>(),
  {
    title: "",
    code: "",
    purpose: "",
    analysis: null,
    result: null,
    status: "idle",
    engineError: null,
    accent: "var(--color-prediccion)",
  },
);

const emit = defineEmits<{
  run: [];
  complete: [];
  retryEngine: [];
  restartEngine: [];
  retrace: [];
}>();

const hasAnalysis = computed(() => props.analysis !== null);
const busy = computed(() => props.status === "running" || props.status === "loading");
// `idle` también permite ejecutar: `run()` inicializa Pyodide bajo demanda.
// Así una recarga en la etapa de análisis no deja el botón bloqueado.
const engineReady = computed(
  () => props.status === "idle" || props.status === "ready" || props.status === "success" || props.status === "cancelled",
);
const canRun = computed(() => !hasAnalysis.value && engineReady.value && !busy.value);
const hasExecutionError = computed(
  () =>
    (props.result !== null && props.result.success === false) ||
    ((hasAnalysis.value || props.status === "cancelled") && Boolean(props.engineError)),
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
const needsRetrace = computed(
  () => hasAnalysis.value && props.result === null && !hasExecutionError.value,
);

const allMatch = computed(() => Boolean(props.analysis?.allMatch) && !hasExecutionError.value);
const verdictMessage = computed(() => {
  if (hasExecutionError.value) return "No se pudo completar la ejecución en Python.";
  return allMatch.value
    ? "La predicción coincide con la ejecución observada."
    : "Hay diferencias entre tu predicción y la ejecución.";
});

const verdictSub = computed(() => {
  if (hasExecutionError.value) {
    return "Se produjo un error real durante la ejecución; revisa el mensaje antes de continuar.";
  }
  return allMatch.value
    ? "Los datos registrados no muestran divergencias."
    : "La comparación señala el primer punto donde tu modelo y la ejecución se separan.";
});

const savedVariablesText = computed(() => {
  const entries = Object.entries(props.prediction.expectedVariables);
  if (entries.length === 0) return null;
  return entries.map(([name, value]) => `${name} = ${value}`).join(", ");
});

const observedStateSummary = computed(() => {
  const state = props.analysis?.observedFinalState;
  if (!state || Object.keys(state).length === 0) return "";
  return readableFinalState(state);
});

/**
 * Filas del Doble Trazo. Solo traduce a texto los datos que ya calculó el
 * dominio (`outputMatches`, `iterationsMatch`, `variableDiffs`): la interfaz
 * no infiere causas ni añade comparaciones que el motor no haya observado.
 */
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
        ? "La ejecución se detuvo con un error antes de completar la salida."
        : analysis.outputMatches
          ? undefined
          : "La salida final no coincide.",
    },
  ];
  if (analysis.iterationsPredicted) {
    rows.push({
      label: "Iteraciones",
      expected: analysis.expectedIterations.join(", "),
      observed: analysis.observedIterations.length
        ? analysis.observedIterations.join(", ")
        : "Sin iteraciones",
      matches: analysis.iterationsMatch && !hasExecutionError.value,
      executionError: hasExecutionError.value,
      line: analysis.iterationsMatch ? undefined : analysis.divergence.line,
      note: analysis.iterationsMatch ? undefined : "Las vueltas observadas no coinciden con las registradas.",
    });
  } else if (analysis.observedIterations.length > 0) {
    rows.push({
      label: "Iteraciones",
      expected: null,
      hasPrediction: false,
      status: "unpredicted",
      observed: analysis.observedIterations.join(", "),
      matches: true,
      note: "No registraste iteraciones antes de ejecutar; se muestran solo las observadas.",
    });
  }
  for (const diff of analysis.variableDiffs) {
    rows.push({
      label: `Variable ${diff.name}`,
      expected: String(diff.expected),
      observed: diff.actual === undefined ? "No existe al terminar" : String(diff.actual),
      matches: diff.matches && !hasExecutionError.value,
      executionError: hasExecutionError.value,
      note: diff.matches ? undefined : `El valor final de ${diff.name} no coincide con el registrado.`,
    });
  }
  return rows;
});

const engineLabel = computed(() => {
  switch (props.status) {
    case "loading":
      return "Cargando Python";
    case "ready":
      return "Python listo";
    case "running":
      return "Ejecutando";
    case "success":
      return "Ejecución completada";
    case "error":
      return "Motor con error";
    case "cancelled":
      return "Ejecución cancelada";
    default:
      return "Motor en espera";
  }
});

const engineTone = computed(() => {
  if (props.status === "error") return "danger";
  if (props.status === "cancelled") return "warn";
  if (props.status === "running" || props.status === "loading") return "live";
  if (props.status === "ready" || props.status === "success") return "ok";
  return "idle";
});

function formatOutput(text: string | undefined): string {
  return text && text.length > 0 ? text : "(sin salida)";
}
</script>

<template>
  <section class="analysis-stage" data-testid="analysis-stage" :style="{ '--stage-accent': accent }">
    <header class="analysis-head">
      <div>
        <p class="eyebrow">Análisis · comparación observada</p>
        <h2>{{ title || exerciseId }}</h2>
        <p v-if="purpose" class="analysis-purpose">{{ purpose }}</p>
      </div>
      <div class="engine-chip" :data-tone="engineTone">
        <span class="status-dot" :data-tone="engineTone === 'idle' ? undefined : engineTone"></span>
        {{ engineLabel }}
      </div>
    </header>

    <div class="analysis-workbench" :data-testid="`analysis-summary-${exerciseId}`">
      <aside class="analysis-code">
        <CodeWindow
          v-if="code"
          :code="code"
          title="ejercicio.py"
          hint="Cada línea es la instrucción real que ejecutará Python."
          :active-line="activeTraceLine"
          compact
          @line-select="handleCodeLine"
        />
        <div class="method-card">
          <span class="method-index">Método</span>
          <p>
            Primero observa la ejecución. Después compara solo lo que registraste: salida,
            repeticiones y valores finales. No hay respuestas ocultas.
          </p>
        </div>
      </aside>

      <div class="analysis-main">
        <section class="saved-prediction" data-testid="prediction-locked" aria-labelledby="saved-prediction-title">
          <header class="saved-head">
            <div>
              <span class="saved-kicker">Trazo de predicción · tu respuesta inicial</span>
              <h3 id="saved-prediction-title">Lo que escribiste antes de ejecutar</h3>
            </div>
            <span class="lock-pill">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Inmutable
            </span>
          </header>
          <div class="saved-grid">
            <div class="saved-output">
              <span class="saved-label">Salida esperada</span>
              <code :data-testid="`prediction-saved-output`">{{ prediction.expectedOutput }}</code>
            </div>
            <div>
              <span class="saved-label">Confianza</span>
              <strong>{{ prediction.confidence }}<small>/100</small></strong>
            </div>
            <div>
              <span class="saved-label">Iteraciones</span>
              <strong>{{ prediction.expectedIterations.length ? prediction.expectedIterations.join(", ") : "Sin registrar" }}</strong>
            </div>
            <div>
              <span class="saved-label">Variables</span>
              <strong>{{ savedVariablesText ?? "Sin registrar" }}</strong>
            </div>
          </div>
          <p class="saved-explanation">“{{ prediction.explanation }}”</p>
        </section>

        <section v-if="!hasAnalysis" class="run-console-panel" aria-labelledby="run-title">
          <header class="run-head">
            <div>
              <span class="saved-kicker">Ejecución real</span>
              <h3 id="run-title">Pon a prueba tu modelo mental</h3>
            </div>
            <span class="run-status">
              <span class="status-dot" :data-tone="engineTone === 'idle' ? undefined : engineTone"></span>
              {{ engineLabel }}
            </span>
          </header>

          <div v-if="engineError" class="alert alert-danger engine-alert" role="alert" data-testid="engine-error">
            <svg class="alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div class="alert-content">
              <p class="alert-title">No se pudo preparar Python</p>
              <p class="alert-message">{{ engineError }}</p>
              <div class="alert-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-testid="retry-engine" @click="emit('retryEngine')">
                  Reintentar motor
                </button>
              </div>
            </div>
          </div>

          <PythonConsole
            :status="status"
            title="traza · ejecución"
            label="python 3.12"
            hint="Pulsa «Ejecutar programa» para observar la salida real y reconstruir la traza."
          />

          <div class="run-actions">
            <button
              type="button"
              class="btn btn-primary btn-lg"
              data-testid="run-main"
              :disabled="!canRun"
              :aria-busy="busy"
              @click="emit('run')"
            >
              <span v-if="busy" class="btn-spinner" aria-hidden="true"></span>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              {{ busy ? "Ejecutando en Python…" : "Ejecutar programa" }}
            </button>
            <p class="run-hint">El código se ejecuta en tu navegador con Pyodide; nada se envía a un servidor.</p>
          </div>
        </section>

        <template v-else>
          <section
            class="verdict-panel"
            :class="hasExecutionError ? 'is-error' : allMatch ? 'is-match' : 'is-different'"
            aria-live="polite"
          >
            <div class="verdict-icon" aria-hidden="true">
              <svg v-if="hasExecutionError" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <svg v-else-if="allMatch" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div class="verdict-copy">
              <p class="verdict-message">{{ verdictMessage }}</p>
              <p class="verdict-sub">{{ verdictSub }}</p>
            </div>
            <button
              v-if="result?.snapshots.length"
              type="button"
              class="btn btn-secondary btn-sm verdict-link"
              @click="scrollToTrace"
            >
              Ver la traza paso a paso
              <svg class="btn-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 5v14M5 12l7 7 7-7" />
              </svg>
            </button>
          </section>

          <div v-if="hasExecutionError && executionErrorMessage" class="alert alert-danger" role="alert" data-testid="execution-error">
            <svg class="alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div class="alert-content">
              <p class="alert-title">Error real de ejecución</p>
              <p class="alert-message">{{ executionErrorMessage }}</p>
            </div>
          </div>

          <ProjectionWarning
            v-if="result?.projectionStatus === 'partial'"
            :warnings="result.warnings ?? []"
          />

          <section class="console-result" aria-labelledby="main-output-title">
            <header class="result-head">
              <div>
                <span class="saved-kicker">Salida observada</span>
                <h3 id="main-output-title">Consola del programa</h3>
              </div>
              <span class="meta-pill">{{ analysis?.durationMs ?? 0 }} ms</span>
            </header>
            <pre class="main-output" data-testid="main-output"><code>{{ formatOutput(analysis?.observedOutput) }}</code></pre>
            <p v-if="observedStateSummary" class="observed-state">
              <span class="observed-state-label">Estado final observado:</span>
              <code>{{ observedStateSummary }}</code>
            </p>
          </section>

          <section class="comparison-block" data-testid="main-analysis" aria-labelledby="comparison-title">
            <header class="result-head">
              <div>
                <span class="saved-kicker">Doble Trazo</span>
                <h3 id="comparison-title">Lo que esperabas y lo que hizo Python</h3>
              </div>
            </header>

            <DoubleTrace
              :rows="doubleTraceRows"
              :title="hasExecutionError ? 'Ejecución interrumpida' : allMatch ? 'Los dos trazos se funden' : 'Los dos trazos se separan'"
              :subtitle="hasExecutionError
                ? 'La ejecución real terminó con un error antes de completarse.'
                : allMatch
                  ? 'La predicción registrada y la ejecución observada coinciden en los datos comparables.'
                  : 'Cada fila muestra solo lo registrado y lo observado; la divergencia es información, no una calificación.'"
              :divergence-line="analysis?.divergence.line"
              :has-execution-error="hasExecutionError"
              @navigate-line="navigateToLine"
            />
          </section>

          <section
            v-if="!hasExecutionError"
            class="divergence-panel"
            data-testid="main-divergence"
            :class="allMatch ? 'is-match' : 'is-different'"
          >
            <span class="divergence-kicker">{{ allMatch ? "Sin divergencia" : "Primer punto de divergencia" }}</span>
            <p>{{ analysis?.divergence.description }}</p>
            <button
              v-if="analysis?.divergence.line && !allMatch && result?.snapshots.length"
              type="button"
              class="divergence-line-btn"
              @click="navigateToLine(analysis.divergence.line)"
            >
              Línea aproximada: {{ analysis.divergence.line }} · ir a la traza
            </button>
            <span v-else-if="analysis?.divergence.line && !allMatch" class="divergence-line">
              Línea aproximada: {{ analysis.divergence.line }}
            </span>
          </section>

          <div v-if="needsRetrace" class="analysis-actions">
            <button
              type="button"
              class="btn btn-secondary btn-lg"
              :disabled="!engineReady || busy"
              @click="emit('retrace')"
            >
              Reconstruir traza
            </button>
          </div>

          <section
            v-if="result?.snapshots.length"
            ref="traceSection"
            class="trace-section"
            aria-labelledby="trace-section-title"
            tabindex="-1"
          >
            <header class="trace-section-head">
              <div>
                <span class="saved-kicker">Traza real</span>
                <h3 id="trace-section-title">Cómo llegó Python al resultado</h3>
              </div>
              <span class="meta-pill is-reality">{{ result.snapshots.length }} eventos</span>
            </header>
            <TraceTable ref="traceRef" :snapshots="result.snapshots" :code="code" @step-change="handleTraceStep" />
            <footer class="post-trace-cta">
              <div class="post-trace-note">
                <span class="cta-check-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <p>
                  <strong>Recorrido revisado:</strong> Continúa para comparar otras explicaciones con ejemplos cortos.
                </p>
              </div>
              <button type="button" class="btn btn-primary btn-lg" data-testid="go-contrast" @click="emit('complete')">
                Comparar otras explicaciones
                <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </footer>
          </section>
          <div v-else-if="needsRetrace" class="trace-empty">
            <p>
              La comparación se recuperó de tu sesión. La traza detallada solo vive en memoria:
              reconstruye el recorrido si quieres revisar los pasos.
            </p>
            <button type="button" class="btn btn-primary btn-lg" data-testid="go-contrast" @click="emit('complete')">
              Comparar otras explicaciones
              <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div v-else class="trace-empty">
            <p>
              No hay pasos de traza detallados disponibles para esta ejecución. Puedes continuar a comparar explicaciones.
            </p>
            <button type="button" class="btn btn-primary btn-lg" data-testid="go-contrast" @click="emit('complete')">
              Comparar otras explicaciones
              <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </template>

        <details class="technical-panel">
          <summary>Vista técnica del motor</summary>
          <div class="technical-body">
            <p>
              Estado: <code>{{ status }}</code>. La ejecución es local (Web Worker + Pyodide).
              Puedes reiniciar el motor si una carga quedó incompleta.
            </p>
            <button type="button" class="btn btn-secondary btn-sm" data-testid="restart-engine" @click="emit('restartEngine')">
              Reiniciar motor
            </button>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.analysis-stage {
  display: grid;
  gap: var(--sp-6);
  min-width: 0;
}

.analysis-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--sp-4);
  flex-wrap: wrap;
}

.analysis-head h2 {
  margin: var(--sp-1) 0 0;
  font-size: clamp(1.5rem, 2.4vw, 2.1rem);
  color: var(--ink);
}

.analysis-purpose {
  max-width: 44rem;
  margin: var(--sp-2) 0 0;
  color: var(--ink-2);
  font-size: var(--fs-14);
}

.engine-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-1) var(--sp-3);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  background: var(--surface);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-2);
  white-space: nowrap;
}

.engine-chip[data-tone="ok"] {
  color: var(--color-realidad);
  background: var(--color-realidad-wash);
  border-color: var(--color-realidad);
}

.engine-chip[data-tone="live"] {
  color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
  border-color: var(--color-prediccion);
}

.engine-chip[data-tone="danger"] {
  color: var(--color-danger);
  background: var(--color-danger-bg);
  border-color: var(--color-danger-border);
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px var(--sp-2);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  background: var(--paper-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
  white-space: nowrap;
}

.meta-pill.is-reality {
  background: var(--color-realidad-wash);
  border-color: var(--color-realidad);
  color: var(--color-realidad);
}

.analysis-workbench {
  display: grid;
  grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.55fr);
  gap: var(--sp-6);
  align-items: start;
  min-width: 0;
}

.analysis-code {
  position: sticky;
  top: calc(var(--header-height) + var(--sp-4));
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.method-card {
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
}

.method-index {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-prediccion);
}

.method-card p {
  margin: var(--sp-2) 0 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.55;
}

.analysis-main {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

/* ── Predicción inicial guardada (trazo índigo discontinuo) ─────── */
.saved-prediction {
  border: 1.5px dashed var(--color-prediccion);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
}

.saved-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
}

.saved-kicker {
  display: block;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.saved-head h3 {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.lock-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  padding: 2px var(--sp-2);
  border: 1px dashed var(--color-prediccion);
  border-radius: var(--r-1);
  background: var(--color-prediccion-wash);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-prediccion);
}

.saved-grid {
  display: flex;
  align-items: stretch;
  gap: var(--sp-4);
  flex-wrap: wrap;
  margin-top: var(--sp-4);
}

.saved-output {
  flex: 1 1 200px;
  min-width: 0;
}

.saved-label {
  display: block;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-bottom: var(--sp-1);
}

.saved-output code {
  display: block;
  font-family: var(--font-code);
  font-size: var(--fs-15);
  font-weight: 600;
  color: var(--ink);
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
  border-radius: var(--r-1);
  padding: var(--sp-2) var(--sp-3);
  white-space: pre-wrap;
  word-break: break-word;
}

.saved-grid strong {
  font-family: var(--font-code);
  font-size: var(--fs-15);
  color: var(--ink);
}

.saved-grid strong small {
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.saved-explanation {
  margin: var(--sp-3) 0 0;
  padding: var(--sp-2) var(--sp-3);
  border-left: 2px dashed var(--color-prediccion);
  background: var(--paper-2);
  font-family: var(--font-serif, Georgia, serif);
  font-size: var(--fs-15);
  color: var(--ink);
  line-height: 1.55;
}

.run-console-panel,
.console-result,
.comparison-block {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
  min-width: 0;
  /* Presenta la salida sin alterar el resultado ni bloquear los controles. */
  animation: double-trace-reveal var(--dur-slow) var(--ease-enter) both;
}

@keyframes double-trace-reveal {
  from {
    transform: translateY(6px);
  }
  to {
    transform: translateY(0);
  }
}

.run-head,
.result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
  margin-bottom: var(--sp-3);
}

.run-head h3,
.result-head h3 {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.run-status {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-2);
}

.run-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  flex-wrap: wrap;
  margin-top: var(--sp-4);
}

.run-hint {
  margin: 0;
  max-width: 26rem;
  font-size: var(--fs-12);
  color: var(--ink-2);
  line-height: 1.5;
}

.btn-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin var(--dur-spin) var(--ease-linear) infinite;
}

.engine-alert {
  margin-top: 0;
  margin-bottom: var(--sp-3);
}

/* ── Veredicto ──────────────────────────────────────────────────── */
.verdict-panel {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  flex-wrap: wrap;
  padding: var(--sp-4);
  border: 1.5px solid var(--rule);
  border-radius: var(--r-2);
}

.verdict-panel.is-match {
  background: var(--color-funde);
  border-color: var(--color-realidad);
}

.verdict-panel.is-different {
  background: var(--color-divergencia-wash);
  border-color: var(--color-divergencia);
}

.verdict-panel.is-error {
  background: var(--color-danger-bg);
  border-color: var(--color-danger);
}

.verdict-icon {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1.5px solid currentColor;
}

.is-match .verdict-icon {
  color: var(--color-realidad);
}

.is-different .verdict-icon {
  color: var(--color-divergencia);
}

.is-error .verdict-icon {
  color: var(--color-danger);
}

.verdict-message {
  margin: 0;
  font-size: var(--fs-16);
  font-weight: 600;
  color: var(--ink);
}

.verdict-sub {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.verdict-copy {
  flex: 1 1 18rem;
  min-width: 0;
}

.verdict-link {
  margin-left: auto;
  align-self: center;
}

.main-output {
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

.main-output code {
  font-family: var(--font-code);
}

.observed-state {
  margin: var(--sp-3) 0 0;
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
  flex-wrap: wrap;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.observed-state-label {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-3);
}

.observed-state code {
  font-family: var(--font-code);
  color: var(--color-realidad);
  background: var(--color-realidad-wash);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
}

/* ── Panel de divergencia ───────────────────────────────────────── */
.divergence-panel {
  padding: var(--sp-4);
  border: 1px solid var(--rule);
  border-left: 3px solid var(--color-divergencia);
  border-radius: var(--r-2);
  background: var(--color-divergencia-wash);
}

.divergence-panel.is-match {
  border-left-color: var(--color-realidad);
  background: var(--color-funde);
}

.divergence-kicker {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-divergencia);
  font-weight: 600;
}

.divergence-panel.is-match .divergence-kicker {
  color: var(--color-realidad);
}

.divergence-panel p {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-14);
  color: var(--ink);
  line-height: 1.55;
}

.divergence-line {
  display: inline-block;
  margin-top: var(--sp-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
}

.divergence-line-btn {
  margin-top: var(--sp-2);
  padding: var(--sp-1) var(--sp-2);
  border: 1px solid var(--color-divergencia);
  border-radius: var(--r-1);
  background: var(--surface);
  color: var(--color-divergencia);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 600;
  cursor: pointer;
}

.divergence-line-btn:hover {
  background: var(--paper-2);
}

.post-trace-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  flex-wrap: wrap;
  margin-top: var(--sp-4);
  padding: var(--sp-4);
  border-radius: var(--r-2);
  background: var(--paper-2);
  border: 1px solid var(--rule);
}

.post-trace-note {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}

.cta-check-icon {
  color: var(--color-realidad);
  display: grid;
  place-items: center;
}

.post-trace-note p {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.analysis-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
  padding-top: var(--sp-2);
}

.trace-section {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
  min-width: 0;
}

.trace-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
  margin-bottom: var(--sp-4);
}

.trace-section-head h3 {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.trace-empty {
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
}

.trace-empty p {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  max-width: 52rem;
}

.trace-empty .btn {
  margin-top: var(--sp-3);
}

.technical-panel {
  border-top: 1px solid var(--rule);
  padding-top: var(--sp-3);
}

.technical-panel summary {
  cursor: pointer;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-2);
}

.technical-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
  margin-top: var(--sp-3);
}

.technical-body p {
  margin: 0;
  font-size: var(--fs-12);
  color: var(--ink-2);
}

@media (max-width: 1080px) {
  .analysis-workbench {
    grid-template-columns: 1fr;
  }
  .analysis-code {
    position: static;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  }
}

@media (max-width: 700px) {
  .analysis-code {
    grid-template-columns: 1fr;
  }
  .saved-grid {
    gap: var(--sp-3);
  }
  .verdict-link {
    margin-left: 0;
  }
  .analysis-actions .btn,
  .post-trace-cta .btn,
  .trace-empty .btn {
    width: 100%;
  }
}
</style>
