<script setup lang="ts">
defineProps<{ tag: string }>();
</script>

<template>
  <p class="eyebrow"><slot>{{ tag }}</slot></p>
</template>

<style scoped>
.eyebrow {
  margin: 0;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}
</style>