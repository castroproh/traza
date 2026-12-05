<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { EvidenceEvaluation, EvidenceStatus } from "../domain/diagnosis/hypotheses";
import type { DiagnosticMicrotest } from "../domain/diagnosis/microtests";
import { MAX_MICROTESTS_PER_SESSION } from "../domain/diagnosis/selection";
import type { SelectionResult } from "../domain/diagnosis/selection";
import { hypothesisById } from "../domain/diagnosis/hypotheses";
import { canonicalizeAnswer } from "../domain/pact/analysis";
import { evidenceStateLabel, evidenceStatusLabel } from "../domain/pact/summary";
import type { ContrastAnswer, ContrastState } from "../domain/pact/types";
import type { EngineStatus } from "../domain/types";
import DoubleTrace, { type DoubleTraceRow } from "./ui/DoubleTrace.vue";
import EvidenceChip from "./ui/EvidenceChip.vue";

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

function chipToneForStatus(status: EvidenceStatus): "support" | "contradict" | "insufficient" {
  if (status === "supported") return "support";
  if (status === "contradicted") return "contradict";
  return "insufficient";
}

function chipToneForState(state: EvidenceEvaluation["state"]): "support" | "contradict" | "insufficient" {
  if (state === "supports") return "support";
  if (state === "contradicts") return "contradict";
  return "insufficient";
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

function doubleTraceRowsForAnswer(answer: ContrastAnswer): DoubleTraceRow[] {
  const matches = observationMatches(answer);
  return [
    {
      label: "Salida de microprueba",
      expected: answer.response,
      observed: answer.observedOutput || "(sin salida)",
      matches,
      note: matches
        ? "Tu predicción y la salida observada coinciden en esta microprueba."
        : "Tu predicción difiere del comportamiento real de este ejemplo; úsalo como pista.",
    },
  ];
}

function check(): void {
  const microtest = props.microtest;
  if (!microtest || !selectedResponse.value) return;
  emit("check", microtest.id, selectedResponse.value);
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
  <section class="diagnostic-panel" :data-testid="`${testIdPrefix}-stage`" aria-labelledby="hypotheses-title">
    <p class="stage-purpose">
      En esta práctica avanzada vamos a comparar distintas explicaciones sobre
      <strong>{{ patternName.toLowerCase() }}</strong>. Lee cada ejemplo, piensa qué resultado tendrá y elige una opción;
      después lo ejecutaremos en Python. No es un examen y una respuesta por sí sola no define lo que sabes.
    </p>

    <!-- Hipótesis en contraste -->
    <section class="hypotheses-panel pact-card" :data-testid="`${testIdPrefix}-hypotheses`" aria-labelledby="hypotheses-title">
      <header class="pact-panel-header">
        <h3 id="hypotheses-title">Ideas que estamos comprobando</h3>
        <span class="pact-pill">{{ hypotheses.length }} explicaciones posibles</span>
      </header>
      <div class="pact-panel-body">
        <ul class="hypothesis-list" role="list">
          <li
            v-for="hypothesis in hypotheses"
            :key="hypothesis.id"
            class="hypothesis-card"
            :data-status="statusFor(hypothesis.id)"
          >
            <div class="hypothesis-top">
              <div class="hypothesis-main">
                <h4>{{ hypothesis.title }}</h4>
                <p class="hypothesis-desc">{{ hypothesis.description }}</p>
              </div>
              <div class="hypothesis-status">
                <EvidenceChip
                  :tone="chipToneForStatus(statusFor(hypothesis.id))"
                  :label="evidenceStatusLabel(statusFor(hypothesis.id))"
                />
              </div>
            </div>
            <details class="hypothesis-details" v-if="statusFor(hypothesis.id) !== 'insufficient'">
              <summary>Ver cómo afecta la evidencia</summary>
              <div class="hypothesis-evidence">
                <p
                  v-for="evaluation in getEvaluationsForHypothesis(hypothesis.id)"
                  :key="evaluation.microtestId + '-' + evaluation.hypothesisId"
                  class="evidence-ref"
                >
                  <strong>{{ evaluation.microtestId }}:</strong>
                  <EvidenceChip
                    :tone="chipToneForState(evaluation.state)"
                    :label="evidenceStateLabel(evaluation.state)"
                  />
                  <span>{{ evaluation.reason }}</span>
                </p>
              </div>
            </details>
          </li>
        </ul>
      </div>
    </section>

    <!-- Microprueba activa -->
    <section v-if="microtest" class="microtest-panel pact-card" :data-testid="`${testIdPrefix}-microtest`" aria-labelledby="microtest-title">
      <header class="pact-panel-header">
        <h3 id="microtest-title">{{ microtest.objective }}</h3>
        <div class="microtest-counter">
          <span class="pact-pill is-indigo">Ejemplo {{ answeredCount + 1 }} de {{ maxMicrotests }}</span>
        </div>
      </header>
      <div class="pact-panel-body">
        <p class="microtest-question" :data-testid="`${testIdPrefix}-question`">{{ microtest.predictionQuestion }}</p>

        <div class="code-preview">
          <pre class="code-block" aria-label="Código del ejemplo"><code><span v-for="(text, i) in microtest.code.split('\n')" :key="i" class="code-line"><span class="ln">{{ i + 1 }}</span>{{ text }}</span></code></pre>
        </div>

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
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </button>
          <p class="microtest-hint">Ejecutaremos este mismo ejemplo en Python y compararemos el resultado con tu idea.</p>
        </div>

        <div v-if="engineError" class="alert alert-danger" role="alert" :data-testid="`${testIdPrefix}-engine-error`">
          <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div class="alert-content">
            <p class="alert-message">{{ engineError }}</p>
            <button type="button" class="btn btn-sm" :data-testid="`${testIdPrefix}-retry-engine`" @click="emit('retryEngine')">Reintentar motor</button>
          </div>
        </div>
      </div>
    </section>

    <div v-else-if="!canComplete" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-no-microtest`">
      <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
      <div class="alert-content">No hay un ejemplo pendiente en este momento.</div>
    </div>

    <div class="selection-status" v-if="!microtest || canComplete">
      <div v-if="selection.action === 'sufficient' && canComplete" class="alert alert-success" role="alert" :data-testid="`${testIdPrefix}-sufficient`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="20 6 9 17 4 12"/></svg>
        <div class="alert-content">
          <p class="alert-title">Evidencia suficiente</p>
          <p class="alert-message">La evidencia disponible ya separa las explicaciones rivales de este patrón.</p>
        </div>
      </div>
      <div v-else-if="selection.action === 'insufficient'" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-insufficient`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <div class="alert-content">
          <p class="alert-title">Evidencia insuficiente</p>
          <p class="alert-message">La evidencia disponible es insuficiente para decidir entre todas las explicaciones. Se reconoce así; no se fuerza una conclusión.</p>
        </div>
      </div>
      <div v-else-if="selection.action === 'limit'" class="alert alert-warning" role="alert" :data-testid="`${testIdPrefix}-limit`">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        <div class="alert-content">
          <p class="alert-title">Límite alcanzado</p>
          <p class="alert-message">Se alcanzó el límite de ejemplos de esta práctica. Continuamos con lo que ya observaste.</p>
        </div>
      </div>
    </div>

    <!-- Línea de tiempo de evidencias con Doble Trazo -->
    <section v-if="contrast.answers.length" class="evidence-panel pact-card" :data-testid="`${testIdPrefix}-evidence`" aria-labelledby="evidence-title">
      <header class="pact-panel-header">
        <h3 id="evidence-title">Evidencias registradas</h3>
        <span class="pact-pill is-reality">{{ contrast.answers.length }} ejemplos revisados</span>
      </header>
      <div class="pact-panel-body">
        <ol class="evidence-timeline" role="list">
          <li v-for="answer in contrast.answers" :key="answer.microtestId" class="evidence-timeline-item">
            <article class="evidence-item">
              <header class="evidence-header">
                <span class="evidence-id">{{ answer.microtestId }}</span>
                <EvidenceChip
                  :tone="observationMatches(answer) ? 'support' : 'contradict'"
                  :label="observationMatches(answer) ? 'Coincide' : 'No coincide'"
                />
              </header>

              <DoubleTrace :rows="doubleTraceRowsForAnswer(answer)" compact />

              <ul class="evidence-evaluations" role="list">
                <li v-for="evaluation in answer.evaluations" :key="`${evaluation.microtestId}-${evaluation.hypothesisId}`" class="evaluation-item">
                  <EvidenceChip
                    :tone="chipToneForState(evaluation.state)"
                    :label="evidenceStateLabel(evaluation.state)"
                  />
                  <span class="evaluation-text">{{ feedbackFor(evaluation) }}</span>
                </li>
              </ul>
            </article>
          </li>
        </ol>
      </div>
    </section>

    <details class="technical-panel pact-card" :data-testid="`${testIdPrefix}-technical`">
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
      <p v-if="!canComplete" class="action-hint">Responde el ejemplo pendiente para continuar.</p>
    </div>
  </section>
</template>

<style scoped>
.diagnostic-panel {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.stage-purpose {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.6;
}

.stage-purpose strong {
  color: var(--ink);
}

.pact-card {
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  overflow: hidden;
  min-width: 0;
}

.pact-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
  padding: var(--sp-3) var(--sp-4);
  border-bottom: 1px solid var(--rule);
  background: var(--paper-2);
}

.pact-panel-header h3 {
  margin: 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.pact-panel-body {
  padding: var(--sp-4);
  display: grid;
  gap: var(--sp-4);
}

.pact-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  border: 1px solid var(--rule-strong);
  background: var(--surface);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
  white-space: nowrap;
}

.pact-pill.is-indigo {
  border-style: dashed;
  border-color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
  color: var(--color-prediccion);
}

.pact-pill.is-reality {
  border-color: var(--color-realidad);
  background: var(--color-realidad-wash);
  color: var(--color-realidad);
}

/* ── Hipótesis ──────────────────────────────────────────────────── */
.hypothesis-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: var(--sp-3);
}

.hypothesis-card {
  display: grid;
  gap: var(--sp-2);
  padding: var(--sp-3) var(--sp-4);
  background: var(--paper-2);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
}

.hypothesis-card[data-status="supported"] {
  border-color: var(--color-realidad);
  background: var(--color-realidad-wash);
}

.hypothesis-card[data-status="contradicted"] {
  border-color: var(--color-divergencia);
  background: var(--color-divergencia-wash);
}

.hypothesis-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
}

.hypothesis-main {
  flex: 1;
  min-width: 0;
}

.hypothesis-card h4 {
  margin: 0 0 var(--sp-1);
  font-size: var(--fs-15);
  font-weight: 600;
  color: var(--ink);
}

.hypothesis-desc {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.5;
}

.hypothesis-status {
  flex-shrink: 0;
}

.hypothesis-details {
  margin-top: var(--sp-2);
  padding-top: var(--sp-2);
  border-top: 1px dashed var(--rule-strong);
}

.hypothesis-details summary {
  cursor: pointer;
  font-size: var(--fs-14);
  font-weight: 500;
  color: var(--ink);
}

.hypothesis-evidence {
  margin-top: var(--sp-2);
  display: grid;
  gap: var(--sp-2);
}

.evidence-ref {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
  flex-wrap: wrap;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.evidence-ref strong {
  color: var(--ink);
  font-family: var(--font-code);
}

/* ── Microprueba activa ─────────────────────────────────────────── */
.microtest-question {
  font-size: var(--fs-18);
  font-weight: 600;
  color: var(--ink);
  margin: 0;
  line-height: 1.4;
}

.code-block {
  margin: 0;
  background: var(--code-bg, #0f1424);
  color: var(--code-text, #e6ebf5);
  border-radius: var(--r-2);
  overflow: auto;
}

.code-block code {
  background: transparent;
  color: inherit;
  padding: var(--sp-4);
  font-family: var(--font-code);
  font-size: var(--fs-14);
  line-height: 1.6;
  display: block;
}

.code-line {
  display: block;
  padding: 2px 0;
}

.code-line .ln {
  display: inline-block;
  width: 2.2rem;
  padding-right: var(--sp-3);
  color: var(--code-comment, #9aa6bd);
  text-align: right;
  user-select: none;
  border-right: 1px solid rgba(255, 255, 255, 0.14);
  margin-right: var(--sp-3);
  font-size: 0.85em;
}

.options-fieldset {
  border: none;
  padding: 0;
  margin: 0;
}

.options-fieldset legend {
  font-weight: 600;
  font-size: var(--fs-14);
  margin-bottom: var(--sp-3);
  color: var(--ink);
}

.options-grid {
  display: grid;
  gap: var(--sp-2);
}

.option-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4);
  background: var(--surface);
  border: 1.5px solid var(--rule-strong);
  border-radius: var(--r-2);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.option-card:hover {
  border-color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
}

.option-card.selected {
  border-style: dashed;
  border-color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
}

.option-radio {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-prediccion);
  cursor: pointer;
}

.option-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.option-text {
  font-family: var(--font-code);
  font-size: var(--fs-14);
  color: var(--ink);
  word-break: break-word;
}

.option-hint {
  font-size: var(--fs-12);
  color: var(--ink-2);
}

.option-check {
  flex-shrink: 0;
  color: var(--color-prediccion);
}

.microtest-actions {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  align-items: stretch;
}

.btn-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.microtest-hint {
  margin: 0;
  font-size: var(--fs-12);
  color: var(--ink-2);
  text-align: center;
}

.selection-status {
  display: grid;
  gap: var(--sp-3);
}

/* ── Línea de tiempo de evidencias ──────────────────────────────── */
.evidence-timeline {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: var(--sp-4);
}

.evidence-item {
  background: var(--paper-2);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  display: grid;
  gap: var(--sp-3);
}

.evidence-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.evidence-id {
  font-family: var(--font-code);
  font-size: var(--fs-14);
  font-weight: 600;
  color: var(--ink);
}

.evidence-evaluations {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: var(--sp-2);
}

.evaluation-item {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-2);
  padding: var(--sp-3);
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
}

.evaluation-text {
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.5;
}

/* ── Vista técnica ──────────────────────────────────────────────── */
.technical-panel {
  padding: var(--sp-3) var(--sp-4);
}

.technical-panel summary {
  cursor: pointer;
  font-weight: 600;
  font-size: var(--fs-14);
  color: var(--ink);
}

.technical-content {
  margin-top: var(--sp-3);
  padding-top: var(--sp-3);
  border-top: 1px dashed var(--rule-strong);
  display: grid;
  gap: var(--sp-4);
}

.technical-section h4 {
  margin: 0 0 var(--sp-2);
  font-size: var(--fs-14);
  color: var(--ink);
}

.technical-section p,
.technical-section ul {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.technical-section ul {
  padding-left: var(--sp-4);
}

.technical-section li {
  margin-bottom: var(--sp-2);
}

.panel-actions {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  align-items: stretch;
  margin-top: var(--sp-2);
}

.action-hint {
  margin: 0;
  text-align: center;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

@media (max-width: 768px) {
  .hypothesis-top {
    flex-direction: column;
    align-items: stretch;
  }
  .hypothesis-status {
    align-self: flex-start;
  }
  .evaluation-item {
    flex-direction: column;
  }
}
</style>
