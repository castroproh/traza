# Fase 0 — ejecución técnica de TRAZA 2.0

> Fecha: 2026-12-18. Rama: `redesign/doble-trazo`.
> HEAD base: `8d9c719a7af4076480bcaf4eaf333d19c80f3ede`.
> Estado: artefactos nuevos creados y verificados localmente; **sin commit, sin push,
> sin integración en UI/Worker y con M3 desactivada**.

## Etiquetas de procedencia

| Etiqueta | Uso en esta carpeta |
|---|---|
| `[HECHO]` | Observado en código, ejecución, prueba o archivo reproducible. |
| `[PROPUESTA]` | Contrato o diseño aditivo para fases posteriores, aún no integrado. |
| `[LÍMITE]` | Alcance acotado, riesgo residual o prueba que no demuestra más de lo que cubre. |
| `[NO VERIFICADO]` | Requiere prueba, revisión legal/externa o decisión pendiente. |

## Documentos de la fase

| Documento | Contenido |
|---|---|
| [`LINEA_BASE.md`](LINEA_BASE.md) | Congelación del punto de partida, estado del árbol, fixtures y verificación final. |
| [`INVENTARIO_CONTRATOS.md`](INVENTARIO_CONTRATOS.md) | Contratos v1 preservados y contratos v2 aditivos. |
| [`INVENTARIO_DEPENDENCIAS.md`](INVENTARIO_DEPENDENCIAS.md) | Dependencias, ausencia de instalaciones nuevas y auditoría del día. |
| [`ADR-01-AISLAMIENTO.md`](ADR-01-AISLAMIENTO.md) | Decisión sobre aislamiento y M3 a partir del spike acotado. |
| [`PRIVACIDAD.md`](PRIVACIDAD.md) | Claves locales, exportaciones, lista blanca de evidencia y retención. |
| [`SEGURIDAD_FASE_0.md`](SEGURIDAD_FASE_0.md) | Pruebas de seguridad/regresión y límites reales de cada evidencia. |
| [`MATRIZ_REGRESION.md`](MATRIZ_REGRESION.md) | Matriz PACT de los cuatro patrones y cobertura asociada. |
| [`VERIFICACION.md`](VERIFICACION.md) | Comandos ejecutados, resultados y archivos de evidencia. |
| [`CRITERIOS_DE_CIERRE.md`](CRITERIOS_DE_CIERRE.md) | Lista de cierre de Fase 0 y pendientes explícitos. |
| [`evidencia/`](evidencia/) | Salidas `.txt` de las verificaciones ejecutadas el 2026-12-18. |

## Resumen de resultados observados

- `[HECHO]` Suíte base previa a los cambios nuevos: 27 archivos y 274 pruebas Vitest
  (`docs/baseline-2026-12-17.txt`).
- `[HECHO]` Estado verificado al cierre: 36 archivos y 344 pruebas Vitest; typecheck, lint,
  build y las tres suites E2E locales aprobadas (46 principales, 4 de motor y 7 de preview).
- `[HECHO]` Fixtures reales 0.8.0 capturadas desde la UI (10 archivos): exportes completos
  de los cuatro patrones y variante `RANGE` insuficiente/divergente, más exportes de
  progreso de las cinco etapas.
- `[HECHO]` Spike de aislamiento ejecutado con Chromium 159.0.8154.6; resultados en
  `spikes/isolation/resultados-2026-12-18.json`.
- `[LÍMITE]` El spike no demuestra aislamiento absoluto: `importScripts` cargó scripts aun
  con CSP, no existe cuota determinista de memoria y los resultados son de este navegador.
- `[PROPUESTA]` Los contratos v2, almacenamiento v2 y módulos de IA son aditivos y no se
  importan desde la aplicación ni desde el Worker actual.
- `[NO VERIFICADO]` Integración futura en UI/Worker, revisión legal, auditoría externa,
  WCAG 2.2 AA y cumplimiento CNPyPE 2027.

## Nota sobre la línea base histórica

`docs/rediseno/00_LINEA_BASE.md` describe el estado del 2026-12-03 en el HEAD `16c2db1`.
No se editó ni se usa como estado actual. La línea base de esta ejecución es
`docs/rediseno/fase-0/LINEA_BASE.md`.
