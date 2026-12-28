<script setup lang="ts">
import { computed } from "vue";
import { evidenceStatusLabel, type SessionSummary } from "../../domain/pact/summary";
import DoubleTrace, { type DoubleTraceRow } from "../layout/DoubleTrace.vue";
import EvidenceChip from "./EvidenceChip.vue";

const props = defineProps<{
  summary: SessionSummary;
  exportJson: string | null;
  sessionId: string;
}>();

const emit = defineEmits<{ back: []; restart: [] }>();

function exportSession(): void {
  if (!props.exportJson) return;
  const blob = new Blob([props.exportJson], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `traza-${props.summary.patternId.toLowerCase()}-${props.sessionId.replace(/[^a-zA-Z0-9-]/g, "")}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function hypothesisTone(status: string): "support" | "contradict" | "insufficient" {
  if (status === "supported") return "support";
  if (status === "contradicted") return "contradict";
  return "insufficient";
}

const transferTone = computed<"support" | "contradict" | "insufficient">(() => {
  if (!props.summary.transfer?.analysis) return "insufficient";
  return props.summary.transfer.analysis.allMatch ? "support" : "contradict";
});

const transferStatusLabel = computed(() => {
  if (!props.summary.transfer?.analysis) return "sin ejecutar";
  return props.summary.transfer.analysis.allMatch ? "coincidió" : "no coincidió";
});

const mainDoubleTraceRows = computed<DoubleTraceRow[]>(() => {
  const analysis = props.summary.analysis;
  if (!analysis) return [];
  const rows: DoubleTraceRow[] = [
    {
      label: "Salida principal",
      expected: props.summary.prediction?.expectedOutput ?? null,
      hasPrediction: Boolean(props.summary.prediction),
      observed: analysis.observedOutput || "(sin salida)",
      matches: analysis.outputMatches,
    },
  ];
  if (analysis.iterationsPredicted) {
    rows.push({
      label: "Iteraciones",
      expected: analysis.expectedIterations.join(", "),
      observed: analysis.observedIterations.join(", ") || "Sin iteraciones",
      matches: analysis.iterationsMatch,
    });
  }
  for (const diff of analysis.variableDiffs) {
    rows.push({
      label: `Variable ${diff.name}`,
      expected: String(diff.expected),
      observed: diff.actual === undefined ? "Sin registro" : String(diff.actual),
      matches: diff.matches,
    });
  }
  return rows;
});

const transferDoubleTraceRows = computed<DoubleTraceRow[]>(() => {
  const transfer = props.summary.transfer;
  const analysis = transfer?.analysis;
  if (!transfer || !analysis) return [];
  const rows: DoubleTraceRow[] = [
    {
      label: "Salida de transferencia",
      expected: transfer.prediction?.expectedOutput ?? null,
      hasPrediction: Boolean(transfer.prediction),
      observed: analysis.observedOutput || "(sin salida)",
      matches: analysis.outputMatches,
    },
  ];
  if (analysis.iterationsPredicted) {
    rows.push({
      label: "Iteraciones",
      expected: analysis.expectedIterations.join(", "),
      observed: analysis.observedIterations.join(", ") || "Sin iteraciones",
      matches: analysis.iterationsMatch,
    });
  }
  for (const diff of analysis.variableDiffs) {
    rows.push({
      label: `Variable ${diff.name}`,
      expected: String(diff.expected),
      observed: diff.actual === undefined ? "Sin registro" : String(diff.actual),
      matches: diff.matches,
    });
  }
  return rows;
});
</script>

<template>
  <section class="session-summary" data-testid="session-summary" aria-labelledby="summary-title">
    <header class="summary-hero">
      <div class="summary-hero-copy">
        <p class="eyebrow">Sesión completada · evidencia local</p>
        <h2 id="summary-title">Tu recorrido por {{ summary.patternName }}</h2>
        <p class="summary-concept">{{ summary.patternConcept }}</p>
      </div>
      <div class="summary-seal" aria-hidden="true">
        <span class="seal-ring"></span>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="9" />
          <polyline points="8 12.5 11 15.5 16.5 9.5" />
        </svg>
      </div>
    </header>

    <section v-if="mainDoubleTraceRows.length" class="summary-panel" aria-labelledby="summary-double-trace-title">
      <header class="summary-panel-head">
        <div>
          <span class="summary-kicker">Doble Trazo · ejercicio principal</span>
          <h3 id="summary-double-trace-title">{{ summary.mainExercise?.title ?? "Comparación inicial" }}</h3>
        </div>
      </header>
      <DoubleTrace :rows="mainDoubleTraceRows" compact />
      <p v-if="summary.prediction" class="summary-prediction-reasoning" data-testid="summary-main-explanation">
        Tu razonamiento inicial: {{ summary.prediction.explanation }}
      </p>
    </section>

    <div class="summary-grid">
      <section class="summary-panel hypotheses-panel" aria-labelledby="summary-hypotheses-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Lectura de la evidencia</span>
            <h3 id="summary-hypotheses-title">Hipótesis del patrón</h3>
          </div>
          <span class="summary-count">{{ summary.hypotheses.length }}</span>
        </header>
        <ul class="summary-hypothesis-list" role="list">
          <li v-for="hypothesis in summary.hypotheses" :key="hypothesis.id">
            <div>
              <code>{{ hypothesis.id }}</code>
              <strong>{{ hypothesis.title }}</strong>
            </div>
            <EvidenceChip
              :tone="hypothesisTone(hypothesis.status)"
              :label="evidenceStatusLabel(hypothesis.status)"
            />
          </li>
        </ul>
        <p class="summary-group-text">
          <span>Apoyadas: {{ summary.supported.join(", ") || "—" }}</span>
          <span>Contradichas: {{ summary.contradicted.join(", ") || "—" }}</span>
          <span>Sin resolver: {{ summary.unresolved.join(", ") || "—" }}</span>
        </p>
      </section>

      <section class="summary-panel transfer-panel" aria-labelledby="summary-transfer-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Observación puntual</span>
            <h3 id="summary-transfer-title">Transferencia</h3>
          </div>
          <EvidenceChip :tone="transferTone" :label="transferStatusLabel" />
        </header>
        <p class="transfer-name">{{ summary.transfer?.title ?? "Sin transferencia registrada" }}</p>
        <p v-if="summary.transfer?.prediction" class="transfer-prediction" data-testid="summary-transfer-prediction">
          Predijiste: {{ summary.transfer.prediction.expectedOutput }}
        </p>
        <p v-if="summary.transfer?.prediction" class="transfer-explanation" data-testid="summary-transfer-explanation">
          Tu razonamiento: {{ summary.transfer.prediction.explanation }}
        </p>
        <DoubleTrace
          v-if="transferDoubleTraceRows.length"
          :rows="transferDoubleTraceRows"
          title="Predicción de transferencia y ejecución real"
          subtitle="La comparación muestra lo registrado en esta variante."
          compact
        />
        <p v-else-if="summary.transfer?.prediction" class="transfer-evidence" data-testid="summary-transfer-not-run">
          La predicción quedó registrada, pero no hay una ejecución de transferencia para comparar.
        </p>
        <p v-if="summary.transfer?.evidenceNote" class="transfer-evidence" data-testid="summary-transfer-evidence">
          {{ summary.transfer.evidenceNote }}
        </p>
        <p v-else class="transfer-evidence" data-testid="summary-transfer-evidence">
          No hay una observación de transferencia registrada en esta sesión.
        </p>
      </section>

      <section class="summary-panel observations-panel" aria-labelledby="summary-observations-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Qué se registró</span>
            <h3 id="summary-observations-title">Observaciones</h3>
          </div>
        </header>
        <ul v-if="summary.observations.length" class="summary-list" role="list">
          <li v-for="(observation, index) in summary.observations" :key="index">{{ observation }}</li>
        </ul>
        <p v-else class="summary-empty-note">Sin observaciones registradas todavía.</p>
      </section>

      <section class="summary-panel inferences-panel" aria-labelledby="summary-inferences-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Qué permite decir</span>
            <h3 id="summary-inferences-title">Inferencias limitadas</h3>
          </div>
        </header>
        <ul class="summary-list" role="list">
          <li v-for="(inference, index) in summary.inferences" :key="index">{{ inference }}</li>
        </ul>
      </section>

      <section v-if="summary.microtests.length" class="summary-panel microtests-panel" aria-labelledby="summary-microtests-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Contraste</span>
            <h3 id="summary-microtests-title">Micropruebas respondidas</h3>
          </div>
          <span class="summary-count is-reality">{{ summary.microtests.length }}</span>
        </header>
        <ol class="summary-microtest-list" role="list">
          <li v-for="microtest in summary.microtests" :key="microtest.id">
            <div class="microtest-meta">
              <code>{{ microtest.id }}</code>
              <span>{{ microtest.objective }}</span>
            </div>
            <div class="microtest-answer">
              <span class="microtest-label is-prediction">Tu respuesta</span>
              <code class="is-prediction">{{ microtest.response }}</code>
              <span class="microtest-label is-reality">Resultado real</span>
              <code class="is-reality">{{ microtest.observedOutput || "(sin salida)" }}</code>
            </div>
          </li>
        </ol>
      </section>

      <section class="summary-panel limitations-panel" aria-labelledby="summary-limits-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Alcance</span>
            <h3 id="summary-limits-title">Límites de esta lectura</h3>
          </div>
        </header>
        <ul class="summary-list is-limits" role="list">
          <li v-for="(limitation, index) in summary.limitations" :key="index">{{ limitation }}</li>
        </ul>
      </section>
    </div>

    <footer class="summary-actions">
      <button type="button" class="btn btn-primary btn-lg" data-testid="export-session" @click="exportSession">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Exportar sesión (JSON)
      </button>
      <button type="button" class="btn btn-secondary btn-lg" @click="emit('restart')">Repetir patrón</button>
      <button type="button" class="btn btn-ghost btn-lg" @click="emit('back')">Elegir otro patrón</button>
      <p class="summary-fineprint">
        El archivo contiene solo el estado del instrumento y las observaciones de esta sesión.
        No incluye nombres, correos ni otros datos personales.
      </p>
    </footer>
  </section>
</template>

<style scoped>
.session-summary {
  display: grid;
  gap: var(--sp-6);
  min-width: 0;
}

.summary-hero {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-6);
  padding: clamp(1.25rem, 3vw, 2rem);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  background: var(--surface);
}

.summary-hero-copy {
  min-width: 0;
}

.summary-hero h2 {
  margin: var(--sp-1) 0 0;
  font-size: clamp(1.6rem, 3.2vw, 2.5rem);
  max-width: 32ch;
  color: var(--ink);
}

.summary-concept {
  max-width: 46rem;
  margin: var(--sp-2) 0 0;
  color: var(--ink-2);
}

.summary-seal {
  position: relative;
  flex: 0 0 76px;
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  border: 1.5px solid var(--color-realidad);
  border-radius: 50%;
  background: var(--color-realidad-wash);
  color: var(--color-realidad);
}

.seal-ring {
  position: absolute;
  inset: 6px;
  border: 1px dashed var(--color-realidad);
  border-radius: 50%;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-4);
}

.summary-panel {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--surface);
  min-width: 0;
}

.summary-panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-bottom: var(--sp-3);
}

.summary-panel-head h3 {
  margin: var(--sp-1) 0 0;
  font-size: var(--fs-16);
  color: var(--ink);
}

.summary-kicker {
  display: block;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.summary-count {
  display: inline-flex;
  align-items: center;
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  border: 1px solid var(--rule-strong);
  background: var(--paper-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
}

.summary-count.is-reality {
  background: var(--color-realidad-wash);
  border-color: var(--color-realidad);
  color: var(--color-realidad);
}

.summary-hypothesis-list,
.summary-list,
.summary-microtest-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--sp-2);
}

.summary-hypothesis-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-3);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  background: var(--paper-2);
}

.summary-hypothesis-list li > div {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.summary-hypothesis-list code {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.summary-hypothesis-list strong {
  font-size: var(--fs-14);
  font-weight: 500;
  color: var(--ink);
}

.summary-group-text {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin: var(--sp-3) 0 0;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
}

.summary-group-text span {
  padding: var(--sp-1) var(--sp-2);
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  background: var(--paper-2);
}

.summary-list li {
  padding-left: var(--sp-4);
  position: relative;
  font-size: var(--fs-14);
  line-height: 1.55;
  color: var(--ink-2);
}

.summary-list li::before {
  content: "—";
  position: absolute;
  left: 0;
  color: var(--ink-3);
  font-family: var(--font-code);
}

.summary-list.is-limits li {
  color: var(--ink-2);
}

.summary-empty-note {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  font-style: italic;
}

.transfer-name {
  margin: 0 0 var(--sp-2);
  font-size: var(--fs-15);
  font-weight: 600;
  color: var(--ink);
}

.transfer-evidence {
  margin: 0;
  font-size: var(--fs-14);
  line-height: 1.55;
  color: var(--ink);
  padding: var(--sp-3);
  border-left: 3px solid var(--color-prediccion);
  background: var(--color-prediccion-wash);
  border-radius: var(--r-1);
}

.summary-prediction-reasoning,
.transfer-prediction,
.transfer-explanation {
  margin: 0 0 var(--sp-2);
  color: var(--ink-2);
  font-size: var(--fs-14);
  line-height: 1.55;
}

.transfer-explanation {
  padding: var(--sp-3);
  border-left: 3px solid var(--color-prediccion);
  background: var(--color-prediccion-wash);
  border-radius: var(--r-1);
}

.microtests-panel {
  grid-column: 1 / -1;
}

.summary-microtest-list li {
  border: 1px solid var(--rule);
  border-radius: var(--r-1);
  padding: var(--sp-3);
  background: var(--paper-2);
}

.microtest-meta {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
  flex-wrap: wrap;
  margin-bottom: var(--sp-2);
}

.microtest-meta code {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--color-prediccion);
}

.microtest-meta span {
  font-size: var(--fs-14);
  color: var(--ink);
}

.microtest-answer {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr);
  gap: var(--sp-2);
  align-items: center;
}

.microtest-label {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.microtest-label.is-prediction {
  color: var(--color-prediccion);
}

.microtest-label.is-reality {
  color: var(--color-realidad);
}

.microtest-answer code {
  font-family: var(--font-code);
  font-size: var(--fs-14);
  color: var(--ink);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  white-space: pre-wrap;
  word-break: break-word;
}

.microtest-answer code.is-prediction {
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
}

.microtest-answer code.is-reality {
  background: var(--color-realidad-wash);
  border: 1px solid var(--color-realidad);
}

.summary-actions {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
  padding-top: var(--sp-2);
}

.summary-fineprint {
  flex: 1 1 18rem;
  margin: 0;
  font-size: var(--fs-12);
  color: var(--ink-2);
  line-height: 1.5;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
  .microtests-panel {
    grid-column: auto;
  }
}

@media (max-width: 640px) {
  .summary-hero {
    flex-direction: column-reverse;
  }
  .summary-seal {
    width: 60px;
    height: 60px;
    flex-basis: 60px;
  }
  .microtest-answer {
    grid-template-columns: 1fr;
  }
  .summary-actions .btn {
    width: 100%;
  }
}
</style>
