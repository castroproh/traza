# Fase 1 — adaptador Python v1→v2 e integración controlada del Worker v2

> Actualizado: 2026-12-26. Rama: `redesign/doble-trazo`.
> HEAD base: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
> Estado: `[HECHO]` Fase 1A (caracterización y adaptador aislado) y Fase 1B
> (recorrido vertical `run-v2` en Worker real con Pyodide y cliente v2)
> implementadas y verificadas localmente. `[LÍMITE]` las compuertas globales
> `typecheck`, `lint`, `build` y el script oficial `test:e2e:preview` están
> bloqueadas por 5 archivos ajenos incompletos ("AI-1 Incremento A") que no se
> tocaron. **Sin commit, sin push, sin staging, sin conectar la UI educativa ni
> PACT y con M3 desactivada.**

## Documentos de Fase 1

| Documento | Contenido |
|---|---|
| [`INTEGRACION_WORKER_V2.md`](INTEGRACION_WORKER_V2.md) | Fase 1B: arquitectura, archivos, protocolo, límites, fidelidad de los 34 programas, pruebas reales, bloqueo ajeno, seguridad, riesgos y próximo incremento. |
| [`CARACTERIZACION_TRACER.md`](CARACTERIZACION_TRACER.md) | Fase 1A: programas, evidencia real de Pyodide + `tracer.py`, comportamiento observado y brechas v1→v2. |
| [`SEMANTICA_EVENTOS.md`](SEMANTICA_EVENTOS.md) | Fase 1A: contrato del adaptador, mapeo 1:1 de eventos, saneo determinista, procedencia y proyección v2→v1. |
| [`evidencia/caracterizacion-2026-12-18.json`](evidencia/caracterizacion-2026-12-18.json) | Resumen de la ejecución real de los 34 programas en Fase 1A. |

## Fase 1B — integración controlada del Worker v2 (2026-12-26)

`[HECHO]` El recorrido vertical funciona de extremo a extremo:
`TraceEngineV2Client.run()` → validación estricta (`parseWorkerRequestV2`) →
`pyodide.worker.ts` (mismo Worker y misma instancia Pyodide que v1) →
`createWorkerV2Handler` → adaptador Python de Fase 1A → `run_traced()` del motor
v1 → `TraceEnvelopeV2` validado → respuesta `result-v2`/`error-v2` validada y
correlacionada. Los detalles están en [`INTEGRACION_WORKER_V2.md`](INTEGRACION_WORKER_V2.md).

### Archivos nuevos y modificados

- **Código:** `src/engine/workerV2.ts`, `src/engine/clientV2.ts`,
  `src/engine/browserWorkerV2.ts` y `src/engine/pyodide.worker.ts` (ruta
  `run-v2` y factorización de una única llamada a `run_traced()`; v1 intacto).
- **Pruebas:** `tests/unit/engine/workerV2.test.ts` (10),
  `tests/unit/engine/clientV2.test.ts` (12),
  `tests/integration/workerV2.integration.test.ts` (5),
  `e2e/engine/support/v2-harness.ts`, `v2-harness.html`,
  `v2-harness-types.ts` y `e2e/engine/worker-v2.spec.ts` (2).
- **Configuración:** `playwright.engine.config.ts` añade `worker-v2.spec.ts` a
  `testMatch`; no se añadieron dependencias.
- **No tocados:** `src/engine/messages.ts`, contratos v1/v2, adaptador y
  proyección de Fase 1A, `src/python/tracer.py` (SHA-256
  `d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf`), PACT,
  UI de Doble Trazo ni `package.json`/`package-lock.json`.

### Decisiones de límites y discrepancias

- `[HECHO]` `maxSourceBytes` se valida antes de ejecutar; una fuente que lo
  excede devuelve `error-v2` de validación sin llegar al motor.
- `[LÍMITE]` `maxOutputBytes` y `maxSnapshots` se aplican después de
  `run_traced()` (el motor v1 es síncrono y no interrumpible); si recortan,
  marcan `outputTruncated`/`provenance.truncated`, añaden limitaciones y
  convierten un éxito en `status: "limit"` con error `resource`.
- `[LÍMITE]` `maxDurationMs` lo hace cumplir el cliente con un temporizador
  `min(runTimeoutMs, maxDurationMs)` que termina el Worker; el gestor también
  rechaza un resultado cuyo `durationMs` supere el tope. No existe interrupción
  cooperativa dentro de Python ni envelope `status: "timeout"`/`"cancelled"`.
- `[HECHO]` De los 34 programas reales, 32 producen `result-v2` (23 `success`,
  4 `limit`, 1 `error` de sintaxis y 4 `error` de ejecución);
  `funcion_definida_en_bucle` devuelve `error-v2` porque el parser v1 rechaza
  `iteration: 0`, y `limite_fuente` devuelve `error-v2` de validación porque su
  fuente de 17 000 bytes excede `maxSourceBytes`. Ambas son discrepancias
  explícitas sin envelope v2 inventado.

### Verificación local de Fase 1B (2026-12-26)

| Comprobación | Resultado |
|---|---|
| Vitest dirigido (`workerV2`, `clientV2`, integración) | `[HECHO]` 3 archivos / 27 pruebas aprobadas (2.70 s). |
| `npm test` (`vitest run`) | `[HECHO]` 43 archivos / 425 pruebas aprobadas (10.58 s); incluye 14 pruebas del archivo ajeno sin seguimiento `tests/unit/ai/incremento-a.test.ts`. |
| ESLint dirigido a archivos de Fase 1B y `playwright.engine.config.ts` | `[HECHO]` 0 errores. |
| `npm run typecheck` | `[LÍMITE]` exit 2; 52 errores TS, todos en 5 archivos ajenos; ninguno en Fase 1B. |
| `npm run lint` | `[LÍMITE]` exit 1; 26 errores, todos en los 5 archivos ajenos; ninguno en Fase 1B. |
| `npm run build` | `[LÍMITE]` exit 2 en `vue-tsc --noEmit` por los mismos archivos ajenos. |
| `./node_modules/.bin/vite build` directo | `[HECHO]` exit 0; 120 módulos; worker `112.57 kB`. No sustituye la compuerta oficial. |
| E2E motor (`CI=1 playwright test --config=playwright.engine.config.ts`) | `[HECHO]` 6/6 aprobadas (26.3 s): 4 v1 + 2 v2 con Worker, Pyodide y Chromium reales. |
| E2E principal (`CI=1 playwright test --config=playwright.config.ts`) | `[HECHO]` 46/46 aprobadas (2.7 min): regresión v1/PACT. |
| E2E preview (`CI=1 playwright test --config=playwright.preview.config.ts`) tras `vite build` directo | `[HECHO]` 7/7 aprobadas (29.7 s); el script oficial queda bloqueado por `build`. |

`[HECHO]` Se instaló Chromium para Playwright `1.65.1` en la caché del usuario
(`~/Library/Caches/ms-playwright`), sin modificar las dependencias del repo.

### Bloqueo ajeno

`[LÍMITE]` `npm run typecheck`, `npm run lint`, `npm run build` y el script
oficial `npm run test:e2e:preview` fallan solo por 5 archivos ajenos incompletos:
`src/ai/catalog.ts`, `src/ai/rules/localRules.ts`,
`src/components/pedagogical/PedagogicalPanel.vue`,
`src/composables/usePedagogicalAssistant.ts` y
`tests/unit/ai/incremento-a.test.ts`. No se editaron ni borraron.

`[PROPUESTA]` Desbloquear esas compuertas requiere decisión del dueño de ese
trabajo ajeno; Fase 1B no lo corrige ni lo revierte.

### Seguridad

- `[HECHO]` M3 sigue desactivada; no se añadieron proveedores, red,
  dependencias ni telemetría.
- `[LÍMITE]` El Worker **no es un sandbox**. Terminar el Worker tras timeout o
  cancelación no aísla memoria, red, APIs del navegador ni código hostil.
- `[NO VERIFICADO]` Navegadores distintos de Chromium, orígenes sin
  `crypto.subtle`, producción pública, WCAG 2.2 AA, efectividad pedagógica y
  cumplimiento normativo.

### Próximo paso

`[PROPUESTA]` (1) resolver el bloqueo ajeno para ejecutar `npm run build` y
`npm run test:e2e:preview` oficiales; (2) decidir con producto si un consumidor
futuro usará `TraceEngineV2Client` sin rediseñar Doble Trazo; (3) si se requiere
interrupción cooperativa o envelopes `timeout`/`cancelled`, definir contrato y
pruebas adicionales antes de afirmar mitigaciones de seguridad.

---

## Fase 1A — caracterización del motor y adaptador Python aislado (2026-12-18)

> `[HECHO]` Artefactos de Fase 1A verificados localmente el 2026-12-18; los
> resultados de compuertas de esa fecha quedan como registro histórico. La
> integración en Worker se completó en Fase 1B (arriba).

### Artefactos nuevos de Fase 1A

- `scripts/characterize-tracer.mjs`: ejecuta Pyodide y `src/python/tracer.py`
  reales, sin modificarlos; genera resumen, crudo opcional y línea base.
- `tests/characterization/programs.json`: 34 programas en 8 categorías.
- `tests/characterization/realTracer.ts`: carga Pyodide real y ejecuta el motor.
- `tests/characterization/baseline.json`: línea base determinista (excluye
  `pythonMs`).
- `tests/characterization/tracerCharacterization.test.ts`: 22 pruebas de
  caracterización contra la ejecución real.
- `src/engine/adapters/python/pythonV1Projection.ts`: proyección pura y
  determinista v1→v2.
- `src/engine/adapters/python/pythonV1Adapter.ts`: fábrica `createPythonV1Adapter`
  con runner inyectado, `validateSource`, `formatValue` y contrato `LanguageAdapter`.
- `tests/unit/engine/pythonV1Adapter.test.ts`: 11 pruebas unitarias del adaptador.
- `tests/integration/pythonV1Adapter.integration.test.ts`: 7 pruebas de
  integración con el motor real y proyección v2→v1.

### Verificación histórica de Fase 1A (2026-12-18)

| Comprobación | Resultado |
|---|---|
| `npm run typecheck` | 0 errores. |
| `npm run lint` | 0 errores. |
| `npm test` | 39 archivos / 384 pruebas aprobadas. |
| `CI=1 PW_PORT=4185 npm run test:e2e:main` | 46/46 aprobadas (1.3 min). |
| `CI=1 npm run test:e2e:engine` | 4/4 aprobadas (8.2 s). |
| `CI=1 npm run test:e2e:preview` | build + 7/7 aprobadas (26.8 s). |

`[HECHO]` La primera corrida E2E encadenada sin `CI=1` presentó tres fallos
intermitentes de tiempo/interfaz (responsive móvil, recuperación de timeout en
motor y en preview). Al repetir con `CI=1` cada suite completa y los casos
afectados pasaron; no se modificó código de la aplicación.

`[HECHO]` `src/python/tracer.py` conserva el SHA-256
`d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf`.

`[LÍMITE]` No se declara aislamiento absoluto, seguridad frente a código
malicioso, WCAG 2.2 AA, efectividad pedagógica ni cumplimiento CNPyPE 2027.

`[NO VERIFICADO]` Trazas v1 escritas por terceros y otros navegadores distintos
de Chromium.
