# Fixtures de exportaciones reales 0.8.0

Procedencia (`docs/rediseno/fase-0/`):

- `[HECHO]` Estos diez archivos JSON se descargaron desde la aplicación real en
  ejecución (`vite` local + Chromium `159.0.8154.6` headless con Playwright +
  Pyodide real) el 2026-12-18. No se editaron manualmente.
- `[HECHO]` Las sesiones completas se descargaron con el botón `Exportar sesión`
  (`CompletionSummary.vue`, `data-testid="export-session"`) tras completar cada
  recorrido PACT en la UI.
- `[HECHO]` Los resúmenes de progreso se descargaron con el botón
  `Exportar progreso` (`ProgressView.vue`) en cada etapa de una misma sesión
  `RANGE`.
- `[PROPUESTA]` Sirven como fixtures de compatibilidad v1→v2, conservación de
  exportaciones y verificación de la forma del resumen de progreso.
- `[LÍMITE]` La UI 0.8.0 solo permite exportar la sesión completa en etapa
  `completed`; por eso no existen exportaciones completas reales de etapas
  intermedias. En etapas intermedias solo se capturó el resumen de progreso, que
  contiene `pactSession: { patternId, stage, sessionId }` y `exportedAt`, sin
  predicciones, respuestas ni análisis.
- `[LÍMITE]` No hay exportaciones reales de sesiones corruptas o legacy porque la
  UI no las exporta; esos casos se construyen en las pruebas unitarias y E2E.
- `[LÍMITE]` No hay fixture real con estados mixtos de hipótesis
  (`supported` y `insufficient` en la misma sesión) ni de otros patrones con
  evidencia insuficiente; esa combinación se cubre con sesiones sintéticas en
  pruebas unitarias.
- `[NO VERIFICADO]` Exportaciones reales de otras versiones de TRAZA, otros
  navegadores o contenidos escritos por estudiantes reales.

## Sesiones completas exportadas

| Archivo | Origen en la UI | Contenido observado | Bytes | SHA-256 |
|---|---|---|---:|---|
| `0.8.0-range-completed.session.json` | `Exportar sesión` de `CompletionSummary.vue` | `RANGE`, etapa `completed`, `range-principal`, 1 respuesta de contraste; `H-RANGE-01: contradicted`, `H-RANGE-02: supported`; transferencia `correct: true`; resumen `supported: ["H-RANGE-02"]`, `contradicted: ["H-RANGE-01"]`, `unresolved: []`. | 12 130 | `59956d7276dfdee5bd4dc1487dd57ce477cb3175e2742a620d5a5604f8d95a04` |
| `0.8.0-acumuladores-completed.session.json` | `Exportar sesión` de `CompletionSummary.vue` | `ACUMULADORES`, etapa `completed`, `suma-1-3`, 2 respuestas de contraste; `H-ACC-01: supported`, `H-ACC-02: contradicted`, `H-ACC-03: contradicted`; transferencia `correct: true`. | 16 810 | `c6d649cb4a59c0f5dd3d6097957037518c932233b87c839d1f2262ecaa7ceefb` |
| `0.8.0-condicionales-completed.session.json` | `Exportar sesión` de `CompletionSummary.vue` | `CONDICIONALES`, etapa `completed`, `condicionales-principal`, 4 respuestas de contraste; `H-COND-01`, `H-COND-02` y `H-COND-03` en `contradicted`; transferencia `correct: true`. | 21 547 | `6373c2ee9a6970620d9ed8f5447d50505d1ab3f2a0c24dd0da360d8ea048b5b3` |
| `0.8.0-funciones-completed.session.json` | `Exportar sesión` de `CompletionSummary.vue` | `FUNCIONES`, etapa `completed`, `funciones-principal`, 3 respuestas de contraste; `H-FUNC-01`, `H-FUNC-02` y `H-FUNC-03` en `contradicted`; transferencia `correct: true`. | 18 385 | `b55577979ea35f7d8a2727fb5d33be99bdf9c1abafe4c7dc96ed167c2566e312` |
| `0.8.0-range-insufficient-transfer-mismatch-completed.session.json` | `Exportar sesión` de `CompletionSummary.vue` | `RANGE`, etapa `completed`, `range-principal`, 7 respuestas de contraste «No estoy seguro»; `H-RANGE-01` y `H-RANGE-02` en `insufficient`; resumen `unresolved: ["H-RANGE-01", "H-RANGE-02"]`; transferencia `correct: false`. | 30 505 | `39a710ddbb1d6d77fe567ec07420c7cb2e620f0cd23179c30cad2e15a0540c18` |

Todas las sesiones completas conservan `schemaVersion: 1` e
`instrumentVersion: "0.8.0"` tanto en el export como en `session`.

## Resúmenes de progreso exportados

| Archivo | Etapa observada | Patrón | Bytes | SHA-256 |
|---|---|---|---:|---|
| `0.8.0-progress-prediction.json` | `prediction` | `RANGE` | 185 | `9559fb008499b34223e9bff75dafce769b76fb4a2ed1bd65b9b6f81c307df744` |
| `0.8.0-progress-analysis.json` | `analysis` | `RANGE` | 183 | `acc6b4314caabf18700e9a74e0a8c7e7e401eeb3bfe365dcc61fda30e84d598d` |
| `0.8.0-progress-contrast.json` | `contrast` | `RANGE` | 183 | `3a27b0db2293d2f4b1c802cab7032c6ef8913eed090c89fb6a89487ebca40505` |
| `0.8.0-progress-transfer.json` | `transfer` | `RANGE` | 183 | `bfb23cf63d3eda5059eb43c454856ad61bdb93f8804e2d577c7d627d96e2265e` |
| `0.8.0-progress-summary.json` | `completed` | `RANGE` | 185 | `db30eec2ba6a3de5570de8955d036a7849c5c9de673278e9a8eda9f837bb7abb` |

Los cuatro archivos de etapas intermedias comparten el mismo `sessionId`
(`local-93e468b7-4fdd-4738-a641-881459ea7c97`) porque se descargaron en una sola
sesión. `0.8.0-progress-summary.json` se capturó en la sesión `RANGE` completada
(`local-42584c0c-933c-4491-adb2-af9bdb8f462d`), la misma de
`0.8.0-range-completed.session.json`.

## Datos observados y límites

- `[HECHO]` Las cinco sesiones completas se reproducen exactamente con
  `buildSessionSummary(session)` y `buildSessionExport(session, exportedAt)`, y
  `deserializePactSession` las carga sin pérdida (`tests/unit/pact/realExports.test.ts`).
- `[HECHO]` Las cinco sesiones completas migran de forma explícita a v2 en la
  clave separada `traza:pact-session:v2` sin modificar `traza:pact-session`; una
  segunda migración devuelve `conflict-v2`.
- `[HECHO]` Las cinco exportaciones de progreso contienen solo `pactSession`
  (`patternId`, `stage`, `sessionId`) y `exportedAt`; las cuatro etapas
  intermedias pertenecen a la misma sesión.
- `[HECHO]` En la captura inicial de `0.8.0-range-completed.session.json` se
  comprobó que la sesión descargada coincidía con
  `localStorage["traza:pact-session"]`. En las capturas ampliadas el script
  comprobó cabecera `schemaVersion: 1`, `instrumentVersion: "0.8.0"`, patrón y
  etapa del archivo descargado.
- `[HECHO]` Los `sessionId` son identificadores locales generados en las sesiones
  de prueba; los textos libres fueron escritos para la captura y no contienen
  datos personales. La prueba revisa claves personales conocidas y correos en
  todos los fixtures.
- `[LÍMITE]` El script temporal de captura estuvo fuera del repositorio y no se
  conservó; las pruebas versionadas verifican forma, resumen, export y migración
  de los archivos guardados, pero no vuelven a descargarlos.
- `[LÍMITE]` Los SHA-256 anteriores documentan los archivos capturados; no se
  verifican automáticamente dentro de `npm test`.

## Pruebas asociadas

- `tests/unit/pact/realExports.test.ts` (14 pruebas): forma v1, resumen derivado,
  export reconstruido, deserialización, migración explícita, resúmenes de
  progreso y ausencia de claves personales.
- `tests/unit/pact/sessionV2Storage.test.ts` (8 pruebas): clave separada,
  conflictos, fallos, descarte seguro y validación de la copia v2.
