<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
    flush?: boolean;
  }>(),
  { label: "", flush: false },
);
</script>

<template>
  <section class="panel" :class="{ 'panel--flush': flush }">
    <header v-if="label || $slots.header" class="panel__head">
      <slot name="header"><span class="panel__label">{{ label }}</span></slot>
    </header>
    <div class="panel__body"><slot /></div>
  </section>
</template>

<style scoped>
.panel {
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  overflow: hidden;
}
.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4);
  border-bottom: 1px solid var(--rule);
}
.panel__label {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.panel__body {
  padding: var(--sp-4);
}
.panel--flush .panel__body {
  padding: 0;
}
</style>