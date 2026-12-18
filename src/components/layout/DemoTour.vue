<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

type SceneKind = "predict" | "run" | "compare" | "trace" | "contrast" | "close";

interface DemoScene {
  id: string;
  kind: SceneKind;
  kicker: string;
  title: string;
  caption: string;
  duration: number;
}

const props = withDefaults(defineProps<{ open: boolean }>(), { open: false });

const emit = defineEmits<{
  (e: "close"): void;
  (e: "startPractice"): void;
}>();

const scenes: DemoScene[] = [
  {
    id: "predict",
    kind: "predict",
    kicker: "01 · Predicción",
    title: "Primero, el estudiante se compromete.",
    caption:
      "Antes de ejecutar, escribe qué espera que haga Python y explica por qué. La predicción queda guardada.",
    duration: 20_000,
  },
  {
    id: "run",
    kind: "run",
    kicker: "02 · Ejecución",
    title: "Python se ejecuta en el navegador.",
    caption:
      "Pyodide ejecuta el programa en un Worker local. Sin servidores, sin cuentas y sin enviar datos.",
    duration: 20_000,
  },
  {
    id: "compare",
    kind: "compare",
    kicker: "03 · Comparación",
    title: "La diferencia aparece con nombre y línea.",
    caption:
      "TRAZA compara la predicción con la salida real y señala el primer punto donde el modelo se separa.",
    duration: 20_000,
  },
  {
    id: "trace",
    kind: "trace",
    kicker: "04 · Traza",
    title: "Cada paso de Python, a la vista.",
    caption:
      "La traza muestra línea, evento, marco y variables. Se puede reproducir, pausar y recorrer paso a paso.",
    duration: 24_000,
  },
  {
    id: "contrast",
    kind: "contrast",
    kicker: "05 · Contraste",
    title: "Una explicación se pone a prueba.",
    caption:
      "Micropruebas cortas producen evidencia a favor o en contra. La app muestra qué apoya cada dato, no una etiqueta sobre el estudiante.",
    duration: 20_000,
  },
  {
    id: "close",
    kind: "close",
    kicker: "06 · Ciclo completo",
    title: "Predecir, ejecutar, comparar y transferir.",
    caption:
      "Ese es el ciclo PACT. Todo ocurre en el navegador y queda en este dispositivo; una recarga en frío depende de la caché del navegador.",
    duration: 18_000,
  },
];

const traceRows = [
  { step: 1, line: "—", code: "Inicio del programa", value: "—" },
  { step: 2, line: "1", code: "for numero in range(2, 6):", value: "2" },
  { step: 3, line: "2", code: "print(numero)", value: "2" },
  { step: 4, line: "1", code: "for numero in range(2, 6):", value: "3" },
  { step: 5, line: "2", code: "print(numero)", value: "3" },
  { step: 6, line: "1", code: "for numero in range(2, 6):", value: "4" },
  { step: 7, line: "2", code: "print(numero)", value: "4" },
  { step: 8, line: "1", code: "for numero in range(2, 6):", value: "5" },
  { step: 9, line: "2", code: "print(numero)", value: "5" },
  { step: 10, line: "—", code: "Fin del programa", value: "—" },
];

const index = ref(0);
const elapsed = ref(0);
const playing = ref(true);
const dialog = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
let ticker: number | null = null;
let previousFocus: HTMLElement | null = null;

const projector = computed(() =>
  document.documentElement.dataset.presentation === "true",
);

const scene = computed(() => scenes[index.value] ?? scenes[0]!);
const progress = computed(() => Math.min(100, (elapsed.value / scene.value.duration) * 100));
const overall = computed(() => ((index.value + progress.value / 100) / scenes.length) * 100);
const demoStep = computed(() => Math.floor(elapsed.value / 1_150) % traceRows.length);
const isLast = computed(() => index.value === scenes.length - 1);

function stopTicker(): void {
  if (ticker !== null) {
    window.clearInterval(ticker);
    ticker = null;
  }
}

function startTicker(): void {
  stopTicker();
  ticker = window.setInterval(() => {
    if (!props.open || !playing.value) return;
    elapsed.value += 100;
    if (elapsed.value < scene.value.duration) return;
    if (isLast.value) {
      // La última escena no cierra el recorrido sola: el docente decide cuándo empezar.
      elapsed.value = scene.value.duration;
      playing.value = false;
      stopTicker();
      return;
    }
    advance();
  }, 100);
}

function advance(): void {
  if (isLast.value) return;
  index.value += 1;
  elapsed.value = 0;
}

function goTo(next: number): void {
  index.value = Math.min(Math.max(next, 0), scenes.length - 1);
  elapsed.value = 0;
}

function togglePlay(): void {
  playing.value = !playing.value;
}

function finish(): void {
  playing.value = false;
  stopTicker();
  emit("startPractice");
}

function close(): void {
  playing.value = false;
  stopTicker();
  emit("close");
}

function trapFocus(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
    return;
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    advance();
    return;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    goTo(index.value - 1);
    return;
  }
  if (event.key === " ") {
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea, [contenteditable='true']")) return;
    event.preventDefault();
    togglePlay();
    return;
  }
  if (event.key !== "Tab" || !dialog.value) return;
  const focusable = dialog.value.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  );
  if (focusable.length === 0) return;
  const first = focusable[0]!;
  const last = focusable[focusable.length - 1]!;
  if (!dialog.value.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      previousFocus = document.activeElement as HTMLElement | null;
      index.value = 0;
      elapsed.value = 0;
      // Con movimiento reducido el recorrido no avanza solo: la persona controla el ritmo.
      playing.value = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.body.classList.add("demo-open");
      document.addEventListener("keydown", trapFocus);
      startTicker();
      await nextTick();
      closeButton.value?.focus();
    } else {
      stopTicker();
      document.removeEventListener("keydown", trapFocus);
      document.body.classList.remove("demo-open");
      previousFocus?.focus?.();
      previousFocus = null;
    }
  },
  { immediate: true },
);

watch(index, () => {
  elapsed.value = 0;
});

onBeforeUnmount(() => {
  stopTicker();
  document.removeEventListener("keydown", trapFocus);
  document.body.classList.remove("demo-open");
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="demo-overlay"
      :class="{ projector }"
      data-testid="demo-tour"
    >
      <section
        ref="dialog"
        class="demo-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
        aria-describedby="demo-caption"
      >
        <header class="demo-head">
          <div class="demo-brand">
            <span class="demo-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="currentColor" opacity="0.15" />
                <path d="M7 16.5 12.6 22 25 9.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M7 9.5h8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
              </svg>
            </span>
            <div>
              <span class="demo-kicker">Recorrido guiado<span class="demo-kicker-time"> · 2 minutos</span></span>
              <strong>TRAZA en acción</strong>
              <span class="demo-example-tag">Viñetas de ejemplo · no es una sesión real</span>
            </div>
          </div>
          <div class="demo-head-actions">
            <button
              type="button"
              class="demo-control"
              :aria-label="playing ? 'Pausar recorrido' : 'Reanudar recorrido'"
              data-testid="demo-pause"
              @click="togglePlay"
            >
              <svg v-if="playing" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
              <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="5 3 19 12 5 21" />
              </svg>
              <span>{{ playing ? "Pausar" : "Reanudar" }}</span>
            </button>
            <button
              ref="closeButton"
              type="button"
              class="demo-control demo-close"
              aria-label="Esc, cerrar recorrido"
              data-testid="demo-close"
              @click="close"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              <span>Esc</span>
            </button>
          </div>
        </header>

        <div class="demo-stage" aria-hidden="true">
          <Transition name="demo-scene" mode="out-in">
            <div :key="scene.id" class="demo-vignette">
              <div v-if="scene.kind === 'predict'" class="vignette-grid">
                <div class="mini-window">
                  <div class="mini-window-bar">
                    <span></span><span></span><span></span>
                    <code>ejercicio.py</code>
                  </div>
                  <pre><code><span class="ln">1</span>for numero in <span class="code-accent">range(2, 6)</span>:
<span class="ln">2</span>    print(numero)</code></pre>
                </div>
                <div class="mini-card prediction-card">
                  <span class="mini-kicker">Predicción de ejemplo</span>
                  <div class="mini-field">
                    <span>Salida esperada</span>
                    <strong>2, 3, 4</strong>
                  </div>
                  <div class="mini-field">
                    <span>Explicación</span>
                    <p>“Creo que range(2, 6) termina en 4.”</p>
                  </div>
                  <div class="mini-confidence">
                    <span>Confianza</span>
                    <span class="mini-meter"><i style="width: 50%"></i></span>
                    <strong>50%</strong>
                  </div>
                  <span class="mini-lock">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    Predicción de ejemplo guardada
                  </span>
                </div>
              </div>

              <div v-else-if="scene.kind === 'run'" class="vignette-grid">
                <div class="mini-window">
                  <div class="mini-window-bar">
                    <span></span><span></span><span></span>
                    <code>ejercicio.py</code>
                  </div>
                  <pre><code><span class="ln">1</span>for numero in <span class="code-accent">range(2, 6)</span>:
<span class="ln">2</span>    print(numero)</code></pre>
                  <div class="mini-run-row">
                    <span class="engine-chip"><i></i> Python listo · local</span>
                    <span class="mini-run-button">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="6 4 20 12 6 20" />
                      </svg>
                      Ejecutar programa
                    </span>
                  </div>
                </div>
                <div class="mini-console">
                  <span class="mini-kicker">Salida observada</span>
                  <pre><code>2
3
4
5</code></pre>
                  <span class="mini-footnote">Web Worker + Pyodide · ejecución local (viñeta ilustrativa)</span>
                </div>
              </div>

              <div v-else-if="scene.kind === 'compare'" class="vignette-stack">
                <div class="mini-verdict">
                  <span class="verdict-symbol" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </span>
                  <div>
                    <strong>Hay diferencias entre la predicción de ejemplo y la ejecución.</strong>
                    <p>La comparación señala el primer punto donde la predicción de ejemplo y Python se separan.</p>
                  </div>
                </div>
                <div class="mini-compare">
                  <div>
                    <span class="mini-kicker">Predicción de ejemplo</span>
                    <code>2, 3, 4</code>
                  </div>
                  <div>
                    <span class="mini-kicker">Python produjo</span>
                    <code>2, 3, 4, 5</code>
                  </div>
                </div>
                <div class="mini-divergence">
                  <span>Primer punto de divergencia</span>
                  <p>La salida final no coincide: esperabas <code>2, 3, 4</code> y la ejecución produjo <code>2, 3, 4, 5</code>.</p>
                </div>
              </div>

              <div v-else-if="scene.kind === 'trace'" class="vignette-stack trace-vignette">
                <div class="mini-trace-controls">
                  <span class="mini-play"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21" /></svg></span>
                  <span class="mini-step">Paso {{ traceRows[demoStep]!.step }} de {{ traceRows.length }}</span>
                  <span class="mini-speed">1×</span>
                </div>
                <div class="mini-trace">
                  <div class="mini-trace-head">
                    <span>Paso</span><span>Evento</span><span>Línea</span><span>Instrucción</span><span>numero</span>
                  </div>
                  <div
                    v-for="(row, rowIndex) in traceRows"
                    :key="row.step"
                    class="mini-trace-row"
                    :class="{ current: rowIndex === demoStep }"
                  >
                    <span>{{ String(row.step).padStart(2, "0") }}</span>
                    <span>{{ row.line === "—" ? "inicio" : "línea" }}</span>
                    <span>{{ row.line }}</span>
                    <code>{{ row.code }}</code>
                    <strong>{{ row.value }}</strong>
                  </div>
                </div>
                <div class="mini-trace-detail">
                  <span class="mini-kicker">Paso activo</span>
                  <code>{{ traceRows[demoStep]!.code }}</code>
                  <span class="mini-chip">numero = {{ traceRows[demoStep]!.value }}</span>
                </div>
              </div>

              <div v-else-if="scene.kind === 'contrast'" class="vignette-grid">
                <div class="mini-card microtest-card">
                  <span class="mini-kicker">Microprueba</span>
                  <p class="mini-question">¿Qué imprime <code>range(5, 9)</code>?</p>
                  <div class="mini-options">
                    <span class="mini-option selected">
                      <i></i> 5, 6, 7, 8
                    </span>
                    <span class="mini-option"><i></i> 5, 6, 7, 8, 9</span>
                    <span class="mini-option"><i></i> 6, 7, 8, 9</span>
                  </div>
                  <span class="mini-run-button mini-check">Ejecutar este ejemplo</span>
                </div>
                <div class="mini-card evidence-card">
                  <span class="mini-kicker">Evidencia registrada</span>
                  <div class="evidence-row supports">
                    <span>H-FUNCIONES-02</span>
                    <strong>Apoya</strong>
                  </div>
                  <div class="evidence-row contradicts">
                    <span>H-FUNCIONES-01</span>
                    <strong>Contradice</strong>
                  </div>
                  <p class="mini-evidence-note">
                    La app no etiqueta al estudiante: muestra qué explicación apoya cada observación.
                  </p>
                </div>
              </div>

              <div v-else class="vignette-close">
                <div class="close-grid">
                  <div class="close-step is-done"><span>01</span> Predicción</div>
                  <div class="close-step is-done"><span>02</span> Análisis</div>
                  <div class="close-step is-done"><span>03</span> Contraste</div>
                  <div class="close-step is-done"><span>04</span> Transferencia</div>
                </div>
                <div class="close-badges">
                  <span><i></i> Sin cuentas</span>
                  <span><i></i> Sin servidores</span>
                  <span><i></i> Datos en tu dispositivo</span>
                </div>
                <p class="close-note">El botón <strong>Comenzar práctica</strong> abre el laboratorio sin crear cuenta.</p>
              </div>
            </div>
          </Transition>
        </div>

        <footer class="demo-caption">
          <div class="demo-copy" aria-live="polite">
            <span class="demo-kicker">{{ scene.kicker }}</span>
            <h2 id="demo-title">{{ scene.title }}</h2>
            <p id="demo-caption">{{ scene.caption }}</p>
            <p class="demo-disclaimer">
              Viñetas ilustrativas con datos de ejemplo: no reproducen la sesión de un estudiante real.
            </p>
          </div>
          <div class="demo-navigation">
            <button
              type="button"
              class="demo-nav"
              :disabled="index === 0"
              aria-label="Escena anterior"
              @click="goTo(index - 1)"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <div class="demo-dots" role="group" aria-label="Escenas del recorrido">
              <button
                v-for="(item, itemIndex) in scenes"
                :key="item.id"
                type="button"
                class="demo-dot"
                :class="{ active: itemIndex === index, done: itemIndex < index }"
                :aria-label="`Ir a la escena ${itemIndex + 1}: ${item.title}`"
                :aria-current="itemIndex === index ? 'step' : undefined"
                @click="goTo(itemIndex)"
              />
            </div>
            <button
              v-if="isLast"
              type="button"
              class="btn btn-primary btn-sm demo-finish"
              @click="finish"
            >
              Comenzar práctica
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            <button
              v-else
              type="button"
              class="demo-nav demo-nav-next"
              aria-label="Escena siguiente"
              @click="advance"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
          <div class="demo-progress" aria-hidden="true">
            <span class="demo-progress-scene" :style="{ transform: `scaleX(${progress / 100})` }"></span>
            <span class="demo-progress-total" :style="{ transform: `scaleX(${overall / 100})` }"></span>
          </div>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.demo-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: clamp(0.75rem, 2vw, 2rem);
  background: rgba(8, 9, 13, 0.72);
  overflow-y: auto;
  animation: overlay-in var(--dur-base) var(--ease-enter) both;
}

@keyframes overlay-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.demo-dialog {
  --color-muted: #515968;
  --color-muted-light: #515968;
  --color-brand-light: #354a9b;
  --color-divergencia: #82501f;
  --color-success: #28664e;
  --code-text: #252a32;
  width: min(1120px, 100%);
  max-height: calc(100vh - 2rem);
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ink);
  border-radius: var(--r-2);
  background: var(--surface);
  overflow: hidden;
}

.demo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-line);
}
.demo-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.demo-mark {
  width: 34px;
  height: 34px;
  color: var(--color-brand);
}
.demo-mark svg {
  width: 100%;
  height: 100%;
}
.demo-brand strong {
  display: block;
  margin-top: 0.1rem;
  font-size: var(--text-base);
  color: var(--color-ink);
}
.demo-example-tag {
  display: block;
  margin-top: 0.15rem;
  font-family: var(--font-code);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  color: var(--color-divergencia);
}
.demo-kicker {
  display: block;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.demo-head-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.demo-control {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 36px;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--color-ink-soft);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}
.demo-control:hover {
  background: var(--color-bg-hover);
  border-color: var(--color-brand);
  color: var(--color-ink);
}
.demo-close {
  color: var(--color-muted);
}

.demo-stage {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: var(--space-5);
  overflow-y: auto;
  background: var(--paper-2);
}
.demo-vignette {
  flex: 1 1 auto;
  min-height: 380px;
  display: grid;
  align-items: center;
}
.vignette-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: var(--space-4);
  align-items: stretch;
}
.vignette-stack {
  display: grid;
  gap: var(--space-3);
  width: min(760px, 100%);
  margin: 0 auto;
}

.mini-window,
.mini-card,
.mini-console,
.mini-verdict,
.mini-compare,
.mini-divergence,
.mini-trace,
.mini-trace-detail,
.mini-trace-controls {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: var(--color-bg-elevated);
}
.mini-window {
  overflow: hidden;
}
.mini-window-bar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.55rem 0.7rem;
  border-bottom: 1px solid var(--color-line);
  background: var(--color-bg-raised);
}
.mini-window-bar > span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-line-strong);
}
.mini-window-bar code {
  margin-left: 0.4rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.mini-window pre {
  margin: 0;
  padding: var(--space-4);
  color: var(--code-text);
  font-family: var(--font-mono);
  font-size: 0.88rem;
  line-height: 1.9;
  overflow-x: auto;
}
.mini-window pre .ln {
  display: inline-block;
  width: 1.6rem;
  color: var(--color-muted-light);
  user-select: none;
}
.code-accent {
  color: var(--color-brand-light);
}
.mini-run-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-line);
}
.engine-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-success);
}
.engine-chip i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-success);
}
.mini-run-button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.8rem;
  border-radius: var(--radius-xs);
  background: var(--color-brand);
  color: var(--color-brand-ink);
  font-size: var(--text-sm);
  font-weight: var(--font-weight-semibold);
}
.mini-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
}
.mini-kicker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.mini-field {
  display: grid;
  gap: 0.2rem;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-xs);
  background: var(--color-bg-deep);
}
.mini-field span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.mini-field strong {
  font-size: var(--text-lg);
  color: var(--color-ink);
}
.mini-field p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-confidence {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-confidence strong {
  font-family: var(--font-mono);
  color: var(--color-brand-light);
}
.mini-meter {
  flex: 1;
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--color-line);
  overflow: hidden;
}
.mini-meter i {
  display: block;
  height: 100%;
  background: var(--color-brand);
}
.mini-lock {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  align-self: flex-start;
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--color-success-border);
  border-radius: var(--radius-full);
  background: var(--color-success-bg);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-success);
}
.mini-console {
  display: flex;
  flex-direction: column;
  padding: var(--space-4);
  background: var(--code-bg);
  border-color: var(--color-line-strong);
}
.mini-console pre {
  margin: var(--space-2) 0;
  color: var(--code-text);
  font-family: var(--font-mono);
  font-size: 1.15rem;
  line-height: 1.8;
}
.mini-footnote {
  margin-top: auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.mini-verdict {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-color: var(--color-warning-border);
  background: var(--color-warning-bg);
}
.verdict-symbol {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 50%;
  color: var(--color-warning);
}
.mini-verdict strong {
  color: var(--color-ink);
}
.mini-verdict p {
  margin: 0.2rem 0 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  overflow: hidden;
}
.mini-compare > div {
  display: grid;
  gap: 0.25rem;
  padding: var(--space-4);
  background: var(--color-bg-elevated);
}
.mini-compare code {
  font-size: var(--text-lg);
  color: var(--color-ink);
}
.mini-divergence {
  padding: var(--space-4);
  border-left: 2px solid var(--color-warning);
}
.mini-divergence span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.mini-divergence p {
  margin: 0.3rem 0 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-divergence code {
  color: var(--color-ink);
}

.trace-vignette {
  width: min(820px, 100%);
}
.mini-trace-controls {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0.6rem 0.8rem;
}
.mini-play {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-xs);
  background: var(--color-brand-lighter);
  color: var(--color-brand-light);
}
.mini-step {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-speed {
  margin-left: auto;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-xs);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.mini-trace {
  overflow: hidden;
}
.mini-trace-head,
.mini-trace-row {
  display: grid;
  grid-template-columns: 2.4rem 3.6rem 2.6rem minmax(0, 1fr) 3.4rem;
  gap: var(--space-2);
  align-items: center;
  padding: 0.42rem 0.7rem;
  font-size: var(--text-xs);
}
.mini-trace-head {
  border-bottom: 1px solid var(--color-line);
  background: var(--color-bg-raised);
  font-family: var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.mini-trace-row {
  border-bottom: 1px solid rgba(240, 237, 246, 0.04);
  color: var(--color-muted);
  transition:
    background-color var(--transition-base),
    color var(--transition-base);
}
.mini-trace-row code {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-ink-soft);
  font-family: var(--font-mono);
}
.mini-trace-row strong {
  font-family: var(--font-mono);
  color: var(--color-brand-light);
}
.mini-trace-row.current {
  background: var(--color-brand-lighter);
  box-shadow: inset 3px 0 0 var(--color-brand);
  color: var(--color-ink);
}
.mini-trace-row.current code {
  color: var(--color-ink);
}
.mini-trace-detail {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: 0.65rem 0.8rem;
}
.mini-trace-detail code {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-ink);
}
.mini-chip {
  margin-left: auto;
  padding: 0.22rem 0.5rem;
  border: 1px solid var(--color-brand);
  border-radius: var(--radius-full);
  background: var(--color-brand-lighter);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-brand-light);
}
.mini-question {
  margin: 0;
  font-size: var(--text-base);
  color: var(--color-ink);
}
.mini-options {
  display: grid;
  gap: var(--space-2);
}
.mini-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.mini-option i {
  width: 14px;
  height: 14px;
  border: 1px solid var(--color-line-strong);
  border-radius: 50%;
}
.mini-option.selected {
  border-color: var(--color-brand);
  background: var(--color-brand-lighter);
  color: var(--color-ink);
}
.mini-option.selected i {
  border: 4px solid var(--color-brand);
  background: var(--color-bg-elevated);
}
.mini-check {
  align-self: flex-start;
  margin-top: var(--space-2);
}
.evidence-card {
  justify-content: flex-start;
}
.evidence-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-xs);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
.evidence-row.supports strong {
  color: var(--color-success);
}
.evidence-row.contradicts strong {
  color: var(--color-warning);
}
.mini-evidence-note {
  margin: auto 0 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}
.vignette-close {
  width: min(720px, 100%);
  margin: 0 auto;
  display: grid;
  gap: var(--space-5);
  justify-items: center;
}
.close-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-2);
  width: 100%;
}
.close-step {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.65rem;
  border: 1px solid var(--color-success-border);
  border-radius: var(--radius-xs);
  background: var(--color-success-bg);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}
.close-step span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-success);
}
.close-badges {
  display: flex;
  gap: var(--space-3);
  flex-wrap: wrap;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.close-badges span {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.close-badges i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-success);
}
.close-note {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  text-align: center;
}
.close-note strong {
  color: var(--color-ink-soft);
}
.demo-finish {
  white-space: nowrap;
}

.demo-caption {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-5);
  padding: var(--space-5);
  border-top: 1px solid var(--color-line);
  background: var(--color-bg-raised);
}
.demo-copy {
  max-width: 46rem;
}
.demo-copy h2 {
  margin: 0.25rem 0 0;
  font-size: clamp(1.25rem, 2vw, 1.6rem);
}
.demo-copy p {
  margin: 0.45rem 0 0;
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}
.demo-copy .demo-disclaimer {
  margin-top: 0.55rem;
  padding-top: 0.5rem;
  border-top: 1px dashed var(--color-line);
  font-family: var(--font-code);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.demo-navigation {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}
.demo-nav {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--color-ink-soft);
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}
.demo-nav:hover:not(:disabled) {
  border-color: var(--color-brand);
  background: var(--color-bg-hover);
  color: var(--color-ink);
}
.demo-nav:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.demo-nav-next {
  border-color: var(--color-brand);
  color: var(--color-brand-light);
}
.demo-dots {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 0.35rem;
}
.demo-dot {
  position: relative;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}
.demo-dot::after {
  content: "";
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background: var(--color-line-strong);
  transition: transform var(--transition-fast);
}
.demo-dot:hover::after {
  transform: scale(1.35);
  background: var(--color-muted);
}
.demo-dot.done::after {
  background: var(--color-brand);
}
.demo-dot.active::after {
  background: var(--color-brand-light);
  transform: scale(1.35);
}
.demo-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--color-line);
}
.demo-progress span {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  background: var(--color-brand);
  transition: transform var(--dur-fast) var(--ease-standard);
}
.demo-progress-scene {
  opacity: 0.4;
}
.demo-progress-total {
  opacity: 0.9;
}

.demo-scene-enter-active,
.demo-scene-leave-active {
  transition:
    opacity var(--dur-fast) var(--ease-exit),
    transform var(--dur-fast) var(--ease-exit);
}
.demo-scene-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.demo-scene-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 900px) {
  .demo-dialog {
    max-height: calc(100vh - 1rem);
  }
  .demo-stage {
    padding: var(--space-4);
  }
  .demo-vignette {
    min-height: 320px;
  }
  .vignette-grid {
    grid-template-columns: 1fr;
  }
  .demo-caption {
    align-items: flex-start;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
  }
  .demo-navigation {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 620px) {
  .demo-overlay {
    padding: 0;
    place-items: stretch;
  }
  .demo-dialog {
    max-height: 100vh;
    border-radius: 0;
    border: 0;
  }
  .demo-head {
    padding: var(--space-3) var(--space-4);
  }
  .demo-kicker-time {
    display: none;
  }
  .demo-control span {
    display: none;
  }
  .demo-vignette {
    min-height: 0;
  }
  .mini-trace-head,
  .mini-trace-row {
    grid-template-columns: 2rem 3rem 2rem minmax(0, 1fr);
  }
  .mini-trace-head span:last-child,
  .mini-trace-row strong {
    display: none;
  }
  .close-grid {
    grid-template-columns: 1fr 1fr;
  }
  .demo-dots {
    display: none;
  }
}

.demo-overlay.projector .demo-dialog {
  width: min(1080px, 92%);
}

.demo-overlay.projector .demo-dialog .demo-head {
  padding: var(--space-5) var(--space-6);
}

.demo-overlay.projector .demo-dialog .demo-stage {
  padding: var(--space-6);
}

.demo-overlay.projector .demo-dialog .demo-caption {
  padding: var(--space-6);
}

.demo-overlay.projector .demo-dialog .demo-caption h2 {
  font-size: clamp(1.75rem, 3vw, 2.25rem);
}

.demo-overlay.projector .demo-dialog .demo-caption p {
  font-size: var(--text-lg);
}
</style>
