# Estado actual de TRAZA — 0.8.0

**Proyecto:** TRAZA — Laboratorio de Razonamiento Algorítmico.
**Institución:** CBTis 224.
**Concurso:** XXIX CNPyPE 2027, DGETI. TRAZA está registrado en SIGPE.
**Versión declarada:** 0.8.0 en `package.json`. El expediente documental 0.9.1 no cambia la versión de la aplicación.
**Snapshot:** 2026-12-11. Rama `redesign/doble-trazo`, HEAD `e888ae7f3d78a4735de362471fa031ada31b3293`.
**Relación con el remoto:** `origin/redesign/doble-trazo` apunta al mismo commit; 0 adelante / 0 atrás.
**Carácter:** estado del árbol local. **No es un release, no está publicado y no está consolidado en Git.**

> Regla de lectura: «estático» = inventario del árbol; «descubierto» = listado de Playwright;
> «ejecutado» = corrida con fecha y salida. Una cifra estática o descubierta no es una prueba aprobada.

## Ficha de congelación de alcance

| Campo | Definición |
|---|---|
| Nombre | **TRAZA — Laboratorio de Razonamiento Algorítmico** |
| Versión declarada | **0.8.0** en `package.json` y `package-lock.json` |
| Identificador documental | **TRAZA 0.8.0 — Corte de presentación 2026-12-11** (no es release, tag ni publicación) |
| Fecha de referencia | **2026-12-11** |
| Referencia Git | Rama `redesign/doble-trazo`, HEAD `e888ae7f3d78a4735de362471fa031ada31b3293`, 0/0 con `origin/redesign/doble-trazo` |
| Estado del árbol | Producto actual en 29 modificados y 123 untracked al inicio de la Fase 3; 31 modificados tras la corrección documental; no consolidado en Git |

**Alcance funcional congelado:** recorrido PACT (Predicción, Análisis, Contraste, Transferencia y Resumen); cuatro patrones (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES); 26 micropruebas; ejecución real de Python con Pyodide en Web Worker; Laboratorio libre acotado por `TRACE_LIMITS`; persistencia local y exportación JSON sin datos personales; marca actual con dos logos y favicon; ajuste responsive del laboratorio a 390×844; base de accesibilidad (foco visible, movimiento reducido y tokens con objetivos de contraste). Sin backend, cuentas, sincronización ni datos personales.

**Requisitos de ejecución:** Node.js ≥ 22.12 y npm; Chromium para Playwright; Pyodide local en `public/pyodide/` regenerado con `prepare:pyodide`; servidor local o despliegue estático de `dist/`; internet solo para instalación y descarga inicial de Chromium; `localStorage`; navegador con WebAssembly, Workers ESM y ES2022. **No está verificado** un despliegue con headers COOP/COEP: `vite.config.ts` no los declara.

**Limitaciones conocidas:** el Worker no es un sandbox de seguridad; código libre acotado por límites, no por aislamiento; sin recursión, generadores ni bucles anidados probados; límites de 16 KiB de fuente, 2000 eventos, 64 KiB de salida y 15 s de timeout; sin service worker y recarga en frío sin red no verificada; sin certificación WCAG 2.2 AA ni revisión manual completa; sin auditoría de seguridad externa; sin piloto, validez psicométrica ni eficacia pedagógica demostrada; IBM Plex no se distribuye y se usa la pila del sistema si no está instalada; sin corrida única de 42/42 ni corrida Vitest actual; evidencia final del 5–6 de diciembre, anterior al ajuste móvil; logs G4 perdidos; sin CI ni `coverage/`; no se declara cumplimiento oficial de CNPyPE 2027.

**Fuera de alcance:** backend, cuentas, sincronización y datos personales; aislamiento de seguridad fuerte o sandbox; certificación WCAG 2.2 AA; validación pedagógica, piloto o psicometría; cumplimiento oficial CNPyPE 2027; release, tag, commit o push en esta fase; reescritura del expediente 0.9.1 o de la bitácora histórica.

## 1. Identificación y propósito

TRAZA es una aplicación web educativa para el razonamiento algorítmico. El estudiante predice el comportamiento de un programa, lo ejecuta con Python real en el navegador, contrasta explicaciones rivales con micropruebas y aplica el concepto en un ejercicio de transferencia. La sesión se guarda solo en el navegador y puede exportarse como JSON.

El recorrido PACT organiza la actividad en Predicción, Análisis, Contraste y Transferencia, con un resumen final. Además del recorrido guiado, la aplicación incluye un **Laboratorio libre** para escribir y ejecutar código Python propio con traza.

Alcance declarado:

- Cuatro patrones: RANGE, ACUMULADORES, CONDICIONALES y FUNCIONES (`PATTERN_IDS` en `src/domain/diagnosis/hypotheses.ts`).
- 26 micropruebas: 7 RANGE, 7 ACUMULADORES, 6 CONDICIONALES y 6 FUNCIONES (`MICROTESTS` en `src/domain/diagnosis/microtests.ts`).
- Recorrido PACT, Laboratorio libre, persistencia local y exportación JSON.
- Sin backend, cuentas, sincronización ni datos personales.

## 2. Estado de Git

| Elemento | Estado actual |
|---|---|
| Rama | `redesign/doble-trazo` |
| HEAD | `e888ae7f3d78a4735de362471fa031ada31b3293` |
| `origin/redesign/doble-trazo` | Mismo commit que HEAD |
| Adelanto / atraso | 0 / 0 |
| Índice (staged) | 55 renombres `R100`, solo documentación, sin cambios de contenido |
| Sin stage | 31 archivos modificados (29 al inicio de la Fase 3; +2 documentos corregidos) |
| Sin seguimiento | 123 archivos (`git status --porcelain -uall`) |
| Publicación | Sin commit, sin push y sin release en esta fase |

**Lectura correcta:** lo staged son únicamente movimientos documentales. El producto actual —logos, ajuste móvil, pruebas nuevas, documentación de estado y evidencia— está fuera del índice y, en buena parte, fuera de `HEAD`. Un commit de lo staged por sí solo publicaría los 55 renombres y dejaría atrás el producto actual.

Archivos relevantes que **no están en `HEAD`**:

- `public/logo-traza-negro.png` y `public/logo-traza-blanco.png` (untracked), junto con `public/favicon.svg` modificado. `src/App.vue` los referencia; si se separan, la marca falla con 404 y el test de marca no pasa.
- `e2e/brand.spec.ts` (untracked) y la regresión de `e2e/responsive.spec.ts` (modificada).
- `docs/ESTADO_ACTUAL.md` y `docs/README.md` (untracked).
- `docs/rediseno/evidencia/final/` (untracked): 94 PNG y `final.json`.
- `docs/evidencias/entrega-visual/` (untracked), set duplicado que no debe usarse como evidencia actual.

No se debe usar `git add -A` ni un commit único sin revisar el manifiesto. La preparación y la publicación requieren selección explícita y autorización del owner.

## 3. Arquitectura y tecnologías

- **Interfaz:** Vue 3 con TypeScript estricto, Vite y CSS propio.
- **Motor:** Pyodide (Python en WebAssembly) dentro de un Web Worker de tipo módulo; instrumentación con `sys.settrace()`.
- **Capas principales:**
  - `src/App.vue` y `src/components/`: recorrido PACT, formularios, panel diagnóstico, laboratorio y tablas de traza.
  - `src/composables/usePact.ts` y `useTraceEngine.ts`: estado de sesión, transiciones y ciclo de vida del Worker.
  - `src/domain/pact/`: máquina de estados, validación, persistencia y resumen.
  - `src/domain/diagnosis/`: hipótesis, micropruebas, evidencia y selección adaptativa determinista.
  - `src/engine/pyodide.worker.ts` y `src/python/tracer.py`: ejecución real y serialización tipada.
- **Persistencia:** `traza:pact-session`, esquema `PACT_SCHEMA_VERSION = 1` (`src/domain/pact/types.ts`). La interfaz usa `loadPactSession`, `savePactSession` y `clearPactSession` desde `src/composables/usePact.ts`. `traza:pact-session:v1` pertenece a un módulo legado sin uso (`src/domain/pactStorage.ts`); `traza:diagnostic-session` se detecta como legado de solo lectura y no se migra.
- **Build:** `npm run build` ejecuta `prepare:pyodide`, `vue-tsc --noEmit` y `vite build`. `public/pyodide/` está ignorado por Git, pero se regenera localmente con `scripts/copy-pyodide.mjs`.
- **Pruebas:** Vitest para dominio e integración con Pyodide en Node; Playwright/Chromium para la aplicación real, con Pyodide real y servidor Vite propio.

## 4. Funcionalidades existentes en el árbol

- Recorrido PACT completo: predicción bloqueada, análisis con ejecución real, contraste con evidencia `supports` / `insufficient` / `contradicts`, transferencia y resumen exportable.
- Cuatro patrones y 26 micropruebas con selección determinista y explicable.
- Laboratorio libre con código del estudiante acotado por `TRACE_LIMITS` (16 KiB de fuente, 2000 eventos de traza, 64 KiB de salida).
- Persistencia local con reanudación de sesión, validación de esquema y recálculo de evidencias desde las respuestas.
- Exportación JSON versionada, sin datos personales.
- Marca actual: dos logos de 1424×392, favicon y ajustes de visibilidad en modo claro/oscuro y `forced-colors`. Los logos y el favicon **no están en `HEAD`**.
- Ajuste responsive del laboratorio (2026-12-11): a `max-width: 560px` el grid pasa a una columna y declara las áreas `sheet`, `rule` y `evidence` en `src/views/ExperimentView.vue`. Tiene registro declarado de validación, pero **no está commiteado**.
- Base de accesibilidad: foco visible, movimiento reducido y tokens con objetivos de contraste. **No hay certificación WCAG 2.2 AA** ni revisión manual completa con lector de pantalla; el script de contraste no se reejecutó en la Fase 3 documental.

Fuera del alcance comprobado: recursión, generadores, bucles anidados y un aislamiento de seguridad real para código libre.

## 5. Estado de validación

### 5.1. Árbol actual — 2026-12-11

| Comprobación | Resultado | Estado |
|---|---|---|
| E2E principal | **32/32** en 49.3 s; Vite iniciado y cerrado por Playwright | Registro declarado; sin log conservado; no reejecutado en Fase 3 |
| Regresión móvil aislada | **1/1** en 1.7 s (3.2 s total), a 390×844 | Registro declarado; sin log conservado; no reejecutada en Fase 3 |
| Servidor hermético | Playwright inició y cerró su propio servidor | Registro declarado; sin log |
| Clon limpio de `HEAD`: `npm ci` | Exit 0; Node 26.8.1 / npm 11.19.0 | Registro declarado; sin log |
| Clon limpio de `HEAD`: `npm run build` | Exit 0; 6 archivos de Pyodide y 12 de `dist/` | Registro declarado; sin log; avisos no bloqueantes |
| Vitest | No reejecutado; inventario de 27 archivos / 269 declaraciones | Pendiente de corrida integral |
| E2E de motor | No reejecutado; última corrida conocida 4/4 (G4) | No reejecutada |
| E2E de preview | No reejecutado; última corrida conocida 6/6 (G4) | No reejecutada |
| Corrida única de las 42 E2E activas | **No existe** | No presentar como 42/42 |
| Evidencia visual | Set final del 5–6 de diciembre | Anterior al árbol actual |
| Revisión manual de accesibilidad (T26) | Pendiente | No afirmar AA completo |
| CI | No existe ejecución en CI | Cifras locales, no certificadas |

Según el registro del 11 de diciembre, la suite principal incluye `e2e/brand.spec.ts` y la regresión `e2e/responsive.spec.ts`. La corrida fue declarada hermética: Playwright inició su propio servidor y lo cerró al terminar; no se reutilizó un servidor ajeno. No se conserva el log de esa corrida.

La regresión móvil usa el flujo real de la interfaz y `getBoundingClientRect()`; comprueba una sola columna y la presencia de las áreas `sheet`, `rule` y `evidence`. No es una captura ni una comprobación visual subjetiva.

### 5.2. Histórico G4 — 2026-12-08

| Resultado | Ámbito | Estado |
|---|---|---|
| 23 archivos / 246 aprobadas (2.02 s) | Vitest | Ejecutado y válido en G4 |
| 30/30 (51.4 s) | Playwright principal | Ejecutado y válido en G4 |
| 4/4 (11.5 s) | Playwright motor | Ejecutado y válido en G4 |
| 6/6 (29.9 s) | Playwright preview | Ejecutado y válido tras una incidencia no reproducida |
| **286 aprobadas** | Total G4 (246 + 30 + 4 + 6) | Histórico |
| Typecheck y build exit 0 | `vue-tsc --noEmit` y `vite build` | Ejecutado en G4 |

Los logs de G4 vivían en `/tmp` y ya no están disponibles. Su conservación permanente es **P-40** y sigue abierta. Estas cifras son históricas: no describen los 27 archivos / 269 declaraciones ni las 42 E2E del árbol actual.

Aclaraciones que se conservan:

- La primera corrida principal de G4 reutilizó un servidor ajeno en 4173 y **no es válida** para este árbol. El 30/30 válido se obtuvo con `CI=1 PW_PORT=4181`.
- La primera corrida de preview terminó 5/6 por un timeout esperando «Python listo». La causa no quedó demostrada y el fallo no se reprodujo; las repeticiones posteriores pasaron 1/1, 6/6 y 6/6 con `--strictPort`.
- La prueba negativa de `strictPort` confirmó que Playwright rechaza el puerto ocupado antes de iniciar Vite y que Vite falla con `Port 4174 is already in use`.

### 5.3. Reproducibilidad desde HEAD

Se clonó `HEAD` en un directorio temporal fuera del repositorio y se ejecutó la cadena de instalación y compilación:

- `npm ci`: exit 0.
- `npm run build`: exit 0.
- `public/pyodide/`: 6 archivos regenerados con hashes idénticos al árbol local.
- `dist/`: 12 archivos (registro histórico, sin log). El artefacto observado en el árbol el 11 de diciembre tiene 14 archivos; no es un build nuevo ni una validación.
- Avisos no bloqueantes: externalización de `node:*` de Pyodide e import dinámico/estático.

Ese registro, sin log conservado, indica que `HEAD` era reproducible en esa fecha, **no** que el árbol actual esté empaquetado o publicado. El producto actual sigue en las 29 modificaciones y los 123 archivos untracked.

## 6. Pruebas: inventario, descubrimiento y ejecución

| Suite | Archivos | Casos | Última ejecución | Estado |
|---|---:|---:|---|---|
| Vitest | 27 | 269 declaraciones `it/test` | 23 archivos / 246 aprobadas (G4, 8 dic) | No reejecutada en el árbol actual |
| Playwright principal | 15 | 32 | **32/32** (11 dic, 49.3 s; sin log) | Registro declarado; no reejecutada en Fase 3 |
| Playwright motor | 2 | 4 | 4/4 (G4, 8 dic) | No reejecutada |
| Playwright preview | 1 | 6 | 6/6 (G4, 8 dic) | No reejecutada |
| **Total E2E activo** | **18** | **42** | Sin corrida única | No presentar como 42/42 |

- `e2e/mobile-test.spec.ts` está excluido por `playwright.config.ts` (`testIgnore`). No se ejecutó, no se cuenta y no debe incluirse en el paquete.
- El spec legado `pact.spec.ts` y su helper se archivaron en `docs/99-archivo/tests/`; ninguna configuración los descubre.
- `package.json` define `test:e2e` como alias de `test:e2e:main`. Las suites de motor y preview se ejecutan con sus propias configuraciones; preview construye antes el bundle.
- No hay reporte `coverage/`. No hay ejecución en CI. Las cifras son locales y no están certificadas externamente.

### 6.1. Afirmaciones pendientes de validación técnica

| Afirmación | Estado | Qué falta |
|---|---|---|
| 32/32 E2E principal y 1/1 móvil | Registro declarado, sin log | Conservar el log y repetir sobre el paquete exacto |
| `dist/` con 12 archivos | Histórico | Reconstruir y registrar el build actual; el artefacto observado tiene 14 |
| Contraste AA | Objetivo de tokens | Reejecutar `scripts/audit-contrast.mjs` y guardar artefacto; no equivale a WCAG 2.2 AA |
| Objetivos táctiles de 44 px | Configuración parcial | Remedir; `.coach-skip` declara mínimo 24×24 en el código actual |
| Offline tras carga y recarga en frío | No verificado | Sin service worker; la prueba histórica falló (`engineAfterNetworkOff.ok = false`) |
| `npm audit` sin vulnerabilidades | Histórico (2026-11-18/20) | Reejecutar antes de desplegar |
| COOP/COEP automáticos en Vite | No verificado / incorrecto | `vite.config.ts` no declara headers; definir y probar el despliegue |
| 740 sesiones sintéticas | Simulación | No es un estudio con estudiantes |
| WCAG 2.2 AA, sandbox, eficacia pedagógica y CNPyPE 2027 | No verificado / fuera de alcance | No afirmar sin evidencia |

## 7. Pendientes de entrega

1. **Commit del producto actual:** código, logos, favicon, configuración, pruebas válidas y documentación. Incluir siempre `src/App.vue` con `public/logo-traza-negro.png` y `public/logo-traza-blanco.png`. Excluir `e2e/mobile-test.spec.ts`, `extract_capture.mjs` y `screenshot.sh`.
2. **Compuerta final sobre el paquete exacto:** `npm run build` y `CI=1 PW_PORT=4181 npm run test:e2e:main`; ejecutar Vitest si se autoriza. Guardar logs en una ruta persistente, no en `/tmp`.
3. **Verificación del índice staged:** revisar `git diff --cached --name-status` contra el manifiesto aprobado; confirmar que no entran `dist/`, `public/pyodide/`, `screenshots/`, `node_modules/` ni binarios no deseados.
4. **Evidencia:** decidir si el set final (94 PNG, 89 únicas, `final.json`) se versiona o se entrega como paquete externo. Excluir `docs/evidencias/entrega-visual/`: contiene solo 4 imágenes únicas (9 archivos byte-idénticos entre sí) y un ZIP con `__MACOSX`. Si el jurado requiere prueba del laboratorio móvil corregido, regenerar una captura posterior al ajuste.
5. **Documentación 0.9.1:** corregir sus cifras (197 Vitest / 17 E2E / 20 archivos) o marcarla como no vigente antes de citarla. No se modifica en esta fase.
6. **Accesibilidad:** completar T26 (revisión manual con lector de pantalla) antes de afirmar WCAG 2.2 AA.
7. **Revisión pedagógica externa:** sigue pendiente; no hay estudio de efectividad ni validación psicométrica.
8. **Convocatoria CNPyPE 2027 (P01):** verificar convocatoria y rúbrica oficiales antes de declarar cumplimiento.
9. **P-40:** conservar y archivar los logs de evidencia; los de G4 se perdieron.
10. **Scripts:** decidir si `scripts/publicar.sh` y `scripts/audit-final.mjs` se versionan. `extract_capture.mjs` y `screenshot.sh` no deben entrar al paquete.
11. **G5:** no iniciado. No se confunde con las fases históricas de interfaz.

## 8. Riesgos conocidos

### P0 — Bloquean la publicación tal cual

1. **`HEAD` no representa el producto actual.** Publicar `HEAD` mostraría la interfaz anterior, sin los logos actuales ni el ajuste móvil del 11 de diciembre.
2. **Separar `App.vue` de los logos rompe la marca.** El código referencia ambos PNG; sin ellos hay 404 y falla `e2e/brand.spec.ts`.
3. **No hay compuerta final sobre el paquete exacto.** El build limpio de `HEAD` y el 32/32 del árbol actual son evidencias distintas; aún no se validó el paquete que se pretende publicar.

### P1 — Riesgos altos de entrega

4. **Evidencia `entrega-visual` inválida:** 12 PNG, solo 4 únicas; 9 archivos son byte-idénticos y el índice describe 12 pantallas distintas. El ZIP repite el contenido e incluye `__MACOSX`.
5. **Evidencia final anterior al código actual:** el set del 5–6 de diciembre no muestra el ajuste móvil ni la marca del 11 de diciembre. `final.json` lo mapea correctamente (94/94), pero no hay un índice Markdown que lo explique.
6. **Documentación histórica que puede leerse como actual:** el expediente 0.9.1 conserva 197 Vitest / 17 E2E / 20 archivos y varios «VERIFICADO» sin artefacto. No debe citarse sin corrección.
7. **Evidencia de accesibilidad no concluyente:** `00_LINEA_BASE.md` reporta objetivos táctiles menores de 24×24 (cifra histórica no reconciliada con `linea-base.json`); `final.json` (5–6 dic) registra 0 en **53 comprobaciones de viewport** y **2 `screenChecks`** con `button.coach-skip` de 42×22 en 1440×900 y 390×844, ambas sin captura. No es una auditoría actual; falta una remedición del árbol del 11 de diciembre.
8. **Sin corrida única de 42 E2E ni Vitest actual:** no hay una cifra integral del árbol actual. Las suites se ejecutaron por separado y en fechas distintas.
9. **Logs G4 perdidos:** solo queda la cita documental, no el artefacto.
10. **Claims que no deben hacerse:** WCAG 2.2 AA certificado, sandbox de seguridad, revisión pedagógica, estudio de efectividad, piloto o cumplimiento oficial CNPyPE 2027.

### P2 — Deuda de mantenimiento

11. `e2e/mobile-test.spec.ts` y scripts one-off con rutas absolutas: excluir para evitar accidentes.
12. Índices del archivo aún untracked (`docs/99-archivo/README.md`, `docs/auditoria/INDEX.md`, `docs/99-archivo/claude_package/ESTADO_HISTORICO.md`): un commit parcial dejaría enlaces sin destino.
13. Dos matrices 0.9.1 sin reconciliar; el propio índice lo advierte.
14. `.DS_Store`, `__MACOSX` y ZIP redundante en evidencia.
15. `docs/rediseno/00_LINEA_BASE.md` es una línea base histórica en `16c2db1`, no el estado actual.

## 9. Limitaciones verificadas

- El Worker **no es un sandbox de seguridad**. El Laboratorio libre ejecuta código del estudiante acotado por `TRACE_LIMITS`, no por aislamiento.
- No hay backend, cuentas, sincronización ni recogida de datos personales.
- El motor instrumenta `print`, `range`, condicionales y funciones de nivel superior; no hay recursión, generadores ni bucles anidados probados.
- La numeración de iteraciones es por bucle; los bucles anidados no están diseñados.
- Límite de 2000 eventos de traza y timeout en el cliente que termina el Worker.
- La confianza declarada no es una calificación y no se usa para diagnosticar.
- La transferencia es una observación puntual, no una medida de dominio consolidado.
- No hay service worker: la afirmación «incluso sin conexión» no está demostrada. En la prueba offline de `final.json`, el Worker nuevo no pudo cargar Pyodide (`ERR_ABORTED`).
- No hay certificación externa, ejecución en CI ni reporte de cobertura.
- La revisión pedagógica externa y cualquier estudio de efectividad educativa están pendientes.
- No se declara cumplimiento oficial de la convocatoria CNPyPE 2027.

## 10. Documentos relacionados

- Puerta de entrada: [`../README.md`](../README.md).
- Índice documental: [`README.md`](README.md).
- Arquitectura: [`ARQUITECTURA.md`](ARQUITECTURA.md).
- Seguridad y límites: [`SEGURIDAD.md`](SEGURIDAD.md).
- Diseño visual: [`DISENO_UI.md`](DISENO_UI.md).
- Cronología y decisiones: [`rediseno/BITACORA.md`](rediseno/BITACORA.md).
- Línea base histórica del rediseño: [`rediseno/00_LINEA_BASE.md`](rediseno/00_LINEA_BASE.md) (baseline en `16c2db1`; no es estado actual).
- Histórico 0.7.0: [`ESTADO_DEL_PROYECTO.md`](ESTADO_DEL_PROYECTO.md).
- Revisión docente preparada (0.7.0): [`REVISION_DOCENTE.md`](REVISION_DOCENTE.md).
- Diseño histórico de patrones: [`PLAN_PATRONES_0_8.md`](PLAN_PATRONES_0_8.md).
- Expediente DGETI 0.9.1: [`expediente_0_9_1/README_EXPEDIENTE_0.9.1.md`](expediente_0_9_1/README_EXPEDIENTE_0.9.1.md). Es documental; sus cifras de pruebas requieren corrección antes de citarse.
- Pruebas E2E legado archivadas: [`99-archivo/tests/`](99-archivo/tests/).
- Archivo histórico: [`99-archivo/README.md`](99-archivo/README.md).
