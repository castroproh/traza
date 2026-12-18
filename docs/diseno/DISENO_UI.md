# TRAZA — Sistema visual Doble Trazo

Documento vivo del sistema visual (Etapa 3). Fuente de verdad: `src/styles/tokens.css`
(paleta, tipografía, escala, espaciado, radios) y `src/styles/motion.css` (movimiento).
Compuerta de contraste disponible en `scripts/audit-contrast.mjs` (objetivo de contraste AA en claro, oscuro y proyección; no es una evaluación WCAG 2.2 AA); no se reejecutó en la Fase 3 documental y no hay artefacto de la última corrida.

## 1. Idea rectora
**Doble Trazo** pone en paralelo lo que el estudiante predice y lo que Python observa. La
metáfora de la cinta de registro aporta el papel cálido, la tinta nítida y los acentos semánticos;
el código y sus cambios de estado son el centro de la pantalla.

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
| `--rule-strong` | `#8a8375` | `#7a8290` | Borde UI (objetivo de contraste ≥3:1) |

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
- **No se distribuyen archivos de fuente:** `tokens.css` no declara `@font-face`, no existe
  `public/fonts/` y no hay WOFF2 en el repositorio.
- Si IBM Plex está instalada localmente se usa; si no, se aplica la pila del sistema
  (`Avenir Next`, `Segoe UI`, `system-ui`; `SFMono-Regular`, `Menlo`, `Consolas`, `ui-monospace`).
  No se descargan fuentes de la red ni se agregan dependencias.
- Escala: `--fs-12/14/16/18/22/28/36/44`. Titular editorial 36–44; cuerpo 16; metadatos 12.

## 4. Espaciado y radios
- Escala base 4: `--sp-1..--sp-16` (4,8,12,16,24,32,48,64).
- Radios: `--r-1 3px` (chips), `--r-2 6px` (tarjetas/botones). Nada más redondo.

## 5. Componentes visuales compartidos

La carpeta `src/components/ui/` contiene `Panel.vue`, una superficie genérica con cabecera opcional.
Los componentes que expresan conceptos del producto viven junto a su responsabilidad:

- `layout/DoubleTrace.vue` — marco visual Doble Trazo.
- `layout/ControlStrip.vue` — agrupación semántica de controles.
- `pact/PactThread.vue` y `pact/StageIndicator.vue` — navegación y etapa PACT.
- `feedback/EvidenceChip.vue` — evidencia `support`, `contradict` o `insufficient`.
- `trace/TraceValue.vue` — valor previsto, observado o hipotético.
- `trace/ExecutionControls.vue` — reproducción y pausa de la traza.

Los botones y encabezados de las vistas usan controles propios del sistema visual; no hay una
abstracción genérica para cada elemento HTML. Las variantes de color y movimiento se rigen por los
tokens compartidos y por `prefers-reduced-motion`.

## 6. Modo proyección
`[data-presentation="true"]` aumenta cuerpo (16→20, 18→22) y radios; el contraste debe
comprobarse con el mismo par de valores (tema claro) cuando se ejecute `audit-contrast.mjs`;
no hay medición registrada en la Fase 3 documental.

## 7. Compatibilidad
`tokens.css` aliasa los `--color-*` heredados a la paleta nueva, por lo que las vistas
existentes adoptan el sistema sin borrar `styles.css`. No se tocó `src/engine/`, el
contrato de traza, diagnóstico, contenido ni límites.
