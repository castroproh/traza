<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { EvidenceEvaluation, EvidenceStatus } from "../domain/diagnosis/hypotheses";
import type { DiagnosticMicrotest } from "../domain/diagnosis/microtests";
import { MAX_MICROTESTS_PER_SESSION } from "../domain/diagnosis/selection";
import type { SelectionResult } from "../domain/diagnosis/selection";
import { hypothesisById } from "../domain/diagnosis/hypotheses";
import { canonicalizeAnswer } from "../domain/pact/analysis";
import { evidenceStateLabel, evidenceStatusLabel } from "../domain/pact/summary";
import type { ContrastState } from "../domain/pact/types";
import type { EngineStatus } from "../domain/types";

const props = withDefaults(
  defineProps<{
    patternName: string;
    hypotheses: Array<{
      id: string;
      title: string;
      description: string;
      expectedBehavior: string;
      limitations: readonly string[];
    }>;
    selection: SelectionResult;
    microtest: DiagnosticMicrotest | null;
    contrast: ContrastState;
    canComplete: boolean;
    engineStatus: EngineStatus;
    engineError?: string | null;
    testIdPrefix?: string;
  }>(),
  {
    engineError: null,
    testIdPrefix: "contrast",
  },
);

const emit = defineEmits<{
  check: [microtestId: string, response: string];
  complete: [];
  retryEngine: [];
}>();

const selectedResponse = ref<string | null>(null);

watch(
  () => props.microtest?.id,
  () => {
    selectedResponse.value = null;
  },
  { immediate: true },
);

const options = computed<string[]>(() => {
  const microtest = props.microtest;
  if (!microtest) return [];
  const values = new Set<string>();
  for (const hypothesisId of microtest.targetHypotheses) {
    for (const response of microtest.responseSignatures[hypothesisId] ?? []) values.add(response);
  }
  for (const ambiguous of microtest.ambiguityCases) values.add(ambiguous);
  values.add(microtest.expectedOutcome);
  values.add("No estoy seguro");
  return [...values];
});

const checking = computed(() => props.engineStatus === "running" || props.engineStatus === "loading");
const maxMicrotests = MAX_MICROTESTS_PER_SESSION;
const answeredCount = computed(() => props.contrast.answers.length);

function hypothesisTitle(id: string): string {
  return hypothesisById(id)?.title ?? id;
}

function feedbackFor(evaluation: EvidenceEvaluation): string {
  if (evaluation.state === "supports") {
    return `Tu respuesta coincide con la explicación «${hypothesisTitle(evaluation.hypothesisId)}». En esta prueba recibe apoyo; el conjunto de evidencias indicará si ya se distingue de las demás.`;
  }
  if (evaluation.state === "contradicts") {
    return `Tu respuesta coincide con el comportamiento correcto y resta apoyo a la explicación «${hypothesisTitle(evaluation.hypothesisId)}».`;
  }
  return "Esta respuesta no permite distinguir entre las explicaciones posibles. Necesitamos otra evidencia.";
}

function statusFor(id: string): EvidenceStatus {
  return props.contrast.statuses[id] ?? "insufficient";
}

function canonicalObservation(value: string, format: "numbers" | "text"): string {
  if (format === "numbers") return canonicalizeAnswer(value, "numbers");
  return canonicalizeAnswer(value, "text")
    .split("\n")
    .map((line) => {
      const match = line.match(/^([A-Za-z_][\w.]*(?:Error|Exception|Interrupt|Exit))\b/);
      return match?.[1] ?? line;
    })
    .join("\n");
}

function observationMatches(answer: { response: string; observedOutput: string }): boolean {
  const format = props.microtest?.answerFormat ?? "numbers";
  return canonicalObservation(answer.response, format) === canonicalObservation(answer.observedOutput, format);
}

function check(): void {
  const microtest = props.microtest;
  if (!microtest || !selectedResponse.value) return;
  emit("check", microtest.id, selectedResponse.value);
}

function getStatusClass(status: EvidenceStatus): string {
  switch (status) {
    case "supported": return "badge-support";
    case "contradicted": return "badge-contradict";
    case "insufficient": return "badge-insufficient";
  }
}

function getStateClass(state: EvidenceEvaluation["state"]): string {
  switch (state) {
    case "supports": return "badge-support";
    case "contradicts": return "badge-contradict";
    case "insufficient": return "badge-insufficient";
  }
}

function getEvaluationsForHypothesis(hypothesisId: string): EvidenceEvaluation[] {
  const result: EvidenceEvaluation[] = [];
  for (const answer of props.contrast.answers) {
    for (const evaluation of answer.evaluations) {
      if (evaluation.hypothesisId === hypothesisId) {
        result.push(evaluation);
      }
    }
  }
  return result;
}
</script>

<template>
  <section class="diagnostic-panel" :data-testid="`${testIdPrefix}-stage`" aria-labelledby="contrast-title">
    <!-- Purpose Statement -->
    <p class="stage-purpose">
      En esta práctica avanzada vamos a comparar distintas explicaciones sobre
      <strong>{{ patternName.toLowerCase() }}</strong>. Lee cada ejemplo, piensa qué resultado tendrá y elige una opción;
      después lo ejecutaremos en Python. No es un examen y una respuesta por sí sola no define lo que sabes.
    </p>

    <!-- Hypotheses Panel -->
    <section class="hypotheses-panel card" :data-testid="`${testIdPrefix}-hypotheses`" aria-labelledby="hypotheses-title">
      <header class="panel-header">
        <h3 id="hypotheses-title">Ideas que estamos comprobando</h3>
        <span class="badge badge-brand">{{ hypotheses.length }} explicaciones posibles</span>
      </header>
      <div class="panel-body">
        <ul class="hypothesis-list" role="list">
          <li v-for="hypothesis in hypotheses" :key="hypothesis.id" class="hypothesis-card" :class="{ completed: statusFor(hypothesis.id) !== 'insufficient' }">
            <div class="hypothesis-main">
              <h4>{{ hypothesis.title }}</h4>
              <p class="hypothesis-desc">{{ hypothesis.description }}</p>
            </div>
            <div class="hypothesis-status">
              <span class="badge" :class="getStatusClass(statusFor(hypothesis.id))">
                {{ evidenceStatusLabel(statusFor(hypothesis.id)) }}
              </span>
            </div>
            <details class="hypothesis-details" v-if="statusFor(hypothesis.id) !== 'insufficient'">
              <summary>Ver cómo afecta la evidencia</summary>
              <div class="hypothesis-evidence">
                <p v-for="evaluation in getEvaluationsForHypothesis(hypothesis.id)" :key="evaluation.microtestId + '-' + evaluation.hypothesisId" class="evidence-ref">
                  <strong>{{ evaluation.microtestId }}:</strong>
                  <span class="badge" :class="getStateClass(evaluation.state)">{{ evidenceStateLabel(evaluation.state) }}</span>
                  {{ evaluation.reason }}
                </p>
              </div>
            </details>
          </li>
        </ul>
      </div>
    </section>

    <!-- Active Microtest -->
    <section v-if="microtest" class="microtest-panel card" :data-testid="`${testIdPrefix}-microtest`" aria-labelledby="microtest-title">
      <header class="panel-header">
        <h3 id="microtest-title">{{ microtest.objective }}</h3>
        <div class="microtest-counter">
          <span class="badge badge-brand">Ejemplo {{ answeredCount + 1 }} de {{ maxMicrotests }}</span>
        </div>
      </header>
      <div class="panel-body">
        <p class="microtest-question" :data-testid="`${testIdPrefix}-question`">{{ microtest.predictionQuestion }}</p>

        <!-- Code Preview -->
        <div class="code-preview">
          <pre class="code-block" aria-label="Código del ejemplo"><code><span v-for="(text, i) in microtest.code.split('\n')" :key="i" class="code-line"><span class="ln">{{ i + 1 }}</span>{{ text }}</span></code></pre>
        </div>

        <!-- Options -->
        <fieldset class="options-fieldset" :data-testid="`${testIdPrefix}-options`">
          <legend>¿Qué crees que aparecerá al ejecutar este ejemplo?</legend>
          <div class="options-grid">
            <label v-for="(value, index) in options" :key="value" class="option-card" :class="{ selected: selectedResponse === value }">
              <input
                v-model="selectedResponse"
                type="radio"
                name="contrast-option"
                :value="value"
                :data-testid="`${testIdPrefix}-option-${index}`"
                :aria-label="value"
                class="option-radio"
              />
              <div class="option-content">
                <span class="option-text">{{ value }}</span>
                <span v-if="value === 'No estoy seguro'" class="option-hint">Opción válida si no tienes certeza</span>
              </div>
              <svg v-if="selectedResponse === value" class="option-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            </label>
          </div>
        </fieldset>

        <!-- Check Button -->
        <div class="microtest-actions">
          <button
            type="button"
            class="btn btn-primary btn-lg"
            :disabled="!selectedResponse || checking"
            :data-testid="`${testIdPrefix}-check`"
            @click="check"
          >
            <span v-if="checking" class="btn-spinner" aria-hidden="true"></span>
            {{ checking ? "Ejecutando en Python…" : "Ejecutar este ejemplo" }}
            <svg v-if="!checking" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
              <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
          </button>
          <p class="microtest-hint">Ejecutaremos este mismo ejemplo en Python y compararemos el resultado con tu idea.</p>
        </div>

        <!-- Engine Error -->
        <div v-if="engineError" class="alert alert-danger" role="alert" :data-testid="`${testIdPrefix}-engine-error`">
          <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div class="alert-content">
            <p class="alert-message">{{ engineError }}</p>
            <button type="button" class="btn btn-sm" :data-testid="`${testIdPrefix}-retry-engine`" @click="emit('retryEngine')">Reintentar motor</button>
          </div>
        </div>
      </div>
    </section>

    <!-- No Microtest Available -->
    <div v-else-if="!canComplete" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-no-microtest`">
      <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
      <div class="alert-content">No hay un ejemplo pendiente en este momento.</div>
    </div>

    <!-- Selection Status -->
    <div class="selection-status" v-if="!microtest || canComplete">
      <div v-if="selection.action === 'sufficient' && canComplete" class="alert alert-success" role="alert" :data-testid="`${testIdPrefix}-sufficient`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="16 8 12 12 8 16"/></svg>
        <div class="alert-content">
          <p class="alert-title">Evidencia suficiente</p>
          <p class="alert-message">La evidencia disponible ya separa las explicaciones rivales de este patrón.</p>
        </div>
      </div>
      <div v-else-if="selection.action === 'insufficient'" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-insufficient`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <div class="alert-content">
          <p class="alert-title">Evidencia insuficiente</p>
          <p class="alert-message">La evidencia disponible es insuficiente para decidir entre todas las explicaciones. Se reconoce así; no se fuerza una conclusión.</p>
        </div>
      </div>
      <div v-else-if="selection.action === 'limit'" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-limit`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        <div class="alert-content">
          <p class="alert-title">Límite alcanzado</p>
          <p class="alert-message">Se alcanzó el límite de ejemplos de esta práctica. Continuamos con lo que ya observaste.</p>
        </div>
      </div>
    </div>

    <!-- Evidence Timeline -->
    <section v-if="contrast.answers.length" class="evidence-panel card" :data-testid="`${testIdPrefix}-evidence`" aria-labelledby="evidence-title">
      <header class="panel-header">
        <h3 id="evidence-title">Evidencias registradas</h3>
        <span class="badge badge-brand">{{ contrast.answers.length }} ejemplos revisados</span>
      </header>
      <div class="panel-body">
        <ol class="evidence-timeline" role="list">
          <article v-for="answer in contrast.answers" :key="answer.microtestId" class="evidence-item">
            <header class="evidence-header">
              <span class="evidence-id">{{ answer.microtestId }}</span>
              <span class="badge" :class="observationMatches(answer) ? 'badge-success' : 'badge-warning'">
                {{ observationMatches(answer) ? 'Coincide' : 'No coincide' }}
              </span>
            </header>
            <div class="evidence-comparison">
              <div class="evidence-column">
                <span class="evidence-label">Tu predicción</span>
                <code class="evidence-value">{{ answer.response }}</code>
              </div>
              <div class="evidence-column">
                <span class="evidence-label">Resultado real</span>
                <code class="evidence-value">{{ answer.observedOutput || "(sin salida)" }}</code>
              </div>
            </div>
            <ul class="evidence-evaluations" role="list">
              <li v-for="evaluation in answer.evaluations" :key="`${evaluation.microtestId}-${evaluation.hypothesisId}`" class="evaluation-item">
                <span class="badge" :class="getStateClass(evaluation.state)">{{ evidenceStateLabel(evaluation.state) }}</span>
                <span class="evaluation-text">{{ feedbackFor(evaluation) }}</span>
              </li>
            </ul>
          </article>
        </ol>
      </div>
    </section>

    <!-- Technical Details -->
    <details class="technical-panel card" :data-testid="`${testIdPrefix}-technical`">
      <summary>Vista técnica (docentes y evaluadores)</summary>
      <div class="technical-content">
        <section class="technical-section">
          <h4>Razón de la selección</h4>
          <p>{{ selection.reason }}</p>
        </section>
        <section class="technical-section">
          <h4>Hipótesis y limitaciones</h4>
          <ul>
            <li v-for="hypothesis in hypotheses" :key="hypothesis.id">
              <strong>{{ hypothesis.id }}</strong> — {{ hypothesis.expectedBehavior }}
              <span class="muted">Limitación: {{ hypothesis.limitations.join(" ") }}</span>
            </li>
          </ul>
        </section>
        <section class="technical-section">
          <h4>Evaluaciones detalladas</h4>
          <ul>
            <li v-for="answer in contrast.answers" :key="`tech-${answer.microtestId}`">
              <strong>{{ answer.microtestId }}</strong>: {{ answer.response }}
              <ul>
                <li v-for="evaluation in answer.evaluations" :key="`tech-${answer.microtestId}-${evaluation.hypothesisId}`">
                  {{ evaluation.hypothesisId }} → {{ evaluation.state }}. {{ evaluation.reason }}
                </li>
              </ul>
            </li>
          </ul>
        </section>
      </div>
    </details>

    <!-- Complete Action -->
    <div class="panel-actions">
      <button
        type="button"
        class="btn btn-primary btn-lg"
        :disabled="!canComplete"
        :data-testid="`${testIdPrefix}-complete`"
        @click="emit('complete')"
      >
        Continuar a transferencia
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </button>
      <p v-if="!canComplete" class="action-hint muted">Responde el ejemplo pendiente para continuar.</p>
    </div>
  </section>
</template>

<style scoped>
/* ── Main Container ─────────────────────────────────────────────── */
.diagnostic-panel { display: grid; gap: var(--space-5); }

/* ── Stage Purpose ──────────────────────────────────────────────── */
.stage-purpose { margin: 0; font-size: var(--text-sm); color: var(--color-muted); line-height: var(--leading-relaxed); }
.stage-purpose strong { color: var(--color-ink-soft); }

/* ── Hypotheses Panel ───────────────────────────────────────────── */
.hypotheses-panel { overflow: hidden; }
.hypothesis-list { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--space-3); }
.hypothesis-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}
.hypothesis-card:hover { border-color: var(--color-brand); box-shadow: var(--shadow-sm); }
.hypothesis-card.completed { border-color: var(--color-evidence-support-border); background: var(--color-evidence-support-bg); }
.hypothesis-main { flex: 1; min-width: 0; }
.hypothesis-card h4 { margin: 0 0 var(--space-1); font-size: var(--text-base); font-weight: var(--font-weight-semibold); }
.hypothesis-desc { margin: 0; font-size: var(--text-sm); color: var(--color-ink-soft); }
.hypothesis-status { flex-shrink: 0; }
.hypothesis-details { margin-top: var(--space-3); padding-top: var(--space-3); border-top: 1px dashed var(--color-line); }
.hypothesis-details summary { cursor: pointer; font-size: var(--text-sm); font-weight: var(--font-weight-medium); color: var(--color-brand); }
.hypothesis-evidence { margin-top: var(--space-3); display: grid; gap: var(--space-2); }
.evidence-ref { font-size: var(--text-sm); color: var(--color-ink-soft); }
.evidence-ref strong { color: var(--color-ink); font-family: var(--font-mono); }
.evidence-ref .badge { margin-left: var(--space-2); }

/* ── Microtest Panel ────────────────────────────────────────────── */
.microtest-panel { overflow: hidden; }
.microtest-question { font-size: var(--text-lg); font-weight: var(--font-weight-semibold); color: var(--color-ink); margin: 0 0 var(--space-4); line-height: var(--leading-snug); }
.code-preview { margin-bottom: var(--space-4); }
.code-block { margin: 0; background: var(--code-bg); color: var(--code-text); border-radius: var(--radius-md); overflow: auto; }
.code-block code { background: transparent; color: inherit; padding: var(--space-4); font-size: 0.85rem; line-height: 1.6; display: block; }
.code-line { display: block; padding: 0.125rem 0; }
.code-line .ln { display: inline-block; width: 2.5rem; padding-right: var(--space-3); color: var(--code-comment); text-align: right; user-select: none; border-right: 1px solid var(--color-line-strong); margin-right: var(--space-3); font-size: 0.8em; }

/* ── Options ────────────────────────────────────────────────────── */
.options-fieldset { border: none; padding: 0; margin: 0 0 var(--space-4); }
.options-fieldset legend { font-weight: var(--font-weight-semibold); margin-bottom: var(--space-3); color: var(--color-ink-soft); }
.options-grid { display: grid; gap: var(--space-2); }
.option-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg-elevated);
  border: 2px solid var(--color-line);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.option-card:hover { border-color: var(--color-brand); background: var(--color-brand-lighter); }
.option-card.selected { border-color: var(--color-brand); background: var(--color-brand-lighter); box-shadow: 0 0 0 1px var(--color-brand-lighter); }
.option-radio {
  position: static;
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-brand);
  cursor: pointer;
}
.option-content { display: flex; flex-direction: column; gap: var(--space-1); flex: 1; min-width: 0; }
.option-text { font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-ink); word-break: break-all; }
.option-hint { font-size: var(--text-xs); color: var(--color-muted); font-family: var(--font-sans); }
.option-check { flex-shrink: 0; color: var(--color-brand); }

/* ── Microtest Actions ──────────────────────────────────────────── */
.microtest-actions { display: flex; flex-direction: column; gap: var(--space-3); align-items: stretch; }
.btn-spinner {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: var(--space-2);
}
@keyframes spin { to { transform: rotate(360deg); } }
.microtest-hint { margin: 0; font-size: var(--text-sm); color: var(--color-muted); text-align: center; }

/* ── Selection Status ───────────────────────────────────────────── */
.selection-status { display: grid; gap: var(--space-3); }

/* ── Evidence Timeline ──────────────────────────────────────────── */
.evidence-panel { overflow: hidden; }
.evidence-timeline { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--space-4); }
.evidence-item {
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}
.evidence-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3); flex-wrap: wrap; gap: var(--space-2); }
.evidence-id { font-family: var(--font-mono); font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-brand); }
.evidence-comparison { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); margin-bottom: var(--space-4); }
.evidence-column { display: flex; flex-direction: column; gap: var(--space-1); }
.evidence-label { font-size: var(--text-xs); text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-muted); }
.evidence-value { font-family: var(--font-mono); font-size: var(--text-sm); background: var(--color-bg-elevated); padding: var(--space-2) var(--space-3); border-radius: var(--radius-sm); border: 1px solid var(--color-line); word-break: break-all; }
.evidence-evaluations { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--space-2); }
.evaluation-item { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3); background: var(--color-bg-elevated); border: 1px solid var(--color-line); border-radius: var(--radius-sm); }
.evaluation-item .badge { flex-shrink: 0; margin-top: 0.125rem; }
.evaluation-text { font-size: var(--text-sm); color: var(--color-ink-soft); line-height: var(--leading-relaxed); }

/* ── Technical Panel ────────────────────────────────────────────── */
.technical-panel { border-color: var(--color-line-strong); }
.technical-panel summary { cursor: pointer; font-weight: var(--font-weight-semibold); color: var(--color-brand); padding: var(--space-2) 0; }
.technical-content { padding-top: var(--space-4); border-top: 1px dashed var(--color-line); display: grid; gap: var(--space-5); }
.technical-section h4 { margin: 0 0 var(--space-2); font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-ink-soft); }
.technical-section p { font-size: var(--text-sm); color: var(--color-ink); }
.technical-section ul { margin: 0; padding-left: var(--space-4); font-size: var(--text-sm); color: var(--color-ink-soft); }
.technical-section li { margin-bottom: var(--space-2); }
.technical-section strong { color: var(--color-ink); font-family: var(--font-mono); }

/* ── Panel Actions ──────────────────────────────────────────────── */
.panel-actions { display: flex; flex-direction: column; gap: var(--space-3); align-items: stretch; margin-top: var(--space-2); }
.action-hint { margin: 0; text-align: center; font-size: var(--text-sm); }

/* ── Responsive ─────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .hypothesis-card { flex-direction: column; align-items: stretch; }
  .hypothesis-status { align-self: flex-start; }
  .evidence-comparison { grid-template-columns: 1fr; }
  .code-block code { font-size: 0.8rem; padding: var(--space-3); }
  .code-line .ln { width: 2rem; font-size: 0.75em; }
}

@media (max-width: 480px) {
  .option-card { flex-direction: column; align-items: stretch; text-align: center; }
  .option-check { align-self: center; }
  .microtest-actions .btn { width: 100%; }
}
</style>
