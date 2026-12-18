<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";


const props = withDefaults(defineProps<{ open: boolean }>(), { open: false });

const emit = defineEmits<{
  (e: "close"): void;
}>();

const steps = [
  {
    id: "predict",
    kicker: "Paso 1 de 3",
    title: "Predice antes de ejecutar",
    copy: "Escribe qué crees que hará Python y por qué. No hace falta acertar: la idea queda registrada.",
  },
  {
    id: "run",
    kicker: "Paso 2 de 3",
    title: "Ejecuta y observa",
    copy: "Python corre dentro de tu navegador. Verás la salida real y cada paso que siguió.",
  },
  {
    id: "compare",
    kicker: "Paso 3 de 3",
    title: "Compara y aprende",
    copy: "TRAZA muestra dónde coincide tu predicción y dónde aparece la primera diferencia.",
  },
];

const index = ref(0);
const elapsed = ref(0);
const paused = ref(false);
let ticker: number | null = null;

const step = computed(() => steps[index.value] ?? steps[0]!);
const progress = computed(() => Math.min(100, (elapsed.value / 8_000) * 100));
const isLast = computed(() => index.value === steps.length - 1);

function stopTicker(): void {
  if (ticker !== null) {
    window.clearInterval(ticker);
    ticker = null;
  }
}

function startTicker(): void {
  stopTicker();
  ticker = window.setInterval(() => {
    if (!props.open || paused.value) return;
    elapsed.value += 100;
    if (elapsed.value < 8_000) return;
    if (isLast.value) {
      close();
      return;
    }
    index.value += 1;
    elapsed.value = 0;
  }, 100);
}

function togglePause(): void {
  paused.value = !paused.value;
}

function close(): void {
  stopTicker();
  emit("close");
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") close();
}

function next(): void {
  if (isLast.value) {
    close();
    return;
  }
  index.value += 1;
  elapsed.value = 0;
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      index.value = 0;
      elapsed.value = 0;
      paused.value = false;
      startTicker();
      document.addEventListener("keydown", handleKeydown);
    } else {
      stopTicker();
      document.removeEventListener("keydown", handleKeydown);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  stopTicker();
  document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <aside
      v-if="open"
      class="coach"
      role="region"
      aria-label="Introducción rápida a TRAZA"
      data-testid="onboarding-coach"
    >
      <div class="coach-head">
        <span class="coach-badge">25 segundos</span>
        <div class="coach-controls">
          <button type="button" class="coach-skip" :aria-pressed="paused" @click="togglePause">
            {{ paused ? "Reanudar" : "Pausar" }}
          </button>
          <button type="button" class="coach-skip" @click="close">Saltar</button>
        </div>
      </div>
      <div class="coach-body" aria-live="polite" aria-atomic="true">
        <span class="coach-icon" aria-hidden="true">
          <svg v-if="step.id === 'predict'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <svg v-else-if="step.id === 'run'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <polygon points="6 4 20 12 6 20" />
          </svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
        </span>
        <div>
          <span class="coach-kicker">{{ step.kicker }}</span>
          <h2>{{ step.title }}</h2>
          <p>{{ step.copy }}</p>
        </div>
      </div>
      <div class="coach-foot">
        <div class="coach-dots" aria-hidden="true">
          <span v-for="(item, itemIndex) in steps" :key="item.id" :class="{ active: itemIndex === index, done: itemIndex < index }"></span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" @click="next">
          {{ isLast ? "Empezar" : "Siguiente" }}
        </button>
      </div>
      <span class="coach-progress" aria-hidden="true">
        <i :style="{ transform: `scaleX(${progress / 100})` }"></i>
      </span>
    </aside>
  </Teleport>
</template>

<style scoped>
.coach {
  position: fixed;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: 90;
  width: min(360px, calc(100vw - 2rem));
  border: 1px solid var(--ink);
  border-radius: var(--r-2);
  background: var(--surface);
  overflow: hidden;
  animation: coach-in var(--dur-base) var(--ease-enter) both;
}

@keyframes coach-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.coach-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0.8rem 0;
}
.coach-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-brand-light);
}
.coach-controls {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.coach-skip {
  display: inline-flex;
  align-items: center;
  min-width: 24px;
  min-height: 24px;
  padding: 0.2rem 0.35rem;
  border: 0;
  background: transparent;
  color: var(--color-muted);
  font-family: inherit;
  font-size: var(--text-xs);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.coach-skip:hover {
  color: var(--color-ink-soft);
}
.coach-body {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
}
.coach-icon {
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-xs);
  background: var(--color-brand-lighter);
  color: var(--color-brand-light);
}
.coach-kicker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.coach-body h2 {
  margin: 0.2rem 0 0.3rem;
  font-size: var(--text-base);
}
.coach-body p {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  color: var(--color-ink-soft);
}
.coach-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: 0 var(--space-4) var(--space-4);
}
.coach-dots {
  display: flex;
  gap: 0.3rem;
}
.coach-dots span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-line-strong);
  transition: background-color var(--transition-fast);
}
.coach-dots span.done {
  background: var(--color-brand);
}
.coach-dots span.active {
  background: var(--color-brand-light);
}
.coach-progress {
  display: block;
  height: 3px;
  background: var(--color-line);
}
.coach-progress i {
  display: block;
  height: 100%;
  transform-origin: left center;
  background: var(--color-brand);
  transition: transform var(--dur-fast) var(--ease-standard);
}

@media (max-width: 520px) {
  .coach {
    right: var(--space-3);
    bottom: var(--space-3);
    width: calc(100vw - 1.5rem);
  }
}
</style>
