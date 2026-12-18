# ADR-01 — Aislamiento de ejecución y estado de M3

- **Estado:** aceptada como decisión de Fase 0; **M3 permanece desactivada**.
- **Fecha:** 2026-12-18.
- **Ámbito:** ejecución de código no confiable, worker con Pyodide, aislamiento de
  almacenamiento/red/DOM y activación futura de M3.
- **Evidencia:** `spikes/isolation/run.mjs`,
  `spikes/isolation/resultados-2026-12-18.json`,
  `docs/seguridad/SEGURIDAD.md`, `tests/security/tracer-security.test.ts`.

## Contexto

- `[HECHO]` El motor de TRAZA 0.8.0 ejecuta Python en un Web Worker con Pyodide.
  El Worker no es un sandbox de seguridad: el código del estudiante puede intentar
  alcanzar APIs del Worker o del runtime; el hook de auditoría y los builtins
  reducidos bloquean rutas conocidas, no todas.
- `[HECHO]` No existe una cuota determinista de memoria RAM configurable por ejecución
  desde JS/Python para Pyodide/Web Workers. `TRACE_LIMITS` acota fuente, salida,
  snapshots, llamadas, profundidad y valores; el tiempo límite de 15 s termina el
  Worker desde el cliente. Ninguno de esos controles aísla la memoria del proceso.
- `[HECHO]` La decisión del propietario en 0.8.0 fue la opción B (consentimiento
  informado) para el Laboratorio libre en uso controlado; la publicación a usuarios
  desconocidos seguía condicionada a aislamiento real o desactivación.
- `[PROPUESTA]` M1/M2 pueden continuar sin habilitar M3. M3 no puede activarse solo
  porque la suite esté verde.

## Evidencia del spike acotado

Ejecución observada el 2026-12-18 con Node v26.8.1 y Chromium `159.0.8154.6`
(headless, Playwright), servidores HTTP locales temporales. No se tocó el producto
para el spike.

CSP usada en el host y en los scripts del Worker:

```
default-src 'none'; script-src 'self' blob:; worker-src 'self' blob:; frame-src 'self';
connect-src 'none'; img-src 'none'; style-src 'none'; object-src 'none';
base-uri 'none'; form-action 'none'
```

### Resultados observados

| Sonda | Worker normal sin CSP (control) | Worker normal con CSP | Worker `blob:` en iframe `sandbox="allow-scripts"` + CSP |
|---|---|---|---|
| `document` / `window` | `undefined` | `undefined` | `undefined` |
| `localStorage` / `sessionStorage` | no disponibles | no disponibles | no disponibles |
| IndexedDB | abrió | **abrió** | bloqueado (`SecurityError`) |
| Cache Storage | accesible | **accesible** | bloqueado/error |
| `fetch` mismo origen | 200 | bloqueado | bloqueado |
| `fetch` otro origen | 200 | bloqueado | bloqueado |
| XHR mismo origen | 200 | bloqueado | bloqueado |
| WebSocket | error del cliente; 1 upgrade llegó al servidor | error; 0 upgrades al servidor | error; 0 upgrades al servidor |
| `importScripts` | éxito; 1 petición | **éxito; petición contada** | **éxito; petición contada** |

- `[HECHO]` En el host con CSP y el Worker sandbox, el servidor registró
  `probeJsHits: 3` y `probeHits: 0`, `crossHits: 0`, `wsUpgradeHits: 0`.
  `probeJsHits` es un contador del servidor HTTP local que suma una unidad por cada
  petición GET recibida en `/probe.js` y respondida con `200`; no cuenta intentos
  bloqueados que no llegan al servidor ni ejecuciones del script. Los tres valores
  son, por tanto, **solicitudes HTTP efectivas** correspondientes a los tres Workers
  que ejecutaron la sonda `go` (Worker normal del host, Worker `blob:` del iframe y
  Worker nuevo de recuperación, que recibe el resultado tras completar la sonda y se
  termina). La ejecución de `importScripts` se verificó aparte con
  `importScriptsSelf: { ok: true, value: 1 }` en las tres sondas. Es decir,
  `importScripts` funcionó aun cuando `fetch`/XHR/WebSocket quedaron bloqueados; por
  tanto no se concluye que la red esté completamente bloqueada.
- `[HECHO]` En el iframe sandbox, el código del iframe tiene su propio `document`,
  pero el host recibió `SecurityError` al intentar leer `contentWindow.document`; el
  iframe recibió `SecurityError` al intentar `parent.document` o `parent.localStorage`.
  Su Worker reportó `origin: "null"` y `href: "blob:null/..."`.
- `[HECHO]` Un Worker en bucle infinito terminó con `terminate()`; el cliente midió
  `terminatedInMs: 0`, calculado como `Math.round(performance.now() - started)`
  alrededor de la llamada síncrona a `terminate()`, y un Worker nuevo respondió a la
  sonda. Ese 0 ms solo refleja que la llamada del cliente retornó en menos de 0.5 ms
  según el reloj y el redondeo empleados; no espera confirmación del navegador, no
  mide el cese efectivo ni la liberación de recursos y no constituye una garantía
  determinista de terminación. La prueba muestra terminación invocada y recuperación
  del cliente en ese caso, no cuota de memoria ni imposibilidad de agotar recursos.
- `[HECHO]` El resultado de consola observado por el spike fue `totalCspErrorLines: 0`
  y `cspErrorsObserved: []`; los bloqueos se observaron en las respuestas de cada
  sonda, no en un análisis de logs del navegador.

### Límites de esta evidencia

- `[LÍMITE]` Una sonda con código benigno y una lista finita de APIs no demuestra
  aislamiento absoluto frente a código hostil; no se ejecutó una batería de exploits
  sobre Pyodide ni una auditoría externa.
- `[LÍMITE]` `importScripts` puede cargar scripts clásicos y no quedó impedido por la
  CSP probada; no se investigó si eso permite exfiltración arbitraria en todas las
  configuraciones, pero ya invalida declarar bloqueo total de red.
- `[LÍMITE]` No se midió ni existe una cuota determinista de memoria del Worker; un
  programa puede agotar memoria antes del timeout.
- `[LÍMITE]` La medición de terminación es solo el retorno síncrono de `terminate()`
  en el cliente, no la finalización efectiva del Worker ni la liberación de sus
  recursos; no establece una cota ni garantía determinista de terminación.
- `[LÍMITE]` El resultado es de un navegador/versión y un montaje local; no cubre
  otros navegadores, sistemas operativos, servidores ni políticas corporativas.
- `[NO VERIFICADO]` Rutas de escape adicionales, comportamiento de Pyodide bajo
  código hostil dirigido, eficacia de `importScripts` para exfiltración y cualquier
  propiedad de aislamiento de un backend/origen separado.

## Decisión

- `[HECHO]` **M3 permanece desactivada** en Fase 0 y no se anuncia el Worker con
  Pyodide como sandbox.
- `[HECHO]` No se modifica el motor ni se integran los contratos v2/IA en la UI o en
  el Worker actual.
- `[PROPUESTA]` M1/M2 continúan. Cualquier reactivación de M3 requiere nueva evidencia
  que supere los límites anteriores y aprobación explícita; mientras tanto, las
  opciones de producto siguen siendo las de 0.8.0 (consentimiento en uso controlado o
  desactivación de código libre).
- `[LÍMITE]` La terminación del Worker no sustituye una cuota de memoria ni un
  aislamiento de proceso/origen.

## Criterios de reapertura propuestos

Para volver a evaluar M3 se requeriría, como mínimo:

1. `[PROPUESTA]` Ejecución en un origen separado o iframe sandbox con origen opaco y
   protocolo de mensajes validado explícitamente, sin acceso al DOM/almacenamiento
   del origen principal.
2. `[PROPUESTA]` Política de red que impida exfiltración, incluyendo una prueba
   específica para `importScripts` y cualquier carga dinámica de scripts.
3. `[PROPUESTA]` Contención de CPU y memoria aceptable para el riesgo, o una decisión
   de producto que reconozca explícitamente la ausencia de cuota determinista; el
   timeout de Worker por sí solo no basta.
4. `[PROPUESTA]` Batería de pruebas hostiles y revisión de seguridad independiente,
   con resultados reproducibles y límites documentados.
5. `[PROPUESTA]` Revisión legal/privacidad si se añade cualquier proveedor externo o
   procesamiento fuera del navegador.

## Consecuencias

- `[HECHO]` El avance de Fase 0 queda documentado sin sobreafirmar seguridad.
- `[LÍMITE]` El Laboratorio libre mantiene el riesgo residual ya documentado en
  `docs/seguridad/SEGURIDAD.md`; esta fase no lo elimina.
- `[NO VERIFICADO]` Si un recurso de aislamiento real estará disponible en el
  calendario del proyecto; no se promete una fecha.
