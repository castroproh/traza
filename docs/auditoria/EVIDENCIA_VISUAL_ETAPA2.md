# Etapa 2 — Capturas "antes" y auditoría E-01…E-14

**Fecha:** 2026-12-01 · **HEAD:** 73c14d3 · **NO PUDE VER IMÁGENES** (modelo sin entrada de imagen).
La auditoría se hace por DOM/estilos computados (`scripts/audit-dom.mjs`) y por el inventario de archivos. Lo visual queda pendiente de tu inspección.

## Inventario de capturas (screenshots/before/)
- `light/` 63 PNG · `dark/` 63 PNG · mismos viewports (desktop 1440, tablet 820, mobile 390).
- Estados por viewport: `00_onboarding`, `01_home`, `11_demo_*_01/06`, `02_learning`, `03_experiment`, `04_progress`; por patrón `05_prediction`, `06_analysis`, `10_trace_playback`; RANGE además `07_contrast`, `08_transfer`, `09_completed`.
- Determinismo: `reducedMotion:'reduce'`, onboarding desactivado (`traza:onboarding:v1=seen`), tema por `THEME` env.
- **Pendiente:** "lección 0.1 abierta" no se captura (el script captura la lista de Aprender, no una lección abierta). Cubierto por E2E `lesson-0-1`.

## Tabla E-xx (medición real)
| Punto | Estado | Evidencia medida |
|---|---|---|
| E-01 Titular ~96px, 3 líneas, cursiva serif | **Confirmado (parcial)** | `h1` = "Tu primer programa empieza aquí.", **80.64 px**, 3 líneas; cursiva serif en span hijo no medida (selector no la capturó). |
| E-02 eyebrows mono mayúsculas | **Confirmado** | 5 eyebrows mono/uppercase/tracking: "Un laboratorio para aprender paso a paso", "python", "Lo que muestra", "Tu recorrido", "Explorar". |
| E-03 tarjeta código macOS/PYTHON | **No reproducible** | Selectores `.window-dots/.mac-dots/.badge` no coinciden (nombres reales distintos). Requiere inspección manual. |
| E-04 barra lateral ~17%, migas, Recorrido | **Confirmado** | sidebar **215 px** (215/1440≈15%), `hasBreadcrumb=true`, `hasRecorridoBtn=true`. |
| E-05 Recorrido tapa CTAs | **PENDIENTE** | No medido (requiere tarjeta abierta + elementFromPoint). |
| E-06 tarjetas anidadas Aprender | **Confirmado** | 4 elementos `[class*=card]` en Aprender. |
| E-07 "1 LECCIONES", "desde cero", subtítulo≠título | **Confirmado** | `hasUnoLecciones=true`, `hasDesdeCero=true`; `<title>`="TRAZA — Laboratorio de razonamiento algorítmico". |
| E-08 alineación/hero tablet | **PENDIENTE** | No medido. |
| E-09 "Temas que vendrán" / "Aún no disponible" | **Confirmado** | `temasVendran=true`, `noDisponibleCount=5`. |
| E-10 editor textarea, doble etiqueta, Cargar ejemplo, acordeón | **Confirmado** | `textarea` resize **vertical**, `hasDobleEtiqueta=true`, `cargarEjemploDisabled=true`, `practicesAccordion=true`. |
| E-11 tablet botón media anchura | **PENDIENTE** | No medido. |
| E-12 lenguaje SaaS/gradiente índigo | **PENDIENTE (subjetivo)** | No medible por DOM; requiere vista. |
| E-13 densidad | **PENDIENTE (subjetivo)** | Requiere vista. |
| E-14 falta de evidencia PACT | **Resuelto (capturas)** | El set "antes" ya incluye predicción/análisis/contraste/transferencia/resumen/traza/demo. |

## Comprobación automática adicional
- Móvil 390×844: `scrollWidth=390`, `clientWidth=390`, **sin desbordamiento horizontal**.

## Decisión de rediseño por punto
- E-01/E-02/E-04/E-06/E-07/E-09/E-10: rediseñar según dirección "Cinta de registro" (Etapas 3–6).
- E-03/E-05/E-08/E-11/E-12/E-13: verificar manualmente; E-05 se cubrirá con prueba de oclusión en Etapa 5.
- E-14: ya hay evidencia; la mesa PACT se auditará con estas capturas en Etapa 6.