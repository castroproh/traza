# Fase 1B — integración controlada del Worker v2 y adaptador Python

> Fecha: 2026-12-26. Rama: `redesign/doble-trazo`.
> HEAD base: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
> Estado: `[HECHO]` recorrido vertical v2 operativo en Node y en Chromium con
> Pyodide real; `[LÍMITE]` compuertas globales `typecheck`, `lint`, `build` y
> `test:e2e:preview` oficial bloqueadas por 5 archivos ajenos incompletos
> ("AI-1 Incremento A") que no se tocaron; sin commit, sin push, sin staging,
> sin UI educativa/PACT conectados y con M3 desactivada.

## 1. Objetivo y alcance

`[HECHO]` Integrar el adaptador Python v1→v2 de la Fase 1A con el Worker real de
la aplicación (`src/engine/pyodide.worker.ts`) mediante un protocolo `run-v2`
estricto, un cliente v2 con correlación de identificadores, cancelación,
timeout, reinicio y recuperación, y pruebas unitarias, de integración real y
E2E con Worker + Pyodide + Chromium reales.

`[HECHO]` No se creó un segundo Worker ni un segundo runtime Pyodide, no se
añadieron dependencias y no se modificaron los contratos v1, la UI de Doble
Trazo, PACT, `src/python/tracer.py` ni los archivos del adaptador de Fase 1A.

`[PROPUESTA]` El cliente v2 (`TraceEngineV2Client`) queda disponible como API
interna para un incremento futuro; la UI educativa y PACT aún no lo consumen.

## 2. Arquitectura

```
UI v1 / PACT (sin cambios)
  └─ TraceEngineClient ──► pyodide.worker.ts ──► loadPyodide + run_traced()

Consumidor v2 futuro (no conectado)
  └─ TraceEngineV2Client (clientV2.ts)
       └─ createBrowserWorkerV2 (browserWorkerV2.ts)
            └─ pyodide.worker.ts (mismo Worker y misma instancia Pyodide)
                 ├─ v1: init / run / run-source (sin cambios de contrato)
                 └─ v2: isRunV2Candidate → createWorkerV2Handler (workerV2.ts)
                          └─ createPythonV1Adapter (Fase 1A)
                               └─ projectPythonV1ToV2 → parseTraceEnvelopeV2
```

### Archivos nuevos y modificados

| Archivo | Rol | Procedencia |
|---|---|---|
| `src/engine/workerV2.ts` | Gestor `run-v2`: valida solicitud, enruta por `languageId`, ejecuta adaptador, correlaciona envelope, aplica topes por solicitud y valida `result-v2`/`error-v2`. | `[HECHO]` |
| `src/engine/clientV2.ts` | `TraceEngineV2Client` y `EngineV2Error`: inicialización memoizada en el Worker v1, validación previa, correlación estricta, descarte de respuestas tardías, timeout, cancelación, reinicio y recuperación. | `[HECHO]` |
| `src/engine/browserWorkerV2.ts` | Adapta el Worker real `pyodide.worker.ts` a `WorkerV2Like`. | `[HECHO]` |
| `src/engine/pyodide.worker.ts` | Factoriza `executeSource` (una sola llamada a `run_traced`) y añade la ruta `run-v2`; conserva `init`/`run`/`run-source` v1. | `[HECHO]` |
| `tests/unit/engine/workerV2.test.ts` | 10 pruebas del gestor con runner/adaptadores simulados. | `[HECHO]` |
| `tests/unit/engine/clientV2.test.ts` | 12 pruebas del cliente con Worker simulado y temporizadores falsos. | `[HECHO]` |
| `tests/integration/workerV2.integration.test.ts` | 5 pruebas del gestor con Pyodide y `tracer.py` reales en Node (34 programas, límites, proyección y ruta v1). | `[HECHO]` |
| `e2e/engine/support/v2-harness.ts` y `.html` y `v2-harness-types.ts` | Arnés de navegador con escenarios `basico` y `recuperacion`. | `[HECHO]` |
| `e2e/engine/worker-v2.spec.ts` | 2 E2E de Chromium con Worker real, Pyodide local y `TraceEngineV2Client`. | `[HECHO]` |
| `playwright.engine.config.ts` | `testMatch` incluye `worker-v2.spec.ts`. | `[HECHO]` |

`[HECHO]` `clientV2.ts` y `browserWorkerV2.ts` no se importan desde `src/`; solo
`pyodide.worker.ts` importa `workerV2.ts`. La UI v1 y PACT no cambiaron.

## 3. Protocolo, correlación y errores

`[HECHO]` El cliente valida con `parseWorkerRequestV2` antes de inicializar o
usar el Worker; una solicitud inválida produce `EngineV2Error` con
`kind: "validation"` sin crear Worker ni consumir `requestId`. Una vez validada
la solicitud, los `requestId` son enteros positivos crecientes y no se
reutilizan aunque `init()` o la ejecución fallen después.

`[HECHO]` El Worker:

- Distingue `requestId`, `runId`, `languageId` y `sourceId`; un envelope o
  respuesta con identificadores incoherentes se rechaza.
- Responde `error-v2` correlacionado si la solicitud es inválida pero tiene
  `requestId`/`runId`/`languageId` válidos; devuelve `null` (sin respuesta) si
  no puede correlacionar sin inventar identificadores.
- Devuelve `error-v2` si no existe adaptador para `languageId` o si el motor
  lanza una excepción. Los mensajes de error se recortan a 2000 caracteres.
- Valida el envelope y la respuesta con el parser v2 antes de enviarlos.

`[HECHO]` El cliente:

- Memoiza `init()` (reutiliza `{ type: "init" }` y `status`/`error` v1) y
  comparte la promesa entre llamadas concurrentes.
- Correlaciona por `requestId` y comprueba `runId`, `languageId` y `sourceId`.
  Ignora respuestas de un Worker reemplazado/terminado, duplicadas o no
  solicitadas.
- Traduce fallos a `EngineV2Error` con `kind`:
  - `validation`: protocolo de entrada inválido, antes de crear Worker.
  - `init`: fallo de carga de Pyodide.
  - `protocol`: envelope o respuesta inválidos o identificadores incoherentes;
    termina el Worker.
  - `run`: `error-v2` correlacionado del Worker; rechaza solo esa solicitud y
    deja el Worker disponible.
  - `timeout`: vencimiento de `runTimeoutMs`, `initTimeoutMs` u
    `options.maxDurationMs`; termina el Worker.
  - `worker`: caída del Worker, fallo de `postMessage`, `terminate()` o
    `restart()`; termina el Worker.
  - `cancelled`: `cancel()`; termina el Worker.
- Tras `timeout`, `cancel()`, `terminate()` o `restart()`, la siguiente
  ejecución crea un Worker nuevo y vuelve a cargar Pyodide; no quedan promesas
  colgadas.

## 4. Límites por solicitud

`[HECHO]` El adaptador de Fase 1A rechaza `limits` por contrato; por eso el
gestor v2 no le pasa `limits`: aplica la política siguiente sin modificar
`tracer.py`, el adaptador ni los contratos v1.

| Opción | Dónde se impone | Comportamiento observado | Límite declarado |
|---|---|---|---|
| `maxSourceBytes` | `parseWorkerRequestV2` antes de ejecutar | `error-v2` de validación; nunca llega al motor. Tope máximo 16 384 bytes. | `[HECHO]` |
| `maxOutputBytes` | `workerV2.ts` después de `run_traced` | Recorta la salida UTF-8 sin partir puntos de código; marca `outputTruncated: true`; si el estado era `success` pasa a `limit` con error `resource` (`TraceLimitError`); añade `provenance.truncated` y limitación explícita. | `[LÍMITE]` La ejecución no se interrumpe; el motor v1 ya acotó su salida a 64 KiB. |
| `maxSnapshots` | `workerV2.ts` después de `run_traced` | Conserva los primeros N eventos; si había éxito pasa a `limit` con error `resource`; declara el total observado; elimina `error.eventId` si el evento referido ya no está. | `[LÍMITE]` No evita ejecutar ni trazar hasta el tope v1 de 2000 eventos. |
| `maxDurationMs` | Cliente (temporizador `min(runTimeoutMs, maxDurationMs)` al terminar el Worker) y gestor (comprobación de `durationMs` observado) | Si vence el temporizador: `EngineV2Error` `kind: "timeout"` y Worker terminado. Si el motor termina con `durationMs > maxDurationMs`: `error-v2` sin entregar el resultado. El protocolo exige ≤ 15 000 ms. | `[LÍMITE]` `run_traced` es síncrono y no cooperativo; no hay interrupción dentro de Python ni envelope con `status: "timeout"`. |

`[HECHO]` `options.maxSourceBytes` inferior a 16 KiB se registra en
`limitsApplied`; los topes por solicitud también se registran ahí. Las
limitaciones añadidas respetan los máximos del contrato v2 (50 avisos de hasta
500 caracteres), con aviso de resumen si se excede el máximo.

## 5. Compatibilidad v1

`[HECHO]` Sin cambios en `src/engine/messages.ts`, `src/domain/types.ts`,
`src/domain/parseTrace.ts`, `src/domain/trace/v2/*`,
`src/engine/contracts/*`, `src/engine/adapters/*`, `src/domain/pact/*`,
`src/python/tracer.py` (SHA-256
`d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf`) ni en la UI.

`[HECHO]` En `pyodide.worker.ts` la ruta v1 conserva:

- `init` → `status` loading/ready o `error` de fase `init`.
- `run` → `result`/`error` de fase `run` con `requestId`.
- `run-source` → `source-result`/`source-error` con `requestId`, `activityId`,
  `codeVersion` y `source`.
- La validación de fuente v1 (`TRACE_LIMITS.maxSourceBytes`) con
  `resourceResult` y el mismo `durationMs` medido alrededor de `run_traced`.

`[HECHO]` La regresión real se comprobó con Vitest (425 pruebas, incluidas
caracterización y adaptador de Fase 1A), E2E principal (46/46, incluye PACT,
persistencia y límites v1), E2E de motor (6/6, con `app.spec.ts` y
`worker-timeout.spec.ts` v1) y preview (7/7 sobre bundle de producción).

## 6. Fidelidad de los 34 programas

`[HECHO]` La integración real en Node (`workerV2.integration.test.ts`) ejecuta
los 34 programas de `tests/characterization/programs.json` contra Pyodide y
`tracer.py` reales a través de `createWorkerV2Handler`:

- **32 devuelven `result-v2`** con envelope validado por
  `parseTraceEnvelopeV2`: 23 `success`, 4 `limit` (`limite_profundidad`,
  `limite_llamadas`, `limite_eventos`, `limite_salida`), 1 `error` de sintaxis
  (`error_sintaxis`) y 4 `error` de ejecución (`error_no_capturado`,
  `excepcion_nombre_no_disponible`, `import_bloqueado`,
  `error_mensaje_largo`). Se verifican salida, error/línea/nombre, estado,
  longitud y conteo de eventos, `sequence`/`eventId` (`py1-evt-N`), hash de
  fuente, capacidades, `limitsApplied`, limitaciones y truncamiento declarado.
- **`funcion_definida_en_bucle`**: el parser v1 rechaza `iteration: 0`
  (`Evento 8: iteración inválida.`); el gestor lo traduce a `error-v2` sin
  inventar un resultado v2.
- **`limite_fuente`**: la fuente (17 000 bytes) excede `maxSourceBytes`; la
  validación v2 la rechaza con `error-v2` antes de ejecutar. Es una discrepancia
  explícita frente a la Fase 1A, donde el adaptador aislado sí ejecutaba y
  recibía el límite observado del motor (estado `limit` con `TraceLimitError`).
  Se eligió así porque el protocolo v2 prohíbe entregar al motor una fuente
  fuera de límite y ninguna solicitud inválida debe ejecutarse.

`[HECHO]` Los casos límite reales (`valores_truncados`, `condicion_larga`,
`identificador_largo`, `error_mensaje_largo`, `muchas_variables`,
`nombres_prohibidos`) conservan los saneos deterministas de la proyección de
Fase 1A y los declaran en `provenance.limitations` y `provenance.truncated`.

`[HECHO]` La proyección v2→v1 (`projectTraceV2ToLegacy`) aplicada a resultados
del gestor conserva salida, error/ubicación y snapshots representables, marca
estado `partial` y advierte sobre cambios incrementales y campos sin
equivalente v1.

## 7. Pruebas ejecutadas (2026-12-26)

| Comando | Resultado | Observación |
|---|---|---|
| `./node_modules/.bin/vitest run tests/unit/engine/workerV2.test.ts tests/unit/engine/clientV2.test.ts tests/integration/workerV2.integration.test.ts` | `[HECHO]` 3 archivos / 27 pruebas aprobadas (2.70 s) | Dirigidas de Fase 1B. |
| `./node_modules/.bin/vitest run` (`npm test`) | `[HECHO]` 43 archivos / 425 pruebas aprobadas (10.58 s) | 384 previas de Fase 0/1A + 27 nuevas + 14 del archivo ajeno sin seguimiento `tests/unit/ai/incremento-a.test.ts`. |
| `./node_modules/.bin/eslint` sobre archivos de Fase 1B y `playwright.engine.config.ts` | `[HECHO]` 0 errores | Incluye `src/engine/*`, pruebas nuevas, arnés y spec E2E. |
| `npm run typecheck` (`vue-tsc --noEmit`) | `[LÍMITE]` exit 2; 52 errores TS, todos en 5 archivos ajenos | Ningún error en archivos de Fase 1B. |
| `npm run lint` (`eslint .`) | `[LÍMITE]` exit 1; 26 errores, todos en los 5 archivos ajenos | Ningún error en archivos de Fase 1B. |
| `npm run build` | `[LÍMITE]` exit 2 en `vue-tsc --noEmit` por los mismos archivos ajenos | No llegó a `vite build`; ver fila siguiente. |
| `./node_modules/.bin/vite build` (sin la compuerta `vue-tsc`) | `[HECHO]` exit 0; 120 módulos; worker `112.57 kB` | Verificación de empaquetado, no sustituye la compuerta oficial. |
| `CI=1 ./node_modules/.bin/playwright test --config=playwright.engine.config.ts` | `[HECHO]` 6/6 aprobadas (26.3 s) | 4 v1 previas + 2 v2 nuevas con Worker y Pyodide reales. |
| `CI=1 ./node_modules/.bin/playwright test --config=playwright.config.ts` | `[HECHO]` 46/46 aprobadas (2.7 min) | Regresión principal v1. |
| `CI=1 ./node_modules/.bin/playwright test --config=playwright.preview.config.ts` tras `vite build` directo | `[HECHO]` 7/7 aprobadas (29.7 s) | Sobre el bundle de producción; el script oficial `test:e2e:preview` queda bloqueado por el `build` con `vue-tsc` ajeno. |

`[HECHO]` Antes de las E2E se instaló el navegador de pruebas en la caché del
usuario con `./node_modules/.bin/playwright install chromium` (Playwright
`1.65.1`: Chrome Headless Shell `159.0.8154.6`, `chromium-headless-shell v1255`
y `ffmpeg 1013`). No se modificaron `package.json`, `package-lock.json` ni
dependencias del proyecto.

### E2E nuevas con Worker v2 real y Chromium

- **`basico`**: validación previa sin crear Worker (fuente > 16 KiB y opciones
  inválidas); ejecución correcta con eventos, procedencia, hash y límites
  aplicados; error de programa (`ZeroDivisionError`, línea 2); error de sintaxis;
  `languageId` sin adaptador (`error-v2`, Worker vivo); límites
  `maxOutputBytes: 1` y `maxSnapshots: 2` con estado `limit` y truncamiento
  declarado; `maxDurationMs: 15000` dentro del límite; dos ejecuciones
  concurrentes con respuestas correlacionadas; un solo Worker y una sola carga
  de Pyodide.
- **`recuperacion`**: timeout real con `maxDurationMs: 400` durante una potencia
  bigint bloqueante (el cliente termina el Worker y devuelve `kind: "timeout"`);
  nueva ejecución correcta con Worker nuevo; cancelación a los 50 ms de una
  ejecución bloqueante (`kind: "cancelled"`) y recuperación; reinicio a los
  50 ms (`kind: "worker"`) y recuperación. Se contaron 4 creaciones de Worker
  (1 inicial + 3 recuperaciones) y 4 cargas reales de Pyodide.

`[LÍMITE]` En la primera versión del arnés se usó `while True: pass` como código
bloqueante; el trazador v1 lo detuvo por el tope de 2000 eventos y devolvió un
resultado en menos de 50 ms, por lo que no bloqueaba al Worker. Se sustituyó por
`x = 2 ** 400000000`, una operación en C sin eventos de línea que tarda varios
segundos y solo se interrumpe al terminar el Worker. Esta observación queda como
evidencia de que los topes de eventos del motor acotan bucles por línea, pero
no operaciones largas en una sola línea.

## 8. Bloqueo ajeno de compuertas globales

`[HECHO]` `npm run typecheck`, `npm run lint`, `npm run build` y
`npm run test:e2e:preview` oficial fallan exclusivamente por 5 archivos ajenos
sin seguimiento o modificados antes de esta fase ("AI-1 Incremento A"):

| Archivo | Estado Git | Errores TS | Errores lint |
|---|---|---|---|
| `src/ai/catalog.ts` | sin seguimiento | 21 | incluido en los 26 totales |
| `src/ai/rules/localRules.ts` | modificado | 1 | incluido en los 26 totales |
| `src/components/pedagogical/PedagogicalPanel.vue` | sin seguimiento | 6 | incluido en los 26 totales |
| `src/composables/usePedagogicalAssistant.ts` | sin seguimiento | 11 | incluido en los 26 totales |
| `tests/unit/ai/incremento-a.test.ts` | sin seguimiento | 13 | incluido en los 26 totales |

`[HECHO]` Esos archivos solo se referencian entre sí; no se editaron, borraron
ni sobrescribieron. `src/ai/rules/localRules.ts.bak` y el cambio previo de
`docs/rediseno/BITACORA.md` (entrada de Fase 1A) también se conservaron.

`[PROPUESTA]` Para cerrar las compuertas globales se necesita autorización del
dueño de ese trabajo ajeno para corregir o retirar esos 5 archivos (o revertir
su inclusión); Fase 1B no los toca.

## 9. Seguridad y límites

- `[HECHO]` M3 sigue desactivada. No se modificó `src/ai/` ni se añadieron
  proveedores externos, red, dependencias ni telemetría.
- `[LÍMITE]` El Worker **no es un sandbox** de seguridad. El timeout y la
  cancelación terminan el Worker, pero no aíslan memoria, red, APIs del
  navegador ni código hostil. No se declara ninguna mitigación de memoria,
  `importScripts` o red sin evidencia.
- `[LÍMITE]` v2 mantiene el motor v1 y sus límites fijos (16 KiB de fuente,
  64 KiB de salida, 2000 eventos, profundidad 8, 200 llamadas, bloqueo de
  importaciones y auditoría de `tracer.py`); no habilita código libre para
  usuarios desconocidos ni se conecta a la UI educativa.
- `[HECHO]` El adaptador calcula `sourceHash` con `crypto.subtle` (SHA-256);
  funciona en los entornos seguros probados (`127.0.0.1` en Chromium y Node).
  `[NO VERIFICADO]` Orígenes no seguros donde `crypto.subtle` no exista.
- `[HECHO]` Las respuestas v2 se validan con los parsers estrictos de Fase 0/1A;
  los errores del Worker se recortan a 2000 caracteres y no se devuelven
  identificadores inventados.

## 10. Riesgos y próximo incremento

`[LÍMITE]` Riesgos conocidos:

- Las compuertas globales de calidad siguen bloqueadas por trabajo ajeno
  incompleto, aunque el código de Fase 1B compila, pasa lint dirigido, empaqueta
  y supera sus pruebas reales.
- Los topes `maxOutputBytes`/`maxSnapshots` son posteriores a la ejecución: no
  reducen el trabajo del motor, solo la respuesta entregada.
- `maxDurationMs` no puede interrumpir una operación síncrona de Python dentro
  del Worker; la hace cumplir el cliente terminando el Worker. En un consumidor
  que no use `TraceEngineV2Client`, la comprobación del gestor solo se aplica
  cuando el motor ya terminó.
- `status: "timeout"` y `status: "cancelled"` del envelope v2 no se generan en
  esta fase; el timeout y la cancelación son errores de cliente.
- `funcion_definida_en_bucle` y `limite_fuente` se rechazan explícitamente como
  `error-v2` antes de producir envelope v2.

`[PROPUESTA]` Próximo incremento, sujeto a autorización y sin ejecutarlo aún:

1. Decidir el destino de los 5 archivos ajenos para desbloquear las compuertas
   globales y ejecutar `npm run build` y `npm run test:e2e:preview` oficiales.
2. Definir con producto si un consumidor futuro (UI educativa/PACT) usará
   `TraceEngineV2Client` o si se mantiene como API interna, sin rediseñar Doble
   Trazo.
3. Si se requiere interrupción cooperativa o envelopes `timeout`/`cancelled`,
   diseñar un contrato adicional y pruebas de memoria/tiempo antes de afirmar
   mitigaciones de seguridad.

`[NO VERIFICADO]` Otros lenguajes distintos de Python, trazas v1 escritas por
terceros, navegadores distintos de Chromium, producción pública, WCAG 2.2 AA,
efectividad pedagógica y cumplimiento normativo.
