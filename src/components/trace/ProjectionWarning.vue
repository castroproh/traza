<script setup lang="ts">
defineProps<{ warnings: string[] }>();
</script>

<template>
  <section class="projection-warning" role="status" data-testid="projection-warning">
    <p><strong>La ejecución terminó, pero la traza está incompleta.</strong></p>
    <p>Algunos detalles no se pueden mostrar en esta vista. Se omitieron:</p>
    <ul>
      <li v-for="warning in warnings" :key="warning">{{ warning }}</li>
    </ul>
  </section>
</template>

<style scoped>
.projection-warning {
  margin: 0 var(--space-4) var(--space-4);
  padding: var(--space-3);
  border: 1px solid var(--color-warning-border, var(--color-prediccion));
  border-radius: var(--r-2);
  background: var(--color-warning-bg, var(--color-prediccion-wash));
  color: var(--ink-1);
  font-size: var(--fs-14);
  line-height: 1.5;
}
.projection-warning p { margin: 0 0 var(--space-1); }
.projection-warning ul { margin: var(--space-1) 0 0; padding-left: 1.25rem; }
</style>
