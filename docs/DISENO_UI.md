# TRAZA — Sistema de diseño «Cinta de registro»

Documento vivo del sistema visual (Etapa 3). Fuente de verdad: `src/styles/tokens.css`
(paleta, tipografía, escala, espaciado, radios) y `src/styles/motion.css` (movimiento).
Contraste verificado por `scripts/audit-contrast.mjs` (AA en claro, oscuro y proyección).

## 1. Idea rectora
Una **cinta de registro**: papel cálido, tinta nítida, un solo acento por evento. Lo demás
es sobrio. El código es el protagonista; la interfaz enmarca, no compite.

## 2. Paleta
| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--paper` | `#f4f1ea` | `#0e1013` | Fondo de página |
| `--paper-2` | `#ece8de` | `#15181d` | Fondo alterno / wash neutro |
| `--surface` | `#fbfaf6` | `#1a1d23` | Tarjetas y paneles |
| `--ink` | `#14161b` | `#ece9e1` | Texto principal y botón sólido |
| `--ink-2` | `#4b505c` | `#b5b9c4` | Texto secundario |
| `--ink-3` | `#5f6473` | `#9aa0ad` | Metadatos / eyebrows |
| `--rule` | `#d6d1c3` | `#2a2e36` | Bordes y separadores |
| `--rule-strong` | `#8a8375` | `#7a8290` | Borde UI (contraste ≥3:1) |

Acentos semánticos (uno por mensaje):
| Rol | Token | Claro | Oscuro |
|---|---|---|---|
| Real / correcto | `--actual` | `#0b6e5b` | `#4fd1b2` |
| Discrepancia | `--discrepancia` | `#b4361a` | `#ff8a68` |
| Hipótesis | `--hipotesis` | `#4b3fb5` | `#a99dff` |
| Cinta / cabezal | `--cabezal` | `#ffe066` | `#3d3500` |

Cada acento tiene su `--*-wash` de fondo. Regla: **un solo acento por evento**; nunca dos
colores compitiendo en la misma zona.

## 3. Tipografía
- UI: **IBM Plex Sans** (400/500/600). Código: **IBM Plex Mono** (400/500).
- `@font-face` en `tokens.css` con `font-display: swap`, estructura **latin + latin-ext**
  (10 caras, `unicode-range` por subconjunto).
- **Ubicación canónica (especificación):** `src/assets/fonts/`. El cableado actual usa rutas
  `/fonts/` (directorio `public/fonts/`) para no romper el build de Vite ante archivos
  ausentes; al colocar los archivos, o se copian a `public/fonts/` con estos nombres, o se
  cambia `url()` a relativo (`../assets/fonts/...`).
- **Archivos que faltan (10, WOFF2, presupuesto total ≤150 KB):**
  - `ibm-plex-sans-400-latin.woff2`, `ibm-plex-sans-400-latin-ext.woff2`
  - `ibm-plex-sans-500-latin.woff2`, `ibm-plex-sans-500-latin-ext.woff2`
  - `ibm-plex-sans-600-latin.woff2`, `ibm-plex-sans-600-latin-ext.woff2`
  - `ibm-plex-mono-400-latin.woff2`, `ibm-plex-mono-400-latin-ext.woff2`
  - `ibm-plex-mono-500-latin.woff2`, `ibm-plex-mono-500-latin-ext.woff2`
- Si no están disponibles, se conserva la pila de respaldo (`system-ui`, `ui-monospace`) sin
  romper el build. No se descargan fuentes ni se agregan dependencias.
- Escala: `--fs-12/14/16/18/22/28/36/44`. Titular editorial 36–44; cuerpo 16; metadatos 12.

## 4. Espaciado y radios
- Escala base 4: `--sp-1..--sp-16` (4,8,12,16,24,32,48,64).
- Radios: `--r-1 3px` (chips), `--r-2 6px` (tarjetas/botones). Nada más redondo.

## 5. Primitivas (`src/components/ui/`)
Reutilizadas (ya existían):
- `Eyebrow.vue` — etiqueta mono/mayúsculas/tracking para encabezar secciones.
- `AppButton.vue` — **botón**; variantes `solid | outline | quiet`, tamaños `sm | md`, `block`.
- `Tag.vue` — **chip de estado** `actual | discrepancia | hipotesis | neutral`.
- `Panel.vue` — superficie con cabecera opcional (`label` o slot `header`) y `flush`.

Nuevas (lo que faltaba):
- `EvidenceChip.vue` — **chip de evidencia** `support | contradict | insufficient` (icono + texto).
- `TraceValue.vue` — **valor de traza** con variantes `predicted | actual | hypothetical`.
  `hypothetical` solo se usa cuando hay datos reales que la justifiquen (lo decide quien llama).
- `PactThread.vue` — **hilo PACT** (Predicción→Análisis→Contraste→Transferencia) con `aria-current`.
- `StageIndicator.vue` — **indicador de etapa** (segmentos + texto `Etapa n / total`).
- `ControlStrip.vue` — **tira de controles** (contenedor `role="group"` con slot; no duplica
  `core/ExecutionControls.vue`, que sigue siendo el control funcional del reproductor).

Todas usan tokens, `<script setup lang="ts">`, props tipadas, foco visible y
`prefers-reduced-motion`. No se crearon componentes duplicados ni abstracciones extra.

## 6. Modo proyección
`[data-presentation="true"]` aumenta cuerpo (16→20, 18→22) y radios; el contraste se
verifica con el mismo par de valores (tema claro) en `audit-contrast.mjs`.

## 7. Compatibilidad
`tokens.css` aliasa los `--color-*` heredados a la paleta nueva, por lo que las vistas
existentes adoptan el sistema sin borrar `styles.css`. No se tocó `src/engine/`, el
contrato de traza, diagnóstico, contenido ni límites.