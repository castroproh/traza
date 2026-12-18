<script setup lang="ts">
type EvidenceTone = "support" | "contradict" | "insufficient";

const props = withDefaults(
  defineProps<{
    tone: EvidenceTone;
    label?: string;
  }>(),
  { label: "" },
);

const DEFAULT_LABEL: Record<EvidenceTone, string> = {
  support: "Apoya",
  contradict: "Refuta",
  insufficient: "Insuficiente",
};

function labelFor(tone: EvidenceTone): string {
  return props.label || DEFAULT_LABEL[tone];
}
</script>

<template>
  <span class="evidence" :data-tone="tone">
    <svg class="evidence__icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
      <path v-if="tone === 'support'" d="M20 6 9 17l-5-5" />
      <path v-else-if="tone === 'contradict'" d="M18 6 6 18M6 6l12 12" />
      <g v-else>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4M12 16h.01" />
      </g>
    </svg>
    <slot>{{ labelFor(tone) }}</slot>
  </span>
</template>

<style scoped>
.evidence {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  border: 1px solid transparent;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.evidence__icon {
  flex: 0 0 12px;
}
.evidence[data-tone="support"] {
  background: var(--realidad-wash);
  border-color: var(--color-realidad);
  color: var(--color-realidad);
}
.evidence[data-tone="contradict"] {
  background: var(--divergencia-wash);
  border-color: var(--color-divergencia);
  color: var(--color-divergencia);
}
.evidence[data-tone="insufficient"] {
  background: var(--paper-2);
  border: 1px dashed var(--rule-strong);
  color: var(--ink-2);
}
.evidence:focus-visible {
  outline: 2px solid var(--color-prediccion);
  outline-offset: var(--sp-1);
}
</style>
