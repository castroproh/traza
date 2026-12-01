<script setup lang="ts">
import type { SessionSummary } from "../domain/pact/summary";
import { evidenceStatusLabel } from "../domain/pact/summary";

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

function hypothesisTone(status: string): string {
  if (status === "supported") return "badge-support";
  if (status === "contradicted") return "badge-contradict";
  return "badge-insufficient";
}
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
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="12" cy="12" r="9" />
          <polyline points="8 12.5 11 15.5 16.5 9.5" />
        </svg>
      </div>
    </header>

    <div class="summary-grid">
      <section class="summary-panel hypotheses-panel" aria-labelledby="summary-hypotheses-title">
        <header class="summary-panel-head">
          <div>
            <span class="summary-kicker">Lectura de la evidencia</span>
            <h3 id="summary-hypotheses-title">Hipótesis del patrón</h3>
          </div>
          <span class="badge badge-neutral">{{ summary.hypotheses.length }}</span>
        </header>
        <ul class="summary-hypothesis-list" role="list">
          <li v-for="hypothesis in summary.hypotheses" :key="hypothesis.id">
            <div>
              <code>{{ hypothesis.id }}</code>
              <strong>{{ hypothesis.title }}</strong>
            </div>
            <span class="badge" :class="hypothesisTone(hypothesis.status)">
              {{ evidenceStatusLabel(hypothesis.status) }}
            </span>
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
          <span class="badge" :class="summary.transfer?.analysis?.allMatch ? 'badge-support' : 'badge-warning'">
            {{ summary.transfer?.analysis?.allMatch ? "coincidió" : "no coincidió" }}
          </span>
        </header>
        <p class="transfer-name">{{ summary.transfer?.title ?? "Sin transferencia registrada" }}</p>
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
        <ul class="summary-list" role="list">
          <li v-for="(observation, index) in summary.observations" :key="index">{{ observation }}</li>
        </ul>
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
          <span class="badge badge-brand">{{ summary.microtests.length }}</span>
        </header>
        <ol class="summary-microtest-list" role="list">
          <li v-for="microtest in summary.microtests" :key="microtest.id">
            <div class="microtest-meta">
              <code>{{ microtest.id }}</code>
              <span>{{ microtest.objective }}</span>
            </div>
            <div class="microtest-answer">
              <span class="microtest-label">Tu respuesta</span>
              <code>{{ microtest.response }}</code>
              <span class="microtest-label">Resultado real</span>
              <code>{{ microtest.observedOutput || "(sin salida)" }}</code>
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
  gap: var(--space-5);
  min-width: 0;
}
.summary-hero {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-5);
  padding: clamp(1.4rem, 3vw, 2.4rem);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background:
    radial-gradient(600px 240px at 85% -20%, rgba(61, 220, 151, 0.12), transparent 65%),
    linear-gradient(120deg, rgba(255, 255, 255, 0.035), transparent 50%);
}
.summary-hero::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(240, 237, 230, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(240, 237, 230, 0.035) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: linear-gradient(90deg, transparent 35%, black);
}
.summary-hero-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}
.summary-hero h2 {
  margin: 0.45rem 0 0;
  font-size: clamp(1.8rem, 3.4vw, 2.9rem);
  max-width: 32ch;
}
.summary-concept {
  max-width: 46rem;
  margin: 0.6rem 0 0;
  color: var(--color-ink-soft);
}
.summary-status-line,
.summary-group-text {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 1rem;
  margin-top: var(--space-4);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
}
.summary-status-line span,
.summary-group-text span {
  padding: 0.28rem 0.48rem;
  border: 1px solid var(--color-line);
  border-radius: 2px;
  background: rgba(0, 0, 0, 0.2);
}
.summary-seal {
  position: relative;
  z-index: 1;
  flex: 0 0 86px;
  width: 86px;
  height: 86px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(61, 220, 151, 0.4);
  border-radius: 50%;
  color: var(--color-success);
}
.seal-ring {
  position: absolute;
  inset: 7px;
  border: 1px dashed rgba(61, 220, 151, 0.35);
  border-radius: 50%;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}
.summary-panel {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
  background: rgba(255, 255, 255, 0.014);
  min-width: 0;
}
.summary-panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}
.summary-panel-head h3 {
  margin: 0.22rem 0 0;
  font-size: var(--text-base);
}
.summary-kicker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.summary-hypothesis-list,
.summary-list,
.summary-microtest-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-2);
}
.summary-hypothesis-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
}
.summary-hypothesis-list li > div {
  display: grid;
  gap: 0.12rem;
  min-width: 0;
}
.summary-hypothesis-list code {
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.summary-hypothesis-list strong {
  font-size: var(--text-xs);
  font-weight: var(--font-weight-medium);
  color: var(--color-ink-soft);
}
.summary-group-text {
  margin-top: var(--space-3);
}
.summary-list li {
  padding-left: 0.9rem;
  position: relative;
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}
.summary-list li::before {
  content: "—";
  position: absolute;
  left: 0;
  color: var(--color-muted-light);
  font-family: var(--font-mono);
}
.summary-list.is-limits li {
  color: var(--color-muted);
}
.transfer-name {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
}
.transfer-evidence {
  margin: 0;
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
  padding: var(--space-3);
  border-left: 2px solid var(--color-pattern-functions);
  background: rgba(210, 155, 255, 0.04);
}
.microtests-panel {
  grid-column: 1 / -1;
}
.summary-microtest-list li {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  padding: 0.65rem;
}
.microtest-meta {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin-bottom: var(--space-2);
}
.microtest-meta code {
  font-size: var(--text-xs);
  color: var(--color-brand-light);
}
.microtest-meta span {
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
}
.microtest-answer {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr);
  gap: var(--space-2);
  align-items: baseline;
}
.microtest-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.microtest-answer code {
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
  white-space: pre-wrap;
  word-break: break-word;
}
.summary-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding-top: var(--space-2);
}
.summary-fineprint {
  flex: 1 1 18rem;
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-normal);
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
    width: 64px;
    height: 64px;
    flex-basis: 64px;
  }
  .microtest-answer {
    grid-template-columns: 1fr;
  }
  .summary-actions .btn {
    width: 100%;
  }
}
</style>
