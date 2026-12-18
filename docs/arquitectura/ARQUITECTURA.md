# Arquitectura de TRAZA (0.8.0)

> Tema visual: tema claro por defecto (tokens con objetivos de contraste AA en `:root`; no es una certificación WCAG 2.2 AA); tema oscuro opcional con `[data-theme="dark"]`.

## Capas

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Interfaz | `src/App.vue`, `src/components/pact/PredictionForm.vue`, `src/components/feedback/AnalysisSummary.vue`, `src/components/feedback/DiagnosticPanel.vue`, `src/components/trace/TraceTable.vue` | Presenta el recorrido PACT y las vistas educativa/técnica. No inventa datos ni decide transiciones. |
| Composable PACT | `src/composables/usePact.ts` | Estado reactivo de la sesión y llamadas a transiciones validadas. |
| Composable motor | `src/composables/useTraceEngine.ts` | Estado reactivo del Worker/Pyodide, operaciones vigentes, cancelación y reinicio. |
| Cliente | `src/engine/client.ts`, `src/engine/browserWorker.ts` | Promesas, mensajes tipados, tiempo límite, terminación y reinicio del Worker. |
| Worker | `src/engine/pyodide.worker.ts` | Aloja Pyodide; valida el identificador de ejercicio; devuelve `ExecutionResult`. |
| Motor Python | `src/python/tracer.py` | `run_traced()`: ejecuta y rastrea con `sys.settrace()`. |
| Dominio PACT | `src/domain/pact/*` | Máquina de estados, análisis/divergencia, ejercicios, persistencia y resumen/exportación. |
| Diagnóstico | `src/domain/diagnosis/*` | Hipótesis, micropruebas, matrices, evidencia, selección, validación y exportación del banco. |

El código Python se importa con `?raw` y se define en Pyodide al iniciar. La comunicación Python→TS es **una cadena JSON** validada por `parseEngineJson` (evita problemas con proxies/`Map` de Pyodide).

### Avisos de build de Pyodide

Pyodide 0.27.2 publica una entrada ESM compartida entre Node y navegador. Esa entrada incluye
importaciones dinámicas `node:*` dentro de la ruta que detecta Node; Vite las ve durante el análisis y
avisa que las externaliza para navegador. El build actual crea un módulo auxiliar de compatibilidad
de 0.03 kB. En el Worker del navegador se toma la ruta basada en `fetch`, con Pyodide servido desde
`public/pyodide/`; las pruebas contra `vite preview` cargan ese runtime y ejecutan código real. No se
silencian los avisos ni se declara que el paquete deje de tener su rama Node.

## Máquina de estados PACT

`src/domain/pact/session.ts` es la única fuente de verdad de las transiciones. La interfaz solo
invoca funciones que devuelven una sesión nueva o lanzan `PactTransitionError`.

```
prediction ──submitPrediction()──▶ analysis
                                   │
                          recordAnalysis()
                                   │
                              enterContrast()
                                   ▼
                                contrast ──recordContrastAnswer()──▶ contrast (sigue)
                                   │
                          completeContrast()
                                   ▼
                                transfer ──submitTransferPrediction()──▶ transfer
                                   │
                          recordTransferAnalysis()
                                   │
                              completeSession()
                                   ▼
                                completed
```

Guardas principales:

- No se puede enviar dos veces la misma predicción.
- No se registra análisis sin predicción; no se entra en contraste sin análisis.
- Una microprueba respondida no se repite y debe pertenecer al patrón de la sesión.
- `completeContrast()` exige al menos una respuesta y que la selección ya no esté en `"selected"`.
- La transferencia exige contraste completado; la sesión se completa solo tras ejecutar y analizar la transferencia.
- La etapa y los datos guardados deben ser coherentes al cargar; si no, la sesión se considera corrupta.

## Flujo educativo

```
Predicción (sin ejecutar)
  └─ salida esperada + variables + iteraciones + explicación + confianza
Análisis (Pyodide real)
  └─ salida, iteraciones, estado de variables, tabla real y primera divergencia determinable
Contraste (diagnóstico 0.6.0)
  └─ selection.selectMicrotest (determinista)
       └─ DiagnosticPanel (hipótesis en juego, microprueba, respuesta, ejecución real)
            └─ evidence.evaluateMicrotest (reglas puras)
Transferencia (ejercicio nuevo)
  └─ nueva predicción + ejecución + comparación + nota de evidencia puntual
Resumen
  └─ observaciones, inferencias, hipótesis sin resolver, limitaciones y exportación
```

Reglas de diseño:

- Una hipótesis es una explicación alternativa sobre el razonamiento del estudiante.
- Una respuesta incorrecta no se convierte automáticamente en evidencia de una concepción
  errónea; una respuesta correcta no se interpreta como dominio consolidado.
- Los estados de evidencia son `supports` / `insufficient` / `contradicts`, con
  metadatos de decisión (`reason`) para auditoría.
- La confianza declarada se conserva como dato, nunca como calificación ni como diagnóstico.
- La transferencia produce una **observación puntual**, no una medida de comprensión consolidada.

## Comparación y divergencia

`src/domain/pact/analysis.ts` compara la predicción congelada con la ejecución real:

- `answerFormat: "numbers"` extrae enteros (`-?\d+`) y los compara en orden.
- `answerFormat: "text"` normaliza espacios y mayúsculas.
- Las variables se comparan una a una; las iteraciones se comparan como listas.
- La primera divergencia solo se declara cuando es determinable: iteraciones→línea del bucle,
  o variables/salida. Si no puede determinarse, se informa como `unknown` sin inventar una línea.

## Protocolo de mensajes (`src/engine/messages.ts`)

- Interfaz → Worker: `{type:"init"}` · `{type:"run", requestId, exerciseId}` ·
  `{type:"run-source", requestId, activityId, codeVersion, source}`
- Worker → Interfaz: `{type:"status", status:"loading"|"ready"}` ·
  `{type:"result", requestId, result}` · `{type:"source-result", requestId, receipt}` ·
  `{type:"error", phase, requestId?, message}`

## Persistencia

- Clave: `traza:pact-session`. Esquema: `1`. Instrumento: `0.8.0`.
- Se guarda la etapa, la predicción congelada, el análisis, las respuestas de contraste, las
  evaluaciones, los estados de hipótesis y la transferencia.
- Al cargar se valida el esquema y la coherencia etapa/datos. Las evaluaciones de evidencia se
  **recalculan** desde las respuestas; no se confía ciegamente en el JSON guardado.
- Una sesión legacy (`traza:diagnostic-session`), incompatible o corrupta muestra un aviso y
  permite descartarla sin borrar otras claves del navegador.
- No se recogen datos personales; el identificador de sesión es local.

## Límites de ejecución actuales

- El Worker ejecuta ejercicios de la lista blanca `EXERCISES` (mensaje `run`, recorrido PACT) y código del estudiante (mensaje `run-source`, Laboratorio libre), acotado por `TRACE_LIMITS`. El Worker no es un sandbox.
- `__builtins__` del programa se reducen a `range`; `print` es un envoltorio restringido que no expone el módulo `builtins`.
- Durante el código del estudiante, un hook de auditoría bloquea importaciones, apertura de archivos, procesos, sockets y `ctypes`; además se sustituyen las entradas de importación conocidas. Sigue siendo una mitigación, no un aislamiento.
- El helper `__traza_cond__` se crea en un namespace restringido y no expone `sys`.
- Máximo 2000 eventos de traza (`TraceLimitError`), tiempo límite de 15 s en el cliente (termina el Worker).
- La salida se captura con `redirect_stdout`.
- El Laboratorio libre exige un consentimiento informado antes de la primera ejecución de código
  estudiantil. Se guarda en `localStorage["traza:lab-consent:v1"]` y no convierte el Worker en un
  sandbox.
- La numeración de iteraciones es por bucle; los bucles anidados no están diseñados.
- El build de producción inyecta una CSP con `wasm-unsafe-eval` para Pyodide y `vite preview` envía cabeceras de seguridad; el despliegue real debe replicarlas. La CSP no se aplica al servidor de desarrollo.

## Riesgos antes de permitir código de estudiantes

1. **Un Worker no es un sandbox.** El hook de auditoría y los builtins reducidos bloquean rutas conocidas, pero la introspección de clases sigue permitiendo alcanzar `sys` y módulos cargados. Hay que tratar el código libre como código hostil.
2. Bucles infinitos dentro de una sola instrucción no emiten eventos: el límite de 2000 no los detiene; solo el tiempo límite (terminar el Worker).
3. Consumo de memoria sin tope (listas enormes, cadenas).
4. `sys.settrace` penaliza el rendimiento; programas largos serán lentos.
5. Posible interferencia del código del estudiante con `sys.settrace`/`sys.gettrace`.
6. Puente Python↔JavaScript: las rutas probadas (`pyodide.code.run_js`, `BuiltinImporter.load_module("js")`) quedaron bloqueadas, pero no se auditó todo el runtime de Pyodide.
7. La CSP se aplica al build y a `vite preview`; un despliegue que no replique las cabeceras queda fuera de cobertura. El `<meta>` no cubre `frame-ancestors`.
8. Trazado de llamadas a funciones propias de nivel superior: **implementado y cubierto** por el patrón FUNCIONES y `e2e/app/functions.spec.ts`. Sin diseñar ni probar: recursión, generadores, `while` complejos y bucles anidados.
9. Aislamiento recomendado antes de código libre: origen/iframe aislado con `sandbox` y CSP estricta, y/o Worker aislado por ejecución, además de límites de memoria.
10. Privacidad: esta versión no recopila datos de estudiantes ni personales.

Detalle y controles revisados en código en [`SEGURIDAD.md`](../seguridad/SEGURIDAD.md); no hay auditoría externa.

## Carga local de Pyodide

El runtime se copia de `node_modules/pyodide` a `public/pyodide/` (`scripts/copy-pyodide.mjs`) y se
carga con `indexURL`. `optimizeDeps.exclude: ["pyodide"]` evita el pre-empaquetado con esbuild y
`worker.format: "es"` fuerza un Worker ESM. La portada no descarga Pyodide: `ExperimentView` y
`LessonPlayer` lo precargan, y una ejecución PACT lo inicializa bajo demanda. La carga real en
navegador está cubierta por las pruebas E2E de Playwright/Chromium; el estado de la última
ejecución se registra en [`ESTADO_ACTUAL.md`](../estado/ESTADO_ACTUAL.md).

## Ciclo de vida del motor

`useTraceEngine` comparte el cliente mientras la aplicación está montada. Las vistas que precargan
Pyodide lo hacen al entrar; la portada y las pantallas informativas no crean el Worker por sí solas.
Al salir del laboratorio o de una lección se cancela su ejecución pendiente y se termina ese Worker.
El cliente descarta respuestas tardías y el composable usa un identificador de operación para que
una carga o ejecución anterior no reemplace el estado de una acción posterior. Pyodide se vuelve a
cargar en el siguiente intento. El cliente del recorrido PACT se conserva mientras `App.vue` siga
montada, porque esa vista también administra las ejecuciones de la sesión.
