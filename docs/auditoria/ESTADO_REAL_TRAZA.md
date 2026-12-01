# Estado real de TRAZA — Auditoría Fase 0

**Fecha de la auditoría:** 2026-12-01
**Rama:** `mejoras-cnpype` (2 commits por delante de `origin/mejoras-cnpype`)
**Responsable de la auditoría:** revisor técnico (Kilo)
**Alcance:** solo inspección y ejecución de pruebas. **No se modificó el motor, no se incorporaron hipótesis, no se cambió código de producto.**

> Este informe se basa en evidencia real: lecturas de archivos y salidas de comandos ejecutadas en este equipo. No reproduce diagnósticos de otras herramientas. Las cifras de pruebas son las salidas reales obtenidas hoy.

---

## 1. Resumen ejecutivo

TRAZA es un proyecto **Vue 3 + TypeScript estricto + Vite + Pyodide** que ya implementa un recorrido PACT completo (Predicción → Análisis → Contraste → Transferencia → Resumen) con ejecución real de Python en el navegador, persistencia local, exportación y un laboratorio de código libre. El build, el tipado y las pruebas unitarias/de integración pasan.

La auditoría confirma **contradicciones importantes entre el plan maestro y el estado real** que requieren decisión del responsable antes de avanzar:

1. **Tema visual:** el producto es **oscuro por diseño**; el plan exige **solo tema claro**. (Crítico)
2. **Versión y documentación desactualizadas:** el código es 0.8.0; README/ESTADO/ARQUITECTURA dicen 0.7.0; el expediente es 0.9/0.9.1. (Alto)
3. **Ejecución de código libre ya existe** (Laboratorio libre), lo que contradice el README ("no hay editor ni código libre") y cambia la postura de seguridad. (Alto)
4. **"Mi Progreso" no es funcional:** lee una clave `traza2-progress` que **nada escribe**; siempre muestra 0. (Medio)
5. **Código muerto y duplicado confirmado** en `src/domain` y `src/components`. (Medio)
6. **Conflicto de diseño de piloto:** el protocolo institucional (0.9.1) es de **un solo grupo, sin control**; el plan propone formas paralelas A/B y comparación entrenados/no entrenados, que lo exceden. (Alto, ético)
7. **Cambios sin confirmar en el árbol de trabajo** (recorrido guiado + onboarding). (Bajo)

El orden recomendado para la siguiente tarea y las decisiones que requieren aprobación están al final (§12 y §13).

---

## 2. Arquitectura real (verificada)

### 2.1 Tecnologías (de `package.json`, `vite.config.ts`, `tsconfig.json`)

- Vue `3.5.45`, TypeScript `5.6.3` **estricto** (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`), Vite `6.4.6`, Vitest `5.1.1`, Playwright `^1.65.1`.
- Pyodide `0.27.2` (dependencia fijada). El runtime se copia a `public/pyodide/` (script `scripts/copy-pyodide.mjs`) y se sirve **localmente**, sin CDN.
- Node requerido `>=22.12` (el equipo tiene Node `v26.8.1`, npm `11.19.0`).
- Worker **ESM** (`worker.format: "es"`), `optimizeDeps.exclude: ["pyodide"]`.

### 2.2 Capas (leídas de `src/`)

```
main.ts → App.vue (shell + sesión PACT)
  ├─ views/LearnView.vue ── lesson/LessonPlayer.vue ── LessonStep.vue
  │                                   └─ CodeWindow, core/ConsoleView, core/ExecutionControls,
  │                                      core/VariableMemoryView, PythonEditor
  ├─ views/ExperimentView.vue (Laboratorio libre, código libre) ── PythonEditor, core/ConsoleView, core/ExecutionControls
  ├─ views/ProgressView.vue (Mi Progreso)
  └─ etapa de sesión:
       PredictionForm → AnalysisSummary (CodeWindow, PythonConsole, TraceTable) →
       DiagnosticPanel → TransferStage → CompletionSummary
  composables: usePact (máquina de estados PACT), useTraceEngine (Worker/Pyodide)
  engine: client.ts, browserWorker.ts, pyodide.worker.ts, messages.ts, config.ts, errors.ts
  domain:
    - base motor: types.ts, parseTrace.ts, normalize.ts, compare.ts, rows.ts, limits.ts, exercises.ts
    - pact/: session.ts (máquina de estados), analysis.ts, exercises.ts, summary.ts, types.ts
    - diagnosis/: hypotheses.ts, microtests.ts, evidence.ts, selection.ts, discrimination.ts, validation.ts, export.ts
  python/tracer.py  (motor de trazado con sys.settrace)
```

### 2.3 Motor de ejecución (`src/python/tracer.py`, leído completo)

- `run_traced(source)` ejecuta con `sys.settrace()` y devuelve **una cadena JSON**.
- Eventos: `call` (inicio de programa o entrada a función), `line` (antes de ejecutar; `after` se completa al llegar el siguiente evento del mismo marco), `return`, `exception`.
- Cada snapshot incluye, cuando aplica: `line`, `before`, `after`, `iteration`, `function`, `depth`, `callId`, `scope`, `globals`, `returnValue`, `condition`.
- Condiciones instrumentadas en el AST (`__traza_cond__`): registra resultado booleano real y determina la rama (`then`/`elif`/`else`/`none`) comparando con rangos del AST; si no es determinable, informa `none` sin inventar.
- Límites: `MAX_SNAPSHOTS=2000`, `MAX_SOURCE_BYTES=16 KiB`, `MAX_OUTPUT_BYTES=64 KiB`, `MAX_CALL_DEPTH=8`, `MAX_CALLS=200`, normalización de valores con tope de profundidad/ longitud.
- `__builtins__` reducido a `print` y `range` (los `import` fallan).

### 2.4 Contrato de eventos (`src/domain/types.ts` + `parseTrace.ts`)

- `TraceSnapshot` con `sequence` (0,1,2… sin huecos), `line`, `event`, `before`, `after?`, `iteration?`, `condition?`, y marco de ejecución opcional (0.8.0).
- `parseEngineJson` valida y normaliza el JSON del motor; lanza `EngineProtocolError` ante formato inválido, orden roto, tipos desconocidos, etc. **La reconstrucción de estados es correcta y no inventa datos.**

### 2.5 Dos modalidades de ejecución (hallazgo)

El Worker soporta **dos** caminos (`src/engine/pyodide.worker.ts`):
- `run` por `exerciseId` (lista blanca `EXERCISES`).
- `run-source` con **código fuente libre** (`activityId`, `codeVersion`, `source`), usado por `ExperimentView` ("Laboratorio libre").

Ambos pasan por `run_traced()` con los mismos límites. **Esto contradice el README** ("no hay editor ni ejecución libre").

---

## 3. Funcionalidades existentes (verificadas)

- Recorrido PACT completo conectado por máquina de estados (`src/domain/pact/session.ts`) con guardas de transición.
- Predicción congelada (salida, variables, iteraciones, explicación, confianza 0–100) y bloqueo antes de ejecutar.
- Análisis con Pyodide real: salida, iteraciones, variables, tabla de traza y **primer punto de divergencia determinable** (`compare.ts`, `pact/analysis.ts`).
- Contraste con hipótesis, micropruebas y evidencia `supports` / `insufficient` / `contradicts` (`diagnosis/*`), selección adaptativa determinista con límite.
- Transferencia por patrón y resumen final con observaciones, inferencias, limitaciones y exportación JSON versionada.
- Persistencia local (`traza:pact-session`), reanudación, descarte de sesión corrupta sin borrar otras claves.
- **Cuatro patrones ya implementados**: RANGE, ACUMULADORES, **CONDICIONALES** y **FUNCIONES** (0.8.0). El plan (Fases 1.3 y 7) aún trata condicionales/funciones como pendientes: **el código va por delante del plan**.
- Laboratorio libre con editor, ejecución, historial y controles de paso.
- Lección introductoria 0.1 ("Hola mundo") con fases discover→observe→predict→execute→understand→experiment→check.
- Recorrido guiado (DemoTour) y onboarding (OnboardingCoach) **en el árbol de trabajo, sin confirmar**.
- Exportación de progreso (JSON) y de sesión PACT (JSON).

---

## 4. Funcionalidades incompletas o no funcionales

| Ítem | Estado real | Evidencia |
|---|---|---|
| "Mi Progreso" | **No funcional**: `completedLessons` y `totalTime` se leen de `traza2-progress`, clave que **ningún código escribe**. Siempre 0. | `ProgressView.vue:17`; `grep traza2-progress` solo devuelve esa lectura. |
| "Tiempo total estimado" | Etiqueta engañosa: no hay tiempo real registrado; el valor es 0 fijo. | `ProgressView.vue:162-164`. |
| Lecciones | Solo existe **1** lección (0.1). | `src/content/lessons/` (0.1.ts, index.ts). |
| Documentación de versión | Desalineada (ver §6). | README/ESTADO/ARQUITECTURA vs `package.json`. |
| Tema | Oscuro; el plan pide claro. | `src/styles.css:1-15`. |

---

## 5. Problemas reproducibles y duplicación confirmada

### 5.1 Código muerto en `src/domain` (sin importador vivo)

Confirmado por búsqueda de imports en `src/` y `tests/`:

- `src/domain/pact.ts` — **muerto** (solo lo importan `pactContent.ts`/`pactStorage.ts`, también muertos, y tests).
- `src/domain/session.ts` — **muerto** en la ruta viva (solo lo usa `composables/useDiagnosis.ts`, que a su vez es muerto, y tests).
- `src/domain/pactStorage.ts` — **muerto** (solo tests).
- `src/domain/pactContent.ts` — **muerto** (solo lo importa `pact.ts`, muerto).
- `src/domain/diagnosis/validation.ts` — solo tests.
- `src/domain/diagnosis/export.ts` — sin importador de runtime; solo `scripts/export-bank.mjs` y tests.
- `src/composables/useDiagnosis.ts` — **muerto** (sin importador en `src/`).

### 5.2 Componentes muertos en `src/components`

- `ExecutionReview.vue` — sin importador (superado por `AnalysisSummary.vue`).
- `MethodDiagram.vue` — sin importador.
- `PatternGlyph.vue` — sin importador.
- `PatternIllustration.vue` — sin importador.
- `VariableInspector.vue` — sin importador (superado por `core/VariableMemoryView.vue` + `TraceTable.vue`).

### 5.3 Pares que NO son duplicados reales (ambos vivos, roles distintos)

- `exercises.ts` (banco del motor) vs `pact/exercises.ts` (ejercicios PACT).
- `types.ts` (tipos de traza) vs `pact/types.ts` (tipos de sesión PACT).
- `CodeWindow` (código de referencia) / `PythonEditor` (entrada) / `PythonConsole` (salida estática) / `core/ConsoleView` (reproducción animada).
- `PACTProgress` (etapas PACT) vs `LessonPlayer` (fases de lección).
- `AnalysisSummary` (análisis) vs `CompletionSummary` (resumen final).
- `patternMeta.ts` (datos, vivo) vs `PatternGlyph`/`PatternIllustration` (ambos muertos).

> Nota sobre las "pistas de auditoría" del plan: de los pares sugeridos, **VariableInspector es el muerto** (TraceTable es el vivo); **PatternGlyph y PatternIllustration están ambos muertos**; `CodeWindow`/`PythonEditor`/`PythonConsole` conviven sin duplicarse; `CompletionSummary`/`AnalysisSummary` cubren etapas distintas.

### 5.4 Advertencias de build (no bloqueantes)

- `node:url`, `node:fs`, `node:vm`, etc. "externalized for browser compatibility" desde `pyodide.mjs` (esperado).
- `src/content/lessons/index.ts` y `0.1.ts` se importan **estática y dinámicamente** a la vez; Vite avisa que no moverá el módulo a otro chunk (benigno, pero indica mezcla de estrategias de carga).

---

## 6. Riesgos prioritarios

### Técnicos
1. **Postura de seguridad del código libre**: el Laboratorio libre ejecuta código arbitrario en un Worker que **no es sandbox** (introspección `().__class__.__mro__…`, bucles infinitos dentro de una instrucción, memoria sin tope). `docs/SEGURIDAD.md` y `docs/ARQUITECTURA.md` aún describen "sin código libre". Requiere revisión y decisión.
2. **Rendimiento de arranque de Pyodide** no medido en equipo modesto (el plan lo exige para Fase 3).
3. **Fixtures de traza grabados** (`tests/fixtures/*.cpython.json`) sin script de regeneración; pueden desincronizarse si cambia `tracer.py` o la versión de Python.
4. **Deuda de código muerto** que confunde el mantenimiento y las pruebas (hay tests que cubren módulos muertos, p. ej. `session.test.ts`, `pact.test.ts`, `pact-storage.test.ts`).

### Pedagógicos
1. **Contradicción de posicionamiento**: la portada actual ("Tu primer programa empieza aquí", "no necesitas experiencia") presenta TRAZA como curso desde cero, no como instrumento de contraste predicción↔ejecución (Fase 1 del plan).
2. **"Mi Progreso"** puede leerse como evidencia de aprendizaje cuando no registra nada real.
3. **Diseño de piloto** del plan vs protocolo institucional (ver §7).

### Éticos / documentales
1. **Protocolo de piloto**: la versión 0.9.1 dice explícitamente "**No autorizado para recopilar datos**" y es de un solo grupo sin control. El plan propone formas A/B y comparación entrenados/no entrenados: **no debe implementarse sin revisión del protocolo y autorizaciones**.
2. **Versiones contradictorias** en README/ESTADO/ARQUITECTURA (0.7.0) vs código (0.8.0) vs expediente (0.9.x). Riesgo de presentar al jurado cifras/features incorrectas.

---

## 7. Pruebas ejecutadas y resultados reales

Equipo: Node `v26.8.1`, npm `11.19.0`, macOS (darwin). Fecha: 2026-12-01.

| Comando | Resultado real |
|---|---|
| `npm run typecheck` (`vue-tsc --noEmit`) | **OK** — `TYPECHECK_EXIT=0`. |
| `npm test` (`vitest run`) | **OK** — `Test Files 22 passed (22)`, `Tests 232 passed (232)`, 0 fallidas, ~2.07 s. |
| `npm run build` | **OK** — `✓ built in 782ms`, `BUILD_EXIT=0` (con warnings benignos de `node:` y de import dinámico/estático de lessons). |
| `npx playwright test e2e/range.spec.ts` | **OK** — `1 passed (2.6s)`. Sirve como evidencia de que el harness E2E funciona con Chromium + Pyodide reales. |

**No se ejecutó** la suite E2E completa (13 specs en `e2e/` + 4 en `tests/e2e/`, ~36 casos) por su duración; solo se corrió un spec representativo. **No se inventan resultados**: lo anterior es la salida literal.

Configuración de pruebas (leída):
- Vitest: `environment: "node"`, `include: ["tests/**/*.test.ts"]` (por eso `tests/e2e/*.spec.ts` no los corre Vitest; son Playwright).
- Playwright: `playwright.config.ts` → `e2e/` (dev server 4173); `playwright.engine.config.ts` → `tests/e2e/` app+worker (vite 4175); `playwright.preview.config.ts` → `tests/e2e/production.spec.ts` (preview 4174). Chromium instalado en caché.

---

## 8. Funcionalidades existentes que debemos conservar

- Motor `tracer.py` y contrato `parseEngineJson`/`types.ts` (núcleo educativo; **no tocar sin autorización**).
- Máquina de estados PACT (`pact/session.ts`) y su persistencia/reanudación.
- Análisis/divergencia (`compare.ts`, `pact/analysis.ts`), diagnóstico (`diagnosis/*`), `TraceTable.vue`, `VariableMemoryView.vue`, `ConsoleView.vue`, `ExecutionControls.vue`.
- Los cuatro patrones ya implementados y sus ejercicios de lista blanca.
- Suite de pruebas unitarias/de integración y E2E (base de evidencia verificable).
- Carga local de Pyodide (sin CDN).

---

## 9. Archivos que NO deben modificarse sin autorización

- `src/python/tracer.py` (motor).
- `src/engine/*` (worker, cliente, mensajes, config).
- `src/domain/parseTrace.ts`, `src/domain/types.ts` (contrato de eventos).
- `docs/expediente_0_9/`, `docs/expediente_0_9_1/` (documentación institucional).
- `docs/expediente_0_9_1/PROTOCOLO_PILOTO.md` y `docs/expediente_0_9/PROTOCOLO_PILOTO.md`.

---

## 10. Comparación plan maestro ↔ estado real

| Fase del plan | Estado real encontrado |
|---|---|
| 1.3 Cambios al motor (condicionales) | **Ya implementado** en `tracer.py` (`find_conditionals`, `condition`). No requiere cambio de motor. |
| 2. Núcleo de trazas y reproducción | Parcial: reconstrucción de estados ya existe en `parseTrace`/`rows`/`TraceTable` y `core/ConsoleView`+`ExecutionControls` (playback). Falta un **módulo de dominio puro** que produzca "cuadros" independientes de Vue y pruebas dedicadas; el aviso de truncamiento a 2000 eventos debe verificarse en UI. |
| 3. Rebanada vertical RANGE | Base existente (RANGE + PACT + divergencia). Falta: gramática visual de 3 estados por forma (no solo color), camino acierto/variante y camino error con primer punto de divergencia explícito, flujo con teclado, medición de arranque. |
| 4. Hipótesis/micropruebas | Nucleo existente (`diagnosis/*`, 12+ micropruebas). Propuestas nuevas **requieren aprobación** (no incorporar sin revisión). |
| 5. Registro/piloto | Exportación JSON de sesión existe; **CSV no** (el plan pide CSV). Protocolo 0.9.1 **no autorizado** y de un solo grupo. |
| 6. Portada funcional | La portada actual es **introductoria** ("Hola mundo"), no una experiencia PACT real. |
| 7. Ampliación (acumuladores/condicionales) | **Ya superada**: 4 patrones implementados. |
| 8. Progreso | "Mi Progreso" **no funcional** (clave no escrita). |
| 1.4 Tema claro | **Contradice** el tema oscuro actual. |

---

## 11. Orden técnico recomendado para la siguiente tarea

1. **Decisión de tema** (claro vs oscuro) — bloquea Fase 1 y 6. No invertir esfuerzo visual hasta resolverlo.
2. **Reencuadre de portada/mensajes** (Fase 1) una vez decidido el tema.
3. **Módulo de dominio puro de "cuadros de ejecución" + pruebas** (Fase 2), reutilizando `parseTrace`/`rows` sin duplicar.
4. **Rebanada vertical RANGE** con gramática visual de 3 estados y dos caminos (Fase 3).
5. **Limpieza de código muerto** (ver §5) como tarea independiente y reversible, con pruebas antes/después.
6. **Corregir "Mi Progreso"** o sustituir por "Mi mapa" (Fase 8).
7. **Registro/CSV y preparación de piloto** (Fases 5 y 9) solo tras alinear con el protocolo institucional.

---

## 12. Decisiones que requieren aprobación del responsable

1. **Tema visual**: ¿convertir a **solo tema claro** (mandato del plan) asumiendo el coste de rehacer `styles.css` y estilos de componentes, o mantener oscuro? (Actual: oscuro.)
2. **Código libre / Laboratorio libre**: ¿mantener, limitar o retirar? Requiere reevaluar `docs/SEGURIDAD.md` (el Worker no es sandbox).
3. **Limpieza de código muerto** (§5): ¿autorizar eliminación de `pact.ts`, `session.ts`, `pactStorage.ts`, `pactContent.ts`, `useDiagnosis.ts` y los 5 componentes muertos, con pruebas de respaldo?
4. **Piloto**: resolver el conflicto plan (A/B, entrenados vs no entrenados) vs protocolo 0.9.1 (un grupo, sin control, **no autorizado**). No diseñar piloto que contradiga el protocolo.
5. **Versión canónica**: fijar un único número de versión y actualizar README/ESTADO/ARQUITECTURA (hoy 0.7.0) al código real (0.8.0) y al expediente (0.9.x).
6. **Cambios sin confirmar**: ¿incorporar o descartar `DemoTour.vue`, `OnboardingCoach.vue`, `e2e/demo.spec.ts` y las modificaciones de `App.vue`/`styles.css`/`capture-visuals.mjs`?
7. **Fecha y rúbrica del concurso**: no constan en el repositorio. Registrar como **pendiente** y solicitarlas al responsable cuando sean indispensables (no inventar).

---

## 13. Supuestos y límites de esta auditoría

- No se ejecutó la suite E2E completa ni `npm audit` (no se verificó el estado de vulnerabilidades hoy).
- No se midió el arranque de Pyodide en equipo modesto.
- El conteo de "tests" corresponde a la salida de Vitest (22 archivos / 232 pruebas). Los specs Playwright (`e2e/` y `tests/e2e/`) no se incluyen en ese conteo.
- El análisis de duplicación se basa en imports; un módulo "muerto" podría conservarse por razones de contrato/compatibilidad que el responsable debe confirmar antes de borrar.

**Fin de la Fase 0.** No se avanza a la Fase 1 automáticamente.