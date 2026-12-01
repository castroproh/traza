<script setup lang="ts">
import { computed } from "vue";
import { formatValue } from "../domain/rows";
import { isUnsupported } from "../domain/normalize";
import type { TraceValue } from "../domain/types";

const props = withDefaults(
  defineProps<{
    variables?: Record<string, unknown>;
    expected?: readonly string[];
    title?: string;
    emptyHint?: string;
    compact?: boolean;
  }>(),
  {
    variables: () => ({}),
    expected: () => [],
    title: "Inspector de variables",
    emptyHint: "Aún no hay valores observados.",
    compact: false,
  },
);

function pythonType(value: unknown): string {
  if (value === null) return "NoneType";
  if (typeof value === "boolean") return "bool";
  if (typeof value === "number") return Number.isInteger(value) ? "int" : "float";
  if (typeof value === "string") return "str";
  if (Array.isArray(value)) return "list";
  if (typeof value === "object" && value !== null) {
    if (isUnsupported(value as TraceValue)) return "unsupported";
    return "dict";
  }
  return typeof value;
}

function displayValue(value: unknown): string {
  if (value === undefined) return "—";
  return formatValue(value as TraceValue);
}

const entries = computed(() =>
  Object.entries(props.variables).map(([name, value]) => ({
    name,
    value: displayValue(value),
    type: pythonType(value),
  })),
);

const expectedOnly = computed(() =>
  props.expected.filter((name) => !(name in props.variables)),
);
</script>

<template>
  <section class="variable-inspector" :class="{ compact }" aria-label="Inspector de variables">
    <header class="inspector-head">
      <div>
        <p class="panel-kicker"><span class="dot"></span>{{ title }}</p>
        <p class="inspector-note">Valores observados por el trazador de Python.</p>
      </div>
      <span class="badge badge-neutral">{{ entries.length }} vars</span>
    </header>

    <div v-if="entries.length || expectedOnly.length" class="variable-grid">
      <article v-for="variable in entries" :key="variable.name" class="variable-node">
        <span class="variable-name">{{ variable.name }}</span>
        <span class="variable-value">{{ variable.value }}</span>
        <span class="variable-type">{{ variable.type }}</span>
      </article>
      <article v-for="name in expectedOnly" :key="`expected-${name}`" class="variable-node is-expected">
        <span class="variable-name">{{ name }}</span>
        <span class="variable-value">—</span>
        <span class="variable-type">por predecir</span>
      </article>
    </div>
    <p v-else class="inspector-empty">{{ emptyHint }}</p>
  </section>
</template>

<style scoped>
.variable-inspector {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.16);
  padding: var(--space-4);
  min-width: 0;
}
.inspector-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.inspector-head .panel-kicker {
  margin-bottom: 0.25rem;
}
.inspector-note {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.variable-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: var(--space-2);
}
.variable-node {
  position: relative;
  display: grid;
  gap: 0.2rem;
  padding: 0.65rem 0.7rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  background: rgba(240, 237, 230, 0.028);
  overflow: hidden;
}
.variable-node::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, var(--color-brand), transparent 70%);
  opacity: 0.55;
}
.variable-node.is-expected {
  border-style: dashed;
  opacity: 0.8;
}
.variable-node.is-expected::before {
  background: linear-gradient(90deg, var(--color-signal), transparent 70%);
  opacity: 0.35;
}
.variable-name {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-brand-light);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.variable-value {
  font-family: var(--font-mono);
  font-size: 1.05rem;
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  line-height: 1.2;
  word-break: break-word;
}
.variable-type {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--color-muted-light);
}
.inspector-empty {
  margin: 0;
  padding: var(--space-5) var(--space-3);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-xs);
  text-align: center;
  font-size: var(--text-sm);
  color: var(--color-muted);
}
.compact {
  padding: var(--space-3);
}
</style>
