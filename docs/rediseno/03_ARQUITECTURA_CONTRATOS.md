# TRAZA 2.0 — Arquitectura y contratos técnicos

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Commit HEAD:** `39237b6`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` (convenciones y etiquetas)

---

## 1. Arquitectura actual (0.8.0)

TRAZA 0.8.0 es una aplicación educativa para practicar razonamiento algorítmico mediante PACT. La arquitectura conserva estrictamente los contratos v1 y aísla los contratos v2 como aditivos sin integrar aún en UI ni Worker.

### 1.1 Capas de la arquitectura

| Capa | Descripción | Archivo principal | Estado |
|---|---|---|---|
| **Interfaz (UI)** | `App.vue` coordina vistas y sesión PACT. Componentes presentan cada etapa; no sustituyen reglas del dominio. | `src/App.vue` | `[HECHO]` |
| **Dominio** | Reglas de negocio, PACT, diagnóstico, ejercicios. Valida transiciones, calcula análisis, diagnóstico y resultados. | `src/domain/` | `[HECHO]` |
| **Componenetes** | Editor, traza, consola, PACT, lecciones, feedback, layout y patrones. Presentan cada etapa; no sustituyen las reglas del dominio. | `src/components/` | `[HECHO]` |
| **Componibles** | Coordinación reactiva de PACT y del motor. | `src/composables/` | `[HECHO]` |
| **Motor** | Cliente, protocolo y Web Worker. `useTraceEngine` administra el cliente, que intercambia mensajes tipados con `pyodide.worker.ts`. El Worker carga el trazador de `src/python/` y devuelve datos JSON que valida la aplicación. | `src/engine/` | `[HECHO]` |
| **Python** | Trazador ejecutado por Pyodide. `sys.settrace()` basado, builtins reducidos, límites de ejecución. | `src/python/` | `[HECHO]` |

---

### 2. Arquitectura Vue y TypeScript

TRAZE está construido sobre **Vue 3** con **TypeScript** estricto. La interfaz de usuario (`src/App.vue`) coordina las vistas y la sesión PACT a través de composables (`usePact`, `useTraceEngine`). Los componentes presentan cada etapa del flujo PACT; las reglas de negocio y validación viven en el dominio (`src/domain/`), no en los componentes.

**Puntos clave:**
- `vue-tsc --noEmit` y `npm run typecheck` deben pasar sin errores.
- `npm run lint` debe estar limpio (`eslint .`).
- La tipado fuerte de TypeScript previene errores comunes en la gestión de estado PACT.
- Se usan Custom Events (`$emit`) para comunicación hijo-padre en el flujo PACT.
- Las directivas `v-model` están tipadas con `ModelWrapper` para evitar desincronización.
| **Estilos** | Tokens y movimiento de Doble Trazo. | `src/styles/` | `[HECHO]` |








---

### 10. Semántica de eventos y límites de ejecución y seguridad

**Semántica de eventos** (definida en `src/domain/types.ts` y `src/python/tracer.py`):

- **Evento `call`**: inicio del programa o entrada a una función propia. Lleva `function`, `depth`, `callId`, `scope`, `before`.
- **Evento `line`**: ejecución de una línea. Lleva `line`, `event`, `before`, `after` (salvo `call` y `return`), `iteration` (si es entero ≥ 1), `callType`, `depth`, `callId`, `scope`, `function`, `condition`, `detail`, `returnValue`, `globals`.
- **Evento `return`**: fin de una función o del programa. Lleva `line`, `before`, `returnValue` (para funciones propias).
- **Evento `exception`**: una excepción no capturada o capturada. Lleva `line`, `before`, `detail` (`"%s: %s" % (type(exc).__name__, exc)`).

**Límites de ejecución y seguridad:**

| Límite | Valor | Descripción |
|---|---|---|
| `maxSourceBytes` | 16 384 bytes UTF-8 | Código fuente que excede provoca `TraceLimitError`. |
| `maxOutputBytes` | 65 536 bytes UTF-8 | Salida que excede provoca `OutputLimitError`. |
| `maxSnapshots` | 2000 | Número máximo de snapshots por ejecución. |
| `maxCallDepth` | 8 | Profundidad máxima de llamadas propias (módulo cuenta como 0). |
| `maxCalls` | 200 | Llamadas a funciones propias por ejecución. |
| `maxValueDepth` | 3 | Profundidad máxima al normalizar listas/diccionarios anidados. |
| `maxItems` | 50 | Elementos máx. de una lista/diccionario que se serializan. |
| `maxStringLength` | 200 | Longitud máxima de una cadena serializada. |

**Límites de seguridad** (documentados en `SEGURIDAD_FASE_0.md` y `ADR-01-AISLAMIENTO.md`):
- El Worker con Pyodide **no es un sandbox**; los límites acotan costos, no garantizan aislamiento.
- No hay cuota determinista de memoria RAM; un programa puede agotar memoria antes del timeout.
- `importScripts` puede cargar scripts clásicosaunque la CSP bloquee `fetch`/`XHR`/`WebSocket`.
- El hook de auditoría `_audit_user_code` bloquea rutas conocidas (`import`, `open`, `os.*`, `subprocess.Popen`, etc.), pero solo para rutas conocidas, no para todas las posibles.
- El consenso informado (opción B) no aísla ni elimina el riesgo para publicación a usuarios desconocidos.
---

### 9. Proyección v2→v1

`src/domain/trace/v2/projectToV1.ts` convierte un `TraceEnvelopeV2` a `ExecutionResult` v1.

**Funcionamiento:**
- Itera sobre los eventos del envelope; si el `kind` no es `call`, `line`, `return` o `exception`, descarta el evento con motivación.
- Si el evento tiene `state.changes`, emite advertencia `cambios incrementales no representados en v1`.
- No reconstruye `snapshot.after`; emite advertencia cuando hay `state.changes` no representables en v1.
- No incluye `languageErrorName` en v1 y emite advertencia si existe.
- Conserva: `output`, `error`, `class`, `line`, `snapshots`, `sequence`, `duration`.

**Resultados posibles:**
- `projected`: sin advertencias, todos los datos son representables en v1.
- `partial`: hay advertencias (pérdidas documentadas), pero los datos esenciales son representables.
- `unavailable`: hay razones que impiden la conversión (eventos con `kind` no v1, falta de `state.variables`, etc.).

**Limitaciones:**
- `error.languageErrorName`, `error.column`, `error.eventId` no están representados en v1.
- `event.frameId`, `event.state.frameId`, `event.column`, `event.outputDelta` no son representables.
---

### 8. Adaptador Python v1→v2

El adaptador `src/engine/adapters/python/pythonV1Adapter.ts` es la puente entre el motor v1 y el contrato v2.

**Funciones clave:**
- `createPythonV1Adapter(options)`: factory que retorna un `LanguageAdapter` con `languageId: "python"`, capacidades v1 y método `execute(request)`.
- `execute(request)`: llama a `options.run(request.source)` (motor Python real), proyecta el resultado con `projectPythonV1ToV2()` y parsea con `parseTraceEnvelopeV2()`.
- `validatePythonV1Source(source)`: verifica que el código no exceda `TRACE_LIMITS.maxSourceBytes` (16 KiB).
- `formatPythonTraceValue(value)`: formateo explícito de valores (null→"None", bool→"True"/"False", numbers como string, arrays y objects formateados).

**Proyección `projectPythonV1ToV2()`** (`src/engine/adapters/python/pythonV1Projection.ts`):
- Convierte `RawEngineResult` v1 al envelope semántico v2 (`TraceEnvelopeV2`).
- Mapea eventos `call`, `line`, `return`, `exception` con `eventId` determinista (`py1-evt-{sequence}`).
- `state.variables` y `state.changes`: la proyección calcula los cambios respecto del `before` saneado.
- Sanea valores: cadenas >200 chars → recorte a 200 con `...`; contenedores profundidad ≥3 → marcador `[valor no representable en v2: profundidad máxima]`; listas/diccionarios >50 entradas → primeras 50.
- `provenance.engine: "observed"`, `provenance.truncated`, `provenance.limitations` (máx. 50 avisos de 500 chars).
- **No ejecuta Python**, no modifica la entrada y no añade eventos.

**Limitaciones documentadas:**
- No incluye `iteration: 0` (el parser v1 lo rechaza).
- No valida verdad de los hechos ni ejecuta lenguajes.
- Declarar una capacidad no la implementa por sí sola.
---

### 7. Protocolos v1 y v2

**Protocolos en `src/engine/messages.ts`:**

| Dirección | Tipo Mensaje | Descripción |
|---|---|---|
| **Interfaz → Worker** | `init` | Inicializa Pyodide; responde con `{ type: "status", status }`. |
| | `run` `requestId` `exerciseId` | Ejecuta ejercicio definido; responde `{ type: "result", requestId, result }`. |
| | `run-source` `requestId` `activityId` `codeVersion` `source` | Ejecuta fuente arbitraria con `run_traced()`; responde `{ type: "source-result", ... }` o `{ type: "source-error", ... }`. |
| **Worker → Interfaz** | `status` `status` | `loading` / `ready`; actualiza estado del EngineClient. |
| | `result` `requestId` `result` `ExecutionResult` | Respuesta exitosa de ejecución. |
| | `source-result` `requestId` `activityId` `codeVersion` `source` `result` `ExecutionResult` | Respuesta de ejecución de fuente arbitraria. |
| | `error` `requestId` `message` `phase` | Error en inicialización o ejecución. |
| | `source-error` `requestId` `activityId` `codeVersion` `source` `message` | Error en ejecución de fuente. |
| **`isWorkerRequest(value)`** | Valida que un objeto tenga la estructura esperada (`type`, `requestId` seguro, etc.). |

**Protocolos v2** (aditivos, no integrados): definidos en `src/engine/contracts/protocolV2.ts` con mensajes `run-v2`, `result-v2`, `error-v2`; comprueba `runId`/`languageId` contra el envelope; no mezcla con v1.
---

### 6. Web Worker

El Worker (`src/engine/pyodide.worker.ts`) aúla Pyodide y la ejecución Python.

**Características:**
- Worker de **tipo módulo** (`type: "module"`).
- `pyodide.worker.ts` define `ctx.onmessage` para recibir mensajes del tipo `WorkerRequest` (`init`, `run`, `run-source`).
- `send(message)`: postea mensaje al padre.
- `errorText(cause)`: convierte cualquier error a string.
- `pyodidePromise`: memoizado para reutilizar la instancia de Pyodide.
- `getPyodide()`: carga Pyodide si no está cargado; usa `indexURL` derivado de `import.meta.env.BASE_URL`.

**Comunicación padre-hijo:**
- `init` → responde `{ type: "status", status: "loading" }` luego `{ type: "status", status: "ready" }`.
- `run exerciseId` → ejecuta el ejercicio y responde `{ type: "result", requestId, result }`.
- `run-source source` → responde `{ type: "source-result", requestId, activityId, codeVersion, source, result }` o `{ type: "source-error", ... }`.

**Limitaciones documentadas:**
- El Worker **no es un sandbox de seguridad** (ver `ADR-01-AISLAMIENTO.md`).
- `importScripts` puede cargar scripts clásicosaunque la CSP bloquee `fetch`/`XHR`/`WebSocket`.
- No hay cuota determinista de memoria.
- `terminate()` detiene el Worker pero no garantiza liberación inmediata de memoria.
---

### 5. Pyodide

Pyodide es el runtime de Python en WebAssembly que permite ejecutar Python en el navegador.

- Se carga **una sola vez** por instancia de Worker (promesa memoizada en `pyodide.worker.ts`).
- El paquete Pyodide se copia localmente desde `node_modules/pyodide/` mediante `scripts/copy-pyodide.mjs`; **no usa CDN**.
- Recursos del runtime (WASM, stdlib) se sirven desde `public/pyodide/`.
- `loadPyodide({ indexURL })` inicializa Pyodide y ejecuta `tracerSource` para definir `run_traced()` en el espacio global de Python.
- `offlineCold: "full"` en las capacidades del adaptador: la ejecución no depende de red externa.
---

### 4. Motor Python

El motor de ejecución reside en `src/python/tracer.py` y se ejecuta en un **Web Worker** mediante Pyodide 0.27.2. Características clave:

- `run_traced(source)`: función global definida en el Worker que ejecuta código Python con seguimiento (`sys.settrace()`).
- Builtins seguros: `SAFE_BUILTINS = {"range": range}`; `import` y otras operaciones peligrosas están bloqueadas mediante `sys.addaudithook`.
- Límites de ejecución: `MAX_SNAPSHOTS = 2000`, `MAX_SOURCE_BYTES = 16_384`, `MAX_OUTPUT_BYTES = 65_536`, `MAX_CALL_DEPTH = 8`, `MAX_CALLS = 200`, `MAX_STR = 200`, `MAX_DEPTH = 3`, `MAX_ITEMS = 50`.
- `LimitedStringIO`: buffer que corta la escritura cuando se excede el límite de 64 KiB.
- `make_safe_print()`: `print` personalizado que escribe en el buffer sin exponer `builtins`.
- Normalización de valores: `normalize()` convierte tipos Python a JSON seguros, recorta cadenas a 200 chars, recorta listas/diccionarios a 50 elementos, prohíbe `constructor` y `prototype`.

**Límites de seguridad** (documentados en `ADR-01-AISLAMIENTO.md` y `SEGURIDAD_FASE_0.md`):
- No hay cuota determinista de memoria RAM configurable por ejecución desde JS/Python.
- `importScripts` puede cargar scripts clásicosaunque la CSP bloquee `fetch`/`XHR`/`WebSocket`.
- El timeout de 15s es la única barrera general de tiempo en el cliente; no impide agotar memoria.
- No se garantiza terminación determinista ni liberación de recursos al detener el Worker.
---

### 3. Dominio

El directorio `src/domain/` contiene la lógica de negocio pura, independiente de Vue y del Worker. Los archivos principales:

| Archivo | Propósito |
|---|---|
| `src/domain/types.ts` | Modelos `TraceValue`, `TraceSnapshot`, `ExecutionResult`; tipos `VariableState`, `TraceEventKind` |
| `src/domain/parseTrace.ts` | `parseEngineJson`: valida y normaliza el JSON que devuelve `run_traced()` |
| `src/domain/limits.ts` | Límites centralizados (`maxSourceBytes: 16_384`, `maxOutputBytes: 65_536`, etc.) — existen idénticos en `src/python/tracer.py` |
| `src/domain/pact/types.ts` | `PACT_SCHEMA_VERSION = 1`, `PACT_INSTRUMENT_VERSION = "0.8.0"`, `PACT_STAGES`, `PactSession` |
| `src/domain/pact/session.ts` | Máquina de estados PACT, persistencia en `localStorage[\"traza:pact-session\"]`, transiciones `createPactSession` → `submitPrediction` → `recordAnalysis` → `enterContrast` → `completeContrast` → `completeSession` |
| `src/domain/pact/exercises.ts` | 4 ejercicios (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES) con principal y transferencia, variables a predecir, micropruebas |
| `src/domain/diagnosis/` | Hypotheses (`supported`, `contradicted`, `unresolved`), micropruebas, evaluación de evidencia, selección adaptativa |
| `src/domain/evidence.ts` | `buildEvidencePacket()`: único constructor de paquete para IA — lista blanca estructural congelada |
| `src/domain/normalize.ts` / `src/domain/types.ts` | `normalizeState`, `normalizeValue`: seguridad JSON, recorte a 200 chars, 50 items, 3 niveles de profundidad, claves prohibidas (`__proto__`, `constructor`, `prototype`) |

**Contratos v1 preservados** (sin modificar): 7 archivos con hashes SHA-256 verificados en `docs/rediseno/fase-0/LINEA_BASE.md`. Ningún archivo v1 ha sido tocado desde la línea base `8d9c719`.

**Contratos v2 aditivos** (no integrados): archivos nuevos en `src/domain/trace/v2/`, `src/engine/contracts/`, `src/domain/pact/sessionV2Storage.ts` que coexisten sin sobrescribir v1.