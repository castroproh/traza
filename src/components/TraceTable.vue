<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { sourceLine } from "../domain/exercises";
import {
  buildRows,
  conditionBranchLabel,
  globalColumns,
  variableColumns,
} from "../domain/rows";
import type { TraceRow } from "../domain/rows";
import type { TraceCondition, TraceSnapshot } from "../domain/types";

const props = defineProps<{ snapshots: readonly TraceSnapshot[]; code: string }>();

const emit = defineEmits<{
  (e: "stepChange", payload: { sequence: number; line: number; row: TraceRow | null }): void;
}>();

const columns = computed(() => variableColumns(props.snapshots));
const globalVars = computed(() => globalColumns(props.snapshots));
const rows = computed(() => buildRows(props.snapshots, columns.value));

const selected = ref(0);
const progressive = ref(false);

watch(
  () => props.snapshots,
  () => {
    selected.value = 0;
    progressive.value = false;
  },
  { immediate: true },
);

const lastSequence = computed(() => Math.max(0, rows.value.length - 1));
const currentSequence = computed(() => Math.min(Math.max(selected.value, 0), lastSequence.value));
const currentRow = computed(() => rows.value[currentSequence.value] ?? null);

watch(
  currentRow,
  (row) => {
    emit("stepChange", {
      sequence: currentSequence.value,
      line: row?.line ?? 0,
      row,
    });
  },
  { immediate: true },
);
const visibleRows = computed(() =>
  progressive.value ? rows.value.filter((row) => row.sequence <= currentSequence.value) : rows.value,
);

const conditions = computed(() => {
  const seen = new Set<string>();
  const found: Array<{ row: TraceRow; condition: TraceCondition }> = [];
  for (const row of rows.value) {
    if (!row.condition) continue;
    if (seen.has(row.condition.id)) continue;
    seen.add(row.condition.id);
    found.push({ row, condition: row.condition });
  }
  return found;
});

const functionReturns = computed(() =>
  rows.value.filter((row) => row.event === "return" && row.scope === "function" && row.returnValue !== undefined),
);

const globalStates = computed(() =>
  rows.value.filter((row) => row.globals && Object.keys(row.globals).length > 0),
);

function instruction(line: number): string {
  return line === 0 ? "" : sourceLine(props.code, line).trim();
}

function selectRow(sequence: number): void {
  selected.value = sequence;
}

function selectByLine(line: number): void {
  if (line <= 0) return;
  const index = rows.value.findIndex((row) => row.line === line);
  if (index >= 0) selected.value = index;
}

defineExpose({ selectByLine });

function previous(): void {
  selected.value = Math.max(0, currentSequence.value - 1);
}

function next(): void {
  selected.value = Math.min(lastSequence.value, currentSequence.value + 1);
}

function reset(): void {
  selected.value = 0;
}

function showAll(): void {
  progressive.value = false;
  selected.value = lastSequence.value;
}

function branchLabel(condition: TraceCondition): string {
  return conditionBranchLabel(condition);
}

function notExecutedLabel(condition: TraceCondition): string {
  return condition.notExecuted === "then" ? "no se ejecutó el if" : "no se ejecutó el else";
}

function getEventLabel(row: TraceRow): string {
  return row.frameLabel;
}

function getShortEventLabel(row: TraceRow): string {
  switch (row.event) {
    case "call":
      return "inicio";
    case "line":
      return "línea";
    case "return":
      return "fin";
    case "exception":
      return "error";
  }
}
</script>

<template>
  <div class="trace-table" role="region" aria-label="Seguimiento de ejecución paso a paso">
    <header class="trace-header">
      <div class="trace-title">
        <span class="trace-led" aria-hidden="true"></span>
        <div>
          <h3>Ejecución paso a paso</h3>
          <p class="trace-subtitle">Eventos reales registrados por <code>sys.settrace()</code></p>
        </div>
        <span class="badge badge-neutral">{{ rows.length }} pasos</span>
      </div>

      <div class="replay-controls" role="group" aria-label="Controles de reproducción">
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          data-testid="trace-reset"
          aria-label="Reiniciar al inicio"
          @click="reset"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span class="control-label">Inicio</span>
        </button>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :disabled="currentSequence === 0"
          aria-label="Paso anterior"
          @click="previous"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="19 20 9 12 19 4" />
            <line x1="5" y1="12" x2="17" y2="12" />
          </svg>
        </button>
        <span class="trace-position" data-testid="trace-position" aria-live="polite">
          Paso {{ currentSequence + 1 }} de {{ rows.length }}
        </span>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          data-testid="trace-next"
          :disabled="currentSequence >= lastSequence"
          aria-label="Paso siguiente"
          @click="next"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="5 4 15 12 5 20" />
            <line x1="19" y1="12" x2="7" y2="12" />
          </svg>
        </button>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          data-testid="trace-show-all"
          aria-label="Ver toda la ejecución"
          @click="showAll"
        >
          <span class="control-label">Ver todo</span>
        </button>
      </div>

      <label class="progressive-toggle">
        <span class="toggle-switch">
          <input v-model="progressive" type="checkbox" />
          <span class="toggle-slider" aria-hidden="true"></span>
        </span>
        <span class="toggle-label">Ocultar pasos futuros</span>
      </label>
    </header>

    <div class="trace-strips">
      <article v-for="{ row, condition } in conditions" :key="condition.id" class="trace-signal" data-testid="trace-condition">
        <header>
          <span class="signal-kicker">Condición · línea {{ condition.line }}</span>
          <span class="signal-result" :data-result="condition.result">{{ condition.result ? "True" : "False" }}</span>
        </header>
        <code class="signal-expression">{{ condition.expression }}</code>
        <p class="signal-branch">
          Se ejecutó <strong>{{ branchLabel(condition) }}</strong>
          <span v-if="condition.notExecuted"> · {{ notExecutedLabel(condition) }}</span>
        </p>
        <p class="signal-step">Paso {{ row.sequence + 1 }} del recorrido</p>
      </article>

      <article v-for="row in functionReturns" :key="`ret-${row.sequence}`" class="trace-return" data-testid="trace-return">
        <span class="signal-kicker">Valor devuelto · {{ row.frame }}()</span>
        <code>return → {{ row.returnValue }}</code>
        <span class="signal-step">Paso {{ row.sequence + 1 }}</span>
      </article>

      <article v-for="row in globalStates" :key="`glob-${row.sequence}`" class="trace-globals" data-testid="trace-globals">
        <span class="signal-kicker">Variables globales · paso {{ row.sequence + 1 }}</span>
        <code>{{ Object.entries(row.globals ?? {}).map(([name, value]) => `${name} = ${value}`).join(" · ") }}</code>
      </article>

      <article v-if="globalVars.length && !globalStates.length" class="trace-globals" data-testid="trace-globals">
        <span class="signal-kicker">Variables globales</span>
        <code>{{ globalVars.join(" · ") }}</code>
      </article>
    </div>

    <section v-if="currentRow" class="current-step-detail" data-testid="trace-current">
      <div class="step-marker" :data-event="currentRow.event" aria-hidden="true"></div>
      <div class="step-content">
        <header class="step-header">
          <div>
            <span class="step-kicker">{{ getShortEventLabel(currentRow) }} · paso {{ currentSequence + 1 }}</span>
            <h4>{{ getEventLabel(currentRow) }}</h4>
          </div>
          <div class="step-meta">
            <span class="step-frame"><code>{{ currentRow.frame }}</code></span>
            <span v-if="currentRow.depth !== undefined" class="step-chip">profundidad {{ currentRow.depth }}</span>
            <span v-if="currentRow.callId" class="step-chip">llamada #{{ currentRow.callId }}</span>
            <span v-if="currentRow.iteration !== undefined" class="step-chip">iteración {{ currentRow.iteration }}</span>
          </div>
        </header>

        <div class="step-details">
          <p v-if="currentRow.line > 0" class="step-line">
            <span class="detail-label">Línea {{ currentRow.line }}</span>
            <code>{{ instruction(currentRow.line) }}</code>
          </p>
          <p v-if="currentRow.condition" class="step-condition">
            <span class="detail-label">Condición</span>
            <code>{{ currentRow.condition.expression }}</code>
            <strong>{{ currentRow.condition.result ? "True" : "False" }}</strong>
            <span>· {{ branchLabel(currentRow.condition) }}</span>
            <span v-if="currentRow.condition.notExecuted" class="muted">· {{ notExecutedLabel(currentRow.condition) }}</span>
          </p>
          <p v-if="currentRow.returnValue !== undefined" class="step-return">
            <span class="detail-label">Valor devuelto</span>
            <code>{{ currentRow.returnValue }}</code>
          </p>
          <p v-if="currentRow.globals" class="step-globals">
            <span class="detail-label">Globales</span>
            <code>{{ Object.entries(currentRow.globals).map(([name, value]) => `${name} = ${value}`).join(", ") }}</code>
          </p>
          <p v-if="currentRow.detail" class="step-error">
            <span class="detail-label">Detalle</span>
            <code>{{ currentRow.detail }}</code>
          </p>
        </div>
      </div>
    </section>

    <p class="table-scroll-hint" aria-hidden="true">Desliza la tabla para ver todas las columnas →</p>
    <div class="table-container" tabindex="0" role="region" aria-label="Tabla de seguimiento de ejecución">
      <table class="trace" :data-testid="`trace-table`">
        <caption class="sr-only">
          Seguimiento de la ejecución: cada fila es un paso real que registró Python.
        </caption>
        <thead>
          <tr>
            <th scope="col" class="col-step">Paso</th>
            <th scope="col" class="col-event">Evento</th>
            <th scope="col" class="col-frame">Marco</th>
            <th scope="col" class="col-line">Línea</th>
            <th scope="col" class="col-instruction">Instrucción observada</th>
            <th v-for="name in columns" :key="name" scope="col" class="col-var">
              <code>{{ name }}</code>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in visibleRows"
            :key="row.sequence"
            :class="[`event-${row.event}`, { current: row.sequence === currentSequence }]"
            :data-testid="`trace-row-${row.sequence}`"
            :aria-selected="row.sequence === currentSequence"
            tabindex="0"
            @click="selectRow(row.sequence)"
            @keydown.enter="selectRow(row.sequence)"
            @keydown.space.prevent="selectRow(row.sequence)"
          >
            <td class="col-step"><span class="step-number">{{ String(row.sequence + 1).padStart(2, "0") }}</span></td>
            <td class="col-event">
              <span class="event-dot" :data-event="row.event" aria-hidden="true"></span>
              <span class="event-label">{{ getEventLabel(row) }}</span>
            </td>
            <td class="col-frame">
              <code class="frame-name">{{ row.frame }}</code>
              <span v-if="row.depth !== undefined" class="frame-chip">d{{ row.depth }}</span>
              <span v-if="row.callId" class="frame-chip">#{{ row.callId }}</span>
            </td>
            <td class="col-line">{{ row.line === 0 ? "—" : row.line }}</td>
            <td class="col-instruction">
              <code v-if="row.line > 0">{{ instruction(row.line) }}</code>
              <span v-if="row.condition" class="row-note condition">
                {{ row.condition.expression }} → {{ row.condition.result ? "True" : "False" }} · {{ branchLabel(row.condition) }}
                <template v-if="row.condition.notExecuted"> · {{ notExecutedLabel(row.condition) }}</template>
              </span>
              <span v-if="row.returnValue !== undefined" class="row-note return">return → <code>{{ row.returnValue }}</code></span>
              <span v-if="row.globals" class="row-note globals">globales: {{ Object.entries(row.globals).map(([name, value]) => `${name} = ${value}`).join(", ") }}</span>
              <span v-if="row.detail" class="row-note error">{{ row.detail }}</span>
            </td>
            <td v-for="name in columns" :key="name" class="col-var" :class="{ changed: row.cells[name]?.changed }">
              <span class="var-before" v-if="row.cells[name]?.before !== row.cells[name]?.after">{{ row.cells[name]?.before }}</span>
              <span class="var-after">{{ row.cells[name]?.after || row.cells[name]?.before }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="jump-selector">
      <label for="trace-jump" class="jump-label">Ir a un paso</label>
      <select
        id="trace-jump"
        data-testid="trace-select"
        :value="currentSequence"
        class="jump-select"
        aria-label="Seleccionar paso de ejecución"
        @change="selectRow(Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="row in rows" :key="row.sequence" :value="row.sequence">
          {{ String(row.sequence + 1).padStart(2, "0") }} · {{ row.frameLabel }} · línea {{ row.line === 0 ? "—" : row.line }}
        </option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.trace-table {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.trace-header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}
.trace-title {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}
.trace-led {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-signal);
  box-shadow: 0 0 14px rgba(237, 61, 74, 0.8);
  animation: pulse 2s ease-in-out infinite;
}
.trace-title h3 {
  margin: 0;
  font-size: var(--text-base);
}
.trace-subtitle {
  margin: 0.12rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.trace-subtitle code {
  font-size: 0.9em;
}
.replay-controls {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-left: auto;
}
.trace-position {
  min-width: 7.6rem;
  text-align: center;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
  font-variant-numeric: tabular-nums;
}
.control-label {
  font-size: var(--text-xs);
}
.progressive-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.toggle-switch {
  position: relative;
  width: 38px;
  height: 20px;
  flex-shrink: 0;
}
.toggle-switch input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.toggle-slider {
  position: absolute;
  inset: 0;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-deep);
  transition: all var(--transition-fast);
}
.toggle-slider::before {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--color-muted);
  transition: all var(--transition-fast);
}
.toggle-switch input:checked + .toggle-slider {
  background: rgba(237, 61, 74, 0.18);
  border-color: var(--color-signal-line);
}
.toggle-switch input:checked + .toggle-slider::before {
  transform: translateX(18px);
  background: var(--color-signal-light);
}

.trace-strips {
  display: grid;
  gap: var(--space-2);
}
.trace-strips:empty {
  display: none;
}
.trace-signal,
.trace-return,
.trace-globals {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding: 0.62rem 0.8rem;
  border: 1px solid var(--color-line);
  border-left: 2px solid var(--color-pattern-conditionals);
  border-radius: var(--radius-sm);
  background: rgba(255, 181, 71, 0.035);
  font-size: var(--text-xs);
}
.trace-return {
  border-left-color: var(--color-pattern-functions);
  background: rgba(210, 155, 255, 0.04);
}
.trace-globals {
  border-left-color: var(--color-line-strong);
  background: rgba(240, 237, 230, 0.025);
}
.replay-controls button {
  min-height: 32px;
  min-width: 32px;
}
.signal-kicker {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}
.signal-result {
  font-family: var(--font-mono);
  font-weight: var(--font-weight-semibold);
  color: var(--color-success);
}
.signal-result[data-result="false"] {
  color: var(--color-signal-light);
}
.signal-expression {
  font-size: 0.72rem;
  color: var(--color-ink);
}
.signal-branch {
  margin: 0;
  color: var(--color-ink-soft);
}
.signal-branch strong {
  color: var(--color-pattern-conditionals);
}
.signal-step {
  margin: 0 0 0 auto;
  color: var(--color-muted-light);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  white-space: nowrap;
}
.trace-return code,
.trace-globals code {
  font-size: 0.8rem;
  color: var(--color-ink);
}

.current-step-detail {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.03), transparent 48%);
}
.step-marker {
  flex: 0 0 2px;
  border-radius: 2px;
  background: var(--color-pattern-range);
}
.step-marker[data-event="return"] {
  background: var(--color-pattern-functions);
}
.step-marker[data-event="exception"] {
  background: var(--color-signal);
}
.step-content {
  flex: 1;
  min-width: 0;
}
.step-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-bottom: var(--space-3);
}
.step-kicker {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.step-header h4 {
  margin: 0.2rem 0 0;
  font-size: var(--text-sm);
}
.step-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.step-frame code {
  font-size: var(--text-xs);
  color: var(--color-brand-light);
}
.step-chip {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
  border: 1px solid var(--color-line);
  border-radius: 2px;
  padding: 0.15rem 0.34rem;
  white-space: nowrap;
}
.step-details {
  display: grid;
  gap: var(--space-2);
}
.step-details p {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
}
.detail-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted-light);
  min-width: 4.6rem;
}
.step-details code {
  background: rgba(240, 237, 230, 0.04);
  border-radius: 2px;
  padding: 0.12em 0.34em;
  font-size: 0.78rem;
}
.step-condition strong {
  color: var(--color-pattern-conditionals);
}
.step-return code {
  color: var(--color-pattern-functions);
}
.step-error code {
  color: var(--color-signal-light);
}

.table-container {
  overflow: auto;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: var(--color-bg-deep);
}
.table-scroll-hint {
  display: none;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.trace {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-xs);
  min-width: 760px;
}
.trace th,
.trace td {
  padding: 0.48rem 0.65rem;
  text-align: left;
  border-bottom: 1px solid rgba(240, 237, 230, 0.055);
  vertical-align: top;
}
.trace thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #0a0b0f;
  font-family: var(--font-mono);
  font-weight: var(--font-weight-medium);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.trace tbody tr {
  cursor: pointer;
  transition: background var(--transition-fast);
}
.trace tbody tr:hover {
  background: rgba(240, 237, 230, 0.025);
}
.trace tbody tr.current {
  background: rgba(237, 61, 74, 0.06);
  box-shadow: inset 2px 0 0 var(--color-signal);
}
.trace tbody tr:last-child td {
  border-bottom: 0;
}
.col-step {
  width: 54px;
}
.col-event {
  width: 168px;
}
.col-frame {
  width: 120px;
}
.col-line {
  width: 52px;
}
.col-instruction {
  min-width: 220px;
}
.col-var {
  min-width: 74px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
}
.step-number {
  font-family: var(--font-mono);
  color: var(--color-muted);
  font-size: 0.78rem;
}
.event-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 0.4rem;
  background: var(--color-pattern-range);
  vertical-align: middle;
}
.event-dot[data-event="return"] {
  background: var(--color-pattern-functions);
}
.event-dot[data-event="exception"] {
  background: var(--color-signal);
}
.event-label {
  font-size: 0.75rem;
  color: var(--color-ink-soft);
}
.frame-name {
  color: var(--color-ink);
  font-size: 0.75rem;
}
.frame-chip {
  display: inline-block;
  margin-left: 0.2rem;
  padding: 0.08rem 0.3rem;
  border: 1px solid var(--color-line);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-muted);
}
.col-instruction > code {
  color: var(--color-ink-soft);
  font-size: 0.78rem;
}
.row-note {
  display: block;
  margin-top: 0.22rem;
  font-size: 0.75rem;
  line-height: 1.5;
}
.row-note.condition {
  color: var(--color-pattern-conditionals);
}
.row-note.return {
  color: var(--color-pattern-functions);
}
.row-note.globals {
  color: var(--color-muted);
}
.row-note.error {
  color: var(--color-signal-light);
}
.var-before {
  display: block;
  color: var(--color-muted-light);
  text-decoration: line-through;
  text-decoration-color: rgba(240, 237, 230, 0.2);
  font-size: 0.75rem;
}
.var-after {
  color: var(--color-ink-soft);
  font-size: 0.78rem;
}
.col-var.changed .var-after {
  color: var(--color-brand-light);
  font-weight: var(--font-weight-semibold);
}

.jump-selector {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}
.jump-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.jump-select {
  flex: 1;
  min-width: 160px;
  max-width: 420px;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  background: var(--color-bg-elevated);
  color: var(--color-ink-soft);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
.jump-select:focus {
  border-color: var(--color-brand);
  outline: none;
}

@media (max-width: 760px) {
  .table-scroll-hint {
    display: block;
  }
  .trace-header {
    align-items: stretch;
  }
  .replay-controls {
    margin-left: 0;
    flex-wrap: wrap;
    justify-content: center;
  }
  .control-label {
    display: none;
  }
  .current-step-detail {
    padding: var(--space-3);
  }
  .step-header {
    flex-direction: column;
  }
}
</style>
