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
- `@font-face` en `tokens.css` apunta a `/fonts/*.woff2`. Si los archivos no existen, el
  navegador aplica la pila de respaldo (`system-ui`, `ui-monospace`) sin romper el build.
  **Coloca los woff2 en `public/fonts/`** (mismos nombres) para activar la fuente.
- Escala: `--fs-12/14/16/18/22/28/36/44`. Titular editorial 36–44; cuerpo 16; metadatos 12.

## 4. Espaciado y radios
- Escala base 4: `--sp-1..--sp-16` (4,8,12,16,24,32,48,64).
- Radios: `--r-1 3px` (chips), `--r-2 6px` (tarjetas/botones). Nada más redondo.

## 5. Primitivas (`src/components/ui/`)
- `Eyebrow.vue` — etiqueta mono/mayúsculas/tracking para encabezar secciones.
- `AppButton.vue` — variantes `solid | outline | quiet`, tamaños `sm | md`, `block`.
- `Tag.vue` — chip de estado `actual | discrepancia | hipotesis | neutral`.
- `Panel.vue` — superficie con cabecera opcional (`label` o slot `header`) y `flush`.

Todas usan tokens, `<script setup lang="ts">`, props tipadas, foco visible y
`prefers-reduced-motion`.

## 6. Modo proyección
`[data-presentation="true"]` aumenta cuerpo (16→20, 18→22) y radios; el contraste se
verifica con el mismo par de valores (tema claro) en `audit-contrast.mjs`.

## 7. Compatibilidad
`tokens.css` aliasa los `--color-*` heredados a la paleta nueva, por lo que las vistas
existentes adoptan el sistema sin borrar `styles.css`. No se tocó `src/engine/`, el
contrato de traza, diagnóstico, contenido ni límites.