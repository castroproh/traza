<script setup lang="ts">
import { computed, useId, watch } from "vue";
import type { TraceSnapshot } from "../../domain/types";

export type ConsoleStatus = "idle" | "running" | "success" | "error" | "cancelled";

interface Props {
  output: string;
  snapshots: readonly TraceSnapshot[];
  activeLine: number;
  isRunning: boolean;
  animationSpeed: number;
  status?: ConsoleStatus;
}

const props = withDefaults(defineProps<Props>(), {
  output: "",
  snapshots: () => [] as readonly TraceSnapshot[],
  activeLine: 0,
  isRunning: false,
  animationSpeed: 500,
});

const emit = defineEmits<{
  (e: "line-highlight", line: number): void;
}>();

// `animationSpeed` se conserva por compatibilidad y queda sin efecto:
// la salida se muestra completa en cuanto llega.
void props.animationSpeed;

const titleId = useId();

const effectiveStatus = computed<ConsoleStatus>(() => {
  if (props.status) return props.status;
  if (props.isRunning) return "running";
  if (props.output) return "success";
  return "idle";
});

const statusLabel = computed<string>(() => {
  switch (effectiveStatus.value) {
    case "running":
      return "Ejecutando";
    case "success":
      return "Completado";
    case "error":
      return "Con error";
    case "cancelled":
      return "Cancelada";
    default:
      return "Sin ejecutar";
  }
});

const emptyTitle = computed<string>(() => {
  switch (effectiveStatus.value) {
    case "running":
      return "Ejecutando en tu navegador…";
    case "success":
      return "El programa terminó sin imprimir nada.";
    case "error":
      return "El programa se detuvo antes de imprimir.";
    case "cancelled":
      return "La ejecución se canceló antes de mostrar la salida.";
    default:
      return "La salida aparecerá aquí al ejecutar el programa.";
  }
});

const emptyHint = computed<string>(() => {
  switch (effectiveStatus.value) {
    case "running":
      return "La salida aparecerá cuando termine la ejecución.";
    case "success":
      return "No hubo texto en la salida estándar.";
    case "error":
      return "El diagnóstico se muestra fuera de la consola.";
    case "cancelled":
      return "Puedes volver a ejecutar el programa.";
    default:
      return "Ejecuta tu código para ver lo que imprime Python.";
  }
});

const liveMessage = computed<string>(() => {
  switch (effectiveStatus.value) {
    case "running":
      return "Ejecutando en tu navegador.";
    case "success":
      return "Ejecución completada.";
    case "error":
      return "La ejecución terminó con error.";
    case "cancelled":
      return "La ejecución se canceló.";
    default:
      return "";
  }
});

watch(
  () => props.activeLine,
  (line) => {
    if (line > 0) emit("line-highlight", line);
  },
);
</script>

<template>
  <div
    class="console-view"
    role="region"
    :aria-labelledby="titleId"
    :data-status="effectiveStatus"
  >
    <div class="console-header">
      <span :id="titleId" class="console-title">
        <svg
          class="console-icon"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 9h12M9 14h8M9 19h6" />
        </svg>
        Consola
      </span>
      <span class="console-status" :data-status="effectiveStatus">
        <span class="console-status-dot" aria-hidden="true"></span>
        {{ statusLabel }}
      </span>
    </div>

    <div class="console-body" data-testid="console-output">
      <pre
        v-if="output"
        class="console-content"
        tabindex="0"
        aria-label="Salida del programa"
      ><code>{{ output }}</code></pre>

      <div v-else class="console-empty">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 9h12M9 14h8M9 19h6" />
        </svg>
        <p class="console-empty-title">{{ emptyTitle }}</p>
        <p class="console-empty-hint">{{ emptyHint }}</p>
      </div>
    </div>

    <p class="sr-only" role="status" aria-live="polite">{{ liveMessage }}</p>
  </div>
</template>

<style scoped>
.console-view {
  display: grid;
  min-width: 0;
  border: 1px solid var(--console-rule);
  border-radius: var(--r-2);
  background: var(--console-bg);
  overflow: hidden;
}

.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: 10px var(--space-4);
  border-bottom: 1px solid var(--console-rule);
  background: var(--console-header-bg);
}

.console-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.console-icon {
  flex-shrink: 0;
  color: var(--ink-2);
}

.console-status {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  white-space: nowrap;
}

.console-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ink-3);
  flex-shrink: 0;
}

.console-status[data-status="running"] .console-status-dot {
  background: var(--action);
}

.console-status[data-status="success"] .console-status-dot {
  background: var(--actual);
}

.console-status[data-status="error"] .console-status-dot {
  background: var(--discrepancia);
}

.console-status[data-status="cancelled"] .console-status-dot {
  background: var(--color-warning);
}

.console-body {
  min-height: 120px;
  max-height: 320px;
  padding: var(--space-4);
  overflow: auto;
  background: var(--console-bg);
}

.console-content {
  margin: 0;
  color: var(--console-ink);
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: normal;
  outline: none;
  animation: console-reveal var(--dur-base) var(--ease-enter);
}

@keyframes console-reveal {
  from {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.console-content:focus-visible {
  outline: 2px solid var(--action);
  outline-offset: -2px;
  border-radius: var(--r-1);
}

.console-content code {
  background: transparent;
  padding: 0;
  color: inherit;
  font: inherit;
}

.console-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  min-height: 88px;
  text-align: center;
  color: var(--console-muted);
}

.console-empty svg {
  opacity: 0.55;
}

.console-empty-title {
  margin: var(--sp-1) 0 0;
  color: var(--ink-2);
  font-size: var(--fs-14);
  line-height: 1.45;
}

.console-empty-hint {
  margin: 0;
  color: var(--ink-3);
  font-size: var(--fs-12);
  line-height: 1.45;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 560px) {
  .console-body {
    max-height: 260px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .console-content {
    scroll-behavior: auto;
  }
}
</style>
