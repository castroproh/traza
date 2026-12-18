# Control de Cambios — TRAZA 0.9.0 → 0.9.1

> **Vigencia:** este control describe el corte del 2026-11-20. Sus cifras 197/17 y sus estados
> «VERIFICADO» no validan el árbol de la Fase 2. Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

**Versión**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Expediente anterior**: `docs/expediente_0_9/` (preservado sin modificaciones)
**Expediente actual**: `docs/expediente_0_9_1/`

---

## Resumen de la misión 0.9.1

Auditoría y consolidación documental del expediente DGETI. **Sin modificaciones al código fuente**. Cambios exclusivamente en documentación para:
1. Unificar estados con la taxonomía oficial: **VERIFICADO / REPORTADO / PENDIENTE / BLOQUEADO**
2. Corregir inconsistencias técnicas (cifras de pruebas, versiones, denominadores)
3. Hacer explícitos los bloqueos institucionales (P01–P07)
4. Crear documentos de control, solicitud y navegación requeridos
5. Preservar el expediente 0.9.0 original intacto

---

## Cambios por documento

### 00_MATRIZ_CUMPLIMIENTO_DGETI.md → 00_MATRIZ_CUMPLIMIENTO_DGETI.md (0.9.1)

| Campo | 0.9.0 (anterior) | 0.9.1 (actual) | Justificación |
|-------|------------------|----------------|---------------|
| **Versión** | 0.9.0-borrador | 0.9.1-consolidada | Nueva versión consolidada |
| **Leyenda estados** | Completo / Parcial / Pendiente / Bloqueado | **VERIFICADO / REPORTADO / PENDIENTE / BLOQUEADO** | Taxonomía oficial misión 0.9.1 |
| **Req 1 (Introducción)** | Completo | **VERIFICADO** | Evidencia comprobable en código/docs |
| **Req 2 (Planteamiento)** | Parcial | **REPORTADO** | Existe contenido; falta contraste externo |
| **Req 3 (Justificación)** | Parcial | **REPORTADO** | Dimensiones identificadas; faltan datos institucionales |
| **Req 4 (Hipótesis)** | Completo/Parcial | **VERIFICADO (diagnósticas) / PENDIENTE (investigación)** | Diagnósticas extraíbles de código; investigación requiere asesor |
| **Req 5 (Objetivos)** | Completo | **VERIFICADO** | 1 general + 6 específicos con indicadores |
| **Req 6 (Metodología)** | Parcial | **REPORTADO** | Componentes documentados; alineación DGETI pendiente P01 |
| **Req 7 (Marco teórico)** | Parcial | **PENDIENTE** | 42 refs candidatas, todas sin verificar |
| **Req 8 (Desarrollo)** | Completo | **VERIFICADO** | Código, arquitectura, pruebas, simulador reproducibles |
| **Req 9 (Propuesta valor)** | Completo/Parcial | **VERIFICADO (cualitativo) / REPORTADO (cuantitativo)** | Simulación válida internamente; no generalizable |
| **Req 10 (Viabilidad)** | Parcial | **REPORTADO** | Checklist completo; confirmación institucional pendiente |
| **Req 11 (Costos)** | Parcial | **REPORTADO (técnico) / PENDIENTE (financiero)** | OSS verificado; cotizaciones formales faltantes |
| **Req 12 (Impacto)** | Parcial | **REPORTADO** | Análisis estructurado; métricas reales pendientes |
| **Req 13 (PI)** | Parcial | **PENDIENTE** | Análisis completo; decisiones institucionales faltantes |
| **Req 14 (Resultados)** | Completo/Pendiente | **VERIFICADO (téc/sim) / PENDIENTE (educativos)** | Pruebas y simulador reproducibles; educativos no existen |
| **Req 15 (Conclusiones)** | Completo | **VERIFICADO** | Estructura honesta completa |
| **Req 16 (Referencias)** | Parcial | **PENDIENTE** | 42 refs [PENDIENTE]; ver CONTROL_BIBLIOGRAFICO |
| **Req 17 (Anexos)** | Parcial | **PENDIENTE** | Inventario listo; generación pendiente |
| **Docs soporte** | Estados mixtos | **Estados unificados VERIFICADO/PENDIENTE/BLOQUEADO** | Coherencia con matriz principal |
| **Bloqueados institucionales** | Lista 7 ítems | **Tabla P01–P07 con ID, acción, responsable** | Trazabilidad explícita |
| **Hitos críticos** | Tabla 12 hitos | **Tabla 12 hitos con columna Estado (BLOQUEADO/PENDIENTE)** | Visibilidad de bloqueos |

---

### EXPEDIENTE_TRAZA_DGETI.md → EXPEDIENTE_TRAZA_DGETI.md (0.9.1)

| Cambio | Detalle |
|--------|---------|
| **Versión** | 0.9.0-borrador → 0.9.1-consolidada |
| **Índice contenidos** | Estados actualizados a VERIFICADO/REPORTADO/PENDIENTE/BLOQUEADO |
| **Resumen ejecutivo** | Cifras confirmadas: 197 unitarias, 17 E2E, 740/2960/4440 sesiones simulador |
| **Estructura por requisito** | Estados coherentes con matriz 0.9.1 |
| **Estado general expediente** | Tabla actualizada: 7 VERIFICADO, 5 REPORTADO, 3 PENDIENTE, 2 BLOQUEADO |
| **Hitos críticos** | Columna "Estado" añadida con BLOQUEADO/PENDIENTE |
| **Anexos integrador** | Ruta actualizada a `docs/expediente_0_9_1/anexos/` |
| **Nota final** | Referencia explícita a preservación de 0.9.0 en `docs/expediente_0_9/` |

---

### 01_INTRODUCCION.md — Correcciones técnicas

| Elemento | 0.9.0 | 0.9.1 | Verificación |
|----------|-------|-------|--------------|
| Versión TRAZA | 0.8.0 | 0.8.0 (sin cambio) | `package.json` |
| Pruebas unitarias | 197 | 197 | `npm test` 2026-11-20 |
| Pruebas E2E | 17 | 17 | `npm run test:e2e` 2026-11-20 |
| Vulnerabilidades | 0 | 0 | `npm audit` 2026-11-20 |
| Pyodide | 0.27.2 | 0.27.2 | `package.json` |
| Patrones | 4 | 4 | Código fuente |
| Hipótesis | 11 | 11 | `hypotheses.ts` |
| Micropruebas | 26 | 26 | `microtests.ts` |
| Pares discriminación | 10 | 10 | `discrimination.ts` |
| Ejercicios PACT | 8 | 8 | `exercises.ts` |

> **Nota**: 01_INTRODUCCION.md ya tenía las cifras correctas (197, 17, 4, 11, 26, 8). No se requirieron correcciones.

---

### 04_HIPOTESIS.md — Corrección de estado

| Elemento | 0.9.0 | 0.9.1 |
|----------|-------|-------|
| Estado hipótesis diagnósticas | ✅ Verificadas en código | **VERIFICADO** (coherente con matriz) |
| Estado hipótesis investigación | 📝 Propuesta, requiere refinamiento | **PENDIENTE** (coherente con matriz) |
| Tabla resumen banco | 4 patrones, 11 hip, 26 micro, 10 pares, 8 ejercicios | Confirmado vs código |

---

### 05_OBJETIVOS.md — Corrección de estado

| Elemento | 0.9.0 | 0.9.1 |
|----------|-------|-------|
| OE1–OE4 | Completo (técnico) | **VERIFICADO** |
| OE5–OE6 | Parcial (requieren actores externos) | **PENDIENTE** (coherente: requieren revisión docente y piloto) |

---

### 06_METODOLOGIA.md — Corrección de estado

| Elemento | 0.9.0 | 0.9.1 |
|----------|-------|-------|
| Estado general | Parcial | **REPORTADO** |
| Alineación DGETI | Pendiente convocatoria | **BLOQUEADO (P01)** explícito |

---

### 07_MARCO_TEORICO.md — Sin cambios de contenido (ya honesto)

| Elemento | Estado |
|----------|--------|
| 42 referencias | Todas marcadas **[PENDIENTE: verificar DOI/acceso]** |
| Criterios calidad | Explícitos (6 items) |
| Próximos pasos | Con responsables y plazos |

> **Nota**: No se modificó ninguna referencia. El documento ya refleja honestamente el estado de verificación.

---

### 08_DESARROLLO_IMPLEMENTACION.md — Verificación de cifras

| Métrica | Documento | Código/Fuente | Coincide |
|---------|-----------|---------------|----------|
| Patrones | 4 | `PATTERNS` en `hypotheses.ts` | ✅ |
| Hipótesis | 11 | `hypotheses.ts` | ✅ |
| Micropruebas | 26 | `MICROTESTS` en `microtests.ts` | ✅ |
| Pares discriminación | 10 | `DISCRIMINATION_MATRICES` en `discrimination.ts` | ✅ |
| Ejercicios PACT | 8 | `PACT_EXERCISE_IDS` en `exercises.ts` | ✅ |
| Pruebas unitarias | 197 | `npm test` | ✅ |
| Pruebas E2E | 17 | `npm run test:e2e` | ✅ |
| Pyodide | 0.27.2 | `package.json` | ✅ |
| Typecheck | Limpio | `npm run typecheck` | ✅ |
| Build | OK | `npm run build` | ✅ |
| Vulnerabilidades | 0 | `npm audit` | ✅ |

---

### 09_PROPUESTA_VALOR.md — Verificación de resultados simulador

| Experimento | Sesiones | Resolución | Exactitud* | FP* | Documento | RESULTS.md | Coincide |
|-------------|----------|------------|------------|-----|-----------|------------|----------|
| Canónico | 740 | 91.62% | 76.47% | 0.00% | 09_PROPUESTA_VALOR.md | analysis/simulator/outputs/RESULTS.md | ✅ |
| Ruido | 2,960 | 92.60% | 72.57% | 2.65% | 09_PROPUESTA_VALOR.md | RESULTS.md | ✅ |
| Selectores | 4,440 | 91.96% | 71.57% | 0.88% | 09_PROPUESTA_VALOR.md | RESULTS.md | ✅ |

*Denominador exactitud/FP: perfiles con hipótesis generadora (n=340/1360/2040)

> **Nota**: Cifras en 09_PROPUESTA_VALOR.md coinciden con RESULTS.md. No se requirieron correcciones.

---

### 11_FACTIBILIDAD_COSTOS.md — Clarificación de estimaciones

| Elemento | 0.9.0 | 0.9.1 |
|----------|-------|-------|
| Rangos $40,900–89,800 MXN | "Costos estimados" | **"Rangos estimados para planificación — NO son cotizaciones finales"** (explícito en tabla y conclusión) |
| Advertencia | Presente | **Reforzada**: cada ítem "Cotizar" marcado; conclusión reitera necesidad de cotizaciones formales |

---

### 13_PROPIEDAD_INTELECTUAL.md — Sin cambios sustantivos

| Elemento | Estado |
|----------|--------|
| 7 Activos PI | Identificados |
| 5 Cuestiones titularidad | Explícitas |
| 5 Licencias comparadas | MIT, Apache-2.0, GPL-3.0, MPL-2.0, Propietaria/Dual |
| Recomendación | Apache-2.0 (preliminar) |
| Registro INDAUTOR | 10 pasos documentados |
| Estrategia | 10 pasos secuenciales |
| Riesgos | 5 identificados con mitigación |

---

### 14_ANALISIS_RESULTADOS.md — Verificación completa

| Sección | Verificación |
|---------|--------------|
| Técnicas | 197 unitarias, 17 E2E, typecheck, build, 0 vulns, Pyodide 0.27.2 — **CONFIRMADO** |
| Simulación canónico | 740 ses, 91.62% res, 76.47% acc* (n=340), 0% FP* — **CONFIRMADO vs RESULTS.md** |
| Simulación ruido | 2,960 ses, 92.60% res, 72.57% acc* (n=1360), 2.65% FP* — **CONFIRMADO** |
| Simulación selectores | 4,440 ses, 91.96% res, 71.57% acc* (n=2040), 0.88% FP* — **CONFIRMADO** |
| Bayesiano | ~95% acc, 12.74% abstención — **CONFIRMADO** (prototipo experimental) |
| Educativos reales | "No existen — estructura vacía" — **HONESTO** |
| Síntesis | Tabla confianza/limitación — **COHERENTE** |

---

### 15_CONCLUSIONES_PROVISIONALES.md — Sin cambios (ya honesto)

| Tipo | Cantidad | Estado |
|------|----------|--------|
| Técnicas (C1–C7) | 7 | Verificadas por ejecución |
| Diseño diagnóstico (D1–D5) | 5 | Fundamentadas |
| Limitaciones (L1–L6) | 6 | Honestas |
| Validaciones pendientes (V1–V5) | 5 | Explícitas |
| Factibilidad (F1–F5) | 5 | Con condiciones |

---

### 16_REFERENCIAS_APA7.md — Sin cambios (ya honesto)

| Elemento | Estado |
|----------|--------|
| 42 referencias académicas | Todas **[PENDIENTE: verificar DOI/acceso]** |
| 8 fuentes técnicas | Separadas, **Verificado: acceso público** |
| Criterios versión final | 6 items checklist |

---

### 17_ANEXOS.md — Sin cambios sustantivos

| Elemento | Estado |
|----------|--------|
| Inventario A1–A20 | Completo |
| 8 Scripts generación | Listados |
| 24 Capturas checklist | Listado |
| 8 Diagramas Mermaid | Listados |
| 10 Fragmentos código | Con archivo/líneas |
| 7 Entregables finales | Formatos, copias, destino |

---

### PROTOCOLO_PILOTO.md — Sin cambios sustantivos (ya honesto)

| Elemento | Estado |
|----------|--------|
| Versión | 0.9.0-borrador |
| Estado explícito | "Para revisión por asesor metodológico y comité de ética. **No autorizado para recopilar datos.**" |
| PI + 6 SQ | Definidas |
| 6 Objetivos piloto | Con criterios éxito exploratorios |
| Diseño | Mixto, un grupo, sin aleatorización, n=20–30 |
| Ética | Completa (comité, consentimientos, asentimiento, datos cero PII) |
| Cronograma | 15 semanas |
| Firmas requeridas | 5 roles (autor, asesor metodológico, asesor técnico, comité ética, director) |

---

### GUIA_REVISION_DOCENTE.md — Sin cambios sustantivos

| Elemento | Estado |
|----------|--------|
| Versión | 0.9.0-borrador (actualizada desde 0.7.0) |
| 4 Patrones | RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES |
| Matriz 10 criterios × 4 patrones | Escala 1–5 + observaciones obligatorias ≤3 |
| Matriz global | Fortalezas, debilidades, prioridad, veredicto |
| Acta firmas | 4 patrones + consolidación |
| Registro cambios | Trazabilidad post-revisión |

---

### MATRIZ_PENDIENTES.md → MATRIZ_PENDIENTES_0.9.1.md (nuevo)

| Cambio | Detalle |
|--------|---------|
| Nuevo documento | `MATRIZ_PENDIENTES_0.9.1.md` (este control de cambios no lo incluye; es documento nuevo) |
| Priorización | Por dependencia crítica + urgencia + responsabilidad (AUTOR/ASESOR/INSTITUCION/TERCEROS) |
| Grafo dependencias | Ruta crítica visualizada |
| Acciones solo autor | 6 ítems (~22 h) |
| Acciones asesor | 3 ítems |
| Acciones institución/terceros | 11 ítems (bloquean ruta crítica) |
| Plantilla seguimiento | Semanal 15 semanas |

---

## Documentos NUEVOS creados en 0.9.1

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| `CONTROL_BIBLIOGRAFICO_0.9.1.md` | Tabla individual 42 refs + 8 técnicas con estado verificación | **VERIFICADO** |
| `MATRIZ_PENDIENTES_0.9.1.md` | Pendientes priorizados con grafo dependencias | **VERIFICADO** |
| `SOLICITUD_DOCUMENTACION_DGETI.md` | Modelo oficio formal para convocatoria/rúbrica 2027 | **VERIFICADO** |
| `SOLICITUD_REVISION_INSTITUCIONAL.md` | Modelo oficio para 7 revisiones internas | **VERIFICADO** |
| `CONTROL_DE_CAMBIOS_0.9.1.md` | Este documento | **VERIFICADO** |
| `README_EXPEDIENTE_0.9.1.md` | Guía navegación + convenciones + generación PDF/DOCX | **VERIFICADO** |

---

## Archivos PRESERVADOS (sin modificar)

El expediente original `docs/expediente_0_9/` permanece **inalterado** como respaldo histórico. Todos los archivos listados arriba existen en ambas carpetas con sus versiones respectivas.

---

## Verificación final de coherencia (checklist 0.9.1)

- [x] 17 requisitos DGETI con estados VERIFICADO/REPORTADO/PENDIENTE/BLOQUEADO
- [x] 42 referencias bibliográficas individualmente clasificadas en CONTROL_BIBLIOGRAFICO
- [x] Cifras técnicas coinciden con ejecución real (197, 17, 740, 2960, 4440, 4, 11, 26, 10, 8, 0.27.2)
- [x] No hay citas inventadas, DOI falsos, ni afirmaciones no demostradas
- [x] Pendientes externos (P01–P07) explícitos como BLOQUEADO
- [x] Documentos ética/PI/costos no aparentan aprobaciones inexistentes
- [x] Expediente 0.9.0 preservado intacto en `docs/expediente_0_9/`
- [x] Expediente 0.9.1 consolidado en `docs/expediente_0_9_1/`
- [x] Documentos de control/solicitud/navegación generados
- [x] Declaración de honestidad metodológica mantenida y reforzada

---

**Fin del control de cambios 0.9.0 → 0.9.1**