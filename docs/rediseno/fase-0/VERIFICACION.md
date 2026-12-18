# Verificación — Fase 0

> Fecha de ejecución: 2026-12-18.
> Rama: `redesign/doble-trazo`. HEAD base:
> `8d9c719a7af4076480bcaf4eaf333d19c80f3ede`.
> Árbol de trabajo con los artefactos nuevos de Fase 0 sin confirmar en Git.
> Entorno: macOS, Node `v26.8.1`, npm `11.19.0`; navegador de E2E y spike:
> Playwright Chromium `159.0.8154.6` local.

## 1. Comandos ejecutados y resultados observados

Las salidas completas se conservan en `docs/rediseno/fase-0/evidencia/`.

| Comando | Código de salida | Resultado observado | Evidencia |
|---|---|---|---|
| `npm run typecheck` | 0 | `vue-tsc --noEmit` sin errores. | `evidencia/typecheck.txt` |
| `npm run lint` | 0 | `eslint .` sin errores ni advertencias. | `evidencia/lint.txt` |
| `npm test` | 0 | **36 archivos / 344 pruebas aprobadas**, 2.28 s. | `evidencia/test.txt` |
| `npm run build` | 0 | `prepare:pyodide` + `vue-tsc` + `vite build`; 120 módulos transformados; `built in 851ms`. Avisos `Module ... externalized for browser compatibility` de `node_modules/pyodide`, sin error. | `evidencia/build.txt` |
| `CI=1 PW_PORT=4181 npm run test:e2e:main` | 0 | **46 passed** (1.2 m), 1 worker, Chromium local + Vite + Pyodide local. | `evidencia/e2e-main.txt` |
| `CI=1 npm run test:e2e:engine` | 0 | **4 passed** (8.2 s), Worker/Pyodide real y timeout/recuperación. | `evidencia/e2e-engine.txt` |
| `CI=1 npm run test:e2e:preview` | 0 | `npm run build` + **7 passed** (24.0 s), bundle de producción y cabeceras de preview. | `evidencia/e2e-preview.txt` |
| `npm audit` | 0 | `found 0 vulnerabilities`. | `evidencia/npm-audit.txt` |
| `npm audit --json` (consulta de metadatos) | 0 | `vulnerabilities.total = 0`; 231 dependencias contabilizadas (27 prod, 205 dev, 53 optional, 1 peer). | consulta del 2026-12-18; resumen en `INVENTARIO_DEPENDENCIAS.md` |
| `node spikes/isolation/run.mjs` | 0 | Spike completado con Chromium `159.0.8154.6`; `hostNetworkHits: { probeHits: 0, probeJsHits: 3, crossHits: 0, wsUpgradeHits: 0 }`; `terminatedInMs: 0` y `freshWorker.ok: true`. Salida JSON guardada en `spikes/isolation/resultados-2026-12-18.json`. | `spikes/isolation/resultados-2026-12-18.json` |
| `shasum -a 256` sobre contratos v1 y fixtures | 0 | Hash de cada archivo v1 y de los diez fixtures registrado en `LINEA_BASE.md` y `tests/fixtures/exports/README.md`. | salida de terminal de la sesión |
| `git status --short`, `git diff --stat` | 0 | Sin cambios en archivos v1; artefactos nuevos sin seguimiento; único archivo con seguimiento modificado: `docs/rediseno/BITACORA.md`; sin staging ni commits. | verificado al cierre |

### Interpretación de los códigos de salida

- `[HECHO]` `probeJsHits: 3` contabiliza tres peticiones GET efectivas a
  `/probe.js` recibidas y respondidas con `200` por el servidor local del spike
  (una por cada Worker que ejecutó la sonda); no cuenta intentos interceptados que
  no llegaron al servidor ni ejecuciones del script, que se comprobaron aparte en
  la respuesta de cada sonda.
- `[HECHO]` `terminatedInMs: 0` es el tiempo del hilo cliente entre invocar
  `terminate()` y la línea siguiente, redondeado a milisegundos; no mide el cese
  efectivo del Worker ni la liberación de recursos y no demuestra una garantía
  determinista de terminación. Véase `ADR-01-AISLAMIENTO.md` y
  `spikes/isolation/README.md`.
- `[HECHO]` Todos los comandos listados en la tabla terminaron con código 0 en la
  ejecución del 2026-12-18.
- `[HECHO]` La suite Vitest creció de **27 archivos / 274 pruebas** en la línea base
  congelada (`docs/baseline-2026-12-17.txt`) a **36 archivos / 344 pruebas**, un
  incremento de 9 archivos y 70 pruebas nuevas de Fase 0.
- `[LÍMITE]` El código de salida 0 y las pruebas verdes no demuestran ausencia de
  defectos, seguridad absoluta ni calidad pedagógica; cada suite cubre solo lo que
  se lista en `SEGURIDAD_FASE_0.md`, `MATRIZ_REGRESION.md` y en el propio código de
  prueba.

## 2. Desglose de las pruebas nuevas (70)

| Archivo nuevo | Pruebas | Qué cubre |
|---|---:|---|
| `tests/unit/ai/assistant.test.ts` | 15 | Configuración apagada, lista blanca congelada, inmutabilidad, validación, capas/fallback, inyección y no fuga de textos/código/`sessionId`. |
| `tests/unit/trace/v2/parser.test.ts` | 9 | Parser v2 estricto, campos/claves prohibidas, secuencias, límites, errores/provenance y capacidades. |
| `tests/unit/trace/v2/projection.test.ts` | 6 | Proyección v2→v1 `projected`/`partial`/`unavailable`, copia profunda y pérdida explícita. |
| `tests/unit/engine/protocolV2.test.ts` | 6 | Mensajes Worker v2, límites, respuestas y frontera con v1. |
| `tests/unit/engine/languageAdapter.test.ts` | 5 | Contrato de adaptadores, capacidades contradictorias y separación replay/depuración. |
| `tests/unit/pact/sessionV2Storage.test.ts` | 8 | Clave separada, migración explícita, conflictos, fallos y descarte seguro. |
| `tests/unit/pact/realExports.test.ts` | 14 | Exportes reales 0.8.0 de los cuatro patrones completados y variante `RANGE` insuficiente/divergente; resumen derivado, export reconstruido, deserialización, migración explícita y resúmenes de progreso de las cinco etapas. |
| `tests/unit/pact/regressionMatrix.test.ts` | 3 | Cuatro patrones PACT, ejercicios, hipótesis, 26 micropruebas, límite 8, serialización y export v1. |
| `tests/unit/domain/v1Boundary.test.ts` | 4 | Constantes/protocolo v1 y separación con v2. |
| **Total** | **70** | `274 + 70 = 344`. |

Nota: `tests/unit/trace/v2/helpers.ts` es un helper sin pruebas propias. Las pruebas
existentes (v1, motor, seguridad, integración, diagnóstico, interfaz) siguen
ejecutándose dentro de las 344.

## 3. Evidencia de regresión y fixtures

- `[HECHO]` Las suites E2E principales incluyen los recorridos completos de
  `RANGE`, `ACUMULADORES`, `CONDICIONALES` y `FUNCIONES`, además de persistencia,
  errores, límites, timeout/recuperación, reproducción de traza y accesibilidad
  automatizada. Véase `MATRIZ_REGRESION.md`.
- `[HECHO]` `tests/fixtures/exports/` contiene diez descargas reales de la UI
  capturadas el 2026-12-18: cinco exportes completos de sesión (los cuatro
  patrones completados y una variante `RANGE` con evidencia insuficiente y
  transferencia divergente) y cinco exportes de progreso que cubren las etapas
  `prediction`, `analysis`, `contrast`, `transfer` y `completed` de una sesión
  `RANGE`. Bytes y SHA-256 de cada archivo están en `tests/fixtures/exports/README.md`.
- `[HECHO]` Los hashes del fixture `RANGE` original y del resumen de progreso
  original coinciden con los registrados al inicio de la fase (`59956d7276…` y
  `db30eec2ba…`); las capturas adicionales se incorporaron el mismo 2026-12-18
  desde la UI real con Chromium `159.0.8154.6` y Pyodide local.
- `[LÍMITE]` La UI solo permite exportar la sesión completa en etapa `completed`;
  las etapas intermedias aportan únicamente el resumen de progreso
  (`patternId`, `stage`, `sessionId`, `exportedAt`). No existen exportes
  completos reales de sesiones intermedias ni de sesiones corruptas o legacy, y
  las pruebas con esos archivos usan almacenamiento en memoria, no cuotas reales
  de navegador.

## 4. Verificaciones no ejecutadas

- `[NO VERIFICADO]` Cobertura (`npm run test:coverage`): no se ejecutó; no hay cifra
  de cobertura de esta fase.
- `[NO VERIFICADO]` Auditoría manual de accesibilidad con lectores de pantalla,
  Lighthouse o declaración WCAG 2.2 AA: no se ejecutó; solo existen las pruebas
  automatizadas de la suite principal.
- `[NO VERIFICADO]` Matriz de navegadores (Firefox, Safari/WebKit) y dispositivos
  físicos: solo se ejecutó Chromium local.
- `[NO VERIFICADO]` Pentest independiente, pruebas hostiles contra Pyodide más allá
  de las suites existentes y del spike, o revisión de seguridad externa.
- `[NO VERIFICADO]` Pruebas de integración de v2, almacenamiento v2 o IA en la UI o
  en el Worker actual: los módulos nuevos no se importan desde la aplicación.
- `[NO VERIFICADO]` Revisión legal/CNPyPE, despliegue en producción, medición de
  efectividad pedagógica o pruebas con estudiantes reales.
- `[NO VERIFICADO]` Instalación/revisión D-11 de dependencias nuevas: no se instaló
  ninguna dependencia ni se modificó `package.json`/`package-lock.json`.
- `[PROPUESTA]` Repetir esta matriz de verificación en integración continua y en
  navegadores adicionales cuando el propietario lo autorice; no forma parte de esta
  ejecución.

## 5. Reproducibilidad y límites

- `[HECHO]` Los comandos de la tabla se pueden repetir en este árbol con Node
  `v26.8.1` y las dependencias ya instaladas; `CI=1` obliga a iniciar servidores
  propios y `PW_PORT=4181` evita colisión con el puerto por defecto.
- `[LÍMITE]` Las duraciones y conteos son los observados en la ejecución del
  2026-12-18 en este equipo; pueden variar en otra máquina sin cambiar la validez
  de los criterios de aprobación.
- `[LÍMITE]` La salida del spike corresponde a Chromium `159.0.8154.6` y servidores
  locales; no generaliza a otros navegadores ni a un backend/origen separado.
- `[HECHO]` No se hizo commit, push, staging, reset, restore, checkout, stash ni
  `git clean` durante la fase.
