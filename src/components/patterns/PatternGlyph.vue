<script setup lang="ts">
/**
 * Glifo pedagógico de los cuatro patrones. Se conserva aunque hoy no tenga un
 * importador productivo: documenta la identidad visual de RANGE, ACUMULADORES,
 * CONDICIONALES y FUNCIONES, y puede reutilizarse en materiales o lecciones.
 * La animación es opcional y se desactiva con `prefers-reduced-motion`.
 */
import { computed } from "vue";
import type { DiagnosisPatternId } from "../../domain/diagnosis/hypotheses";
import { PATTERN_PRESENTATION } from "./patternMeta";

const props = withDefaults(
  defineProps<{
    patternId: DiagnosisPatternId;
    animated?: boolean;
    compact?: boolean;
  }>(),
  { animated: false, compact: false },
);

const accent = computed(() => PATTERN_PRESENTATION[props.patternId].accent);
</script>

<template>
  <div class="pattern-glyph" :class="[`glyph-${patternId.toLowerCase()}`, { compact, animated }]" :style="{ '--glyph-accent': accent }">
    <svg viewBox="0 0 360 170" fill="none" aria-hidden="true">
      <!-- retícula común -->
      <g class="glyph-grid" stroke="currentColor" stroke-width="0.5" opacity="0.32">
        <path d="M0 34H360M0 85H360M0 136H360" />
        <path d="M45 0V170M120 0V170M180 0V170M240 0V170M315 0V170" />
      </g>
      <g class="glyph-crosses" stroke="currentColor" stroke-width="0.9" opacity="0.5">
        <path d="M22 20v10M17 25h10M338 142v10M333 147h10" />
      </g>

      <!-- RANGE -->
      <g v-if="patternId === 'RANGE'" class="glyph-range">
        <text x="28" y="26" class="glyph-kicker">range(1, 5)</text>
        <path d="M36 88H324" stroke="currentColor" stroke-width="1.1" opacity="0.55" />
        <g stroke="currentColor" stroke-width="1" opacity="0.4">
          <path d="M60 80v16M120 80v16M180 80v16M240 80v16M300 80v16" />
        </g>
        <g>
          <circle cx="60" cy="88" r="14" class="node" />
          <circle cx="120" cy="88" r="14" class="node" />
          <circle cx="180" cy="88" r="14" class="node node-active" />
          <circle cx="240" cy="88" r="14" class="node" />
          <text x="60" y="93" text-anchor="middle" class="glyph-num">1</text>
          <text x="120" y="93" text-anchor="middle" class="glyph-num">2</text>
          <text x="180" y="93" text-anchor="middle" class="glyph-num glyph-accent">3</text>
          <text x="240" y="93" text-anchor="middle" class="glyph-num">4</text>
        </g>
        <g class="stop-mark">
          <circle cx="300" cy="88" r="14" stroke="var(--color-signal)" stroke-dasharray="3 3" />
          <path d="M294 82l12 12M306 82l-12 12" stroke="var(--color-signal)" stroke-width="1.3" />
          <text x="300" y="122" text-anchor="middle" class="glyph-mini glyph-red">fin excluido</text>
        </g>
        <path
          class="glyph-flow"
          d="M60 112c0 28 180 28 180 0"
          stroke="var(--glyph-accent)"
          stroke-width="1.2"
          stroke-dasharray="5 5"
        />
        <path d="M234 108l6 5-8 3" stroke="var(--glyph-accent)" stroke-width="1.3" />
        <text x="150" y="158" class="glyph-mini">4 valores · 4 vueltas</text>
      </g>

      <!-- ACUMULADORES -->
      <g v-else-if="patternId === 'ACUMULADORES'" class="glyph-accumulators">
        <text x="28" y="26" class="glyph-kicker">total += n</text>
        <g>
          <rect x="42" y="112" width="34" height="26" rx="3" class="bar" />
          <rect x="84" y="94" width="34" height="44" rx="3" class="bar" />
          <rect x="126" y="68" width="34" height="70" rx="3" class="bar bar-active" />
          <text x="59" y="130" text-anchor="middle" class="glyph-mini">1</text>
          <text x="101" y="112" text-anchor="middle" class="glyph-mini">3</text>
          <text x="143" y="86" text-anchor="middle" class="glyph-mini">6</text>
        </g>
        <g class="accumulator-out">
          <path d="M190 92h32" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4" />
          <path d="M218 87l6 5-6 5" stroke="currentColor" stroke-width="1.2" />
          <rect x="232" y="64" width="96" height="56" rx="8" stroke="var(--glyph-accent)" stroke-width="1.2" />
          <text x="280" y="86" text-anchor="middle" class="glyph-mini">valor anterior</text>
          <text x="280" y="108" text-anchor="middle" class="glyph-num glyph-accent">+ nuevo</text>
        </g>
        <path class="glyph-flow" d="M53 146c-18 0-22-70 0-70M95 146c-18 0-28-84 0-84M137 146c-18 0-34-100 0-100" stroke="var(--glyph-accent)" stroke-width="1" opacity="0.5" stroke-dasharray="3 5" />
        <text x="42" y="158" class="glyph-mini">el estado se conserva</text>
      </g>

      <!-- CONDICIONALES -->
      <g v-else-if="patternId === 'CONDICIONALES'" class="glyph-conditionals">
        <text x="28" y="26" class="glyph-kicker">if · elif · else</text>
        <path d="M180 46l34 30-34 30-34-30z" stroke="var(--glyph-accent)" stroke-width="1.2" />
        <text x="180" y="81" text-anchor="middle" class="glyph-mini">condición</text>
        <path d="M146 76H104V112" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4" />
        <path d="M214 76h42v36" stroke="var(--color-signal)" stroke-width="1.2" stroke-dasharray="4 4" />
        <path d="M100 107l4 6 4-6M252 107l4 6 4-6" stroke="currentColor" stroke-width="1.2" />
        <g>
          <rect x="62" y="112" width="84" height="34" rx="6" class="branch" />
          <text x="104" y="133" text-anchor="middle" class="glyph-mini">rama if</text>
          <rect x="212" y="112" width="88" height="34" rx="6" class="branch branch-off" />
          <text x="256" y="133" text-anchor="middle" class="glyph-mini glyph-red">rama else</text>
        </g>
        <text x="84" y="68" text-anchor="middle" class="glyph-mini glyph-green">True</text>
        <text x="276" y="68" text-anchor="middle" class="glyph-mini glyph-red">False</text>
        <path class="glyph-flow" d="M104 146v10h152v-10" stroke="currentColor" stroke-width="1" opacity="0.4" />
      </g>

      <!-- FUNCIONES -->
      <g v-else class="glyph-functions">
        <text x="28" y="26" class="glyph-kicker">def · return</text>
        <g>
          <rect x="30" y="62" width="66" height="46" rx="6" class="branch" />
          <text x="63" y="81" text-anchor="middle" class="glyph-mini">entrada</text>
          <text x="63" y="97" text-anchor="middle" class="glyph-num">4</text>
        </g>
        <path d="M96 85h28" stroke="var(--glyph-accent)" stroke-width="1.2" stroke-dasharray="4 4" />
        <path d="M120 80l6 5-6 5" stroke="var(--glyph-accent)" stroke-width="1.2" />
        <g>
          <rect x="128" y="52" width="102" height="66" rx="12" stroke="var(--glyph-accent)" stroke-width="1.2" />
          <text x="179" y="78" text-anchor="middle" class="glyph-mini">función</text>
          <text x="179" y="96" text-anchor="middle" class="glyph-num glyph-accent">× 2</text>
          <path d="M150 111v7M179 111v7M208 111v7" stroke="currentColor" stroke-width="1" opacity="0.4" />
        </g>
        <path d="M230 85h28" stroke="var(--glyph-accent)" stroke-width="1.2" stroke-dasharray="4 4" />
        <path d="M254 80l6 5-6 5" stroke="var(--glyph-accent)" stroke-width="1.2" />
        <g>
          <rect x="262" y="62" width="70" height="46" rx="6" class="branch branch-on" />
          <text x="297" y="81" text-anchor="middle" class="glyph-mini">salida</text>
          <text x="297" y="99" text-anchor="middle" class="glyph-num glyph-accent">8</text>
        </g>
        <path class="glyph-flow" d="M30 132h302" stroke="currentColor" stroke-width="1" stroke-dasharray="3 6" opacity="0.4" />
        <text x="30" y="152" class="glyph-mini">parámetro → proceso → return</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.pattern-glyph {
  width: 100%;
  min-width: 0;
  color: rgba(240, 237, 230, 0.48);
}
.pattern-glyph svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.pattern-glyph.compact svg {
  max-height: 120px;
}

.glyph-grid {
  color: var(--glyph-accent);
}
.glyph-kicker,
.glyph-mini,
.glyph-num,
text {
  font-family: var(--font-mono);
}
.glyph-kicker {
  fill: var(--color-muted);
  font-size: 8.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.glyph-mini {
  fill: var(--color-muted);
  font-size: 7.5px;
  letter-spacing: 0.02em;
}
.glyph-num {
  fill: var(--color-ink);
  font-size: 12px;
  font-weight: 600;
}
.glyph-accent {
  fill: var(--glyph-accent);
}
.glyph-red {
  fill: var(--color-signal-light);
}
.glyph-green {
  fill: var(--color-success);
}

.node {
  fill: #0c0d11;
  stroke: rgba(240, 237, 230, 0.28);
  stroke-width: 1;
  transition: fill var(--transition-base), stroke var(--transition-base), stroke-width var(--transition-base);
}
.node-active {
  fill: color-mix(in srgb, var(--glyph-accent) 18%, #0c0d11);
  stroke: var(--glyph-accent);
  stroke-width: 1.4;
}
.stop-mark circle {
  fill: rgba(237, 61, 74, 0.05);
}

.bar {
  fill: rgba(240, 237, 230, 0.05);
  stroke: rgba(240, 237, 230, 0.18);
  stroke-width: 1;
}
.bar-active {
  fill: color-mix(in srgb, var(--glyph-accent) 18%, transparent);
  stroke: var(--glyph-accent);
  stroke-width: 1.2;
}

.branch {
  fill: rgba(240, 237, 230, 0.035);
  stroke: rgba(240, 237, 230, 0.22);
  stroke-width: 1;
}
.branch-off {
  fill: rgba(237, 61, 74, 0.04);
  stroke: rgba(237, 61, 74, 0.32);
}
.branch-on {
  fill: color-mix(in srgb, var(--glyph-accent) 10%, transparent);
  stroke: var(--glyph-accent);
}

/* Movimiento optativo de los diagramas. No se reproduce por defecto ni
   cuando el usuario ha reducido el movimiento en sus preferencias. */
@keyframes glyph-breathe {
  from {
    opacity: 0.3;
  }
  to {
    opacity: 0.6;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .pattern-glyph.animated:not(.compact) .glyph-flow {
    animation: glyph-breathe var(--dur-ambient) var(--ease-standard) infinite alternate;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pattern-glyph .glyph-flow {
    animation: none;
  }
}
</style>
