<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
  }>(),
  { label: "Controles" },
);
</script>

<template>
  <div class="control-strip" role="group" :aria-label="label">
    <slot />
  </div>
</template>

<style scoped>
.control-strip {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border: 1px solid var(--color-line);
  border-radius: var(--r-1);
  background: var(--paper);
}
</style>