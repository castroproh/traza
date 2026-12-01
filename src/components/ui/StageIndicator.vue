<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    current: number;
    total?: number;
    label?: string;
  }>(),
  { total: 4, label: "Etapa" },
);

const segments = computed(() =>
  Array.from({ length: props.total }, (_, index) => index + 1),
);
</script>

<template>
  <div class="stage-indicator" role="group" :aria-label="`${label} ${current} de ${total}`">
    <span class="stage-indicator__text">{{ label }} {{ current }} / {{ total }}</span>
    <span class="stage-indicator__track" aria-hidden="true">
      <span
        v-for="segment in segments"
        :key="segment"
        class="stage-indicator__seg"
        :class="{ 'is-on': segment <= current }"
      ></span>
    </span>
  </div>
</template>

<style scoped>
.stage-indicator {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.stage-indicator__track {
  display: inline-flex;
  gap: 2px;
}
.stage-indicator__seg {
  width: 16px;
  height: 4px;
  border-radius: 2px;
  background: var(--rule);
}
.stage-indicator__seg.is-on {
  background: var(--ink);
}
</style>