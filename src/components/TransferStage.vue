<script setup lang="ts">
import { computed } from "vue";
import type { PactAnalysis, PactPrediction } from "../domain/pact/types";
import type { PactExerciseDefinition } from "../domain/pact/exercises";
import type { EngineStatus, ExecutionResult } from "../domain/types";
import CodeWindow from "./CodeWindow.vue";
import PredictionForm from "./PredictionForm.vue";
import TraceTable from "./TraceTable.vue";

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
    accent: "var(--color-brand)",
  },
);

const emit = defineEmits<{
  submit: [input: { expectedOutput: string; expectedVariables: Record<string, number>; expectedIterations: number[]; explanation: string; confidence: number }];
  run: [];
  complete: [];
  retryEngine: [];
}>();

const busy = computed(() => props.status === "running" || props.status === "loading");
const canRun = computed(
  () => Boolean(props.prediction) && !props.analysis && !busy.value && (props.status === "ready" || props.status === "success"),
);
const allMatch = computed(() => props.analysis?.allMatch ?? false);
const message = computed(() =>
  allMatch.value
    ? "La predicción de transferencia coincide con la ejecución observada."
    : "La predicción de transferencia no coincide con la ejecución observada.",
);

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
            <span class="run-state" :data-tone="status === 'error' ? 'danger' : status === 'ready' ? 'ok' : 'live'">
              <span class="status-dot" :data-tone="status === 'error' ? 'danger' : status === 'ready' ? 'ok' : 'live'"></span>
              {{ status === "ready" ? "lista" : status === "error" ? "error" : status === "running" ? "ejecutando" : "esperando" }}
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
          <section class="transfer-result" :class="allMatch ? 'is-match' : 'is-different'" aria-live="polite">
            <header class="transfer-result-head">
              <div>
                <span class="run-kicker">Observación de transferencia</span>
                <h3>{{ message }}</h3>
              </div>
              <span class="result-pill">{{ analysis.durationMs }} ms</span>
            </header>
            <pre class="transfer-output" data-testid="transfer-output"><code>{{ formatOutput(analysis.observedOutput) }}</code></pre>
            <p class="transfer-compare">
              Esperabas <code>{{ formatOutput(analysis.expectedOutput) }}</code>.
              <span class="transfer-evidence-note">Es una observación puntual, no una etiqueta de dominio.</span>
            </p>
          </section>

          <section v-if="result?.snapshots.length" class="transfer-trace">
            <TraceTable :snapshots="result.snapshots" :code="code" />
          </section>

          <div class="transfer-actions">
            <button type="button" class="btn btn-signal btn-lg" data-testid="complete-session" @click="emit('complete')">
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
  gap: var(--space-5);
  min-width: 0;
}
.transfer-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.transfer-head h2 {
  margin: 0.35rem 0 0;
  font-size: clamp(1.5rem, 2.4vw, 2.1rem);
}
.transfer-purpose {
  max-width: 44rem;
  margin: 0.45rem 0 0;
  color: var(--color-muted);
  font-size: var(--text-sm);
}
.transfer-badge {
  padding: 0.38rem 0.55rem;
  border: 1px solid rgba(210, 155, 255, 0.32);
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-pattern-functions);
  background: rgba(210, 155, 255, 0.07);
}
.transfer-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.55fr);
  gap: var(--space-5);
  align-items: start;
}
.transfer-context {
  position: sticky;
  top: calc(var(--header-height) + var(--space-5));
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}
.transfer-note {
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
}
.note-index {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-pattern-functions);
}
.transfer-note p {
  margin: 0.4rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}
.transfer-main {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}
.transfer-run,
.transfer-result {
  border: 1px solid var(--color-line);
  border-left: 2px solid var(--stage-accent);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
}
.transfer-run-head,
.transfer-result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-bottom: var(--space-3);
}
.transfer-run-head h3,
.transfer-result-head h3 {
  margin: 0.25rem 0 0;
  font-size: var(--text-base);
}
.run-kicker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.run-state {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.run-state[data-tone="ok"] {
  color: var(--color-success);
}
.run-state[data-tone="danger"] {
  color: var(--color-danger);
}
.transfer-run-actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.run-hint {
  margin: 0;
  max-width: 24rem;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-normal);
}
.transfer-alert {
  margin: 0 0 var(--space-3);
}
.transfer-result.is-match {
  border-left-color: var(--color-success);
  background: rgba(61, 220, 151, 0.035);
}
.transfer-result.is-different {
  border-left-color: var(--color-warning);
  background: rgba(255, 181, 71, 0.035);
}
.result-pill {
  padding: 0.22rem 0.42rem;
  border: 1px solid var(--color-line);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}
.transfer-output {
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
.transfer-output code {
  font-family: var(--font-mono);
}
.transfer-compare {
  margin: var(--space-3) 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}
.transfer-compare code {
  color: var(--color-ink-soft);
}
.transfer-evidence-note {
  display: block;
  margin-top: 0.25rem;
  color: var(--color-muted-light);
}
.transfer-actions {
  padding-top: var(--space-2);
}
.btn-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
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
