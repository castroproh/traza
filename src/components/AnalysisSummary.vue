<script setup lang="ts">
import { computed, ref } from "vue";
import type { PactAnalysis, PactPrediction } from "../domain/pact/types";
import type { EngineStatus, ExecutionResult } from "../domain/types";
import CodeWindow from "./CodeWindow.vue";
import PythonConsole from "./PythonConsole.vue";
import TraceTable from "./TraceTable.vue";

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
  traceRef.value?.selectByLine(line);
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
    accent: "var(--color-brand)",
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
const engineReady = computed(() => props.status === "ready" || props.status === "success");
const canRun = computed(() => !hasAnalysis.value && engineReady.value && !busy.value);
const needsRetrace = computed(() => hasAnalysis.value && !props.result?.snapshots.length);

const allMatch = computed(() => props.analysis?.allMatch ?? false);
const verdictMessage = computed(() =>
  allMatch.value
    ? "La predicción coincide con la ejecución observada."
    : "Hay diferencias entre tu predicción y la ejecución.",
);

const variablesMatch = computed(() =>
  props.analysis ? props.analysis.variableDiffs.every((diff) => diff.matches) : false,
);
const iterationsMatch = computed(() => props.analysis?.iterationsMatch ?? true);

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
    default:
      return "Motor en espera";
  }
});

const engineTone = computed(() => {
  if (props.status === "error") return "danger";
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
              <span class="saved-kicker">Tu respuesta inicial</span>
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
              <strong>{{ prediction.expectedIterations.length || "—" }}</strong>
            </div>
          </div>
          <p class="saved-explanation">{{ prediction.explanation }}</p>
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
          <section class="verdict-panel" :class="allMatch ? 'is-match' : 'is-different'" aria-live="polite">
            <div class="verdict-icon" aria-hidden="true">
              <svg v-if="allMatch" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="16 8 12 12 8 16" />
              </svg>
              <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div class="verdict-copy">
              <p class="verdict-message">{{ verdictMessage }}</p>
              <p class="verdict-sub">
                {{ allMatch ? "Los datos registrados no muestran divergencias." : "La comparación señala el primer punto donde tu modelo y la ejecución se separan." }}
              </p>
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

          <section class="console-result" aria-labelledby="main-output-title">
            <header class="result-head">
              <div>
                <span class="saved-kicker">Salida observada</span>
                <h3 id="main-output-title">Consola del programa</h3>
              </div>
              <span class="badge badge-neutral">{{ analysis?.durationMs ?? 0 }} ms</span>
            </header>
            <pre class="main-output" data-testid="main-output"><code>{{ formatOutput(analysis?.observedOutput) }}</code></pre>
          </section>

          <section class="comparison-block" data-testid="main-analysis" aria-labelledby="comparison-title">
            <header class="result-head">
              <div>
                <span class="saved-kicker">Comparación</span>
                <h3 id="comparison-title">Lo que esperabas y lo que hizo Python</h3>
              </div>
            </header>

            <div class="comparison-grid">
              <article class="compare-card" :class="analysis?.outputMatches ? 'is-match' : 'is-different'">
                <header>
                  <span>Salida</span>
                  <span class="compare-state">{{ analysis?.outputMatches ? "coincide" : "difiere" }}</span>
                </header>
                <div class="compare-panes">
                  <div>
                    <span class="compare-label">Tú</span>
                    <code>{{ formatOutput(analysis?.expectedOutput) }}</code>
                  </div>
                  <div>
                    <span class="compare-label">Python</span>
                    <code>{{ formatOutput(analysis?.observedOutput) }}</code>
                  </div>
                </div>
              </article>

              <article v-if="analysis?.iterationsPredicted" class="compare-card" :class="iterationsMatch ? 'is-match' : 'is-different'">
                <header>
                  <span>Vueltas del programa</span>
                  <span class="compare-state">{{ iterationsMatch ? "coincide" : "difiere" }}</span>
                </header>
                <div class="iteration-pair">
                  <div>
                    <span class="compare-label">Esperadas</span>
                    <span class="iteration-list">
                      <span v-for="n in analysis.expectedIterations" :key="`e-${n}`">{{ n }}</span>
                      <em v-if="!analysis.expectedIterations.length">sin registrar</em>
                    </span>
                  </div>
                  <div>
                    <span class="compare-label">Que ocurrieron</span>
                    <span class="iteration-list is-observed">
                      <span v-for="n in analysis.observedIterations" :key="`o-${n}`">{{ n }}</span>
                    </span>
                  </div>
                </div>
              </article>

              <article v-if="analysis?.variableDiffs.length" class="compare-card" :class="variablesMatch ? 'is-match' : 'is-different'">
                <header>
                  <span>Variables finales</span>
                  <span class="compare-state">{{ variablesMatch ? "coincide" : "difiere" }}</span>
                </header>
                <div class="variable-table">
                  <div v-for="diff in analysis.variableDiffs" :key="diff.name" class="variable-row" :class="{ 'is-different': !diff.matches }">
                    <code>{{ diff.name }}</code>
                    <span>{{ diff.expected }}</span>
                    <span>{{ diff.actual ?? "—" }}</span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section class="divergence-panel" data-testid="main-divergence" :class="allMatch ? 'is-match' : 'is-different'">
            <span class="divergence-kicker">{{ allMatch ? "Sin divergencia" : "Primer punto de divergencia" }}</span>
            <p>{{ analysis?.divergence.description }}</p>
            <span v-if="analysis?.divergence.line && !allMatch" class="divergence-line">
              Línea aproximada: {{ analysis.divergence.line }}
            </span>
          </section>

          <div v-if="needsRetrace" class="analysis-actions">
            <button
              v-if="needsRetrace"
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
              <span class="badge badge-brand">{{ result.snapshots.length }} eventos</span>
            </header>
            <TraceTable ref="traceRef" :snapshots="result.snapshots" :code="code" @step-change="handleTraceStep" />
            <footer class="post-trace-cta">
              <div class="post-trace-note">
                <span class="cta-check-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="16 8 12 12 8 16" />
                  </svg>
                </span>
                <p>
                <strong>Recorrido revisado:</strong> Continúa para comparar otras explicaciones con ejemplos cortos.
                </p>
              </div>
              <button type="button" class="btn btn-signal btn-lg" data-testid="go-contrast" @click="emit('complete')">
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
            <button type="button" class="btn btn-signal btn-lg" data-testid="go-contrast" @click="emit('complete')">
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
  gap: var(--space-5);
  min-width: 0;
}
.analysis-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.analysis-head h2 {
  margin: 0.35rem 0 0;
  font-size: clamp(1.5rem, 2.4vw, 2.1rem);
}
.analysis-purpose {
  max-width: 44rem;
  margin: 0.45rem 0 0;
  color: var(--color-muted);
  font-size: var(--text-sm);
}
.engine-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.42rem 0.65rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}
.engine-chip[data-tone="ok"] {
  color: var(--color-success);
  border-color: rgba(61, 220, 151, 0.25);
}
.engine-chip[data-tone="live"] {
  color: var(--color-signal-light);
  border-color: var(--color-signal-line);
}
.engine-chip[data-tone="danger"] {
  color: var(--color-danger);
  border-color: var(--color-danger-border);
}

.analysis-workbench {
  display: grid;
  grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.55fr);
  gap: var(--space-5);
  align-items: start;
  min-width: 0;
}
.analysis-code {
  position: sticky;
  top: calc(var(--header-height) + var(--space-5));
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}
.method-card {
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
}
.method-index {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-signal);
}
.method-card p {
  margin: 0.4rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}
.analysis-main {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.saved-prediction {
  border: 1px solid var(--color-line);
  border-left: 2px solid var(--stage-accent);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
  background: linear-gradient(110deg, rgba(255, 255, 255, 0.035), transparent 55%);
}
.saved-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
}
.saved-kicker {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.saved-head h3 {
  margin: 0.25rem 0 0;
  font-size: var(--text-base);
}
.lock-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.saved-grid {
  display: flex;
  align-items: stretch;
  gap: var(--space-5);
  flex-wrap: wrap;
  margin-top: var(--space-4);
}
.saved-output {
  flex: 1 1 220px;
  min-width: 0;
}
.saved-label {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--color-muted-light);
  margin-bottom: 0.3rem;
}
.saved-output code {
  display: block;
  font-family: var(--font-mono);
  font-size: 1.02rem;
  color: var(--color-ink);
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  padding: 0.55rem 0.65rem;
  white-space: pre-wrap;
  word-break: break-word;
}
.saved-grid strong {
  font-family: var(--font-mono);
  font-size: 1.02rem;
  color: var(--color-ink);
}
.saved-grid strong small {
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.saved-explanation {
  margin: var(--space-3) 0 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.run-console-panel,
.console-result,
.comparison-block {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
  background: rgba(255, 255, 255, 0.014);
}
.run-head,
.result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-bottom: var(--space-4);
}
.run-head h3,
.result-head h3 {
  margin: 0.25rem 0 0;
  font-size: var(--text-base);
}
.console-result {
  animation: card-in 320ms var(--ease-out) 80ms both;
}
.comparison-block {
  animation: card-in 320ms var(--ease-out) 120ms both;
}
.run-status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.run-actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-top: var(--space-4);
}
.run-hint {
  margin: 0;
  max-width: 25rem;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-normal);
}
.btn-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
.engine-alert {
  margin-top: 0;
}

.verdict-panel {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  animation: verdict-in 360ms var(--ease-out) both;
}

@keyframes verdict-in {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.992);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.verdict-panel.is-match {
  background: var(--color-success-bg);
  border-color: var(--color-success-border);
}
.verdict-panel.is-different {
  background: rgba(255, 181, 71, 0.06);
  border-color: rgba(255, 181, 71, 0.24);
}
.verdict-icon {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid currentColor;
}
.is-match .verdict-icon {
  color: var(--color-success);
}
.is-different .verdict-icon {
  color: var(--color-warning);
}
.verdict-message {
  margin: 0;
  font-size: var(--text-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
}
.verdict-sub {
  margin: 0.22rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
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
  padding: var(--space-4);
  border: 1px solid rgba(240, 237, 230, 0.08);
  border-radius: var(--radius-xs);
  background: #050608;
  color: var(--code-text);
  font-size: 0.8rem;
  line-height: 1.7;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
.main-output code {
  font-family: var(--font-mono);
}

.comparison-grid {
  display: grid;
  gap: var(--space-3);
}
.compare-card {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  overflow: hidden;
  animation: card-in 320ms var(--ease-out) both;
}
.compare-card:nth-child(1) {
  animation-delay: 140ms;
}
.compare-card:nth-child(2) {
  animation-delay: 200ms;
}
.compare-card:nth-child(3) {
  animation-delay: 260ms;
}
.compare-card:nth-child(4) {
  animation-delay: 320ms;
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.compare-card > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 0.45rem 0.65rem;
  border-bottom: 1px solid var(--color-line);
  background: rgba(0, 0, 0, 0.22);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.compare-card.is-match .compare-state {
  color: var(--color-success);
}
.compare-card.is-different .compare-state {
  color: var(--color-warning);
}
.compare-panes,
.iteration-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  background: var(--color-line);
}
.compare-panes > div,
.iteration-pair > div {
  display: grid;
  gap: 0.35rem;
  padding: 0.65rem;
  background: var(--color-bg-elevated);
}
.compare-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.compare-panes code {
  font-size: 0.72rem;
  color: var(--color-ink);
  white-space: pre-wrap;
  word-break: break-word;
}
.iteration-list {
  display: flex;
  gap: 0.25rem;
  flex-wrap: wrap;
}
.iteration-list span {
  min-width: 1.6rem;
  padding: 0.15rem 0.3rem;
  text-align: center;
  border: 1px solid var(--color-line);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
}
.iteration-list.is-observed span {
  border-color: rgba(61, 220, 151, 0.28);
  color: var(--color-success);
}
.iteration-list em {
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.variable-table {
  padding: 0.4rem 0.65rem;
  background: var(--color-bg-elevated);
}
.variable-row {
  display: grid;
  grid-template-columns: 1fr 5rem 5rem;
  gap: var(--space-2);
  padding: 0.3rem 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
  border-bottom: 1px solid rgba(240, 237, 230, 0.05);
}
.variable-row:last-child {
  border-bottom: 0;
}
.variable-row.is-different {
  color: var(--color-warning);
}

.divergence-panel {
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-left: 2px solid var(--color-warning);
  border-radius: var(--radius-xs);
  background: rgba(255, 181, 71, 0.035);
  animation: card-in 320ms var(--ease-out) 360ms both;
}
.divergence-panel.is-match {
  border-left-color: var(--color-brand);
  background: rgba(91, 124, 255, 0.04);
}
.divergence-kicker {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.divergence-panel p {
  margin: 0.35rem 0 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}
.divergence-line {
  display: inline-block;
  margin-top: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}

.post-trace-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-top: var(--space-5);
  padding: var(--space-4);
  border-radius: var(--radius-sm);
  background: rgba(91, 124, 255, 0.05);
  border: 1px solid rgba(91, 124, 255, 0.2);
}
.post-trace-note {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.cta-check-icon {
  color: var(--color-brand-light);
  display: grid;
  place-items: center;
}
.post-trace-note p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}

.analysis-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding-top: var(--space-2);
}

.trace-section {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
}
.trace-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-bottom: var(--space-4);
}
.trace-section-head h3 {
  margin: 0.25rem 0 0;
  font-size: var(--text-base);
}
.trace-empty {
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-xs);
  padding: var(--space-4);
}
.trace-empty p {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  max-width: 52rem;
}
.trace-empty .btn {
  margin-top: var(--space-3);
}

.technical-panel {
  border-top: 1px solid var(--color-line);
  padding-top: var(--space-3);
}
.technical-panel summary {
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.technical-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-top: var(--space-3);
}
.technical-body p {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.technical-body code {
  font-size: 0.9em;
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
  .compare-panes,
  .iteration-pair {
    grid-template-columns: 1fr;
  }
  .saved-grid {
    gap: var(--space-3);
  }
  .analysis-actions .btn {
    width: 100%;
  }
}
</style>
