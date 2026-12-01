<script setup lang="ts">
import { computed } from "vue";
import type { DiagnosisPatternId } from "../domain/diagnosis/hypotheses";
import { PATTERN_PRESENTATION } from "./patternMeta";

const props = withDefaults(
  defineProps<{
    patternId: DiagnosisPatternId;
    size?: "sm" | "md" | "lg";
  }>(),
  { size: "md" },
);

const accent = computed(() => PATTERN_PRESENTATION[props.patternId]?.accent ?? "#5b7cff");
</script>

<template>
  <div class="pattern-illustration" :class="[`illust-${patternId.toLowerCase()}`, `size-${size}`]" :style="{ '--illust-accent': accent }">
    <!-- RANGE: Secuencias numéricas e intervalo con límite exclusivo -->
    <svg v-if="patternId === 'RANGE'" viewBox="0 0 400 220" fill="none" class="illust-svg" aria-hidden="true">
      <defs>
        <linearGradient id="range-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--illust-accent)" stop-opacity="0.8" />
          <stop offset="70%" stop-color="var(--illust-accent)" stop-opacity="0.3" />
          <stop offset="100%" stop-color="var(--color-signal)" stop-opacity="0.9" />
        </linearGradient>
        <filter id="range-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Grid de laboratorio -->
      <g stroke="rgba(240, 237, 230, 0.05)" stroke-width="1">
        <line x1="20" y1="50" x2="380" y2="50" />
        <line x1="20" y1="110" x2="380" y2="110" />
        <line x1="20" y1="170" x2="380" y2="170" />
        <line x1="80" y1="20" x2="80" y2="200" />
        <line x1="160" y1="20" x2="160" y2="200" />
        <line x1="240" y1="20" x2="240" y2="200" />
        <line x1="320" y1="20" x2="320" y2="200" />
      </g>

      <!-- Eje de progresión -->
      <line x1="50" y1="110" x2="350" y2="110" stroke="url(#range-grad)" stroke-width="3" stroke-linecap="round" />

      <!-- Puntos de la secuencia incluidos -->
      <!-- Nodo 1: inicio 2 -->
      <g class="node-included" filter="url(#range-glow)">
        <circle cx="80" cy="110" r="18" fill="#0c0e15" stroke="var(--illust-accent)" stroke-width="2.5" />
        <circle cx="80" cy="110" r="6" fill="var(--illust-accent)" />
        <text x="80" y="80" text-anchor="middle" class="node-tag">inicio</text>
        <text x="80" y="150" text-anchor="middle" class="node-val">2</text>
      </g>

      <!-- Nodo 2: valor 3 -->
      <g class="node-included">
        <circle cx="160" cy="110" r="16" fill="#0c0e15" stroke="var(--illust-accent)" stroke-width="2" />
        <circle cx="160" cy="110" r="5" fill="var(--illust-accent)" />
        <text x="160" y="150" text-anchor="middle" class="node-val">3</text>
      </g>

      <!-- Nodo 3: valor 4 -->
      <g class="node-included">
        <circle cx="240" cy="110" r="16" fill="#0c0e15" stroke="var(--illust-accent)" stroke-width="2" />
        <circle cx="240" cy="110" r="5" fill="var(--illust-accent)" />
        <text x="240" y="150" text-anchor="middle" class="node-val">4</text>
      </g>

      <!-- Nodo 4: valor 5 -->
      <g class="node-included">
        <circle cx="300" cy="110" r="16" fill="#0c0e15" stroke="var(--illust-accent)" stroke-width="2" />
        <circle cx="300" cy="110" r="5" fill="var(--illust-accent)" />
        <text x="300" y="150" text-anchor="middle" class="node-val">5</text>
      </g>

      <!-- Nodo Excluido: tope 6 -->
      <g class="node-excluded">
        <circle cx="350" cy="110" r="18" fill="#140a0c" stroke="var(--color-signal)" stroke-width="2" stroke-dasharray="4 3" />
        <path d="M343 103l14 14M357 103l-14 14" stroke="var(--color-signal)" stroke-width="2.2" stroke-linecap="round" />
        <text x="350" y="80" text-anchor="middle" class="node-tag-signal">fin excluido</text>
        <text x="350" y="150" text-anchor="middle" class="node-val-signal">6</text>
      </g>

      <!-- Arco de bucle iterativo -->
      <path d="M80 135 C 140 190, 240 190, 300 135" fill="none" stroke="var(--illust-accent)" stroke-width="1.8" stroke-dasharray="6 4" opacity="0.75" />
      <polygon points="302,130 294,138 305,142" fill="var(--illust-accent)" />
      <text x="190" y="195" text-anchor="middle" class="meta-label">4 iteraciones observadas en Python</text>
    </svg>

    <!-- ACUMULADORES: Depósito de estado progresivo -->
    <svg v-else-if="patternId === 'ACUMULADORES'" viewBox="0 0 400 220" fill="none" class="illust-svg" aria-hidden="true">
      <defs>
        <linearGradient id="acc-grad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="var(--illust-accent)" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#5ff4c5" stop-opacity="0.4" />
        </linearGradient>
      </defs>

      <!-- Grid de fondo -->
      <g stroke="rgba(240, 237, 230, 0.05)" stroke-width="1">
        <line x1="30" y1="40" x2="370" y2="40" />
        <line x1="30" y1="100" x2="370" y2="100" />
        <line x1="30" y1="160" x2="370" y2="160" />
      </g>

      <!-- Bloques de acumulación progresiva -->
      <!-- Iteración 1: +1 -->
      <g>
        <rect x="50" y="130" width="50" height="40" rx="6" fill="#10171a" stroke="rgba(53, 214, 164, 0.3)" stroke-width="1.5" />
        <rect x="50" y="145" width="50" height="25" rx="4" fill="var(--illust-accent)" fill-opacity="0.25" />
        <text x="75" y="120" text-anchor="middle" class="node-tag">paso 1</text>
        <text x="75" y="162" text-anchor="middle" class="node-val">total=1</text>
      </g>

      <!-- Flecha de suma -->
      <path d="M106 150 L124 150" stroke="var(--illust-accent)" stroke-width="2" stroke-linecap="round" />
      <text x="115" y="142" text-anchor="middle" class="sign-plus">+</text>

      <!-- Iteración 2: +2 = 3 -->
      <g>
        <rect x="130" y="100" width="56" height="70" rx="6" fill="#10171a" stroke="rgba(53, 214, 164, 0.45)" stroke-width="1.5" />
        <rect x="130" y="125" width="56" height="45" rx="4" fill="var(--illust-accent)" fill-opacity="0.4" />
        <text x="158" y="90" text-anchor="middle" class="node-tag">paso 2</text>
        <text x="158" y="152" text-anchor="middle" class="node-val">total=3</text>
      </g>

      <!-- Flecha de suma -->
      <path d="M192 150 L210 150" stroke="var(--illust-accent)" stroke-width="2" stroke-linecap="round" />
      <text x="201" y="142" text-anchor="middle" class="sign-plus">+</text>

      <!-- Iteración 3: +3 = 6 (Final) -->
      <g>
        <rect x="216" y="60" width="64" height="110" rx="8" fill="#11221e" stroke="var(--illust-accent)" stroke-width="2.5" />
        <rect x="216" y="85" width="64" height="85" rx="6" fill="url(#acc-grad)" />
        <text x="248" y="50" text-anchor="middle" class="node-tag-accent">paso 3 · final</text>
        <text x="248" y="135" text-anchor="middle" class="node-val-lg">total=6</text>
      </g>

      <!-- Comparación didáctica: conservación vs sobreescritura -->
      <g class="callout-box">
        <rect x="300" y="70" width="85" height="90" rx="8" fill="rgba(6, 6, 8, 0.85)" stroke="rgba(240, 237, 230, 0.12)" stroke-width="1" />
        <text x="342" y="92" text-anchor="middle" class="callout-title">Memoria</text>
        <text x="342" y="112" text-anchor="middle" class="callout-item ok">✓ Conserva</text>
        <line x1="310" y1="122" x2="375" y2="122" stroke="rgba(240, 237, 230, 0.08)" />
        <text x="342" y="142" text-anchor="middle" class="callout-item err">✗ No pisa</text>
      </g>

      <text x="200" y="200" text-anchor="middle" class="meta-label">El valor anterior se almacena y se actualiza sucesivamente</text>
    </svg>

    <!-- CONDICIONALES: Bifurcación y compuertas booleanas -->
    <svg v-else-if="patternId === 'CONDICIONALES'" viewBox="0 0 400 220" fill="none" class="illust-svg" aria-hidden="true">
      <defs>
        <linearGradient id="cond-true" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--illust-accent)" />
          <stop offset="100%" stop-color="#3ddc97" />
        </linearGradient>
      </defs>

      <!-- Entrada de condición -->
      <g>
        <circle cx="50" cy="110" r="14" fill="#141824" stroke="var(--illust-accent)" stroke-width="2" />
        <text x="50" y="115" text-anchor="middle" class="node-num">1</text>
        <text x="50" y="80" text-anchor="middle" class="node-tag">flujo</text>
      </g>

      <line x1="64" y1="110" x2="110" y2="110" stroke="var(--illust-accent)" stroke-width="2" stroke-linecap="round" />

      <!-- Diamante de Decisión -->
      <g>
        <polygon points="160,65 215,110 160,155 105,110" fill="#1a150c" stroke="var(--illust-accent)" stroke-width="2.2" />
        <text x="160" y="105" text-anchor="middle" class="diamond-cond">if A and B</text>
        <text x="160" y="122" text-anchor="middle" class="diamond-sub">¿ambas True?</text>
      </g>

      <!-- Rama TRUE -->
      <path d="M160 65 L160 40 L280 40" stroke="#3ddc97" stroke-width="2.5" stroke-linecap="round" fill="none" />
      <polygon points="280,40 272,35 272,45" fill="#3ddc97" />
      <rect x="285" y="22" width="95" height="36" rx="6" fill="#0b1a13" stroke="#3ddc97" stroke-width="1.5" />
      <text x="332" y="45" text-anchor="middle" class="branch-text ok">Rama IF (True)</text>
      <text x="210" y="32" class="gate-label ok">True</text>

      <!-- Rama FALSE / ELSE -->
      <path d="M160 155 L160 180 L280 180" stroke="var(--color-signal)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" fill="none" />
      <polygon points="280,180 272,175 272,185" fill="var(--color-signal)" />
      <rect x="285" y="162" width="95" height="36" rx="6" fill="#1a0b0d" stroke="var(--color-signal)" stroke-width="1.5" stroke-opacity="0.8" />
      <text x="332" y="185" text-anchor="middle" class="branch-text err">Rama ELSE</text>
      <text x="210" y="196" class="gate-label err">False</text>

      <text x="200" y="212" text-anchor="middle" class="meta-label">and exige que ambas partes sean verdaderas para activar la rama</text>
    </svg>

    <!-- FUNCIONES: Parámetros, procesamiento y retorno -->
    <svg v-else-if="patternId === 'FUNCIONES'" viewBox="0 0 400 220" fill="none" class="illust-svg" aria-hidden="true">
      <defs>
        <linearGradient id="func-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#191124" />
          <stop offset="100%" stop-color="#241538" />
        </linearGradient>
      </defs>

      <!-- Entrada de argumentos -->
      <g>
        <rect x="30" y="70" width="70" height="34" rx="6" fill="#14111f" stroke="var(--illust-accent)" stroke-width="1.5" />
        <text x="65" y="92" text-anchor="middle" class="arg-text">arg: 5, 4</text>
        <text x="65" y="58" text-anchor="middle" class="node-tag">argumentos</text>
      </g>

      <path d="M100 87 L135 87" stroke="var(--illust-accent)" stroke-width="2" stroke-linecap="round" />
      <polygon points="135,87 127,82 127,92" fill="var(--illust-accent)" />

      <!-- Caja Negra / Ámbito Local de la Función -->
      <g>
        <rect x="140" y="45" width="130" height="130" rx="12" fill="url(#func-grad)" stroke="var(--illust-accent)" stroke-width="2" />
        <text x="205" y="75" text-anchor="middle" class="func-title">def calc(p, q):</text>
        <rect x="155" y="90" width="100" height="26" rx="4" fill="rgba(210, 155, 255, 0.12)" />
        <text x="205" y="107" text-anchor="middle" class="func-code">total = p * q</text>
        <text x="205" y="145" text-anchor="middle" class="func-scope">ámbito local</text>
      </g>

      <!-- Salida: Return vs Print -->
      <!-- Línea Return -->
      <path d="M270 100 L305 100" stroke="#3ddc97" stroke-width="2.5" stroke-linecap="round" />
      <polygon points="305,100 297,95 297,105" fill="#3ddc97" />
      <rect x="310" y="80" width="75" height="40" rx="6" fill="#0c1a14" stroke="#3ddc97" stroke-width="1.8" />
      <text x="347.5" y="100" text-anchor="middle" class="return-text">return 20</text>
      <text x="347.5" y="112" text-anchor="middle" class="return-sub">entrega valor</text>

      <!-- Línea Print (separación conceptual) -->
      <path d="M205 175 L205 195 L270 195" stroke="rgba(240, 237, 230, 0.35)" stroke-width="1.5" stroke-dasharray="3 3" fill="none" />
      <text x="320" y="198" text-anchor="middle" class="print-note">print() solo muestra texto</text>

      <text x="200" y="214" text-anchor="middle" class="meta-label">return devuelve un valor utilizable; print solo genera una salida visual</text>
    </svg>
  </div>
</template>

<style scoped>
.pattern-illustration {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse at 50% 30%, rgba(255, 255, 255, 0.035), transparent 70%),
    rgba(7, 8, 12, 0.7);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
  position: relative;
  overflow: hidden;
}

.pattern-illustration::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--illust-accent), transparent);
  opacity: 0.8;
}

.illust-svg {
  width: 100%;
  max-width: 440px;
  height: auto;
  display: block;
  font-family: var(--font-mono);
}

/* Tipografía dentro de los SVG */
.node-tag {
  font-family: var(--font-sans);
  font-size: 10px;
  fill: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.node-tag-signal {
  font-family: var(--font-sans);
  font-size: 10px;
  fill: var(--color-signal);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.node-tag-accent {
  font-family: var(--font-sans);
  font-size: 10px;
  fill: var(--illust-accent);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.node-val {
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 700;
  fill: var(--color-ink);
}

.node-val-lg {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 700;
  fill: #060608;
}

.node-val-signal {
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 700;
  fill: var(--color-signal);
}

.meta-label {
  font-family: var(--font-sans);
  font-size: 10.5px;
  fill: var(--color-muted);
}

.sign-plus {
  font-family: var(--font-mono);
  font-size: 16px;
  fill: var(--illust-accent);
  font-weight: bold;
}

.callout-title {
  font-family: var(--font-sans);
  font-size: 11px;
  fill: var(--color-ink-soft);
  font-weight: 600;
}

.callout-item {
  font-family: var(--font-sans);
  font-size: 10px;
}
.callout-item.ok {
  fill: #3ddc97;
}
.callout-item.err {
  fill: var(--color-signal);
}

.node-num {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--illust-accent);
  font-weight: bold;
}

.diamond-cond {
  font-family: var(--font-mono);
  font-size: 12px;
  fill: var(--color-ink);
  font-weight: bold;
}

.diamond-sub {
  font-family: var(--font-sans);
  font-size: 9.5px;
  fill: var(--illust-accent);
}

.branch-text {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
}
.branch-text.ok {
  fill: #3ddc97;
}
.branch-text.err {
  fill: var(--color-signal);
}

.gate-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: bold;
}
.gate-label.ok {
  fill: #3ddc97;
}
.gate-label.err {
  fill: var(--color-signal);
}

.arg-text {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--color-ink);
  font-weight: 600;
}

.func-title {
  font-family: var(--font-mono);
  font-size: 12px;
  fill: var(--illust-accent);
  font-weight: 600;
}

.func-code {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--color-ink);
}

.func-scope {
  font-family: var(--font-sans);
  font-size: 9.5px;
  fill: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.return-text {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: #3ddc97;
  font-weight: bold;
}

.return-sub {
  font-family: var(--font-sans);
  font-size: 8.5px;
  fill: #3ddc97;
  opacity: 0.85;
}

.print-note {
  font-family: var(--font-sans);
  font-size: 9px;
  fill: var(--color-muted);
}

/* Modificadores de tamaño */
.size-sm {
  padding: var(--space-2);
}
.size-sm .illust-svg {
  max-width: 280px;
}

.size-lg .illust-svg {
  max-width: 520px;
}
</style>
