<script setup lang="ts">
import { ref } from "vue";

const activeStage = ref<"P" | "A" | "C" | "T">("P");

const stages = [
  {
    key: "P",
    index: "01",
    name: "Predicción",
    kicker: "Modelo Mental",
    action: "Escribe salida, variables y confianza",
    seal: "Se congela e inmuta",
    color: "#5b7cff",
    bg: "rgba(91, 124, 255, 0.12)",
    detail: "El estudiante explicita su hipótesis antes de ver la salida. Se conserva para contrastar después sin sesgo de retrospección.",
  },
  {
    key: "A",
    index: "02",
    name: "Análisis",
    kicker: "Ejecución Real",
    action: "Python ejecuta en Pyodide",
    seal: "Divergencia determinable",
    color: "#35d6a4",
    bg: "rgba(53, 214, 164, 0.12)",
    detail: "El código corre en el navegador. La traza revela el flujo línea por línea y compara la predicción con el comportamiento real.",
  },
  {
    key: "C",
    index: "03",
    name: "Contraste",
    kicker: "Diagnóstico Adaptativo",
    action: "Micropruebas discriminantes",
    seal: "supports / contradicts / insufficient",
    color: "#ffb547",
    bg: "rgba(255, 181, 71, 0.12)",
    detail: "Selección matemática y determinista de micropruebas que separan explicaciones alternativas y refinan la evidencia.",
  },
  {
    key: "T",
    index: "04",
    name: "Transferencia",
    kicker: "Nuevo Contexto",
    action: "Aplica en otro ejercicio",
    seal: "Observación situada",
    color: "#d29bff",
    bg: "rgba(210, 155, 255, 0.12)",
    detail: "Verifica si el razonamiento se traslada a un caso diferente sin andamiaje. Un acierto puntual no se etiqueta como maestría.",
  },
] as const;
</script>

<template>
  <div class="method-diagram">
    <div class="stage-stepper" role="tablist" aria-label="Fases del Método PACT">
      <button
        v-for="s in stages"
        :key="s.key"
        type="button"
        role="tab"
        :aria-selected="activeStage === s.key"
        class="stage-tab"
        :class="{ active: activeStage === s.key }"
        :style="{ '--stage-col': s.color, '--stage-bg': s.bg }"
        @click="activeStage = s.key"
      >
        <span class="stage-num">{{ s.index }}</span>
        <span class="stage-title">{{ s.name }}</span>
        <span class="stage-kicker">{{ s.kicker }}</span>
      </button>
    </div>

    <!-- Representación gráfica central SVG -->
    <p class="diagram-scroll-hint" aria-hidden="true">Desliza para ver las cuatro etapas →</p>
    <div class="diagram-canvas">
      <svg viewBox="0 0 760 160" fill="none" class="canvas-svg" aria-hidden="true">
        <defs>
          <linearGradient id="pact-flow-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#5b7cff" />
            <stop offset="33%" stop-color="#35d6a4" />
            <stop offset="66%" stop-color="#ffb547" />
            <stop offset="100%" stop-color="#d29bff" />
          </linearGradient>
        </defs>

        <!-- Eje de flujo continuo -->
        <path d="M70 80 H690" stroke="url(#pact-flow-line)" stroke-width="3" stroke-linecap="round" opacity="0.6" />
        <path d="M70 80 H690" stroke="rgba(240, 237, 230, 0.15)" stroke-width="1" stroke-dasharray="4 6" />

        <!-- Estación 1: Predicción (P) -->
        <g class="stage-node" :class="{ active: activeStage === 'P' }" @click="activeStage = 'P'">
          <circle cx="100" cy="80" r="32" fill="#0b0e17" stroke="#5b7cff" :stroke-width="activeStage === 'P' ? 3.5 : 2" />
          <circle cx="100" cy="80" r="22" fill="#5b7cff" :fill-opacity="activeStage === 'P' ? 0.35 : 0.15" />
          <!-- Icono candado / sello -->
          <path d="M95 78v-4a5 5 0 0 1 10 0v4 M93 78h14v10H93z" stroke="#5b7cff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <text x="100" y="132" text-anchor="middle" class="svg-node-label">01 · Predicción</text>
          <text x="100" y="146" text-anchor="middle" class="svg-node-sub">Inmutable</text>
        </g>

        <!-- Conector P -> A -->
        <path d="M140 80 L230 80" stroke="#5b7cff" stroke-width="2" stroke-dasharray="3 3" opacity="0.8" />
        <polygon points="230,80 222,75 222,85" fill="#35d6a4" />

        <!-- Estación 2: Análisis (A) -->
        <g class="stage-node" :class="{ active: activeStage === 'A' }" @click="activeStage = 'A'">
          <circle cx="280" cy="80" r="32" fill="#0b1713" stroke="#35d6a4" :stroke-width="activeStage === 'A' ? 3.5 : 2" />
          <circle cx="280" cy="80" r="22" fill="#35d6a4" :fill-opacity="activeStage === 'A' ? 0.35 : 0.15" />
          <!-- Icono traza / terminal -->
          <path d="M273 75l5 5-5 5 M283 85h5" stroke="#35d6a4" stroke-width="2" stroke-linecap="round" />
          <text x="280" y="132" text-anchor="middle" class="svg-node-label">02 · Análisis</text>
          <text x="280" y="146" text-anchor="middle" class="svg-node-sub">Python real</text>
        </g>

        <!-- Conector A -> C -->
        <path d="M320 80 L430 80" stroke="#35d6a4" stroke-width="2" stroke-dasharray="3 3" opacity="0.8" />
        <polygon points="430,80 422,75 422,85" fill="#ffb547" />

        <!-- Estación 3: Contraste (C) -->
        <g class="stage-node" :class="{ active: activeStage === 'C' }" @click="activeStage = 'C'">
          <circle cx="480" cy="80" r="32" fill="#17140b" stroke="#ffb547" :stroke-width="activeStage === 'C' ? 3.5 : 2" />
          <circle cx="480" cy="80" r="22" fill="#ffb547" :fill-opacity="activeStage === 'C' ? 0.35 : 0.15" />
          <!-- Icono balanza / micropruebas -->
          <path d="M480 72v16 M473 76h14 M471 83l2-5 2 5z M485 83l2-5 2 5z" stroke="#ffb547" stroke-width="2" stroke-linecap="round" />
          <text x="480" y="132" text-anchor="middle" class="svg-node-label">03 · Contraste</text>
          <text x="480" y="146" text-anchor="middle" class="svg-node-sub">Discriminación</text>
        </g>

        <!-- Conector C -> T -->
        <path d="M520 80 L620 80" stroke="#ffb547" stroke-width="2" stroke-dasharray="3 3" opacity="0.8" />
        <polygon points="620,80 612,75 612,85" fill="#d29bff" />

        <!-- Estación 4: Transferencia (T) -->
        <g class="stage-node" :class="{ active: activeStage === 'T' }" @click="activeStage = 'T'">
          <circle cx="660" cy="80" r="32" fill="#150b1c" stroke="#d29bff" :stroke-width="activeStage === 'T' ? 3.5 : 2" />
          <circle cx="660" cy="80" r="22" fill="#d29bff" :fill-opacity="activeStage === 'T' ? 0.35 : 0.15" />
          <!-- Icono compás / nuevo caso -->
          <circle cx="660" cy="80" r="10" stroke="#d29bff" stroke-width="2.2" />
          <path d="M660 73v4 M660 83v4 M653 80h4 M663 80h4" stroke="#d29bff" stroke-width="2.2" />
          <text x="660" y="132" text-anchor="middle" class="svg-node-label">04 · Transferencia</text>
          <text x="660" y="146" text-anchor="middle" class="svg-node-sub">Nuevo contexto</text>
        </g>
      </svg>
    </div>

    <!-- Tarjeta informativa de la fase seleccionada -->
    <div
      v-for="s in stages"
      :key="`card-${s.key}`"
      v-show="activeStage === s.key"
      class="stage-card"
      :style="{ '--stage-col': s.color, '--stage-bg': s.bg }"
    >
      <div class="card-head">
        <span class="card-pill">{{ s.index }} · {{ s.name }}</span>
        <span class="card-seal">{{ s.seal }}</span>
      </div>
      <h3 class="card-title">{{ s.action }}</h3>
      <p class="card-detail">{{ s.detail }}</p>
    </div>
  </div>
</template>

<style scoped>
.method-diagram {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  max-width: 100%;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(91, 124, 255, 0.05), transparent 70%),
    rgba(8, 9, 14, 0.85);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: 0 16px 40px -12px rgba(0, 0, 0, 0.6);
}

.stage-stepper {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.stage-tab {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: var(--space-3) var(--space-4);
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  cursor: pointer;
  color: var(--color-ink-soft);
  text-align: left;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.stage-tab:hover {
  background: var(--stage-bg);
  border-color: var(--stage-col);
  color: var(--color-ink);
  transform: translateY(-1px);
}

.stage-tab.active {
  background: var(--stage-bg);
  border-color: var(--stage-col);
  color: var(--color-ink);
  box-shadow: 0 0 16px -4px var(--stage-bg);
}

.stage-num {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--stage-col);
  font-weight: 700;
  margin-bottom: 2px;
}

.stage-title {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 600;
  line-height: var(--leading-tight);
}

.stage-kicker {
  font-size: var(--text-xs);
  color: var(--color-muted);
  margin-top: 2px;
}

.diagram-canvas {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  padding: var(--space-2) 0;
  -webkit-overflow-scrolling: touch;
}
.diagram-scroll-hint {
  display: none;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}

.canvas-svg {
  width: 100%;
  min-width: 680px;
  max-width: 760px;
  margin: 0 auto;
  display: block;
}

.stage-node {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.stage-node:hover {
  transform: translateY(-2px);
}

.stage-node.active circle:first-child {
  filter: drop-shadow(0 0 8px currentColor);
}

.svg-node-label {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  fill: var(--color-ink);
}

.svg-node-sub {
  font-family: var(--font-mono);
  font-size: 10px;
  fill: var(--color-muted);
}

.stage-card {
  border-left: 3px solid var(--stage-col);
  border-top: 3px solid var(--stage-col);
  background: var(--stage-bg);
  border-radius: var(--radius-sm);
  padding: var(--space-4) var(--space-5);
  animation: fadeIn 0.25s ease;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.card-pill {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--stage-col);
  background: color-mix(in srgb, var(--stage-col) 16%, transparent);
  border: 1px solid color-mix(in srgb, var(--stage-col) 40%, transparent);
  border-radius: var(--radius-full);
  padding: 0.18rem 0.55rem;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.card-seal {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink);
  background: rgba(0, 0, 0, 0.4);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card-title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  color: var(--color-ink);
  margin-bottom: var(--space-1);
}

.card-detail {
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-normal);
  margin: 0;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .diagram-scroll-hint {
    display: block;
  }
  .stage-stepper {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stage-stepper {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage-node,
  .stage-tab,
  .stage-card {
    transition: none !important;
    animation: none !important;
    transform: none !important;
  }
}
</style>
