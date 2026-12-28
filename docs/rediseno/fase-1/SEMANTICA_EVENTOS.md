# Semántica de eventos y adaptador Python v1→v2 — Fase 1A

> Fecha: 2026-12-18. Rama: `redesign/doble-trazo`.
> HEAD base: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
> Estado: adaptador aislado y probado con datos construidos y con el motor real;
> **sin integrar en UI ni Worker, sin commit y con M3 desactivada**.

## Etiquetas de procedencia

- `[HECHO]`: observado o verificado en código, ejecución o prueba.
- `[PROPUESTA]`: diseño aditivo aún no conectado a la aplicación.
- `[LÍMITE]`: alcance acotado o pérdida conocida.
- `[NO VERIFICADO]`: requiere integración o entorno distinto.

## Principio de correspondencia

`[HECHO]` El adaptador aislado
(`src/engine/adapters/python/pythonV1Adapter.ts` y
`pythonV1Projection.ts`) mapea **un snapshot v1 → un evento semántico v2**, en el
mismo orden y con la misma secuencia. No añade eventos derivados de ramas,
bucles, mutaciones, asignaciones, salida ni llamadas.

Esto implica:

- `[LÍMITE]` No existen en la salida eventos `branch`, `loop.iteration`,
  `mutation`, `allocation` ni `output`; la rama y la iteración viajan como
  metadatos del evento observado (`condition`, `iteration`).
- `[LÍMITE]` El adaptador no ejecuta Python por sí mismo: recibe un runner
  inyectado que devuelve un `RawEngineResult` ya parseado por v1.
- `[PROPUESTA]` La fábrica `createPythonV1Adapter({ run })` queda disponible para
  pruebas de integración; la aplicación actual no la importa.

## Contrato del adaptador

| Aspecto | Comportamiento |
|---|---|
| `languageId` | `"python"` |
| `displayName` | `"Python (TRAZA v1)"` |
| `adapterVersion` por defecto | `"1.0.0"` (configurable en la fábrica) |
| `languageProfileVersion` por defecto | `"traza-python-v1"` |
| `validateSource(source)` | Asesoría previa: rechaza más de 16 384 bytes UTF-8 con mensaje de 16 KiB. |
| `execute(request)` | Calcula `sourceHash` SHA-256 con `crypto.subtle`, invoca el runner y valida el envelope con `parseTraceEnvelopeV2`. |
| `limits` en la solicitud | Si trae algún campo definido, lanza `AdapterContractError`: la adaptación aislada usa los límites fijos del motor v1. |
| Fuente demasiado grande en `execute` | No se duplica la validación: el motor real devuelve el límite observado y el envelope queda con `status: "limit"`. |
| `formatValue(value)` | Presentación explícita de valores normalizados (`None`, `True`, `False`, listas y diccionarios); no interpreta tipos Python. |

`[HECHO]` `assertLanguageAdapter` acepta el adaptador: identidad no vacía,
capacidades válidas y funciones presentes.

### Capacidades declaradas

Se derivan de lo observado en la caracterización, no de lo que el lenguaje podría
hacer:

| Capacidad | Nivel | Motivo |
|---|---|---|
| `trace` | `full` | Observa `call`, `line`, `return` y `exception` con estado. |
| `variablesAndTypes` | `partial` | Valores normalizados sin tipos; las funciones se marcan `unsupported`. |
| `conditions` | `partial` | Solo `if`/`elif`; la rama puede quedar en `none`. |
| `loops` | `partial` | Contador `iteration` por bucle/llamada; caso `iteration: 0` rechazado por v1. |
| `functions` | `partial` | Llamadas, parámetros, `globals` y `returnValue`; sin ámbitos de cierre. |
| `recursion` | `full` | Llamadas recursivas con profundidad y `callId` mientras no superen límites. |
| `callStack` | `partial` | `depth` y `callId` observados; sin frames ni inspección del intérprete. |
| `exceptions` | `partial` | Evento `exception` y continuación tras captura; clases de excepción no disponibles. |
| `replayDebug` | `partial` | Reproducción de snapshots reales; sin breakpoints ni paso a paso del intérprete. |
| `offlineCold` | `full` | Pyodide local; la ejecución no depende de red externa. |
| `syntaxHighlight`, `sourceMap` | `none` | No implementados en este adaptador. |
| `objectIdentity`, `aliases`, `input` | `none` | No observados por el motor v1. |
| `engineBreakpoints`, `stepInto`, `stepOver`, `stepOut` | `none` | No hay depuración del intérprete. |

`[LÍMITE]` Declarar una capacidad no la implementa por sí sola; el nivel refleja
el alcance de esta caracterización.

### Límites aplicados declarados

`limitsApplied` publica los valores fijos de `TRACE_LIMITS` usados por el motor
v1: `maxSourceBytes: 16384`, `maxOutputBytes: 65536`, `maxSnapshots: 2000`,
`maxCallDepth: 8`, `maxCalls: 200`, `maxValueDepth: 3`, `maxItems: 50` y
`maxStringLength: 200`.

## Mapeo snapshot v1 → evento v2

| Campo v2 | Origen v1 | Observaciones |
|---|---|---|
| `eventId` | `py1-evt-${sequence}` | Determinista; no depende de tiempo ni aleatoriedad. |
| `sequence`, `line` | copiados | Se conserva el orden v1; el parser v2 exige secuencia continua. |
| `kind` | `snapshot.event` | `call`, `line`, `return` o `exception`. |
| `iteration` | copiado si es entero positivo | Si no es positivo se omite y se registra limitación. |
| `callType`, `stackDepth`, `callId`, `scope` | `callType`, `depth`, `String(callId)`, `scope` | `callId` se representa como cadena en v2. |
| `functionName` | `function` | Se recorta a 200 si excede; limitación. |
| `condition` | copiada con saneo | `id` máximo 200, `expression` máximo 500. |
| `detail` | copiado y saneado | Máximo 2000 caracteres. |
| `globals` | `globals` saneado | Solo aparece cuando v1 lo observa (marcos de función). |
| `returnValue` | `returnValue` saneado | Se conserva en `return` de función. |
| `state.variables` | `before` saneado | Estado previo observado; el parser v2 exige `state.variables` para proyectar a v1. |
| `state.changes` | diferencia entre `before` y `after` ya saneados | `after` no se guarda aparte; ver más abajo. |

### Estado previo y cambios

`[HECHO]` Cada evento incluye `state.variables`, que es el `before` saneado.
Cuando v1 entrega `after`, la proyección calcula la lista de cambios respecto de
ese `before` ya saneado:

- variable ausente en `before` y presente en `after`: `{ name, after }`;
- variable presente en `before` y ausente en `after`: `{ name, before }`;
- variable distinta en ambos: `{ name, before, after }`.

`[HECHO]` Reconstruir `variables` aplicando `changes` reproduce exactamente el
estado posterior representado. Los cambios se omiten (sin inventar un `after`)
cuando:

- `after` es igual a `before`, o
- no hay `after` (por ejemplo `call`, `return`, `exception`),
- o el diff supera 50 entradas o include un nombre de cambio mayor que 200
  caracteres (en estos casos se registra limitación).

`[LÍMITE]` La ausencia de `state.changes` no distingue por sí sola entre estado
posterior idéntico y ausencia de estado posterior; se declara en
`provenance.limitations`.

### Error, estado y salida

| Campo v2 | Regla |
|---|---|
| `status` | `success` si no hay error; `limit` si `errorKind === "resource"`; `error` en otro caso. |
| `error.kind` | `errorKind` v1; si falta se usa `runtime` y se registra limitación. |
| `error.message` | Mensaje v1; vacío se sustituye por `"Error sin mensaje"`; máximo 2000 con `…`. |
| `error.line` | `errorLine` v1 si es entero positivo. |
| `error.languageErrorName` | Prefijo `Nombre: ...` del mensaje original, máximo 200. |
| `output` | Salida v1 tal cual. |
| `outputTruncated` | `true` solo cuando el error observado es el límite de salida de 64 KiB. |
| `durationMs` | `pythonMs` v1; si falta o no es finito no negativo se usa 0 y se registra limitación. |
| `sourceHash` | SHA-256 hex de la fuente UTF-8, calculado con `crypto.subtle`. |

`[HECHO]` Un límite con eventos observados (profundidad, llamadas, eventos,
salida) marca `provenance.truncated: true` y añade la limitación de ejecución
detenida. El límite de fuente, que no produce snapshots, queda en `status:
"limit"` con `provenance.truncated: false` porque no se truncó una traza
observada.

## Saneo determinista

`[HECHO]` La proyección sanea en este orden lógico y acumula avisos en
`provenance.limitations` (máximo 50 avisos de hasta 500 caracteres; si sobran se
resume el exceso):

1. Cadenas de más de 200 caracteres: se conservan 199 + `…` (200).
2. Contenedores en profundidad 3 o más: se sustituyen por el marcador textual
   `"[valor no representable en v2: profundidad máxima]"`.
3. Listas y diccionarios con más de 50 entradas: se conservan las primeras 50.
4. Claves prohibidas `__proto__`, `constructor` y `prototype`: se omiten en
   estados, valores, `globals` y `returnValue`.
5. Estado con más de 50 variables: se conservan las primeras 50.
6. Cambios con nombre de más de 200 caracteres: se omiten; más de 50 cambios:
   se omite la lista completa de cambios de ese evento.
7. Condición: `id` máximo 200, `expression` máximo 500.
8. `functionName` máximo 200; `detail` máximo 2000; mensaje de error máximo 2000.
9. Números no finitos: se sustituyen por `{"unsupported": "número no finito"}`.
10. `iteration` no positivo: se omite.

Cada aplicación de una regla marca `provenance.truncated: true`. Los casos
defensivos no observados en los 34 programas (números no finitos, `errorKind`
ausente, mensaje vacío, duración inválida, nombres largos de función/condición)
se documentan como salvaguardas del contrato, no como hechos de ejecución.

`[HECHO]` La función `projectPythonV1ToV2` es pura: no muta el resultado de
entrada. Con la misma entrada e identificadores produce el mismo envelope; entre
ejecuciones reales solo varía `durationMs` si varía `pythonMs`.

## Procedencia

`[HECHO]` Cada envelope incluye `provenance.engine: "observed"`, `truncated` y
`limitations` con al menos:

- origen observado: motor Python v1 basado en `sys.settrace` sobre Pyodide, no
  depuración del intérprete;
- valores normalizados sin tipos, identidad ni alias;
- condiciones limitadas a `if`/`elif` con posible rama `none`;
- correspondencia 1:1 con snapshots v1, sin eventos añadidos;
- estado posterior expresado como `state.changes` sobre `state.variables`;
- ambigüedad de `state.changes` ausente.

## Proyección v2→v1 conocida

`[HECHO]` `src/domain/trace/v2/projectToV1.ts` no se modificó en este incremento.
Al proyectar un envelope generado por el adaptador:

- `status` es `partial` cuando hay pérdidas opcionales;
- reconstruye `snapshot.before` desde `state.variables`;
- **no reconstruye `snapshot.after`** y emite advertencia
  `cambios incrementales no representados en v1` cuando hay `state.changes`;
- no incluye `languageErrorName` en v1 y emite advertencia cuando existe;
- conserva salida, error, clase, línea, snapshots, secuencia y duración.

`[LÍMITE]` Esta pérdida es conocida y aceptada para la proyección temporal; el
adaptador v2 conserva la información en `state.variables` + `state.changes`.

## Límites y no verificación

- `[LÍMITE]` El adaptador no está importado por la UI, el Worker, el store ni la
  máquina PACT; no sustituye al flujo v1 actual.
- `[LÍMITE]` No prueba aislamiento, seguridad frente a código malicioso,
  efectividad pedagógica, WCAG 2.2 AA ni cumplimiento CNPyPE 2027.
- `[NO VERIFICADO]` Ejecución en navegador para estos casos concretos, trazas v1
  escritas por terceros y compatibilidad con otros lenguajes.
