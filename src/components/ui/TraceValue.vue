<script setup lang="ts">
type TraceVariant = "predicted" | "actual" | "hypothetical";

const props = withDefaults(
  defineProps<{
    variant: TraceVariant;
    value: string;
    label?: string;
  }>(),
  { label: "" },
);

const PREFIX: Record<TraceVariant, string> = {
  predicted: "Previsto",
  actual: "Real",
  hypothetical: "Hipótesis",
};

function labelFor(variant: TraceVariant): string {
  return props.label || PREFIX[variant];
}
</script>

<template>
  <span class="trace-value" :data-variant="variant">
    <span class="trace-value__label">{{ labelFor(variant) }}</span>
    <code class="trace-value__code">{{ value }}</code>
  </span>
</template>

<style scoped>
.trace-value {
  display: inline-flex;
  align-items: baseline;
  gap: var(--sp-2);
  padding: var(--sp-1) var(--sp-2);
  border-radius: var(--r-1);
  border: 1px solid var(--rule);
  font-family: var(--font-code);
  font-size: var(--fs-14);
}
.trace-value__label {
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.trace-value__code {
  color: var(--ink);
}
.trace-value[data-variant="predicted"] {
  background: var(--paper-2);
}
.trace-value[data-variant="actual"] {
  background: var(--actual-wash);
  border-color: var(--actual);
}
.trace-value[data-variant="actual"] .trace-value__code {
  color: var(--actual);
}
.trace-value[data-variant="hypothetical"] {
  background: var(--hipotesis-wash);
  border-color: var(--hipotesis);
}
.trace-value[data-variant="hypothetical"] .trace-value__code {
  color: var(--hipotesis);
}
.trace-value:focus-visible {
  outline: 2px solid var(--color-prediccion);
  outline-offset: var(--sp-1);
}
</style>