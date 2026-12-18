# Revisión de seguridad — TRAZA 0.8.0 (Fase 2)

**Alcance:** motor de ejecución (Pyodide en un Web Worker), validación de mensajes, límites,
recuperación, persistencia local y cabeceras del build de producción. **No** es una auditoría de
seguridad externa ni una garantía para código arbitrario.

> **Conclusión principal:** el Worker con Pyodide **no es un sandbox de seguridad**. El Laboratorio
> libre ejecuta código Python escrito por el estudiante. La Fase 2 añadió controles defensivos
> (builtins reducidos, hook de auditoría, bloqueo de importaciones, helper de condiciones sin `sys`
> y CSP de producción), pero esos controles **reducen exposición; no aíslan código hostil**. El
> Laboratorio libre debe tratarse como código potencialmente hostil y su disponibilidad pública
> requiere una decisión explícita del propietario (ver §5).

## 1. Superficie de ataque actual

| Componente | Entrada | Control |
|---|---|---|
| Interfaz → Worker (PACT) | `{type:"run", requestId, exerciseId}` | `isWorkerRequest` valida la forma; `isExerciseId` comprueba que el ID exista en `EXERCISES`. |
| Interfaz → Worker (Laboratorio) | `{type:"run-source", requestId, activityId, codeVersion, source}` | `isWorkerRequest` valida la forma; `runSource` aplica `TRACE_LIMITS` sobre la fuente. |
| Worker → Python | `exercise.code` (lista blanca) **o** `source` del estudiante | Ambas pasan por `run_traced()`; el estudiante puede aportar código en el Laboratorio libre. |
| Python → TS | Cadena JSON | `parseEngineJson` valida la estructura antes de usarla. |
| Documento de producción | HTML y cabeceras | CSP inyectada en el HTML compilado y enviada por `vite preview`; el servidor real debe repetirla. |
| localStorage | JSON de sesión | Validación de esquema, tipos y coherencia etapa/datos; evidencias recalculadas. |
| Exportación | JSON generado | Solo datos de la sesión; sin nombres, correos ni identificadores personales. |

## 2. Comportamiento de `runSource` (Laboratorio libre)

- `src/engine/pyodide.worker.ts` atiende `run-source` y llama a `runSource(source)`.
- `runSource` mide el tamaño de la fuente y rechaza (sin ejecutar) si supera
  `TRACE_LIMITS.maxSourceBytes` (16 KiB), devolviendo un `ExecutionResult` con
  `errorKind:"resource"`.
- Si la fuente es válida, obtiene la instancia memoizada de Pyodide, ejecuta `run_traced(source)` y
  devuelve salida, snapshots y `durationMs`.
- La respuesta se etiqueta con `activityId` y `codeVersion`; el cliente descarta respuestas que no
  coincidan con la versión/solicitud vigente (evita carreras al editar y ejecutar rápido).
- El historial del Laboratorio se conserva en memoria (máx. 20 entradas) y no se persiste.

## 3. Controles implementados en la Fase 2

- **Builtins reducidos.** `SAFE_BUILTINS` contiene solo `range`. `print` se sustituye por un
  envoltorio creado en un namespace restringido: no expone `print.__self__` ni el módulo
  `builtins`. Esta reducción **no** impide la introspección de clases (`object.__subclasses__()`).
- **Hook de auditoría.** `sys.addaudithook` rechaza, mientras corre código del estudiante,
  operaciones de importación, apertura de archivos, procesos, sockets, `ctypes`, `compile`,
  `sys._getframe`, `sys._current_frames`, `sys.addaudithook`, `gc.*`, `pickle.find_class`,
  `marshal.loads`, `sqlite3.*`, `urllib.*`, `http.*`, `shutil.*`, `tempfile.*`, `webbrowser.*` y
  cambios de directorio/permisos. Además, `run_traced` comprueba al finalizar `exec()` que
  `sys.gettrace()` siga apuntando al trazador del motor (sin bloquear `"sys.settrace"` en el hook
  para no interferir con la limpieza interna de CPython al lanzar `TraceLimitError`). El hook no se
  activa durante la inicialización del motor ni durante el manejo posterior de errores.
- **Importaciones denegadas.** Durante la ejecución se sustituyen `builtins.__import__`,
  `importlib.import_module`, `importlib.__import__` y `importlib._bootstrap._find_and_load` por una
  función que lanza `PermissionError`. Las referencias originales se restauran en `finally`.
- **Helper de condiciones restringido.** `__traza_cond__` ya no usa `sys._getframe` ni expone
  `sys` en `__globals__`. El tracer mantiene el identificador del marco y aplica los registros
  antes de cerrar cada instrucción. Se conserva la semántica de `if`/`elif` y de los cortocircuitos.
- **Límites de recursos (`TRACE_LIMITS`).** Fuente ≤ 16 KiB, salida ≤ 64 KiB, profundidad de
  llamada ≤ 8, llamadas ≤ 200, eventos de traza ≤ 2000, profundidad de normalización 3, 50
  elementos y 200 caracteres por valor. Estos límites acotan recursos, **no** aíslan.
- **Tiempo límite.** 15 s por ejecución en el cliente; al expirar se **termina el Worker** y se
  rechazan las promesas pendientes. El siguiente intento reinicializa el motor.
- **Terminación y reinicio.** `TraceEngineClient.terminate()`/`fail()` destruyen el Worker y dejan
  el cliente listo para volver a inicializar. La vista técnica permite reiniciar manualmente.
- **CSP de producción.** `vite.config.ts` inyecta una política en `dist/index.html` (`CONTENT_SECURITY_POLICY`)
  y `vite preview` envía la política HTTP completa (`HTTP_CONTENT_SECURITY_POLICY`), que añade
  `frame-ancestors 'none'` (directiva que no tiene efecto dentro de etiquetas `<meta>`):
  `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:;
  media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.
  `wasm-unsafe-eval` es necesario para Pyodide; no se habilita `unsafe-eval` de JavaScript.
  También se envían `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
  `Permissions-Policy` restrictiva, `Cross-Origin-Opener-Policy: same-origin` y
  `X-Frame-Options: DENY`.
- **CSP no aplica al servidor de desarrollo.** El plugin se ejecuta solo en build. El despliegue
  real debe configurar las cabeceras en su servidor; el `<meta>` no puede imponer
  `frame-ancestors` ni sustituye a las cabeceras HTTP.
- **Consentimiento informado del Laboratorio libre.** Antes de la primera ejecución de código
  libre, `ExperimentView` abre un diálogo modal (`LabConsentDialog.vue`) que explica que el Worker
  **no es un sandbox** y pide aceptación. La aceptación se guarda en
  `localStorage["traza:lab-consent:v1"]`; si el almacenamiento está bloqueado, se permite la
  ejecución en esa sesión pero no se persiste. Cancelar no ejecuta nada. No se aplica a los
  ejercicios PACT de lista blanca. Pruebas: `tests/unit/domain/labConsent.test.ts` y
  `e2e/app/experiment-source.spec.ts` (diálogo, cancelación, aceptación y recuerdo tras recargar).
- **Pruebas defensivas.** `tests/security/tracer-security.test.ts` comprueba, con Pyodide real,
  que `print` no expone `builtins`, que el helper de condiciones no expone `sys`, que las rutas
  conocidas de importación, apertura, procesos, listado, manipulación de `sys.settrace`/frames,
  `compile`, `gc` y `pyodide.code.run_js` fallan, y que el límite de salida sigue activo. Son
  controles benignos, no una batería de exploits.

## 4. Riesgos que permanecen (código libre incluido)

1. **No hay sandbox.** La introspección de clases permite alcanzar `sys` y módulos ya cargados.
   El hook de auditoría bloquea capacidades conocidas, pero no demuestra que no exista otra ruta.
2. **Puente Python↔JavaScript.** En las pruebas de la Fase 2, `pyodide.code.run_js` y
   `BuiltinImporter.load_module("js")` quedaron bloqueados por el bloqueo de importaciones y el
   hook. Otras rutas del runtime o de Pyodide no se auditaron exhaustivamente; una ruta no
   bloqueada podría alcanzar APIs del Worker.
3. **Consumo de CPU y memoria sin aislamiento de heap.** Un bucle infinito o una operación pesada
   dentro de una sola instrucción no incrementa el contador de snapshots; solo la detiene el
   timeout de 15 s al terminar el Worker. **No existe aislamiento ni límite determinista de memoria
   RAM:** ni Pyodide/WASM ni los Web Workers ofrecen una cuota de heap configurable por ejecución
   desde JS/Python; una expresión única como crear una lista o cadena gigante puede agotar memoria
   antes del timeout. `TRACE_LIMITS` acota el coste de serialización y traza, no la memoria del
   intérprete.
4. **Manipulación del trazador y del namespace.** `run_traced` verifica tras ejecutar que
   `sys.gettrace()` no haya sido reemplazado, pero el código del estudiante comparte el intérprete y
   puede reasignar nombres en su propio namespace (como `__traza_cond__`). Además, en CPython
   3.12 un fallo en `sys.addaudithook` durante una llamada a `sys.addaudithook()` impide registrar
   un hook nuevo sin propagar excepción al llamador, por lo que ese intento no produce error por sí
   solo, pero el hook del motor sigue activo. Esto afecta a la fidelidad de la traza si se intenta
   alterar deliberadamente.
5. **CSP limitada al build.** Un despliegue que no replique las cabeceras, o un servidor de
   desarrollo, no queda cubierto. El `<meta>` tampoco cubre `frame-ancestors`.
6. **Dependencias.** `npm audit` es una foto del momento; debe repetirse antes de desplegar.
7. **Sin revisión externa.** No hay pentest ni certificación; no debe declararse "seguro" ni
   "sandbox".

## 5. Laboratorio libre: decisión adoptada en Fase 2

El Laboratorio libre es una función pedagógica existente. La Fase 2 no la elimina ni la declara
aislada. Para cerrar G1 con una decisión explícita, estas son las alternativas y su impacto:

| Opción | Qué implica | Impacto funcional | Impacto de seguridad |
|---|---|---|---|
| **A. Mantener con advertencia y controles actuales** | Estado actual: aviso visible, builtins reducidos, hook, límites y CSP. | Conserva toda la actividad. | Riesgo residual alto si se expone código hostil; aceptable solo con confianza en el usuario y sin datos sensibles. |
| **B. Consentimiento explícito por navegador** | Casilla o diálogo antes de la primera ejecución libre; se recuerda en `localStorage`. | Fricción baja; conserva la actividad. | No aísla nada; mejora la transparencia y la trazabilidad del consentimiento. |
| **C. Desactivar el Laboratorio libre hasta aislarlo** | Ocultar o bloquear la ejecución de fuente estudiantil; dejar solo ejercicios de lista blanca. | Pierde la práctica libre y parte del valor de exploración. | Elimina la superficie de código libre no confiable. |
| **D. Origen/iframe aislado** | Ejecutar Pyodide en un origen separado (o iframe `sandbox` con origen propio), CSP estricta y comunicación por mensajes. | Requiere infraestructura, empaquetado y pruebas nuevas; la actividad se conserva. | Es la única alternativa de aislamiento fuerte realista; no es un cambio de esta fase. |

**Recomendación:** antes de una publicación pública con usuarios desconocidos, aplicar **D**; si D
no es viable en el plazo, aplicar **C** o, como mínimo, **B** con una advertencia que no prometa
aislamiento. Mantener **A** solo para uso controlado en aula, con el aviso actual.

**Decisión del propietario (2026-12-13): opción B.** Se implementó el consentimiento explícito
descrito en §3. La decisión conserva la actividad pedagógica y mejora la transparencia, pero **no
elimina el riesgo residual**: el Laboratorio libre sigue ejecutando código no confiable en el mismo
origen. Por eso G1 se registra como `[PARCIAL]`, no `[CERRADO]`, y la publicación a usuarios
desconocidos sigue condicionada a **D** (o a **C** si D no es viable). En uso controlado de aula, la
opción B es la línea base de esta fase.

**Criterio de cierre de G1:** G1 no se declara `[CERRADO]` mientras no exista aislamiento real para
código libre. La Fase 2 deja el código endurecido, el consentimiento implementado y los riesgos
documentados; no afirma que el Laboratorio libre sea seguro para código hostil.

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
de 2026. La Fase 2 reejecutó `npm audit` el **2026-12-13**: **0 vulnerabilidades**
(`docs/evidencias/fase2/npm-audit-final.log`). Requisito derivado: Node.js **>= 22.12** (Vitest 5).
El lockfile se regeneró con `npm install`.

> Nota: la ausencia de avisos no demuestra ausencia de vulnerabilidades; es el resultado de la base
> de datos pública en la fecha indicada.
