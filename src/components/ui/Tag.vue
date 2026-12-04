<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: "actual" | "discrepancia" | "hipotesis" | "neutral";
  }>(),
  { tone: "neutral" },
);
</script>

<template>
  <span class="tag" :class="`tag--${tone}`"><slot /></span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  letter-spacing: 0.04em;
  white-space: nowrap;
  cursor: pointer;
}
.tag:focus-visible {
  outline: 2px solid var(--hipotesis);
  outline-offset: 2px;
}
.tag--actual {
  background: var(--actual-wash);
  color: var(--actual);
}
.tag--discrepancia {
  background: var(--discrepancia-wash);
  color: var(--discrepancia);
}
.tag--hipotesis {
  background: var(--hipotesis-wash);
  color: var(--hipotesis);
}
.tag--neutral {
  background: var(--paper-2);
  color: var(--ink-2);
}
</style>