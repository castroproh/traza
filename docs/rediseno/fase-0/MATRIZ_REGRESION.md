# Matriz de regresión PACT — Fase 0

> Esta matriz documenta la cobertura automatizada que protege el comportamiento v1
> de TRAZA 0.8.0 mientras se añaden contratos v2 aislados.

## 1. Patrones y definiciones protegidas

Fuente: `tests/unit/pact/regressionMatrix.test.ts` (3 pruebas, aprobadas el
2026-12-18) y `tests/unit/pact/realExports.test.ts` (14 pruebas).

| Patrón | Ejercicio principal / salida esperada | Transferencia / salida esperada | Hipótesis | Micropruebas |
|---|---|---|---|---|
| `RANGE` | `range-principal` → `2, 3, 4, 5` | `range-transferencia` → `5, 6, 7, 8` | `H-RANGE-01`, `H-RANGE-02` | 7 |
| `ACUMULADORES` | `suma-1-3` → `6` | `acumuladores-transferencia` → `60, 80, 110, 150` | `H-ACC-01`, `H-ACC-02`, `H-ACC-03` | 7 |
| `CONDICIONALES` | `condicionales-principal` → `no puede conducir` | `condicionales-transferencia` → `realizar` | `H-COND-01`, `H-COND-02`, `H-COND-03` | 6 |
| `FUNCIONES` | `funciones-principal` → `20` | `funciones-transferencia` → `Hola, Ana` | `H-FUNC-01`, `H-FUNC-02`, `H-FUNC-03` | 6 |

- `[HECHO]` El banco conserva **26 micropruebas** en total y el límite de **8**
  micropruebas por sesión.
- `[HECHO]` Cada microprueba declara `patternId`, hipótesis objetivo existentes y
  firmas de respuesta para cada hipótesis.
- `[HECHO]` Cada patrón tiene matriz de discriminación con al menos un par de
  hipótesis.
- `[HECHO]` `selectMicrotest` es determinista con el mismo estado de respuestas
  (la prueba repite la llamada y compara resultados).
- `[HECHO]` Para cada patrón, `createPactSession` inicia en etapa `prediction`,
  con `schemaVersion: 1`, `instrumentVersion: "0.8.0"`, todas las hipótesis en
  `insufficient` y sin respuestas de contraste.
- `[HECHO]` Cada sesión v1 se serializa, se deserializa sin pérdida y genera un
  export `schemaVersion: 1` con el resumen derivado; no se inventan predicción,
  análisis ni observaciones antes de que existan.
- `[LÍMITE]` Estas pruebas verifican definiciones, máquina de estados, selección y
  serialización; no ejecutan Pyodide ni demuestran aprendizaje del estudiante.
- `[NO VERIFICADO]` Validez pedagógica o psicométrica de las hipótesis, los textos o
  la selección de micropruebas.

## 2. Evidencia con exportaciones reales 0.8.0

- `[HECHO]` El 2026-12-18 se descargaron desde la UI real en Chromium con
  Playwright y Pyodide local **cinco exportes completos de sesión** (los cuatro
  patrones completados más una variante `RANGE` con evidencia insuficiente y
  transferencia divergente) y **cinco exportes de progreso** (las etapas
  `prediction`, `analysis`, `contrast`, `transfer` y `completed` de una sesión
  `RANGE`). Todos están en `tests/fixtures/exports/` con hashes en su README.

| Patrón | Fixture de sesión completada | Contraste | Estado de hipótesis | Transferencia |
|---|---|---|---|---|
| `RANGE` | `0.8.0-range-completed.session.json` | 1 respuesta | `H-RANGE-01 contradicted`, `H-RANGE-02 supported` | `correct: true` |
| `ACUMULADORES` | `0.8.0-acumuladores-completed.session.json` | 2 respuestas | `H-ACC-01 supported`, `H-ACC-02` y `H-ACC-03 contradicted` | `correct: true` |
| `CONDICIONALES` | `0.8.0-condicionales-completed.session.json` | 4 respuestas | `H-COND-01`, `H-COND-02`, `H-COND-03 contradicted` | `correct: true` |
| `FUNCIONES` | `0.8.0-funciones-completed.session.json` | 3 respuestas | `H-FUNC-01`, `H-FUNC-02`, `H-FUNC-03 contradicted` | `correct: true` |
| `RANGE` (insuficiente) | `0.8.0-range-insufficient-transfer-mismatch-completed.session.json` | 7 respuestas «No estoy seguro» | `H-RANGE-01` y `H-RANGE-02 insufficient`, resumen `unresolved` | `correct: false` |

- `[HECHO]` Los cinco exportes completos conservan `schemaVersion: 1`,
  `instrumentVersion: "0.8.0"`, etapa `completed` y el resumen derivado
  esperado; `buildSessionSummary` y `buildSessionExport` reproducen exactamente
  cada resumen y export.
- `[HECHO]` `deserializePactSession` carga las cinco sesiones reales sin pérdida
  y descarta un campo desconocido añadido en la prueba sin alterar la sesión.
- `[HECHO]` Las cinco sesiones reales migran de forma explícita a v2 en la clave
  separada `traza:pact-session:v2` sin modificar `traza:pact-session`; una segunda
  migración devuelve `conflict-v2` y otras claves locales se conservan.
- `[HECHO]` Los cinco exportes de progreso reales solo contienen `pactSession`
  (`patternId`, `stage`, `sessionId`) y `exportedAt`; las cuatro etapas
  intermedias comparten `sessionId` y el resumen `completed` coincide con la
  sesión `RANGE` completada.
- `[LÍMITE]` La UI 0.8.0 solo exporta la sesión completa al completar el
  recorrido; no existen exportes completos reales de etapas intermedias, solo el
  resumen de progreso. Tampoco hay fixture real descargable de sesión corrupta o
  legacy: esos casos se cubren con datos construidos en pruebas unitarias/E2E.
- `[LÍMITE]` No hay fixture real con estados mixtos `supported` e `insufficient`
  en una misma sesión ni de otros patrones con evidencia insuficiente.
- `[NO VERIFICADO]` Exportaciones reales de otros navegadores, versiones de TRAZA o
  contenidos escritos por estudiantes reales.

## 3. Regresión de navegador ejecutada

Todas las pruebas de abajo se ejecutaron el 2026-12-18 en Chromium local con
servidor Vite y Pyodide real, y pasaron (`docs/rediseno/fase-0/evidencia/`).

| Suite | Resultado | Cobertura relacionada con PACT |
|---|---|---|
| Principal (`CI=1 PW_PORT=4181 npm run test:e2e:main`) | 46/46 | `RANGE` completo con transferencia; `ACUMULADORES` completo; `CONDICIONALES` completo, respuestas ambiguas y recarga; `FUNCIONES` completo, respuestas ambiguas y recarga; evidencia insuficiente; persistencia y reinicio de sesión; errores y descarte de sesión corrupta; motor real y timeout; límites de fuente; laboratorio con consentimiento; reproducción de traza. |
| Motor (`CI=1 npm run test:e2e:engine`) | 4/4 | Carga de Pyodide local, pasos reales, error de carga y reintento, timeout/terminación y recuperación, error de programa y reutilización de Pyodide. |
| Preview (`CI=1 npm run test:e2e:preview`) | 7/7 | Bundle de producción: carga diferida de Pyodide, ejecución real, errores/límites/timeout y responsive en 4 tamaños. |

- `[HECHO]` La suite principal incluye `e2e/app/accessibility-motion.spec.ts`, que
  ejecuta comprobaciones automatizadas de accesibilidad (incluido `@axe-core/playwright`)
  en cuatro rutas y flujos de teclado/movimiento reducido; 7 pruebas aprobadas dentro
  de las 46.
- `[LÍMITE]` Las comprobaciones automatizadas de accesibilidad no equivalen a una
  auditoría WCAG 2.2 AA ni a revisión manual con lectores de pantalla; no se declara
  conformidad.
- `[LÍMITE]` Las suites E2E se ejecutaron solo en Chromium local; no cubren otros
  navegadores, dispositivos físicos, lector de pantalla real ni campo.
- `[NO VERIFICADO]` Efectividad pedagógica, transferencia en estudiantes reales ni
  rendimiento en dispositivos de gama baja.
- `[NO VERIFICADO]` Comportamiento de los flujos PACT con los contratos v2 o la capa
  de IA, porque aún no están integrados en la UI ni en el Worker.

## 4. Ampliación propuesta

- `[PROPUESTA]` Si una fase posterior necesita evidencia real de estados mixtos
  (`supported` + `insufficient`) u otros patrones con evidencia insuficiente,
  capturar exportes adicionales desde la UI sin sustituir las pruebas sintéticas
  actuales. No se fabrican fixtures para cubrir esos huecos.
- `[PROPUESTA]` Asociar a esta matriz pruebas de integración propias cuando los
  contratos v2 y el almacenamiento v2 se conecten a la UI o al Worker.
