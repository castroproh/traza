# Revisión de seguridad — TRAZA 0.8.0

**Alcance:** esta revisión cubre el motor de ejecución (Pyodide en un Web Worker), la validación de
mensajes, los límites, la recuperación y la persistencia local. **No** es una auditoría de
seguridad externa ni una garantía para código arbitrario.

> **Conclusión principal:** el Worker con Pyodide **no es un sandbox de seguridad**. Desde 0.8.0 la
> aplicación incluye un **Laboratorio libre** que ejecuta código Python escrito por el estudiante.
> Ese código se acota por límites de recursos (tamaño de fuente, eventos, salida, profundidad y
> llamadas) y por un timeout que termina el Worker, pero **no** por aislamiento real. Debe tratarse
> como código potencialmente hostil.

## 1. Superficie de ataque actual

| Componente | Entrada | Control |
|---|---|---|
| Interfaz → Worker (PACT) | `{type:"run", requestId, exerciseId}` | `isWorkerRequest` valida la forma; `isExerciseId` comprueba que el ID exista en `EXERCISES`. |
| Interfaz → Worker (Laboratorio) | `{type:"run-source", requestId, activityId, codeVersion, source}` | `isWorkerRequest` valida la forma; `runSource` aplica `TRACE_LIMITS` sobre la fuente. |
| Worker → Python | `exercise.code` (lista blanca) **o** `source` del estudiante | Ambas pasan por `run_traced()`; el estudiante puede aportar código en el Laboratorio libre. |
| Python → TS | Cadena JSON | `parseEngineJson` valida la estructura antes de usarla. |
| localStorage | JSON de sesión | Validación de esquema, tipos y coherencia etapa/datos; evidencias recalculadas. |
| Exportación | JSON generado | Solo datos de la sesión; sin nombres, correos ni identificadores personales. |

## 2. Comportamiento de `runSource` (Laboratorio libre)

- `src/engine/pyodide.worker.ts` atiende `run-source` y llama a `runSource(source)`.
- `runSource` mide el tamaño de la fuente y rechaza (sin ejecutar) si supera `TRACE_LIMITS.maxSourceBytes` (16 KiB), devolviendo un `ExecutionResult` con `errorKind:"resource"`.
- Si la fuente es válida, obtiene la instancia memoizada de Pyodide, ejecuta `run_traced(source)` y devuelve salida, snapshots y `durationMs`.
- La respuesta se etiqueta con `activityId` y `codeVersion`; el cliente descarta respuestas que no coincidan con la versión/solicitud vigente (evita carreras al editar y ejecutar rápido).
- El historial del Laboratorio se conserva en memoria (máx. 20 entradas) y no se persiste.

## 3. Controles revisados en código (sin auditoría externa)

- **Lista blanca en el recorrido PACT.** `EXERCISES` contiene los ejercicios PACT y las micropruebas; un identificador desconocido produce error antes de ejecutar.
- **Builtins reducidos.** El programa recibe solo `print` y `range`; los `import` fallan.
- **Límites de recursos (`TRACE_LIMITS`).** Fuente ≤ 16 KiB, salida ≤ 64 KiB, profundidad de llamada ≤ 8, llamadas ≤ 200, eventos de traza ≤ 2000 (`TraceLimitError`). Estos límites acotan recursos, **no** aíslan.
- **Tiempo límite.** 15 s por ejecución en el cliente; al expirar se **termina el Worker** y se rechazan las promesas pendientes. El siguiente intento reinicializa el motor.
- **Terminación y reinicio.** `TraceEngineClient.terminate()`/`fail()` destruyen el Worker y dejan el cliente listo para volver a inicializar. La vista técnica permite reiniciar manualmente.
- **Errores controlados.** Fallo de carga de Pyodide, error de ejecución, timeout y cierre del Worker se muestran como avisos; no se expone una traza interna al estudiante.
- **Persistencia defensiva.** Sesión corrupta, legacy o con esquema incompatible: aviso claro y descarte **solo** de `traza:pact-session`, sin borrar otras claves del navegador.
- **Sin datos personales.** No hay formularios de identidad, cuentas ni envío a un servidor.
- **Sin backend.** Todo ocurre en el navegador; no hay API ni base de datos remota.

## 4. Riesgos que permanecen (código libre incluido)

1. **Escape del Worker.** Con builtins reducidos, el código puede intentar escapar por introspección (`().__class__.__mro__…`). En el Laboratorio libre el código es del estudiante, por lo que el riesgo es de **entrada libre**, no solo de cadena de suministro.
2. **Bucles que no emiten eventos.** Un bucle infinito dentro de una sola instrucción no incrementa el contador de 2000 eventos; solo lo detiene el timeout de 15 s al terminar el Worker.
3. **Memoria sin tope.** No hay límite explícito de memoria para listas/cadenas grandes; una asignación grande puede degradar la pestaña antes del timeout.
4. **Coste de `sys.settrace`.** Los programas largos son lentos; el timeout es la última barrera.
5. **Interferencia con el trazador.** El código podría intentar manipular `sys.settrace` o el entorno de ejecución.
6. **CSP no configurada en la aplicación.** `index.html` no declara una CSP. Se recomienda añadir una política estricta al desplegar (incluyendo `wasm-unsafe-eval` para Pyodide) y probarla antes de producción.
7. **Iframe con `sandbox` no implementado.** No se usa un iframe aislado; el Worker es el único límite. No debe interpretarse como aislamiento fuerte.
8. **Dependencias.** La auditoría es una foto del momento; debe repetirse y revisarse antes de desplegar.

## 5. Qué haría falta para un aislamiento más fuerte

- Aislamiento en iframe con `sandbox` y CSP estricta, además del Worker.
- Worker nuevo por ejecución (o un pool desechable) con límites de CPU y memoria.
- Revisión de la API de Pyodide y de los builtins expuestos.
- Detección/limitación de introspección y de acceso a recursos.
- Pruebas de abuso específicas (escape, memoria, bucles, exfiltración).
- Revisión de seguridad externa.

## 6. Auditoría de dependencias

Situación inicial (0.6.0): 11 vulnerabilidades (6 moderadas, 3 altas, 2 críticas), todas en la
cadena de herramientas de desarrollo (Vitest/Vite y transitivas).

Cambios aplicados en 0.7.0:

| Paquete | Antes | Después | Motivo |
|---|---|---|---|
| `vue` | 3.5.13 | 3.5.45 | Parche de seguridad, sin cambio de API. |
| `vite` | 6.0.7 | 6.4.6 | Corrección de avisos de la rama 6.x. |
| `vitest` | 2.1.8 | 5.1.1 | Elimina las advisories críticas/altas de la cadena 2.x. |
| `vue-tsc` | 2.1.10 | 3.3.14 | Compatible con TypeScript 5.6; typecheck limpio. |

Resultado histórico: `npm audit` → **0 vulnerabilidades** en la revisión del 18–20 de noviembre
de 2026. **No se reejecutó** en el árbol actual ni en la Fase 3 documental. Requisito derivado:
Node.js **>= 22.12** (Vitest 5). El lockfile se regeneró con `npm install`.

> Nota: la ausencia de avisos no demuestra ausencia de vulnerabilidades; es el resultado de la base
> de datos pública en la fecha indicada. No se reejecutó `npm audit` en esta entrega.