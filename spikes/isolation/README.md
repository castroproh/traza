# Spike acotado de aislamiento

Procedencia:

- `[HECHO]` `run.mjs` se ejecutó con Node v26.8.1 y Playwright/Chromium
  `159.0.8154.6` el 2026-12-18. La salida observada quedó en
  `resultados-2026-12-18.json`.
- `[PROPUESTA]` Es una sonda repetible para revisar aislamiento, no una función del
  producto ni una prueba de seguridad exhaustiva.
- `[LÍMITE]` No demuestra aislamiento absoluto. En particular, `importScripts`
  consiguió cargar un script incluso con CSP y en el Worker del iframe sandbox; no
  se midió cuota determinista de memoria.
- `[NO VERIFICADO]` Otros navegadores, sistemas operativos, versiones, despliegues o
  rutas de escape no enumeradas.

## Qué mide

1. **Control:** Worker normal sin CSP (mide qué concede el Worker por sí solo).
2. **Host con CSP:** Worker normal servido desde una página con CSP restrictiva.
3. **Iframe sandbox:** iframe `sandbox="allow-scripts"` con CSP y Worker creado desde
   una URL `blob:` dentro de él (origen opaco `null`).
4. **Terminación y recuperación:** un Worker en bucle infinito se termina desde el
   cliente y se crea un Worker nuevo para comprobar recuperación.

La sonda intenta `document`, `window`, `localStorage`, `sessionStorage`, IndexedDB,
Cache Storage, `fetch` al mismo origen, `fetch` a otro origen, XHR, WebSocket e
`importScripts`. El servidor local cuenta las peticiones para contrastar lo que el
código cree con lo que llegó al servidor.

## Ejecución

```sh
node spikes/isolation/run.mjs
```

No instala dependencias y usa `@playwright/test` ya presente. Abre servidores HTTP
locales temporales en puertos efímeros y los cierra al terminar.

## Resumen observado (2026-12-18)

| Sonda | Control sin CSP | Host con CSP — Worker normal | Worker `blob:` dentro de iframe sandbox |
|---|---|---|---|
| `document` / `window` | `undefined` | `undefined` | `undefined` |
| `localStorage` / `sessionStorage` | `ReferenceError` | `ReferenceError` | `ReferenceError` |
| IndexedDB | abrió | **abrió** | bloqueado (`SecurityError`) |
| Cache Storage | accesible | **accesible** | bloqueado/error |
| `fetch` mismo origen | 200 (2 hits servidor) | bloqueado (`Failed to fetch`) | bloqueado |
| `fetch` otro origen | 200 (hit servidor) | bloqueado | bloqueado |
| XHR mismo origen | 200 (hit servidor) | bloqueado | bloqueado |
| WebSocket | error del cliente, pero **1 upgrade llegó al servidor** | error; **0 upgrades** | error; **0 upgrades** |
| `importScripts` | éxito (1 hit) | **éxito** | **éxito** (origen `null`, `probe.js` contado) |

Dentro del iframe sandbox, el script del iframe sí tiene `document`, pero el acceso
desde el host a `contentWindow.document` falló con `SecurityError`, y el acceso del
iframe a `parent.document` y `parent.localStorage` también falló con `SecurityError`.
El Worker del iframe sandbox reportó `origin: "null"` y `href: "blob:null/..."`.

En el host con CSP, el servidor contó `probeJsHits: 3` y `probeHits: 0`,
`crossHits: 0`, `wsUpgradeHits: 0`. El contador `probeJsHits` se incrementa una
sola vez en el manejador HTTP del servidor local por cada petición GET que llega a
`/probe.js` y recibe respuesta `200`. No cuenta intentos del cliente que no
alcanzan el servidor ni ejecuciones del script dentro del Worker. Por tanto, los
3 son **solicitudes HTTP efectivas** atendidas por el servidor, no intentos
interceptados por la CSP; corresponden a los tres Workers que ejecutaron la sonda
`go`: el Worker normal del host, el Worker `blob:` del iframe sandbox y el Worker
nuevo de recuperación (reenviado una vez y terminado tras recibir el resultado
completo). La ejecución de `importScripts` se comprobó por separado con
`importScriptsSelf: { ok: true, value: 1 }` en las tres sondas; el contador por sí
solo no distingue una descarga de una ejecución. En este montaje la CSP no impidió
la carga de script clásico por `importScripts` ni siquiera con origen opaco.

Terminación: el Worker en bucle se terminó con `terminate()`; la medición
`terminatedInMs` es el tiempo transcurrido en el hilo del cliente entre invocar
`terminate()` y ejecutar la línea siguiente, redondeado con
`Math.round(performance.now() - started)`. No espera confirmación del navegador,
no mide cuándo se liberan realmente los recursos del Worker y no es una cota de
terminación. Un valor de `0` significa que esa llamada síncrona duró menos de
0.5 ms según el reloj y el redondeo empleados, no que el Worker haya cesado
instantáneamente ni que exista una garantía determinista de terminación. La
recuperación se comprobó creando un Worker nuevo que respondió correctamente;
eso muestra recuperación del cliente en ese caso, no cuota de memoria ni ausencia
de recursos residuales.

## Lectura de los resultados

- `[HECHO]` Un Worker normal sin CSP puede abrir IndexedDB y Cache Storage, y puede
  hacer `fetch`/XHR si el origen lo permite; no tiene `document`, `window` ni
  `localStorage`/`sessionStorage`.
- `[HECHO]` Bajo la CSP probada, el Worker normal de mismo origen quedó restringido en
  `fetch`/XHR/WebSocket, pero **siguió accediendo a IndexedDB y Cache Storage** y
  pudo usar `importScripts`.
- `[HECHO]` El iframe `sandbox="allow-scripts"` aisló el DOM y el almacenamiento del
  padre, y su Worker `blob:` con origen `null` quedó sin IndexedDB/Cache Storage y
  sin `fetch`/XHR/WebSocket; aun así `importScripts` funcionó.
- `[LÍMITE]` La sonda no mide cuota de memoria ni agotamiento de CPU, no explora
  todas las APIs del navegador y no usa código hostil real de Python/Pyodide.
- `[NO VERIFICADO]` Si el comportamiento de `importScripts` cambia en otras versiones
  o navegadores, o si existen rutas de exfiltración adicionales.

La decisión derivada está en `docs/rediseno/fase-0/ADR-01-AISLAMIENTO.md`:
**M3 permanece desactivada**.
