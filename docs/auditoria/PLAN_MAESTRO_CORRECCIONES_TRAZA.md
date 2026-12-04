# PLAN MAESTRO DE CORRECCIONES TRAZA — CONSOLIDACIÓN DEFINITIVA

**Fecha:** 2026-12-01
**Commit de referencia:** `43c8520 ui(etapa 6): tabla PACT a tokens y controles de reproducción en ControlStrip`
**Rama:** `mejoras-cnpype`
**Versión package.json:** 0.8.0
**Autor del plan:** Auditor principal consolidado

---

## 1. Resumen ejecutivo

TRAZA 0.8.0 está sustancialmente implementado: sistema "Cinta de registro" con tokens, navegación superior, tema claro por defecto, Laboratorio libre, recorrido PACT y tabla PACT con controles de reproducción. La validación forense confirmó 7 de 9 hallazgos principales. Dos conclusiones del informe inicial estaban desactualizadas (navegación lateral y tema oscuro por defecto). Los riesgos reales vigentes son: Worker no sandbox, ausencia de CSP, `traza2-progress` sin escritura, documentación desactualizada (0.7.0 vs 0.8.0), y duplicación de `TRACE_LIMITS`.

**Cinco correcciones más importantes (si se autoriza):**
1. Resolver la persistencia de `traza2-progress` (o retirar la vista) — funcionalidad central rota.
2. Actualizar documentación a 0.8.0 y reconciliar contradicciones (README/ARQUITECTURA).
3. Documentar y evaluar el aislamiento del Worker y la política CSP (sin política genérica).
4. Consolidar `TRACE_LIMITS` en una sola fuente con sincronización.
5. Verificación visual/accesibilidad del rediseño (tokens, bordes, fuentes IBM Plex).

## 2. Fuentes consultadas

- `docs/auditoria/AUDITORIA_INTEGRAL_TRAZA_INFORME.md` (informe integral 360°, commit 43c8520)
- `docs/auditoria/VALIDACION_AUDITORIA_TRAZA_43c8520.md` (validación forense)
- `docs/auditoria/ESTADO_REAL_TRAZA.md`, `INVENTARIO_CODIGO_OBSOLETO.md`, `EVIDENCIA_VISUAL_ETAPA2.md` (contexto)
- Código actual en commit 43c8520: `src/App.vue`, `src/styles.css`, `src/styles/tokens.css`, `src/views/ProgressView.vue`, `src/python/tracer.py`, `src/engine/pyodide.worker.ts`, `index.html`, `package.json`, `src/domain/limits.ts`

## 3. Estado Git observado

- Rama: `mejoras-cnpype`
- HEAD: `43c8520`
- Árbol: solo dos archivos untracked (los dos informes). Sin cambios al producto.
- `git diff --stat`: vacío (sin modificaciones staged/unstaged al producto).

## 4. Reconciliación de ambas auditorías

El informe integral identificó 9 hallazgos principales. La validación forense confirmó 7 y marcó 2 como desactualizados:

- **Navegación:** el informe describía barra lateral visible; la implementación actual es `topnav` superior (commit 4145f54). Desactualizado.
- **Tema:** el informe describía tema oscuro por defecto contradiciendo el plan; la validación mostró que `tokens.css` (cargado después) sobrescribe con `color-scheme: light`, por lo que el tema por defecto es claro. Desactualizado.

Resto confirmados: Worker no sandbox, CSP ausente, documentación 0.7.0, `traza2-progress` sin escritura, código libre contradictorio, duplicación TRACE_LIMITS, fuentes IBM Plex faltantes.

## 5. Tabla definitiva de hallazgos

| ID | Categoría | Descripción | Evidencia inicial | Resultado validación | Archivo | Commit | Estado definitivo |
|----|-----------|-------------|-------------------|----------------------|---------|--------|-------------------|
| F-1 | Seguridad | Worker no es sandbox | SEGURIDAD.md, tracer.py | Confirmado | src/python/tracer.py, pyodide.worker.ts | d66c1d2 | CONFIRMADO |
| G-2 | Seguridad | Sin CSP en index.html | index.html | Confirmado | index.html | múltiple | CONFIRMADO |
| B-1 | Visual | Tema oscuro por diseño | styles.css `color-scheme: dark` | Desactualizado: default claro | src/styles.css, tokens.css | múltiple | DESACTUALIZADO |
| B-2 | Documentación | Versión 0.7.0 en docs | README, ARQUITECTURA | Confirmado | README.md, docs/ARQUITECTURA.md | 53e8f6f | CONFIRMADO |
| E-3 | Funcional | Mi Progreso no persiste | ProgressView lectura sin escritura | Confirmado | src/views/ProgressView.vue | 53e8f6f | CONFIRMADO |
| K-1 | Pedagógica | README niega código libre | README | Confirmado | README.md | — | CONFIRMADO |
| N-1 | Técnica | TRACE_LIMITS duplicados | limits.ts + tracer.py | Confirmado | src/domain/limits.ts, src/python/tracer.py | — | CONFIRMADO |
| D-3 | Visual | Inconsistencias bordes/reglas | tokens.css, componentes | No verificado visualmente | varios | — | NO VERIFICADO |
| H-1 | Accesibilidad | Contraste WCAG AA parcial | inspección | Probable | varios | — | NO VERIFICADO |
| Fuentes | Visual | 10 WOFF2 IBM Plex faltantes | DISEÑO_UI.md | No verificado | src/styles | — | NO VERIFICADO |
| Nav | Visual | Sidebar vs topnav | App.vue | Desactualizado: topnav | src/App.vue | 4145f54 | DESACTUALIZADO |
| Persistencia sesión | Funcional | Recuperación al recargar | usePact | Parcial | src/composables/usePact.ts | — | PARCIAL |
| Demo Tour | Funcional | Saltar/cierre no verificados | OnboardingCoach | Parcial | src/components | — | PARCIAL |

## 6. Problemas confirmados

- F-1 Worker no sandbox (crítico, documentado por diseño).
- G-2 Sin CSP (alto).
- B-2 Documentación 0.7.0 vs 0.8.0 (alto).
- E-3 Mi Progreso sin persistencia (alto).
- K-1 README niega Laboratorio libre (medio).
- N-1 TRACE_LIMITS duplicados (medio).

## 7. Problemas ya corregidos

- Tema claro por defecto (validación desactualizó el hallazgo B-1).
- Navegación superior sin sidebar (validación desactualizó el hallazgo de sidebar).
- Sistema de tokens "Cinta de registro" (etapas 3-6).
- Tabla PACT con controles de reproducción (etapa 6, commit 43c8520).
- Copy centralizado, Inicio con ejecución real, Aprender editorial, Experimentar/Mi Progreso revisados (etapa 5).

## 8. Falsos positivos y conclusiones desactualizadas

- **B-1 Tema oscuro por diseño:** falso. Default claro por orden de importación CSS.
- **Sidebar visible:** falso. Es topnav superior.
- **"No hay editor ni código libre":** falso; Laboratorio libre existe y funciona.
- **"Worker aísla código estudiantil":** falso por diseño (documentado).
- **"Mi Progreso rastrea lecciones":** falso (sin escritura).

## 9. Análisis de seguridad y privacidad

### Web Worker y Python
- **Aislamiento actual:** Pyodide corre en un Web Worker separado; el hilo principal no se bloquea. `sys.settrace` traza ejecución.
- **Limitaciones:** No es sandbox. El código del estudiante puede acceder a APIs del Worker (fetch, etc.) salvo restricciones de builtins. Builtins reducidos (print, range) limitan pero no eliminan riesgo.
- **Riesgos:** escape por introspección (`sys.settrace`/`sys.gettrace`), consumo de memoria sin tope explícito, timeout 15s.
- **Controles operativos:** TRACE_LIMITS (eventos 2000, llamadas 200, profundidad 8, fuente 16KiB, salida 64KiB), timeout 15s con reinicio de Worker, builtins reducidos.
- **Garantías vs controles:** Los límites son controles de calidad/UX, no garantías de seguridad. No hay aislamiento real.
- **Alternativas futuras:** iframe con sandbox CSP, restricción de globals, validación estática previa, ejecución en backend aislado. Requiere evaluación de coste/beneficio y autorización.

### CSP
- Pyodide se carga desde `public/pyodide/` (local, copiado por script). Se ejecuta WASM + stdlib. Workers intervienen (pyodide.worker.ts).
- Recursos: scripts propios, WASM, workers, posibles `data:`/`blob:` para assets.
- Riesgos de política estricta: bloqueo de WASM, workers, carga de stdlib, `unsafe-eval` (Pyodide puede requerirlo).
- Estrategia: inventariar recursos exactos (network tab en build de producción), probar CSP en modo report-only, iterar. No añadir política genérica sin pruebas.

### Privacidad
- Datos locales: `traza:pact-session`, `traza:theme`, `traza:presentation`, `traza:onboarding:v1`, `traza2-progress` (lectura). Sin datos personales (sin nombres/emails).
- Solicitudes externas: ninguna en flujo PACT; Pyodide local. Aplicación funciona offline tras carga inicial.
- Afirmaciones justificadas: "sin datos personales", "offline después de carga inicial". Requiere verificación de que no haya telemetry/analytics añadido.

## 10. Análisis de arquitectura y deuda técnica

- Arquitectura modular por capas (entrada, rutas, vistas, componentes, composables, dominio, motor, python, contenido, pruebas, docs).
- Deuda: TRACE_LIMITS duplicados en TS y Python; normalización duplicada; código LEGACY_EXERCISE_IDS y diagnosis parcialmente sin uso (no eliminar sin verificación).
- Persistencia de sesión: `loadPactSession()` recuperación no confiable en casos incompletos.
- Demo Tour: comportamientos de salto/cierre/restauración no verificados.

## 11. Coherencia visual y pedagógica

Verificado (etapas 3-6): tokens semánticos, primitivos visuales, topnav 56/52px, tema claro default, copy centralizado, Inicio con ejecución real, Aprender editorial, Experimentar/Mi Progreso revisados, tabla PACT con tokens y controles.

Pendiente de verificación visual/inspección:
- Fuente IBM Plex Sans completa (10 WOFF2 faltantes).
- Consistencia de bordes (`--r-1`/`--r-2` vs valores inline).
- Fondo radial decorativo en body no parte del sistema.
- Mezcla reglas vs tarjetas decorativas.
- Accesibilidad WCAG AA completa (no probado con lectores de pantalla).
- `prefers-reduced-motion` no simulado.
- Modo proyector en hardware real.

Pedagogía PACT: coherente; predicción vs resultado real distinguidos; variables comprensibles; divergencia identificada; observaciones vs inferencias separadas; lenguaje bachillerato; no culpabiliza.

## 12. Plan de corrección por prioridades

### P0 — Bloqueantes
**P0-1 Mi Progreso persistencia**
- Problema: `traza2-progress` solo lectura, nunca escritura.
- Evidencia: grep exhaustivo, ProgressView.vue:16.
- Resultado: progreso persiste o vista retirada con decisión.
- Archivos: src/views/ProgressView.vue, composables/lessons, localStorage.
- Riesgo: medio (decisión de producto).
- Dependencias: ninguna.
- Pruebas: unitarias de escritura/lectura, E2E de progreso.
- Aceptación: al completar lección, progreso visible tras recarga.
- Orden: 1. Requiere autorización: sí (retirar vs reparar).

**P0-2 Worker no sandbox (documentación/UX)**
- Problema: código estudiante no aislado; Laboratorio libre expuesto.
- Evidencia: tracer.py, SEGURIDAD.md.
- Resultado: aviso claro en UI + documentación; evaluación de alternativas.
- Archivos: src/views/ExperimentView.vue, docs/SEGURIDAD.md, README.
- Riesgo: bajo (solo docs/UX).
- Pruebas: revisión manual.
- Aceptación: aviso visible y documentado.
- Orden: 2. Requiere autorización: sí (cambios UX).

### P1 — Prioridad alta
**P1-1 Documentación a 0.8.0**
- Problema: README/ARQUITECTURA dicen 0.7.0.
- Evidencia: package.json 0.8.0.
- Resultado: docs coherentes con código.
- Archivos: README.md, docs/ARQUITECTURA.md, docs/ESTADO_DEL_PROYECTO.md.
- Riesgo: bajo.
- Pruebas: verificación manual de versiones.
- Aceptación: ninguna mención a 0.7.0 como actual.
- Orden: 3. Autorización: no (docs).

**P1-2 README reconoce Laboratorio libre**
- Problema: README dice "no hay código libre".
- Evidencia: ExperimentView.vue.
- Resultado: README actualizado.
- Archivos: README.md.
- Riesgo: bajo.
- Orden: 4.

**P1-3 CSP estrategia de evaluación**
- Problema: sin CSP.
- Evidencia: index.html.
- Resultado: inventario de recursos + plan de pruebas report-only.
- Archivos: index.html, docs/SEGURIDAD.md.
- Riesgo: alto si se aplica sin pruebas (romper Pyodide/WASM/workers).
- Pruebas: report-only en build de producción, inventario network tab.
- Aceptación: documentación de estrategia + resultados de pruebas.
- Orden: 5. Autorización: sí (cualquier CSP real).

**P1-4 Persistencia de sesión**
- Problema: recuperación no confiable al recargar.
- Evidencia: usePact loadPactSession.
- Resultado: carga robusta de sesiones guardadas.
- Archivos: src/composables/usePact.ts, src/domain/pact.
- Riesgo: medio.
- Pruebas: unitarias + E2E recarga.
- Orden: 6.

### P2 — Calidad de producto
**P2-1 Fuentes IBM Plex**
- Problema: 10 WOFF2 faltantes.
- Evidencia: DISEÑO_UI.md.
- Resultado: fuentes presentes o fallbacks documentados.
- Archivos: src/styles, public/fonts.
- Riesgo: bajo (visual).
- Orden: 7. Autorización: sí (añadir assets).

**P2-2 Consistencia de bordes/tokens**
- Problema: valores inline mezclados.
- Evidencia: inspección.
- Resultado: uso exclusivo de --r-1/--r-2.
- Archivos: componentes varios.
- Riesgo: bajo.
- Orden: 8.

**P2-3 Accesibilidad WCAG AA**
- Problema: no probado con lectores de pantalla.
- Resultado: auditoría con herramientas + correcciones.
- Riesgo: medio.
- Orden: 9.

**P2-4 Modo proyector verificación**
- Problema: no verificado en hardware real.
- Orden: 10.

### P3 — Mantenimiento
**P3-1 Consolidar TRACE_LIMITS**
- Problema: duplicado TS/Python.
- Evidencia: limits.ts, tracer.py.
- Resultado: fuente única + script de sincronización.
- Archivos: src/domain/limits.ts, src/python/tracer.py, scripts/.
- Riesgo: medio (sincronización).
- Pruebas: unitarias de límites, ejecución Python.
- Orden: 11.

**P3-2 Código obsoleto (LEGACY_EXERCISE_IDS, diagnosis)**
- Problema: posible código muerto.
- Resultado: inventario verificado antes de eliminar.
- Riesgo: alto si se elimina sin verificar.
- Orden: 12. Autorización: sí.

**P3-3 Normalización duplicada**
- Resultado: consolidar lógica idéntica.
- Orden: 13.

**P3-4 Demo Tour comportamientos**
- Resultado: flujos completos sin fugas.
- Orden: 14.

## 13. Dependencias entre tareas

- P0-1 independiente.
- P1-1/P1-2 antes de P0-2 (documentación coherente).
- P1-3 (CSP) depende de inventario de recursos (P2 no).
- P3-1 (TRACE_LIMITS) independiente pero afecta ejecución; hacer antes de cambios de sandbox.
- P2-1/P2-2 independientes.

## 14. Criterios de aceptación

- Cada corrección con pruebas (unitarias Vitest + E2E Playwright cuando aplique).
- `npm run typecheck`, `npm test -- --run`, `npm run build` limpios.
- Documentación versionada a 0.8.0.
- Sin regresiones en recorrido PACT (predicción→análisis→contraste→transferencia→resumen).
- Verificación visual en viewports 390/820/1024/1280/1366/1920.

## 15. Riesgos para XXIX CNPyPE 2027

- Pyodide ~30s primera carga; conexión inestable.
- Equipos modestos: timeouts 15s.
- Proyector: modo presentación no verificado en hardware real.
- Documentación desactualizada (0.7.0) frente a demo 0.8.0.
- Mi Progreso roto si se demuestra.
- Laboratorio libre inesperado para jurado que esperaba solo PACT.
- CSP ausente en entornos restrictivos (posible fallo de carga).

## 16. Decisiones que requieren autorización del autor

- Reparar vs retirar Mi Progreso.
- Avisos UX sobre Laboratorio libre.
- Cualquier política CSP real.
- Añadir assets (fuentes WOFF2).
- Eliminar código obsoleto.
- Cambios de sandbox (iframe, backend).
- Modificación de dependencias.

## 17. Elementos que no deben modificarse

- Sistema de tokens "Cinta de registro" (etapas 3-6) — establecido estratégicamente.
- Navegación superior (topnav) — decisión establecida.
- Tema claro por defecto — decisión establecida.
- Copy centralizado.
- Recorrido PACT y patrones (range-exclusive, accumulator).
- Estructura de lecciones y ejercicios (EXERCISES whitelist).
- Pruebas existentes (no debilitarlas).

---

## Control de integridad

- `git status --short`: solo los dos informes untracked + este nuevo documento.
- `git diff --stat`: vacío (sin cambios al producto).
- No se modificó ningún archivo del producto. Único archivo nuevo: `docs/auditoria/PLAN_MAESTRO_CORRECCIONES_TRAZA.md`.
- No se hizo commit.
- Conclusiones no verificables marcadas como NO VERIFICADO.
