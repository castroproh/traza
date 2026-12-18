# Línea base de ejecución — Fase 0 (2026-12-18)

> Esta línea base documenta el punto de partida y el estado verificado al cerrar la
> ejecución técnica de Fase 0. No sustituye ni edita `docs/rediseno/00_LINEA_BASE.md`,
> que corresponde al corte histórico del 2026-12-03 en el HEAD `16c2db1`.

## 1. Identidad del repositorio y entorno

- `[HECHO]` Raíz: `/Users/castrohernandez/Developer/traza`.
- `[HECHO]` Rama: `redesign/doble-trazo`.
- `[HECHO]` HEAD base: `8d9c719a7af4076480bcaf4eaf333d19c80f3ede`
  (`test: record verified unit baseline`).
- `[HECHO]` `origin/redesign/doble-trazo` apunta al mismo commit base.
- `[HECHO]` Versión del paquete: `0.8.0`.
- `[HECHO]` Node `v26.8.1`, npm `11.19.0`.
- `[HECHO]` No se creó ningún commit ni se hizo push durante esta ejecución.
- `[HECHO]` No se instalaron ni actualizaron dependencias: `package.json`,
  `package-lock.json` y `node_modules` no cambiaron por esta fase.

## 2. Punto de partida congelado

- `[HECHO]` Antes de añadir los artefactos de Fase 0, el árbol de trabajo estaba limpio
  y la suíte Vitest tenía **27 archivos y 274 pruebas aprobadas**; salida histórica en
  `docs/baseline-2026-12-17.txt`.
- `[HECHO]` La verificación base de esta ejecución incluyó `npm run typecheck`,
  `npm run lint` y `npm test` con salida 0 antes de los cambios nuevos.
- `[LÍMITE]` La cifra de 274 pruebas describe el HEAD `8d9c719` y no incluye los
  contratos, fixtures ni pruebas nuevas de esta fase.

## 3. Estado de archivos al cierre

- `[HECHO]` Ningún archivo existente de `src/`, `tests/` (fuera de archivos nuevos),
  `e2e/`, `package.json`, `package-lock.json`, `vite.config.ts` o configuración fue
  modificado por los contratos/módulos nuevos.
- `[HECHO]` Los archivos nuevos de producto están sin seguimiento Git:
  - `src/ai/` completo.
  - `src/domain/trace/v2/` completo.
  - `src/engine/contracts/` completo (subcarpeta nueva; no se tocó
    `src/engine/messages.ts`, `src/engine/client.ts` ni el Worker existente).
  - `src/domain/pact/sessionV2Storage.ts`.
- `[HECHO]` Los archivos nuevos de pruebas y evidencia están sin seguimiento Git:
  - `tests/unit/ai/assistant.test.ts`.
  - `tests/unit/trace/v2/`.
  - `tests/unit/engine/protocolV2.test.ts` y `languageAdapter.test.ts`.
  - `tests/unit/pact/sessionV2Storage.test.ts`, `realExports.test.ts` y
    `regressionMatrix.test.ts`.
  - `tests/unit/domain/v1Boundary.test.ts`.
  - `tests/fixtures/exports/`.
  - `spikes/isolation/`.
  - `docs/rediseno/fase-0/` (esta carpeta).
- `[HECHO]` Se añadió una entrada documental en `docs/rediseno/BITACORA.md`; es el
  único archivo con seguimiento Git que aparece como modificado.
- `[PROPUESTA]` Ninguno de los módulos nuevos se importa desde la UI ni desde el Worker
  actual; la aplicación en ejecución conserva el comportamiento 0.8.0.

## 4. Contratos v1 preservados

Archivos existentes conservados sin cambios y comprobados por
`tests/unit/domain/v1Boundary.test.ts`, las pruebas v1 existentes y los E2E:

| Archivo | Papel | SHA-256 observado |
|---|---|---|
| `src/domain/types.ts` | Contrato de datos v1 | `bc289e1609a4eeee9d41cbec385931c34a02f73ea58b6fa4fc6b528a0ddd6105` |
| `src/domain/parseTrace.ts` | Parser de la traza v1 | `b6d9e6556456d9dd042817307bea97087caf244dc37290110cf3ec259b4ec8a9` |
| `src/engine/messages.ts` | Protocolo Worker v1 | `bfb72b72e588e8dc0c8bcd10610a17d0a35dbcd5e7ddc69964755750d953ade9` |
| `src/domain/pact/session.ts` | Máquina de estados y persistencia v1 | `aaa93765019d54eb124267a849b45f090a2ec37df5d5ad098ee4b57b8f608174` |
| `src/domain/pact/types.ts` | Tipos de sesión PACT v1 | `6e1388f4648767b75aee1f6be959ddc4294b6f552fbaea3ae18f7dbae99165b8` |
| `src/python/tracer.py` | Motor Python y límites | `d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf` |
| `src/domain/limits.ts` | Límites centrales TS | `15260d758c0bd6de2ad107e930e449f9465bc982db47cc492e4f76c470b72025` |

- `[HECHO]` Las claves v1 `traza:pact-session` y la clave legacy solo leída
  `traza:diagnostic-session` permanecen sin cambios.
- `[HECHO]` El export completo de 0.8.0 mantiene `schemaVersion: 1` e
  `instrumentVersion: "0.8.0"`.
- `[LÍMITE]` Que los hashes no cambien no demuestra corrección funcional por sí solo;
  las pruebas y E2E de la sección 6 son la evidencia de comportamiento.

## 5. Fixtures reales capturadas

- `[HECHO]` Se capturaron diez descargas reales de la UI el 2026-12-18 en Chromium
  `159.0.8154.6` con Playwright, Vite local y Pyodide real, sin edición manual:
  cinco exportes completos de sesión y cinco exportes de progreso. Todos están en
  `tests/fixtures/exports/` y sus hashes se reproducen a continuación.

| Fixture | Bytes | SHA-256 |
|---|---:|---|
| `0.8.0-range-completed.session.json` | 12 130 | `59956d7276dfdee5bd4dc1487dd57ce477cb3175e2742a620d5a5604f8d95a04` |
| `0.8.0-acumuladores-completed.session.json` | 16 810 | `c6d649cb4a59c0f5dd3d6097957037518c932233b87c839d1f2262ecaa7ceefb` |
| `0.8.0-condicionales-completed.session.json` | 21 547 | `6373c2ee9a6970620d9ed8f5447d50505d1ab3f2a0c24dd0da360d8ea048b5b3` |
| `0.8.0-funciones-completed.session.json` | 18 385 | `b55577979ea35f7d8a2727fb5d33be99bdf9c1abafe4c7dc96ed167c2566e312` |
| `0.8.0-range-insufficient-transfer-mismatch-completed.session.json` | 30 505 | `39a710ddbb1d6d77fe567ec07420c7cb2e620f0cd23179c30cad2e15a0540c18` |
| `0.8.0-progress-prediction.json` | 185 | `9559fb008499b34223e9bff75dafce769b76fb4a2ed1bd65b9b6f81c307df744` |
| `0.8.0-progress-analysis.json` | 183 | `acc6b4314caabf18700e9a74e0a8c7e7e401eeb3bfe365dcc61fda30e84d598d` |
| `0.8.0-progress-contrast.json` | 183 | `3a27b0db2293d2f4b1c802cab7032c6ef8913eed090c89fb6a89487ebca40505` |
| `0.8.0-progress-transfer.json` | 183 | `bfb23cf63d3eda5059eb43c454856ad61bdb93f8804e2d577c7d627d96e2265e` |
| `0.8.0-progress-summary.json` | 185 | `db30eec2ba6a3de5570de8955d036a7849c5c9de673278e9a8eda9f837bb7abb` |

- `[HECHO]` Los cinco exportes completos cubren `RANGE`, `ACUMULADORES`,
  `CONDICIONALES` y `FUNCIONES` completados, más una variante `RANGE` con
  evidencia insuficiente (`unresolved`) y transferencia divergente
  (`correct: false`); todos conservan `schemaVersion: 1` e
  `instrumentVersion: "0.8.0"`.
- `[HECHO]` Los cinco exportes de progreso cubren las etapas `prediction`,
  `analysis`, `contrast`, `transfer` y `completed` de `RANGE`; los cuatro
  intermedios comparten `sessionId` y el de `completed` coincide con la sesión
  `RANGE` completada original.
- `[HECHO]` En la captura inicial se comprobó que la `session` exportada coincidía
  con `localStorage["traza:pact-session"]`; en las capturas ampliadas el script
  comprobó cabecera, patrón y etapa de cada descarga.
- `[LÍMITE]` La UI 0.8.0 solo exporta la sesión completa al completar el
  recorrido; no hay exportes completos reales de etapas intermedias, solo el
  resumen de progreso. Tampoco hay fixture real descargable de sesión corrupta o
  legacy ni de estados mixtos `supported`/`insufficient`; esos casos se cubren en
  pruebas unitarias/E2E con datos construidos.
- `[NO VERIFICADO]` Compatibilidad con archivos exportados por versiones distintas
  de 0.8.0, otros navegadores o contenido escrito por estudiantes reales.

## 6. Verificación ejecutada al cierre

Todos los comandos se ejecutaron el 2026-12-18 en el árbol de trabajo con los cambios
nuevos sin confirmar. Las salidas se conservan en `docs/rediseno/fase-0/evidencia/`.

| Comando | Resultado observado | Salida |
|---|---|---|
| `npm run typecheck` | exit 0 | `evidencia/typecheck.txt` |
| `npm run lint` | exit 0, sin errores ni avisos | `evidencia/lint.txt` |
| `npm test` | exit 0: **36 archivos, 344 pruebas aprobadas** (2.28 s) | `evidencia/test.txt` |
| `npm run build` | exit 0: 120 módulos, `built in 851ms`; avisos de build esperados de Pyodide, sin error | `evidencia/build.txt` |
| `CI=1 PW_PORT=4181 npm run test:e2e:main` | exit 0: **46 passed** (1.2 m) | `evidencia/e2e-main.txt` |
| `CI=1 npm run test:e2e:engine` | exit 0: **4 passed** (8.2 s) | `evidencia/e2e-engine.txt` |
| `CI=1 npm run test:e2e:preview` | exit 0: **7 passed** (24.0 s) | `evidencia/e2e-preview.txt` |
| `node spikes/isolation/run.mjs` | exit 0; resultado en `spikes/isolation/resultados-2026-12-18.json` | sonda local |
| `npm audit` | exit 0: `found 0 vulnerabilities` (2026-12-18) | `evidencia/npm-audit.txt` |

- `[HECHO]` El incremento respecto de la línea base es de 9 archivos de prueba y 70
  pruebas nuevas (274 → 344).
- `[LÍMITE]` Las suites E2E se ejecutaron en Chromium local con Vite/Pyodide local; no
  son una matriz de navegadores ni dispositivos.
- `[LÍMITE]` `npm audit` es una foto de la base de datos pública del 2026-12-18; no
  demuestra ausencia futura de vulnerabilidades.
- `[LÍMITE]` Las pruebas nuevas validan contratos y prototipos aislados; no prueban su
  integración futura en la UI ni un Worker v2 real.
- `[NO VERIFICADO]` Revisión externa de seguridad, accesibilidad (no se declara
  WCAG 2.2 AA), efectividad pedagógica, cumplimiento CNPyPE 2027 o despliegue real.

## 7. Límites de esta línea base

- `[LÍMITE]` Este documento registra lo ejecutado en esta sesión; no hereda
  certificaciones ni cifras de documentos históricos.
- `[LÍMITE]` La evidencia E2E y de fixtures está limitada al entorno local y a la fecha
  indicada.
- `[NO VERIFICADO]` Cualquier prueba no listada en la tabla anterior, incluida
  cobertura de código, Lighthouse, lectores de pantalla o pentest.
