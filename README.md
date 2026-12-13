# TRAZA

**Recorrido PACT para el razonamiento algorítmico: predicción, análisis con Python real, contraste adaptativo y transferencia.**

> «TRAZA no te dice que estás mal. Te muestra qué evidencia hay detrás de cada explicación.»

TRAZA 0.8.0 integra el motor diagnóstico en un recorrido educativo conectado. El estudiante predice lo que hará un programa, lo ejecuta de verdad en Pyodide, contrasta explicaciones rivales con micropruebas y aplica el concepto en un ejercicio nuevo. La sesión se guarda solo en el navegador y puede exportarse como JSON. Además del recorrido PACT, un **Laboratorio libre** permite escribir y ejecutar código Python propio con la traza resultante.

> **Identificador documental:** **TRAZA 0.8.0 — Corte de presentación 2026-12-11**. No es un release, un tag ni una publicación. La ficha de congelación de alcance está en [`docs/ESTADO_ACTUAL.md`](docs/ESTADO_ACTUAL.md).

**Contexto:** proyecto desarrollado en CBTis 224 para el XXIX CNPyPE 2027 (DGETI). TRAZA está registrado en SIGPE.

> **Estado honesto:** el recorrido PACT funciona y cuenta con pruebas unitarias, de integración con Pyodide real y de navegador con Playwright/Chromium. La revisión pedagógica externa sigue **pendiente** (ver [`docs/REVISION_DOCENTE.md`](docs/REVISION_DOCENTE.md)). TRAZA no es una validación psicométrica ni una prueba de efectividad educativa. El Worker **no es un sandbox de seguridad**: el Laboratorio libre ejecuta código arbitrario del estudiante en un Worker local (ver `docs/SEGURIDAD.md`).

## Recorrido

| Etapa | Qué hace el estudiante | Qué aporta TRAZA |
|---|---|---|
| **Predicción** | Escribe la salida esperada, variables, iteraciones, razonamiento y confianza (0–100). | Conserva la predicción original y la bloquea antes de ejecutar. No muestra la respuesta correcta. |
| **Análisis** | Ejecuta el programa real y compara. | Muestra salida, iteraciones, variables, seguimiento real y el primer punto de divergencia cuando es determinable. |
| **Contraste** | Responde micropruebas y las comprueba con Python. | Evidencia `supports` / `insufficient` / `contradicts`; selección adaptativa determinista y explicable. |
| **Transferencia** | Predice y ejecuta un ejercicio nuevo, con otros valores y contexto. | Compara la predicción con la ejecución y recuerda que un acierto aislado no demuestra comprensión consolidada. |
| **Resumen** | Revisa observaciones, inferencias y limitaciones. | Exporta la sesión completa con versión de esquema y sin datos personales. |

Patrones disponibles: **RANGE** (límite superior exclusivo de `range()`), **ACUMULADORES** (conservación del estado), **CONDICIONALES** (elección de rama) y **FUNCIONES** (funciones definidas por el estudiante). El diseño histórico de la ampliación está en [`docs/PLAN_PATRONES_0_8.md`](docs/PLAN_PATRONES_0_8.md); los cuatro patrones ya están implementados en 0.8.0.

## Tecnologías

Vue 3 · TypeScript estricto · Vite · Pyodide (Python en WebAssembly) · Web Worker de tipo módulo · `sys.settrace()` · CSS propio · Vitest · Playwright/Chromium · Git.

Versiones fijadas en `package.json`.

## Requisitos

- Node.js **22.12 o superior** (Vitest 5 requiere Node 22.12+, 24 o 26+).
- npm.
- Conexión a internet **solo** para la instalación (`npm ci` o `npm install`) y, la primera vez, para descargar Chromium de Playwright.
- El runtime de Pyodide se sirve localmente desde `public/pyodide/`; no se carga desde un CDN.

## Comandos

```bash
npm ci                    # instalación reproducible desde el lockfile
npm run dev               # copia Pyodide a public/pyodide y arranca Vite
npm run build             # copia Pyodide, comprueba tipos y compila a dist/
npm run typecheck         # solo tipos
npm test                  # Vitest: dominio + integración real con Pyodide en Node
npx playwright install chromium   # una vez: descarga el navegador de E2E
npm run test:e2e          # Playwright/Chromium contra la app real y Pyodide real
```

`npm run test:e2e` arranca Vite en `127.0.0.1:4173` (configurable con `PW_PORT`). Fuera de CI reutiliza un servidor existente en ese puerto; con `CI=1` siempre inicia uno propio y falla si el puerto está ocupado. Ejemplo aislado: `CI=1 PW_PORT=4181 npm run test:e2e:main`. El script ejecuta solo `playwright.config.ts`; las configuraciones de motor y preview se ejecutan con `--config`, y la de preview usa `--strictPort`. La reutilización de un servidor ajeno puede probar otro worktree: no es evidencia válida.

## Arquitectura (resumen)

```
Vue
  ├─ App.vue                    recorrido PACT, etapa actual, resumen y exportación
  ├─ components/
  │    ├─ PredictionForm.vue    predicción bloqueada, confianza y revisión previa
  │    ├─ AnalysisSummary.vue   comparación y divergencia
  │    ├─ DiagnosticPanel.vue   hipótesis, microprueba, evidencias y límite
  │    └─ TraceTable.vue        seguimiento real de la ejecución
  ├─ usePact()                  sesión, transiciones validadas y persistencia
  └─ useTraceEngine()           estado del Worker/Pyodide y reinicio
        └─ TraceEngineClient    mensajes tipados, timeout, terminación y reinicio
             └─ Worker (ESM)    Pyodide + src/python/tracer.py
                  ├─ src/domain/pact/*        estado, análisis, resumen, persistencia
                  └─ src/domain/diagnosis/*   hipótesis, micropruebas, evidencia, selección
```

El código Python se importa con `?raw` y se define en Pyodide al iniciar. La comunicación Python→TS es una cadena JSON validada por `parseEngineJson`.

Detalle en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md). Revisión de seguridad en [`docs/SEGURIDAD.md`](docs/SEGURIDAD.md).

### Cómo funciona el Worker

`src/engine/pyodide.worker.ts` es un Worker de tipo módulo. Carga Pyodide una sola vez (promesa memoizada), define `run_traced()` y atiende mensajes tipados. El mensaje de ejecución del recorrido PACT lleva un **identificador de ejercicio de una lista blanca**; el Laboratorio libre usa un mensaje `run-source` con código del estudiante acotado por `TRACE_LIMITS` (16 KiB de fuente, 2000 eventos, 64 KiB de salida). El Worker no es un sandbox.

### Cómo funciona el contraste

- `src/domain/diagnosis/hypotheses.ts`: patrones e hipótesis con comportamiento esperado, evidencias, alternativas y limitaciones.
- `src/domain/diagnosis/microtests.ts`: 26 micropruebas con firmas de respuesta por hipótesis (7 RANGE, 7 ACUMULADORES, 6 CONDICIONALES, 6 FUNCIONES).
- `src/domain/diagnosis/evidence.ts`: reglas deterministas que asignan `supports` / `insufficient` / `contradicts` con explicación auditable.
- `src/domain/diagnosis/selection.ts`: selección determinista y explicable de la siguiente microprueba, con límite configurable por sesión.
- `src/domain/pact/session.ts`: máquina de estados, validación del esquema y persistencia local.
- `src/domain/pact/summary.ts`: resumen con observaciones, inferencias y limitaciones, y exportación versionada.

### Persistencia

- Clave: `traza:pact-session`; versión de esquema: `1`; instrumento: `0.8.0`.
- Se guarda la etapa, la predicción congelada, el análisis, las micropruebas respondidas, las evidencias, las hipótesis sin resolver, la transferencia y el estado de finalización.
- Al recargar, la sesión se valida y se reanuda en la etapa correcta. Las evidencias se **recalculan** desde las respuestas; no se confía ciegamente en el JSON guardado.
- Una sesión corrupta o incompatible muestra un aviso comprensible y permite descartarla **sin borrar otras claves** del navegador.
- No se recogen nombres, correos, contraseñas ni otros datos personales. El identificador de sesión es local y no personal.

## Verificación

> Una cifra estática o descubierta no es una prueba aprobada. Cada resultado se fecha y se atribuye a un árbol concreto. El detalle vive en [`docs/ESTADO_ACTUAL.md`](docs/ESTADO_ACTUAL.md); el estado 0.7.0 se conserva en [`docs/ESTADO_DEL_PROYECTO.md`](docs/ESTADO_DEL_PROYECTO.md).

### Árbol actual (2026-12-11)

- **E2E principal:** **32/32** en 49.3 s según el registro del 11 de diciembre. **Registro declarado, sin log conservado; no reejecutado en la Fase 3 documental.** El registro indica que Vite se inició y cerró desde Playwright (servidor propio, sin reutilización). Incluye `e2e/brand.spec.ts` y la regresión responsive.
- **Regresión móvil aislada:** **1/1** en 1.7 s (3.2 s total) según registro declarado, sin log conservado; no reejecutada en la Fase 3 documental. `e2e/responsive.spec.ts` comprueba a 390×844 una sola columna y las áreas `sheet`, `rule` y `evidence` del laboratorio.
- **Ajuste móvil:** aplicado en `src/views/ExperimentView.vue` (una columna y áreas declaradas a `max-width: 560px`). Tiene registro declarado de validación, pero **no está commiteado**.
- **Vitest:** no reejecutado en el árbol actual. Inventario: **27 archivos / 269 declaraciones** `it/test`. La última corrida conocida es G4: 23 archivos / 246 aprobadas (8 dic). Las 23 declaraciones restantes pertenecen a cuatro archivos de componentes añadidos el 11 dic y no tienen corrida integral registrada.
- **E2E de motor y preview:** no reejecutados. Última corrida conocida: **4/4** y **6/6** en G4.
- **Total E2E activo:** **42 casos en 18 archivos** (32 principal + 4 motor + 6 preview). **No existe una corrida única de 42/42**; no debe presentarse como tal.
- **Evidencia visual:** el set final disponible es del **5–6 de diciembre** (94 PNG, 89 únicas, mapeadas por `final.json`). Es anterior a la marca actual y al ajuste móvil; no acredita el estado del 11 de diciembre.

### Reproducibilidad desde HEAD

- `HEAD` es `e888ae7f3d78a4735de362471fa031ada31b3293`; `origin/redesign/doble-trazo` apunta al mismo commit.
- Según el registro histórico del 11 de diciembre, un clon limpio de `HEAD` pasó `npm ci` y `npm run build` con exit 0; no se conserva el log. `public/pyodide/` se regeneró con 6 archivos y hashes idénticos; `dist/` produjo **12 archivos** (registro histórico, sin log). El artefacto `dist/` observado en el árbol el 11 de diciembre contenía **14 archivos**; esa observación no es un build nuevo ni una validación.
- Ese registro, no verificado con log, indica que `HEAD` era reproducible en esa fecha, **no** que el árbol actual esté publicado. Los 29 archivos modificados del producto (31 modificados tras esta corrección documental) y 123 untracked —logos, pruebas y ajuste móvil incluidos— no están en `HEAD`.

### Histórico G4 (2026-12-08)

- `npm test`: **23 archivos / 246 aprobadas** (2.02 s).
- E2E principal: **30/30** (51.4 s); motor: **4/4** (11.5 s); preview: **6/6** (29.9 s) tras una incidencia no reproducida.
- Total G4: **286 casos** (246 + 40). `npm run typecheck` y `npm run build`: exit 0.
- Los logs vivían en `/tmp` y ya no están disponibles. Su conservación permanente es **P-40** y sigue pendiente.
- **Estas cifras son históricas:** no describen las 269 declaraciones Vitest ni las 42 E2E del árbol actual.

### Cifras que no deben citarse como actuales

- 23 archivos / 246 Vitest y 30/30 principal: G4, 8 de diciembre.
- 32/32 principal y 1/1 móvil del 11 de diciembre: registro declarado, sin log conservado; no reejecutados en la Fase 3 documental.
- 12 archivos de `dist/`: registro histórico; el artefacto observado tiene 14 y no es un build validado en la Fase 3.
- 197 Vitest / 17 E2E / 20 archivos del expediente 0.9.1: fuera de fecha; no usar sin corrección.
- Cobertura: no hay reporte `coverage/`.
- CI: no hay ejecución en CI; todas las cifras son locales.
- Accesibilidad: no hay certificación WCAG 2.2 AA; la revisión manual T26 sigue pendiente.

## Limitaciones conocidas

- El recorrido PACT ejecuta ejercicios de una lista blanca; el Laboratorio libre ejecuta código del estudiante acotado por `TRACE_LIMITS` (16 KiB de fuente, 2000 eventos de traza, 64 KiB de salida), no por aislamiento de seguridad.
- Un Web Worker **no es un sandbox de seguridad**. Ver riesgos y controles en `docs/SEGURIDAD.md`.
- El motor instrumenta `print`, `range`, condicionales y funciones de nivel superior; no hay recursión ni bucles anidados probados.
- La numeración de iteraciones es por bucle; los bucles anidados no están diseñados.
- Límite de 2000 eventos de traza y timeout en el cliente (termina el Worker).
- No hay service worker: la recarga en frío sin red **no está verificada**. En la prueba offline histórica de `final.json`, el Worker no pudo cargar Pyodide (`engineAfterNetworkOff.ok = false`, `ERR_ABORTED`).
- La confianza declarada no es una calificación y no se usa para diagnosticar.
- La transferencia es una observación puntual, no una medida de dominio consolidado.
- La revisión pedagógica externa y cualquier estudio de efectividad educativa están pendientes.

## Funciones implementadas

Ver `docs/ESTADO_ACTUAL.md` (niveles: estático, descubierto y ejecutado) y `docs/ESTADO_DEL_PROYECTO.md` (histórico 0.7.0).

## Pendiente

- Decidir y ejecutar el commit del producto actual (código, logos, pruebas, configuración y documentación), sin separar `App.vue` de los dos logos.
- Decidir si la evidencia final se versiona o se entrega como paquete externo; excluir el set duplicado `docs/evidencias/entrega-visual/` y regenerar una captura posterior al ajuste móvil si se necesita.
- Corregir o marcar como no vigentes las cifras del expediente 0.9.1 antes de citarlo.
- Revisión pedagógica externa real, medición de duración y usabilidad con estudiantes, y cualquier forma de aislamiento más fuerte antes de plantear código libre no acotado.
