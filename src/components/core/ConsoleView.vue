<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import type { TraceSnapshot } from "../../domain/types";

interface Props {
  output: string;
  snapshots: readonly TraceSnapshot[];
  activeLine: number;
  isRunning: boolean;
  animationSpeed: number;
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

const animatedOutput = ref("");
const showCursor = ref(true);

let cursorInterval: number | null = null;
let animationTimeout: number | null = null;

function startCursorBlink(): void {
  if (cursorInterval) return;
  cursorInterval = window.setInterval(() => {
    showCursor.value = !showCursor.value;
  }, 530);
}

function stopCursorBlink(): void {
  if (cursorInterval) {
    clearInterval(cursorInterval);
    cursorInterval = null;
  }
  showCursor.value = true;
}

function animateOutput(): void {
  if (animationTimeout) clearTimeout(animationTimeout);
  
  const fullOutput = props.output;
  if (!fullOutput) {
    animatedOutput.value = "";
    return;
  }

  const lines = fullOutput.split("\n");
  let currentLine = 0;
  let currentChar = 0;
  animatedOutput.value = "";

  function typeNext(): void {
    if (currentLine >= lines.length) {
      startCursorBlink();
      return;
    }

    const line = lines[currentLine] ?? "";
    if (currentChar < line.length) {
      animatedOutput.value = lines.slice(0, currentLine).join("\n") + 
        (currentLine > 0 ? "\n" : "") + 
        line.slice(0, currentChar + 1);
      currentChar++;
      animationTimeout = window.setTimeout(typeNext, 30);
    } else {
      currentLine++;
      currentChar = 0;
      animationTimeout = window.setTimeout(typeNext, 150);
    }
  }

  stopCursorBlink();
  typeNext();
}

watch(() => props.output, (newOutput) => {
  if (newOutput && !props.isRunning) {
    animateOutput();
  }
}, { immediate: true });

watch(() => props.isRunning, (running) => {
  if (running) {
    stopCursorBlink();
    animatedOutput.value = "▸ Ejecutando...";
  }
});

watch(() => props.activeLine, (line) => {
  if (line > 0) {
    emit("line-highlight", line);
  }
});

onMounted(() => {
  startCursorBlink();
  if (props.output && !props.isRunning) {
    animateOutput();
  }
});

onBeforeUnmount(() => {
  stopCursorBlink();
  if (animationTimeout) clearTimeout(animationTimeout);
});
</script>

<template>
  <div class="console-view" role="region" aria-label="Consola del programa" aria-live="polite">
    <div class="console-header">
      <span class="console-title">
        <svg class="console-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 9h12M9 14h8M9 19h6" />
        </svg>
        Consola
      </span>
      <span v-if="isRunning" class="running-badge">
        <span class="spinner" aria-hidden="true"></span>
        Ejecutando...
      </span>
    </div>
    
    <div class="console-body" :data-testid="`console-output`">
      <pre class="console-content"><code>{{ animatedOutput }}<span v-if="showCursor && !isRunning && animatedOutput" class="cursor" aria-hidden="true">▌</span></code></pre>
    </div>
    
    <div v-if="!output && !isRunning" class="console-empty">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 9h12M9 14h8M9 19h6" />
      </svg>
      <p>La salida aparecerá aquí al ejecutar el programa</p>
    </div>
  </div>
</template>

<style scoped>
.console-view {
  display: grid;
  gap: var(--sp-3);
  border: 1px solid var(--color-line);
  background: var(--paper);
  border-radius: var(--r-1);
  overflow: hidden;
  min-width: 0;
}

.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--sp-3) var(--sp-4);
  border-bottom: 1px solid var(--color-line);
  background: var(--code-bg-raised);
  flex-wrap: wrap;
}

.console-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-ink-soft);
}

.console-icon {
  color: var(--color-ink);
}

.running-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: var(--r-1);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-prediccion);
  background: rgb(var(--paper-rgb) / 0.08);
}

.spinner {
  width: 10px;
  height: 10px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.console-body {
  min-height: 80px;
  max-height: 300px;
  overflow: auto;
  padding: var(--space-4);
}

.console-content {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.7;
  color: var(--code-text);
  white-space: pre-wrap;
  word-break: break-word;
}

/* Estados de la consola alineados con DOBLE TRAZO */
.console-state {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--sp-1) var(--space-2);
  border-radius: var(--r-1);
  margin-bottom: var(--space-2);
  background: var(--margen);
  color: var(--color-ink-soft);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.console-state .indicator-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-prediccion);
  flex-shrink: 0;
}

.console-state .state-label {
  color: var(--color-ink-soft);
  margin-left: var(--space-2);
  white-space: nowrap;
}
</style>

.console-content code {
  background: transparent;
  padding: 0;
  font-size: inherit;
  color: inherit;
}

.cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.2em;
  background: var(--color-brand);
  animation: blink 1.06s ease-in-out infinite;
  vertical-align: text-bottom;
  margin-left: 2px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.console-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  color: var(--color-muted-light);
  text-align: center;
  min-height: 80px;
}

.console-empty svg {
  opacity: 0.4;
}

.console-empty p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
}
</style>