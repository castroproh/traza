# REVISIÓN FINAL DEL PLAN MAESTRO DE TRAZA

**Fecha:** 2026-12-01
**Commit de referencia:** `43c8520`
**Rama:** `mejoras-cnpype`
**HEAD:** `43c85209db97e07130f162564997ca719fec3555`
**Estado Git:** solo archivos untracked (informes + plan + este documento). Sin cambios al producto.

---

## 1. Errores encontrados en el plan maestro

1. **Mi Progreso mal diagnosticado.** El plan P0-1 afirma que `traza2-progress` "nunca persiste" y que la vista está rota. En realidad, el commit `e7c70ae` ("Progreso: sustituir 'tiempo total estimado' por sesión PACT real") ya eliminó la lectura de `traza2-progress.totalTime` (clave que nunca se escribía) y la sustituyó por la sesión PACT persistida en `traza:pact-session` (vía `usePact`). La vista actual lee `traza2-progress` solo para una lista opcional de lecciones completadas (`completedLessons`), que efectivamente nadie escribe → esa sub-función siempre estará vacía. Pero la vista NO está rota: muestra progreso PACT real (patrón, etapa, %). El informe original confundió "una clave antigua sin uso" con "persistencia rota".

2. **Inconsistencia de gravedad de seguridad.** El informe integral clasificaba el Worker como CRÍTICO y sin CSP como ALTO. El plan P0-2/P1-3 los bajaba a "documental/UX de riesgo bajo". Ambas posturas son exageradas en sentidos opuestos. Resolución en §3.

3. **TRACE_LIMITS propuesto como P3-1 sin considerar restricción previa.** El plan proponía consolidar `TRACE_LIMITS` entre TS y Python (modificando `src/python/tracer.py`). Existe restricción previa que prohíbe tocar `src/python/tracer.py`, `src/engine/` y `TRACE_LIMITS`. La tarea debe marcarse BLOQUEADA. No se debe rodear con generación automática que modifique el motor protegido.

4. **Métricas sin fuente verificable.** "Pyodide ~30s", "107 módulos", "181.60 kB CSS", "737ms build" provienen del informe integral sin reproducción documentada. Clasificar como NO VERIFICADO hasta medir.

## 2. Hallazgos confirmados

- **B-2 Documentación 0.7.0 vs 0.8.0**: confirmado (`package.json` 0.8.0; README/ARQUITECTURA 0.7.0).
- **K-1 README niega Laboratorio libre**: confirmado.
- **G-2 Sin CSP en index.html**: confirmado (no hay meta CSP).
- **F-1 Worker no sandbox**: confirmado por diseño (documentado en SEGURIDAD.md/tracer.py).
- **N-1 TRACE_LIMITS duplicados**: confirmado (limits.ts + tracer.py).
- **Navegación topnav, no sidebar**: confirmado (desactualizado en informe).
- **Tema claro por defecto**: confirmado (tokens.css sobrescribe).
- **PACT persistence real**: `traza:pact-session` (y `:v1` en pactStorage) con save/load validado por schema. Implementada.

## 3. Reclasificación de seguridad

Distinguir:
- **Limitaciones inherentes de arquitectura (no vulnerabilidades):** Pyodide en Worker no es sandbox. Es una limitación documentada y aceptada por diseño. No es un defecto que "corregir" sin rediseño mayor.
- **Riesgos para el estudiante (bajo):** código del estudiante se ejecuta con builtins reducidos y límites; impacto acotado al navegador del estudiante. No compromete datos personales (no hay cuentas).
- **Riesgos para el origen de la aplicación (bajo-medio):** sin CSP, XSS teórico requeriría inyección de código en la app; el input del estudiante va a Pyodide, no al DOM. Escape del Worker es el escenario relevante pero requiere explotación activa.
- **Riesgos que requieren modelo de amenazas específico:** sandbox real (iframe+CSP, backend aislado) es una decisión de producto, no una corrección.

**Conclusión:** F-1 y G-2 NO son vulnerabilidades críticas sin escenario justificado. Son limitaciones arquitectónicas documentadas + mejoras deseables. Recomendación: documentar amenazas y evaluar, no tratar como bloqueante de demo.

## 4. Tareas bloqueadas por restricciones

- **P3-1 Consolidar TRACE_LIMITS**: BLOQUEADA. Requiere autorización explícita para tocar `src/python/tracer.py`/`src/engine/`/`TRACE_LIMITS`. No se debe rodear con generación automática que termine modificando el motor protegido.
- **P0-2 Avisos UX sobre Laboratorio libre**: requiere autorización (cambio UX).
- **P1-3 CSP real**: requiere autorización (cualquier política).
- **P2-1 Fuentes WOFF2**: requiere autorización (añadir assets).

## 5. Tareas listas para autorizar (bajo riesgo, sin tocar motor)

- **P1-1 Actualizar documentación a 0.8.0** (README, ARQUITECTURA, ESTADO_DEL_PROYECTO).
- **P1-2 README reconoce Laboratorio libre.**
- **P1-4 Robustecer persistencia de sesión** (usePact loadPactSession) — solo TS, sin tocar motor.
- **P2-2 Consistencia de bordes/tokens** (componentes).
- **P2-3 Accesibilidad WCAG AA** (auditoría + correcciones CSS).
- **P2-4 Verificación modo proyector** (pruebas manuales).
- **P3-2 Inventario código obsoleto** (solo análisis, no eliminación).
- **P3-3 Normalización duplicada** (análisis).
- **P3-4 Demo Tour** (correcciones de flujo, sin motor).

## 6. Decisiones que corresponden al autor

- Reparar vs retirar `completedLessons` (clave `traza2-progress`) — actualmente siempre vacía; decidir si implementar escritura o eliminar la sub-función.
- Avisos UX en Laboratorio libre.
- Política CSP (y si se aplica).
- Añadir assets de fuentes.
- Eliminar código obsoleto (requiere verificación previa).
- Rediseño de sandbox.
- Modificación de dependencias.

## 7. Funcionalidades distinguidas (Mi Progreso)

- **Historial permanente de aprendizaje:** NO implementado (no hay tracking de lecciones completadas persistido).
- **Progreso de sesión PACT:** IMPLEMENTADO (patrón, etapa, %, snapshots).
- **Estado recuperable al recargar:** IMPLEMENTADO (`traza:pact-session` con validación de schema).
- **Estadísticas que no existen:** "tiempo total estimado" eliminado en e7c70ae.

**Conclusión:** Mi Progreso no está roto; muestra progreso PACT real. Solo la sub-tarjeta "lecciones completadas" (basada en `traza2-progress`, clave sin escritura) siempre muestra 0. Reclasificar de P0 a P2 (calidad) o decisión de producto.

## 8. Métricas

Todas las cifras de rendimiento (Pyodide ~30s, 107 módulos, 181.60 kB CSS, 737ms build, viewports) provienen del informe integral sin reproducción documentada en este entorno → clasificar como **NO VERIFICADO** hasta medir con herramientas (Lighthouse, build output, network tab).

## 9. Verificación de integridad

- Rama: `mejoras-cnpype`, HEAD `43c8520`. Sin cambios al producto.
- `git diff --stat`: vacío.
- Archivos nuevos: los tres documentos de auditoría + este.
- No se modificó código, estilos, pruebas, ni se hizo commit/push.
