<script setup lang="ts">
import { computed } from "vue";

export type DoubleTraceRowStatus = "match" | "divergence" | "unpredicted" | "error";

export interface DoubleTraceRow {
  label: string;
  expected?: string | null;
  observed: string;
  matches: boolean;
  status?: DoubleTraceRowStatus;
  hasPrediction?: boolean;
  executionError?: boolean;
  note?: string;
  line?: number;
}

const props = withDefaults(
  defineProps<{
    rows: readonly DoubleTraceRow[];
    title?: string;
    subtitle?: string;
    compact?: boolean;
    divergenceLine?: number;
    hasExecutionError?: boolean;
  }>(),
  {
    title: "",
    subtitle: "",
    compact: false,
    divergenceLine: undefined,
    hasExecutionError: false,
  },
);

const emit = defineEmits<{
  navigateLine: [line: number];
}>();

interface ResolvedRow {
  row: DoubleTraceRow;
  status: DoubleTraceRowStatus;
  expectedText: string | null;
  observedText: string;
  glyph: string;
  statusLabel: string;
  line?: number;
}

function hasText(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function resolveStatus(row: DoubleTraceRow): DoubleTraceRowStatus {
  if (row.status) return row.status;
  if (row.executionError || props.hasExecutionError) return "error";
  if (row.hasPrediction === false || !hasText(row.expected)) return "unpredicted";
  return row.matches ? "match" : "divergence";
}

function statusMeta(status: DoubleTraceRowStatus): { glyph: string; label: string } {
  switch (status) {
    case "match":
      return { glyph: "✓", label: "Coinciden" };
    case "divergence":
      return { glyph: "≠", label: "Divergencia" };
    case "unpredicted":
      return { glyph: "—", label: "Sin predicción" };
    case "error":
      return { glyph: "!", label: "Error de ejecución" };
  }
}

const resolvedRows = computed<ResolvedRow[]>(() =>
  props.rows.map((row) => {
    const status = resolveStatus(row);
    const meta = statusMeta(status);
    return {
      row,
      status,
      expectedText: status === "unpredicted" || !hasText(row.expected) ? null : row.expected,
      observedText: hasText(row.observed) ? row.observed : "(sin salida)",
      glyph: meta.glyph,
      statusLabel: meta.label,
      line: row.line ?? (status === "divergence" ? props.divergenceLine : undefined),
    };
  }),
);

const hasAnyDivergence = computed(() =>
  resolvedRows.value.some((item) => item.status === "divergence"),
);
</script>

<template>
  <section
    class="double-trace"
    :class="{ 'is-compact': compact, 'has-error': hasExecutionError }"
    aria-label="Comparación Doble Trazo entre predicción y ejecución real"
  >
    <header v-if="title || subtitle || (divergenceLine && hasAnyDivergence)" class="dt-header">
      <div class="dt-heading">
        <h4 v-if="title" class="dt-title">{{ title }}</h4>
        <p v-if="subtitle" class="dt-subtitle">{{ subtitle }}</p>
      </div>
      <div class="dt-header-meta">
        <div class="dt-legend" aria-label="Leyenda de trazos">
          <span class="dt-legend-item is-prediction">
            <span class="dt-legend-line" aria-hidden="true"></span>
            Predicción
          </span>
          <span class="dt-legend-item is-reality">
            <span class="dt-legend-line" aria-hidden="true"></span>
            Ejecución real
          </span>
        </div>
        <button
          v-if="divergenceLine && hasAnyDivergence"
          type="button"
          class="dt-line-btn"
          data-testid="double-trace-line-jump"
          @click="emit('navigateLine', divergenceLine)"
        >
          Ver línea {{ divergenceLine }}
        </button>
      </div>
    </header>

    <div v-if="resolvedRows.length === 0" class="dt-empty-state" role="status">
      No hay datos registrados para comparar todavía.
    </div>

    <ul v-else class="dt-rows" role="list">
      <li
        v-for="(item, index) in resolvedRows"
        :key="`${item.row.label}-${index}`"
        class="dt-row"
        :class="`is-${item.status}`"
        :data-status="item.status"
      >
        <div class="dt-row-head">
          <span class="dt-row-label">{{ item.row.label }}</span>
          <div class="dt-row-badges">
            <button
              v-if="item.line && item.status === 'divergence'"
              type="button"
              class="dt-row-line"
              @click="emit('navigateLine', item.line)"
            >
              Línea {{ item.line }}
            </button>
            <span class="dt-status-chip" :class="`is-${item.status}`">
              <span class="dt-glyph" aria-hidden="true">{{ item.glyph }}</span>
              <span>{{ item.statusLabel }}</span>
            </span>
          </div>
        </div>

        <div class="dt-axis">
          <!-- Trazo superior: Predicción (índigo, discontinuo / hueco) -->
          <div class="dt-track dt-track--prediction" :class="{ 'is-absent': item.expectedText === null }">
            <span class="dt-rail" aria-hidden="true">
              <span class="dt-node"></span>
            </span>
            <span class="dt-track-role">Predicción</span>
            <div class="dt-track-value">
              <code v-if="item.expectedText !== null" class="dt-code">{{ item.expectedText }}</code>
              <span v-else class="dt-absent">Sin predicción registrada</span>
            </div>
          </div>

          <!-- Trazo inferior: Ejecución real (verde azulado sólido, o rojo si error real) -->
          <div class="dt-track dt-track--reality" :class="{ 'is-error': item.status === 'error' }">
            <span class="dt-rail" aria-hidden="true">
              <span class="dt-node"></span>
            </span>
            <span class="dt-track-role">Ejecución real</span>
            <div class="dt-track-value">
              <code class="dt-code">{{ item.observedText }}</code>
            </div>
          </div>
        </div>

        <p v-if="item.row.note" class="dt-note" :class="`is-${item.status}`">
          {{ item.row.note }}
        </p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.double-trace {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.dt-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
  flex-wrap: wrap;
}

.dt-heading {
  display: grid;
  gap: var(--sp-1);
  min-width: 0;
  flex: 1 1 16rem;
}

.dt-title {
  margin: 0;
  font-family: var(--font-ui);
  font-size: var(--fs-16);
  font-weight: 600;
  color: var(--ink);
}

.dt-subtitle {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.5;
}

.dt-header-meta {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
}

.dt-legend {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  flex-wrap: wrap;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-2);
}

.dt-legend-item {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
}

.dt-legend-line {
  width: 22px;
  height: 0;
}

.dt-legend-item.is-prediction {
  color: var(--color-prediccion);
}

.dt-legend-item.is-prediction .dt-legend-line {
  border-top: 2px dashed var(--color-prediccion);
}

.dt-legend-item.is-reality {
  color: var(--color-realidad);
}

.dt-legend-item.is-reality .dt-legend-line {
  border-top: 2.5px solid var(--color-realidad);
}

.dt-line-btn,
.dt-row-line {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  border: 1px solid var(--color-divergencia);
  background: var(--color-divergencia-wash);
  color: var(--color-divergencia);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  cursor: pointer;
}

.dt-line-btn:hover,
.dt-row-line:hover {
  filter: brightness(0.96);
}

.dt-line-btn:focus-visible,
.dt-row-line:focus-visible {
  outline: 2px solid var(--color-prediccion);
  outline-offset: 2px;
}

.dt-empty-state {
  padding: var(--sp-4);
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  background: var(--paper-2);
  color: var(--ink-2);
  font-size: var(--fs-14);
}

.dt-rows {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--sp-3);
}

.dt-row {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  background: var(--surface);
  padding: var(--sp-3) var(--sp-4);
  display: grid;
  gap: var(--sp-2);
  min-width: 0;
}

.is-compact .dt-row {
  padding: var(--sp-3);
}

/* Fusión visual cuando coinciden ambos trazos */
.dt-row.is-match {
  background: var(--color-funde);
  border-color: var(--color-realidad);
}

.dt-row.is-divergence {
  border-color: var(--color-divergencia);
}

.dt-row.is-error {
  border-color: var(--color-danger-border);
  background: var(--color-danger-bg);
}

.dt-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.dt-row-label {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-2);
}

.dt-row-badges {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.dt-status-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 600;
}

.dt-status-chip.is-match {
  background: var(--color-realidad-wash);
  color: var(--color-realidad);
  border: 1px solid var(--color-realidad);
}

.dt-status-chip.is-divergence {
  background: var(--color-divergencia-wash);
  color: var(--color-divergencia);
  border: 1px solid var(--color-divergencia);
}

.dt-status-chip.is-unpredicted {
  background: var(--paper-2);
  color: var(--ink-2);
  border: 1px dashed var(--rule-strong);
}

.dt-status-chip.is-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
  border: 1px solid var(--color-danger-border);
}

.dt-glyph {
  font-weight: 700;
}

.dt-axis {
  display: grid;
  gap: var(--sp-2);
  min-width: 0;
}

.dt-track {
  display: grid;
  grid-template-columns: 28px 116px minmax(0, 1fr);
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-1);
  min-width: 0;
}

/* Trazo de predicción: índigo + contorno discontinuo / nodo hueco */
.dt-track--prediction {
  border: 1.5px dashed var(--color-prediccion);
  background: var(--color-prediccion-wash);
}

.dt-track--prediction.is-absent {
  border-color: var(--rule-strong);
  background: var(--paper-2);
}

/* Trazo de ejecución real: verde azulado + contorno sólido / nodo relleno */
.dt-track--reality {
  border: 1.5px solid var(--color-realidad);
  background: var(--color-realidad-wash);
}

.dt-track--reality.is-error {
  border-color: var(--color-danger);
  background: var(--color-danger-bg);
}

/* Cuando coinciden, ambos trazos comparten la superficie fundida */
.dt-row.is-match .dt-track--prediction {
  background: var(--surface);
}

.dt-row.is-match .dt-track--reality {
  background: var(--color-realidad-wash);
}

.dt-rail {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 16px;
}

.dt-rail::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.dt-track--prediction .dt-rail::before {
  border-top: 2px dashed var(--color-prediccion);
}

.dt-track--prediction.is-absent .dt-rail::before {
  border-top-color: var(--rule-strong);
}

.dt-track--reality .dt-rail::before {
  border-top: 2.5px solid var(--color-realidad);
}

.dt-track--reality.is-error .dt-rail::before {
  border-top-color: var(--color-danger);
}

.dt-node {
  position: relative;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-sizing: border-box;
}

.dt-track--prediction .dt-node {
  background: var(--surface);
  border: 2px solid var(--color-prediccion);
}

.dt-track--prediction.is-absent .dt-node {
  border-style: dashed;
  border-color: var(--rule-strong);
}

.dt-track--reality .dt-node {
  background: var(--color-realidad);
  border: 2px solid var(--color-realidad);
}

.dt-track--reality.is-error .dt-node {
  background: var(--color-danger);
  border-color: var(--color-danger);
}

.dt-track-role {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-2);
  white-space: nowrap;
}

.dt-track--prediction .dt-track-role {
  color: var(--color-prediccion);
}

.dt-track--prediction.is-absent .dt-track-role {
  color: var(--ink-3);
}

.dt-track--reality .dt-track-role {
  color: var(--color-realidad);
}

.dt-track--reality.is-error .dt-track-role {
  color: var(--color-danger);
}

.dt-track-value {
  min-width: 0;
  overflow-wrap: anywhere;
}

.dt-code {
  font-family: var(--font-code);
  font-size: var(--fs-14);
  font-weight: 600;
  color: var(--ink);
  white-space: pre-wrap;
  word-break: break-word;
}

.dt-absent {
  font-size: var(--fs-14);
  font-style: italic;
  color: var(--ink-2);
}

.dt-note {
  margin: 0;
  padding: var(--sp-2) var(--sp-3);
  border-radius: var(--r-1);
  font-size: var(--fs-14);
  line-height: 1.45;
  color: var(--ink-2);
  background: var(--paper-2);
  border-left: 3px solid var(--rule-strong);
}

.dt-note.is-divergence {
  background: var(--color-divergencia-wash);
  color: var(--ink);
  border-left-color: var(--color-divergencia);
}

.dt-note.is-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
  border-left-color: var(--color-danger);
}

@media (max-width: 640px) {
  .dt-track {
    grid-template-columns: 24px minmax(0, 1fr);
    grid-template-areas:
      "rail role"
      "val val";
  }
  .dt-rail {
    grid-area: rail;
  }
  .dt-track-role {
    grid-area: role;
  }
  .dt-track-value {
    grid-area: val;
  }
}
</style>
