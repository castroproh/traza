# Caracterización del motor Python v1 — Fase 1A

> Fecha: 2026-12-18. Rama: `redesign/doble-trazo`.
> HEAD base: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
> Estado: artefactos nuevos verificados localmente; **sin commit, sin push, sin
> integración en UI/Worker y con M3 desactivada**.

## Etiquetas de procedencia

| Etiqueta | Uso en este documento |
|---|---|
| `[HECHO]` | Observado en ejecución real, archivo reproducible o prueba ejecutada. |
| `[PROPUESTA]` | Diseño aditivo aún no integrado en la aplicación. |
| `[LÍMITE]` | Alcance acotado, riesgo residual o prueba que no demuestra más de lo que cubre. |
| `[NO VERIFICADO]` | Requiere ejecución en otro entorno o decisión pendiente. |

## Objetivo y alcance

`[HECHO]` Caracterizar el motor Python v1 real antes de construir cualquier adaptador,
sin modificar `src/python/tracer.py` ni la instrumentación v1.

- Motor ejecutado: `src/python/tracer.py`, SHA-256
  `d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf` (sin cambios).
- Entorno de ejecución real: Pyodide `0.27.2` en Node, cargado por
  `tests/characterization/realTracer.ts` y `scripts/characterize-tracer.mjs`.
- `[LÍMITE]` No se ejecutó en el navegador, en el Worker de la aplicación ni en
  otras versiones de Python/Pyodide.

## Programas y evidencia

`[HECHO]` `tests/characterization/programs.json` contiene **34 programas** en 8
categorías:

| Categoría | Casos | Ejemplos |
|---|---:|---|
| estado | 3 | `asignacion_secuencia`, `asignacion_multiple`, `borrado_variable` |
| condiciones | 5 | `if_then`, `if_else`, `if_elif_else`, `condicion_sin_rama_determinable`, `pass_en_rama` |
| bucles | 5 | `for_range`, `while_loop`, `bucles_anidados`, `break_continue`, `funcion_definida_en_bucle` |
| funciones | 4 | `funcion_simple`, `funcion_parametros`, `llamadas_anidadas`, `recursion` |
| límites | 9 | profundidad, llamadas, eventos, fuente, salida, condición/identificador/error/muchas variables largas |
| errores | 4 | sintaxis, excepción no capturada, excepción capturada, clase de excepción no disponible |
| valores | 3 | truncados, mutación de lista, nombres prohibidos |
| seguridad | 1 | `import_bloqueado` |

Cinco fuentes se generan determinísticamente para evitar hardcodear entradas
enormes: `source_limit` (17 004 bytes UTF-8), `long_condition` (574 bytes),
`long_identifier` (513 bytes), `long_error` (2 206 bytes) y `many_variables`
(530 bytes).

Artefactos:

- `docs/rediseno/fase-1/evidencia/caracterizacion-2026-12-18.json`: resumen de la
  ejecución real (incluye eventos mostrados, condiciones y `pythonMs`).
- `tests/characterization/baseline.json`: línea base determinista por programa
  (`sourceSha256`, salida, error, clase, línea, número de snapshots, conteo de
  eventos y `snapshotsDigest` SHA-256). **Excluye `pythonMs`**.
- `tests/characterization/tracerCharacterization.test.ts`: recalcula la ejecución
  real y compara los 34 programas contra la línea base; además comprueba los
  hallazgos semánticos y los límites.
- `scripts/characterize-tracer.mjs`: regenera resumen, crudo opcional y línea base.
  No modifica el motor.

Reproducción local:

```bash
node scripts/characterize-tracer.mjs --baseline=tests/characterization/baseline.json
npx vitest run tests/characterization/tracerCharacterization.test.ts \
  tests/integration/pythonV1Adapter.integration.test.ts \
  tests/unit/engine/pythonV1Adapter.test.ts
```

## Comportamiento observado

### Eventos y estado

- `[HECHO]` Los snapshots usan únicamente los eventos v1 `call`, `line`, `return`
  y `exception`. El primero es `call` de programa en línea 0, con `callType:
  "program"`, `function: "<module>"`, `depth: 0`, `callId: 1` y `scope: "module"`.
- `[HECHO]` Cada snapshot lleva `before` (estado previo) y, salvo `call`, `return`
  y `exception` observados, `after` (estado posterior). En `asignacion_secuencia`
  la línea del `print` conserva un `after` igual al estado anterior; el `return`
  del módulo comparte la última línea y no incluye `after`.
- `[HECHO]` Una asignación múltiple en una línea (`a, b = b, a`) produce un solo
  evento `line` con el estado posterior ya intercambiado. `del b` se refleja como
  ausencia de la clave en el `after` de la línea siguiente.
- `[HECHO]` Las funciones se representan como `{"unsupported": "function"}` en el
  estado; no hay tipos, identidad de objetos ni alias.

### Condiciones

- `[HECHO]` Las condiciones se adjuntan al evento `line` de la línea `if`/`elif`;
  no generan un tipo de evento propio. En `if_elif_else` aparecen dos condiciones
  (`cond-1-L2` y `cond-2-L4`) con expresión, resultado, `hasElse`, `branch`
  (`then`, `elif`, `else` o `none`), `branchLine` y `notExecuted` (`then`/`else`).
- `[HECHO]` Si la línea siguiente no permite determinar la rama, `branch` vale
  `none` y no se inventa rama (`condicion_sin_rama_determinable`).
- `[HECHO]` Un `pass` en la rama sí genera evento `line` en la línea del `pass` y
  permite determinar `branch: "then"` con `branchLine` (`pass_en_rama`).
- `[HECHO]` En `break_continue`, las condiciones de `continue` y `break` observan
  rama `then` con sus líneas de cuerpo correspondientes; las evaluaciones falsas
  quedan con `branch: "none"`.

### Bucles

- `[HECHO]` `iteration` empieza en 1 en el encabezado y el cuerpo del bucle. En el
  `while`, la comprobación falsa final del encabezado no lleva `iteration`, y el
  cuerpo conserva las iteraciones 1, 2 y 3.
- `[HECHO]` En bucles anidados el contador es acumulativo por bucle y llamada, no
  se reinicia al repetir el bucle externo: el bucle interno observa
  `[1, 2, undefined, 4, 5, undefined]`.
- `[HECHO]` Una función definida dentro de un bucle y llamada después produce
  `iteration: 0` en el evento de su cuerpo (`funcion_definida_en_bucle`, snapshot
  8). El parser v1 lo rechaza con «iteración inválida»; es un comportamiento v1
  existente que no se corrige en este incremento.

### Funciones y recursión

- `[HECHO]` Cada llamada a función genera evento `call` en la línea de definición
  de la función, con `callType: "function"`, `scope: "function"`, `depth`
  incrementado y `callId` positivo consecutivo. La línea de llamada se observa en
  el evento `line` previo.
- `[HECHO]` Los parámetros aparecen en `before` del `call`; `globals` solo está
  presente en marcos de función. Los locales desaparecen al volver al módulo.
- `[HECHO]` Cada `return` de función incluye `line`, `depth`, `callId`, `before`,
  `globals` y `returnValue`; el `return` del módulo no incluye `returnValue`.
- `[HECHO]` En `recursion`, `factorial(4)` produce llamadas con profundidades
  1–4 y `callId` 2–5, y retornos en orden inverso con valores 1, 2, 6 y 24.

### Errores y límites

- `[HECHO]` Un error de sintaxis no produce snapshots: `SyntaxError: invalid syntax
  (linea 2)`, `errorKind: "syntax"`, `errorLine: 2`.
- `[HECHO]` Una excepción no capturada termina con un evento `exception` que
  incluye `detail` y no incluye `after`; el resultado lleva `error`,
  `errorKind: "runtime"` y `errorLine`.
- `[HECHO]` Una excepción capturada deja el evento `exception` y la ejecución
  continúa sin error final (`excepcion_capturada`, salida `-1`).
- `[HECHO]` Las clases de excepción no están disponibles en los builtins seguros:
  `except ZeroDivisionError` produce `NameError: name 'ZeroDivisionError' is not
  defined` en línea 3; solo `except` desnudo capturó la excepción.
- `[HECHO]` La importación se bloquea: `ImportError: __import__ not found`, línea 1,
  con 3 snapshots (call, line, exception).
- `[HECHO]` Límites del motor observados como `errorKind: "resource"`:

| Caso | Snapshots | Error observado |
|---|---:|---|
| `limite_profundidad` | 27 | `TraceLimitError: Se supero la profundidad maxima de llamadas (8)` |
| `limite_llamadas` | 1004 | `TraceLimitError: Se supero el limite de llamadas (200)` |
| `limite_eventos` | 2000 | `TraceLimitError: Se supero el limite de pasos registrados` |
| `limite_fuente` | 0 | `TraceLimitError: El codigo supera el limite de 16 KiB` |
| `limite_salida` | 3 | `TraceLimitError: La salida supero el limite de 64 KiB` |

En `limite_salida` la salida devuelta es vacía y el último snapshot es
`exception` con `detail: "OutputLimitError: La salida supero el limite de 64 KiB"`.

### Valores y seguridad

- `[HECHO]` Una cadena de 250 caracteres se normaliza en v1 a 201 caracteres con
  `…` final; una lista de 55 elementos se recorta a 50; `[[[[1]]]]` se normaliza a
  `[[[{"unsupported":"profundidad maxima"}]]]`.
- `[HECHO]` Las mutaciones de lista son visibles en `before`/`after` sin identidad
  de objeto (`mutacion_lista`).
- `[HECHO]` `constructor` y `prototype` son nombres válidos en Python y aparecen
  como claves de estado en v1 (`nombres_prohibidos`, salida `3`).

## Brechas entre v1 y el contrato v2

| Caso observado o defensivo | v1 real | Restricción v2 | Tratamiento en la proyección aislada |
|---|---|---|---|
| `funcion_definida_en_bucle` | `iteration: 0`; parser v1 lo rechaza | `iteration` entero positivo | El parser v1 rechaza antes del adaptador. La proyección pura omite `iteration` y registra limitación. |
| Cadena de 250 caracteres | 201 caracteres con `…` | máximo 200 | Recorte determinista a 200 con `…` y limitación. |
| Contenedor en profundidad 3 | `{"unsupported":"profundidad maxima"}` | máximo 3 niveles de contenedores | Se sustituye por marcador textual en el nivel no representable y se registra limitación. |
| Lista o diccionario con más de 50 entradas | Recortado a 50 en v1; otras fuentes podrían exceder | máximo 50 | Se conservan las primeras 50 y se registra limitación. |
| `muchas_variables` | Hasta 60 claves de estado | máximo 50 variables/estado | Se conservan las primeras 50 y se registra limitación. |
| `identificador_largo` | Clave de 250 caracteres | nombre de cambio máximo 200; claves de variable sin ese tope en el parser v2 | La variable se conserva; los cambios incrementales con ese nombre se omiten y se registra limitación. |
| `condicion_larga` | Expresión de 554 caracteres | máximo 500 | Recorte a 500 con `…` y limitación. |
| `error_mensaje_largo` | `KeyError` de 2212 caracteres | mensaje y detalle máximos 2000 | Recorte a 2000 con `…` y limitación. |
| `nombres_prohibidos` | Claves `constructor` y `prototype` | claves prohibidas | Se omiten en estados y valores; la salida se conserva; se registra limitación. |
| Nombres de función/condición, números no finitos, `errorKind` ausente, mensaje vacío, duración inválida | No observados como fallo en los 34 casos | Topes del parser v2 | Saneo defensivo adicional con limitación explícita. |

`[LÍMITE]` Los casos defensivos no observados en los 34 programas se justifican
por el contrato estricto v2, no por evidencia de ejecución real.

## Límites de esta caracterización

- `[LÍMITE]` Cubre 34 programas en Pyodide 0.27.2 sobre Node; no demuestra el
  comportamiento de todo Python ni de otros navegadores, versiones o entradas.
- `[LÍMITE]` `pythonMs` varía entre ejecuciones y queda fuera de la línea base
  determinista.
- `[LÍMITE]` No se corrige la instrumentación v1 ni el rechazo de `iteration: 0`
  por el parser v1.
- `[LÍMITE]` No se declara aislamiento absoluto, seguridad frente a código
  malicioso, WCAG 2.2 AA, efectividad pedagógica ni cumplimiento CNPyPE 2027.
- `[NO VERIFICADO]` Integración en UI/Worker, ejecución en navegador para estos
  casos concretos y trazas v1 escritas por terceros.
