<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Tamaño visual en píxeles. El SVG escala sin pérdida. */
    size?: number;
    /** Cuando el texto «TRAZA» ya está visible, la marca es decorativa. */
    decorative?: boolean;
  }>(),
  { size: 32, decorative: true },
);
</script>

<template>
  <svg
    class="brand-mark-svg"
    :width="size"
    :height="size"
    viewBox="0 0 32 32"
    fill="none"
    :role="decorative ? undefined : 'img'"
    :aria-hidden="decorative ? 'true' : undefined"
    :aria-label="decorative ? undefined : 'TRAZA: dos trazos, predicción y realidad'"
  >
    <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" class="brand-frame" />
    <!-- Predicción: trazo discontinuo que se separa del origen. -->
    <path
      d="M7 22.5c4.2 0 5.6-12.5 12-12.5h6"
      class="brand-prediction"
      stroke-dasharray="3.2 2.6"
      stroke-linecap="round"
    />
    <!-- Realidad: trazo sólido que sigue el eje hasta el final. -->
    <path
      d="M7 22.5c4.2 0 5.6 3.5 12 3.5h6"
      class="brand-reality"
      stroke-linecap="round"
    />
    <circle cx="7" cy="22.5" r="1.8" class="brand-origin" />
  </svg>
</template>

<style scoped>
.brand-mark-svg {
  display: block;
  flex: none;
}

.brand-frame {
  fill: var(--paper-2);
  stroke: var(--rule);
  stroke-width: 1;
}

.brand-prediction,
.brand-reality {
  stroke-width: 2.4;
}

.brand-prediction {
  stroke: var(--prediccion);
}

.brand-reality {
  stroke: var(--realidad);
}

.brand-origin {
  fill: var(--ink);
}

@media (forced-colors: active) {
  .brand-frame {
    fill: Canvas;
    stroke: CanvasText;
  }

  .brand-prediction,
  .brand-reality,
  .brand-origin {
    stroke: CanvasText;
    fill: CanvasText;
  }
}
</style>
