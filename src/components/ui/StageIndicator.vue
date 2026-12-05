<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    current: number;
    total?: number;
    label?: string;
    hasDivergence?: boolean;
    completed?: boolean;
  }>(),
  {
    total: 4,
    label: "Etapa",
    hasDivergence: false,
    completed: false,
  },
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
        :class="{
          'is-done': completed || segment < current,
          'is-contrast': !completed && segment === current && hasDivergence,
          'is-on': !completed && segment === current && !hasDivergence,
        }"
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
  gap: 3px;
}
.stage-indicator__seg {
  width: 16px;
  height: 5px;
  border-radius: 2px;
  background: var(--rule);
  border: 1px solid transparent;
  box-sizing: border-box;
}
.stage-indicator__seg.is-on {
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
}
.stage-indicator__seg.is-contrast {
  background: var(--color-divergencia);
}
.stage-indicator__seg.is-done {
  background: var(--color-realidad);
}
</style>
