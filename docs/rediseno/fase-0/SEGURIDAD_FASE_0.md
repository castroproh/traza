# Seguridad — verificación de Fase 0 y límites reales

> Conclusión principal: `[HECHO]` la suite verde de Fase 0 valida contratos,
> validadores y regresiones, pero **no demuestra aislamiento absoluto frente a código
> hostil**. El Worker con Pyodide no es un sandbox y M3 permanece desactivada
> (`ADR-01-AISLAMIENTO.md`).

## 1. Qué se preservó y qué se añadió

- `[HECHO]` No se modificaron los contratos v1 ni el Worker existente; ver
  `LINEA_BASE.md` y `tests/unit/domain/v1Boundary.test.ts`.
- `[HECHO]` Los contratos v2, almacenamiento v2 y módulos de IA son archivos nuevos
  no importados por la aplicación actual; la superficie de ejecución de TRAZA 0.8.0
  no cambia en esta fase.
- `[PROPUESTA]` Su integración futura requerirá revisión de seguridad específica de
  los puntos de entrada que se conecten.
- `[NO VERIFICADO]` Ausencia de efectos indirectos por herramientas, dependencias o
  configuración no ejecutada.

## 2. Evidencia ejecutada el 2026-12-18

| Evidencia | Resultado | Qué demuestra | Qué no demuestra |
|---|---|---|---|
| `tests/security/tracer-security.test.ts` (10 pruebas existentes) | aprobadas dentro de `npm test` | Controles benignos conocidos sobre `print`/builtins, importaciones, archivos, procesos, `sys`, `compile`, `gc`, salida y `pyodide.code.run_js` fallan en los casos probados. | No es una batería exhaustiva de exploits ni cubre todo el runtime de Pyodide. |
| `tests/integration/limits-parity.test.ts` (10) | aprobadas | Paridad numérica de límites TS/Python. | No mide consumo real de CPU/RAM. |
| `tests/integration/pyodide.integration.test.ts` (32) | aprobadas | Ejecución real de casos de integración y límites. | No sustituye pruebas E2E de navegador ni prueba memoria ilimitada. |
| `tests/unit/ai/assistant.test.ts` (15) | aprobadas | IA apagada por defecto, lista blanca, inmutabilidad, rechazo de mutaciones/campos prohibidos/referencias inventadas/inyección y fallback local. | No prueba proveedores externos ni textos hostiles no enumerados; los patrones de texto son heurísticos. |
| `tests/unit/trace/v2/parser.test.ts` (9) + `projection.test.ts` (6) | aprobadas | Rechazo estricto de campos desconocidos/claves prohibidas, secuencias, límites y capacidades contradictorias; proyección sin inventar campos. | No prueba que un adaptador real produzca hechos verdaderos ni cubre todos los JSON posibles. |
| `tests/unit/engine/protocolV2.test.ts` (6) + `languageAdapter.test.ts` (5) | aprobadas | Frontera v1/v2, límites de mensajes y coherencia de respuestas; separación replay/depuración. | Pruebas de contrato en Node; no hay Worker v2 real. |
| `tests/unit/pact/sessionV2Storage.test.ts` (8) + `realExports.test.ts` (14) | aprobadas | v2 en clave separada, migración explícita no destructiva, conflictos, fallos y exportes reales de los cuatro patrones y variante `RANGE` insuficiente; v1 intacto. | No usa localStorage/cuotas reales de navegador; los estados corruptos/legacy y mixtos son datos sintéticos, no exportes reales. |
| `spikes/isolation/run.mjs` | exit 0; hallazgos abajo | Sondas de DOM, almacenamiento, red, `importScripts`, terminación y recuperación en Chromium 159. | No es pentest ni garantía; un navegador/versión y montaje local. |
| `npm audit` | 0 vulnerabilidades reportadas | Foto de la base pública el 2026-12-18. | No garantiza ausencia futura de vulnerabilidades. |

## 3. Hallazgos del spike que limitan las afirmaciones

- `[HECHO]` Un Worker normal sin CSP puede abrir IndexedDB/caches y hacer `fetch`/XHR;
  no tiene `document`, `window`, `localStorage` ni `sessionStorage`.
- `[HECHO]` Bajo la CSP restrictiva probada, el Worker normal de mismo origen quedó
  limitado para `fetch`/XHR/WebSocket, pero **IndexedDB y Cache Storage siguieron
  accesibles** y `importScripts` funcionó. El servidor recibió tres solicitudes HTTP
  efectivas a `/probe.js` (`probeJsHits: 3`, una por Worker que ejecutó la sonda),
  no intentos bloqueados; la ejecución de `importScripts` se comprobó en la respuesta
  de cada sonda.
- `[HECHO]` El iframe `sandbox="allow-scripts"` con Worker `blob:` de origen `null`
  aisló DOM, almacenamiento del padre, IndexedDB y Cache Storage, y bloqueó
  `fetch`/XHR/WebSocket; sin embargo **`importScripts` también funcionó** y el
  servidor recibió las peticiones de `/probe.js` de los tres Workers que corrieron la
  sonda `go`.
- `[HECHO]` El cliente puede terminar un Worker en bucle infinito (`terminate()`) y
  recuperarse con un Worker nuevo; la medición del cliente fue 0 ms. Ese valor es el
  tiempo de retorno de la llamada `terminate()` redondeado a milisegundos, no una
  medición del cese efectivo ni una garantía determinista de terminación.
- `[LÍMITE]` No hay cuota determinista de memoria RAM para el Worker/Pyodide; el
  timeout y la terminación no impiden agotar memoria. No se midió memoria en el spike.
- `[LÍMITE]` La ausencia de errores de consola de CSP (`totalCspErrorLines: 0`) no
  significa que no hubiera bloqueos; los bloqueos se observaron en las respuestas de
  cada sonda.
- `[NO VERIFICADO]` Rutas de escape de Pyodide no sondeadas, comportamiento en otros
  navegadores y eficacia de un origen/backend separado.

## 4. Riesgos residuales vigentes

1. `[LÍMITE]` El Laboratorio libre ejecuta código del estudiante en el mismo origen;
   el consentimiento informado (opción B de 0.8.0) no aísla ni elimina el riesgo.
2. `[LÍMITE]` La introspección de clases de Python y puentes no auditados podrían
   alcanzar capacidades del Worker; solo se probaron rutas conocidas.
3. `[LÍMITE]` Consumo de CPU/memoria sin cuota determinista; el timeout de 15 s es la
   única barrera general de tiempo en el cliente.
4. `[LÍMITE]` CSP de producción limitada al build/preview; el servidor real debe
   replicar cabeceras; `<meta>` no cubre `frame-ancestors`.
5. `[LÍMITE]` Dependencias y cadena de suministro sin revisión manual completa.
6. `[PROPUESTA]` No habilitar M3 ni publicar código libre a usuarios desconocidos sin
   evidencia de aislamiento suficiente y revisión externa.

## 5. Declaraciones que no se hacen

- `[NO VERIFICADO]` No se declara «sandbox», «aislamiento absoluto», «seguro frente a
  código hostil», WCAG 2.2 AA, efectividad pedagógica ni cumplimiento CNPyPE 2027 o
  legal.
- `[LÍMITE]` Las pruebas unitarias y de contrato no sustituyen pentest, revisión
  independiente ni pruebas de campo.
