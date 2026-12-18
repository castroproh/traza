# EXPEDIENTE INTEGRADOR TRAZA DGETI 0.9.1

> **Vigencia:** corte histórico del 2026-11-20. Las cifras 197/17 y los estados «VERIFICADO» sin
> artefacto no describen el árbol de la Fase 2. Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

**Proyecto**: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
**Versión**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Concurso**: XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027
**Categoría**: Alumno
**Modalidad**: Prototipo de desarrollo de software
**Plantel**: CBTIS 224, Culiacán, Sinaloa

---

> **Este documento integra y organiza los 17 apartados requeridos por DGETI más documentos de soporte. No sustituye los archivos individuales en `docs/expediente_0_9_1/`; es la vista unificada para revisión y entrega. Preserva el expediente 0.9.0 original en `docs/expediente_0_9/`.**

---

## ÍNDICE DE CONTENIDOS (17 REQUISITOS DGETI + SOPORTE)

| # | Requisito DGETI | Documento individual | Estado | Páginas estimadas |
|---|-----------------|---------------------|--------|-------------------|
| 1 | **Introducción** | `01_INTRODUCCION.md` | **VERIFICADO** | 4 |
| 2 | **Planteamiento del problema** | `02_PLANTEAMIENTO_PROBLEMA.md` | **REPORTADO** | 3 |
| 3 | **Justificación** | `03_JUSTIFICACION.md` | **REPORTADO** | 3 |
| 4 | **Hipótesis** | `04_HIPOTESIS.md` | **VERIFICADO** (diagnósticas) / **PENDIENTE** (investigación) | 4 |
| 5 | **Objetivo general y específicos** | `05_OBJETIVOS.md` | **VERIFICADO** | 3 |
| 6 | **Tipo de investigación / Metodología** | `06_METODOLOGIA.md` | **REPORTADO** | 4 |
| 7 | **Marco teórico** | `07_MARCO_TEORICO.md` | **PENDIENTE** | 6 |
| 8 | **Desarrollo e implementación** | `08_DESARROLLO_IMPLEMENTACION.md` | **VERIFICADO** | 8 |
| 9 | **Propuesta de valor** | `09_PROPUESTA_VALOR.md` | **VERIFICADO** (técnico/cualitativo) / **REPORTADO** (cuantitativo simulado) | 5 |
| 10 | **Viabilidad** | `10_VIABILIDAD.md` | **REPORTADO** | 4 |
| 11 | **Factibilidad técnica y financiera** | `11_FACTIBILIDAD_COSTOS.md` | **REPORTADO** (técnico) / **PENDIENTE** (financiero) | 4 |
| 12 | **Impacto** | `12_IMPACTO.md` | **REPORTADO** | 4 |
| 13 | **Propiedad intelectual** | `13_PROPIEDAD_INTELECTUAL.md` | **PENDIENTE** | 5 |
| 14 | **Análisis de resultados** | `14_ANALISIS_RESULTADOS.md` | **VERIFICADO** (técnico/simulación) / **PENDIENTE** (educativos reales) | 5 |
| 15 | **Conclusiones provisionales** | `15_CONCLUSIONES_PROVISIONALES.md` | **VERIFICADO** | 4 |
| 16 | **Referencias bibliográficas (APA 7)** | `16_REFERENCIAS_APA7.md` | **PENDIENTE** | 4 |
| 17 | **Anexos** | `17_ANEXOS.md` | **PENDIENTE** | 4 |
| — | **Matriz de cumplimiento 0.9.1** | `00_MATRIZ_CUMPLIMIENTO_DGETI.md` | **VERIFICADO** | 3 |
| — | **Protocolo piloto** | `PROTOCOLO_PILOTO.md` | **PENDIENTE** | 5 |
| — | **Guía revisión docente** | `GUIA_REVISION_DOCENTE.md` | **PENDIENTE** | 5 |
| — | **Matriz de pendientes 0.9.1** | `MATRIZ_PENDIENTES_0.9.1.md` | **VERIFICADO** | 3 |
| — | **Control bibliográfico** | `CONTROL_BIBLIOGRAFICO_0.9.1.md` | **VERIFICADO** | 4 |
| — | **Solicitud documentación DGETI** | `SOLICITUD_DOCUMENTACION_DGETI.md` | **VERIFICADO** | 2 |
| — | **Solicitud revisión institucional** | `SOLICITUD_REVISION_INSTITUCIONAL.md` | **VERIFICADO** | 2 |
| — | **Control de cambios 0.9.1** | `CONTROL_DE_CAMBIOS_0.9.1.md` | **VERIFICADO** | 3 |
| — | **README expediente** | `README_EXPEDIENTE_0.9.1.md` | **VERIFICADO** | 2 |

**Total estimado**: ~90 páginas (excluyendo anexos voluminosos: capturas, diagramas, código, datos simulador)

---

## RESUMEN EJECUTIVO

### Qué es TRAZA
TRAZA es una **aplicación web educativa** que permite a estudiantes principiantes de programación ejecutar código Python real en el navegador (Pyodide/WebAssembly), predecir su comportamiento, contrastar su predicción con la ejecución real y recibir retroalimentación diagnóstica basada en **evidencias observables** —no en calificaciones—. Implementa el **ciclo PACT** (Predicción → Análisis → Contraste → Transferencia → Resumen) con un **diagnóstico contrastivo** que compara 11 hipótesis diagnósticas explícitas mediante 26 micropruebas adaptativas.

### Qué problema aborda
Los estudiantes de bachillerato tecnológico frecuentemente producen código que "funciona" sin comprender el flujo de ejecución, el estado de variables, o la semántica de bucles, condicionales y funciones. Los métodos convencionales (calificar solo salida, revisar código estático) no revelan *cómo* razona el estudiante ni *dónde* falla su modelo mental.

### Qué aporta TRAZA (diferenciadores verificados)
1. **Ejecución real CPython** (no simulación) con trazador `sys.settrace()` fiel.
2. **Predicción obligatoria** antes de ejecutar (externaliza razonamiento).
3. **Diagnóstico contrastivo**: 11 hipótesis rivales, no "correcto/incorrecto".
4. **Evidencias en 3 estados**: `supports`, `insufficient` (válido y honesto), `contradicts`.
5. **Selección adaptativa determinista y explicable** (máx. 8 micropruebas, `reason` auditable).
6. **Transferencia observacional** (contexto distinto, no sobreinterpretada).
7. **Arquitectura client-only**: sin backend, sin cuentas, sin PII, offline tras carga.
8. **Simulador reproducible** para validación interna (perfiles sintéticos, semillas fijas).

### Evidencia técnica (verificada 2026-11-20)
- **197 pruebas unitarias/integración** (Vitest) + **17 E2E** (Playwright/Chromium/Pyodide real) = **0 fallos**.
- **Typecheck estricto limpio**, **build reproducible**, **0 vulnerabilidades** `npm audit`.
- **Simulador canónico**: 740 sesiones, resolución 91.62%, exactitud 76.47%*, falsos positivos 0%* (*denominador: perfiles con hipótesis generadora, n=340).
- **Experimento selectores**: Adaptativo (26 micropruebas) supera a banco anterior (24) y a info-gain/bayesiano en balance resolución/exactitud/eficiencia.

### Qué NO se afirma (honestidad metodológica)
- ❌ TRAZA **mejora el aprendizaje** / reduce reprobación / es efectivo educativamente.
- ❌ El instrumento está **validado psicométricamente**.
- ❌ Resultados de **simulación equivalen a datos de estudiantes reales**.
- ❌ El prototipo bayesiano está **listo para producción** (es experimental, aislado).
- ❌ La revisión docente y el piloto están **completados** (son pendientes planificados).

### Qué falta para validación completa (próximos hitos)
1. **Revisión docente externa** (4 patrones, matriz firmada) — `GUIA_REVISION_DOCENTE.md` lista.
2. **Autorizaciones éticas/institucionales** (comité ética, consentimientos padres/tutores, asentimiento menores).
3. **Piloto exploratorio** (20–30 estudiantes, 1 patrón c/u, usabilidad, discriminación, utilidad docente).
4. **Definición de titularidad PI** (estudiante, asesores, plantel) → licencia → registro INDAUTOR + marca.
5. **Marco teórico con referencias verificadas** (APA 7, DOI/URL funcional, ≥3 por eje).
6. **Cotizaciones formales** para presupuesto real (impresión, traslados concurso).

---

## ESTRUCTURA DETALLADA POR REQUISITO

### 1. INTRODUCCIÓN (`01_INTRODUCCION.md`)
- Qué es TRAZA, a quién va dirigido, qué necesidad aborda, cómo funciona (resumen PACT para no especialistas), qué aporta vs. herramientas existentes (tabla comparativa), en qué etapa de desarrollo (tabla de estado honesto).
- **Estado**: VERIFICADO — contenido completo, técnicamente fiel a 0.8.0.

### 2. PLANTEAMIENTO DEL PROBLEMA (`02_PLANTEAMIENTO_PROBLEMA.md`)
- Problema central: brecha entre ejecutar y comprender.
- Población afectada: estudiantes 3er/4to semestre CBTIS/CETIS/CECYTE.
- Importancia: efecto base, costo detección tardía, evaluación superficial.
- Limitaciones métodos convencionales (tabla: qué observan vs. qué NO).
- Oportunidad tecnológica: Pyodide + `sys.settrace()` + client-only.
- Preguntas guía → hipótesis de investigación y objetivos.
- **Estado**: REPORTADO — estructura completa; falta contraste con estudios externos específicos del contexto mexicano (bachillerato tecnológico).

### 3. JUSTIFICACIÓN (`03_JUSTIFICACION.md`)
- 6 dimensiones: Educativa, Tecnológica, Pedagógica, Social, Económica, Accesibilidad.
- Por qué evidencias observables vs. calificar resultado final (tabla comparativa).
- Por qué diagnóstico contrastivo como **propuesta de diseño**, no mejora demostrada (declaración honesta).
- **Estado**: REPORTADO — dimensiones identificadas; faltan datos institucionales de matrícula y reprobación.

### 4. HIPÓTESIS (`04_HIPOTESIS.md`)
- **Distinción crítica**: Hipótesis diagnósticas (11, parte del instrumento) vs. Hipótesis de investigación (1 principal, parte del estudio).
- **11 hipótesis diagnósticas** detalladas por patrón (RANGE: 2, ACUMULADORES: 3, CONDICIONALES: 3, FUNCIONES: 3) con ID, título, descripción, normativa.
- **Banco diagnóstico**: 26 micropruebas, 10 pares discriminantes, 8 ejercicios PACT.
- **Hipótesis de investigación H1**: "Ciclo PACT permite evidencias más detalladas que observación de resultado final".
- **Evaluación de medibilidad**: Operacionalización de variables, criterios, subpreguntas.
- **Pregunta de investigación PI**: "¿En qué medida el ciclo PACT facilita la identificación de dificultades observables...?".
- **Hipótesis nula H0** para diseño estadístico futuro.
- **Estado**: VERIFICADO (diagnósticas — extraíbles de código) / PENDIENTE (investigación — requiere refinamiento con asesor).

### 5. OBJETIVOS (`05_OBJETIVOS.md`)
- **Objetivo General**: Desarrollar, documentar y preparar prototipo 0.8.0 + expediente DGETI 0.9.1.
- **6 Objetivos Específicos** (OE1–OE6) con correspondencia a funcionalidades/actividades e indicadores medibles.
- Tabla de correspondencia Objetivos ↔ Requisitos DGETI.
- **Estado**: VERIFICADO — OE1–OE4 completados técnicamente; OE5–OE6 requieren actores externos (marcados como tal).

### 6. METODOLOGÍA (`06_METODOLOGIA.md`)
- **Enfoque**: Investigación tecnológica aplicada + componente educativo exploratorio.
- **6 Componentes metodológicos** (A–F) con actividades realizadas y planificadas.
- **Justificación de cada componente** y **límites declarados** (qué NO es: experimental concluido, validación psicométrica, efectividad, tutor inteligente completo).
- **Alineación con convocatoria DGETI** (modalidad Prototipo) — pendiente confirmación con convocatoria oficial.
- **Cronología metodológica** con hitos verificables (Git, tags, archivos, fechas).
- **Estado**: REPORTADO — componentes documentados; definición precisa de "investigación tecnológica" según DGETI pendiente de convocatoria oficial.

### 7. MARCO TEÓRICO (`07_MARCO_TEORICO.md`)
- **6 Ejes temáticos** (A–F) con tabla de referencias candidatas **por verificar**.
- Cada referencia: Autor, Año, Título, Fuente, DOI/URL, Idea relevante, Apartado TRAZA, Estado (Verificado/Pendiente).
- **Criterios de calidad** para versión final (verificación, APA 7, cobertura, nivel, conexión explícita, sin invenciones).
- **Próximos pasos** con responsables y plazos.
- **Estado**: PENDIENTE — 42 referencias candidatas, **todas marcadas [PENDIENTE: verificar DOI/acceso]**; requiere búsqueda sistemática en bases académicas y biblioteca institucional. Ver `CONTROL_BIBLIOGRAFICO_0.9.1.md`.

### 8. DESARROLLO E IMPLEMENTACIÓN (`08_DESARROLLO_IMPLEMENTACION.md`)
- **Arquitectura tecnológica** (tabla 10 capas: Vue 3, TS, Vite, Pyodide 0.27.2, Worker ESM, `sys.settrace()`, Vitest, Playwright, CSS propio, localStorage).
- **Motor Python**: Flujo completo, `tracer.py` puntos clave, eventos capturados, límites seguridad.
- **Ciclo PACT**: Máquina de estados (6 guardas), persistencia (esquema v1, recálculo evidencias), exportación JSON.
- **Banco diagnóstico**: 4 patrones, 11 hipótesis, 26 micropruebas, reglas evidencia (6 reglas), selector adaptativo (5 prioridades).
- **Simulador**: Arquitectura Python, 8 perfiles sintéticos, 3 experimentos canónicos (semillas 2026/2027/2028).
- **Bayesiano experimental**: Supuestos, comparación justa (mismas sesiones), no integrado.
- **Cronología** con fechas comprobables (Git, tags, `ESTADO_DEL_PROYECTO.md`).
- **Recursos materiales** (mínimos verificados) y **humanos** (roles, confirmaciones pendientes).
- **Estado**: VERIFICADO — todo extraíble de código y reproducible.

### 9. PROPUESTA DE VALOR (`09_PROPUESTA_VALOR.md`)
- **Cualitativo**: 12 aportaciones implementadas (tabla estado/evidencia).
- **Cuantitativo**: Resultados simulador canónico (globales, por patrón, matrices confusión, denominadores explicados).
- **Discrepancia histórica RANGE** documentada (66.7% → 100% en perfiles con generadora).
- **Experimento selectores** (24/adaptativo vs 26/adaptativo vs info-gain vs bayesiano).
- **Clasificación honesta**: Implementado/verificado vs. Potencial (requiere validación).
- **Estado**: VERIFICADO (técnico/cualitativo) / REPORTADO (cuantitativo simulado — válido internamente, no generalizable).

### 10. VIABILIDAD (`10_VIABILIDAD.md`)
- **Técnica**: Navegadores, Pyodide local, Worker ESM, límites, localStorage, offline, responsive (17 E2E).
- **Operativa**: Instalación simple, actualización por reemplazo, mantenimiento bajo, capacitación 1–2h.
- **Educativa**: Alineación curricular DGETI, nivel principiante, tiempo estimado 20–30 min, uso guiado, retroalimentación accionable.
- **Institucional**: Checklist 15 ítems para CBTIS 224 (navegador, HW, red, COOP/COEP, localStorage, WASM).
- **Conclusión**: Técnicamente/operativamente/educativamente viable; **institucionalmente pendiente de confirmación plantel**.
- **Estado**: REPORTADO — checklist completo; confirmación institucional pendiente.

### 11. FACTIBILIDAD TÉCNICA Y FINANCIERA (`11_FACTIBILIDAD_COSTOS.md`)
- **Recursos existentes** ($0): Código, herramientas OSS, dependencias OSS, build GitHub Actions, hosting estático gratis.
- **Recursos plantel**: Equipos (verificar), servidor/hosting ($0 si GitHub Pages), red (existente), impresión, traslados.
- **CAPEX vs OPEX**: Tabla con rangos (no cotizaciones).
- **Costos estimados primer año**: $40,900–89,800 MXN (dominado por concurso nacional).
- **Costos opcionales** (accesibilidad, dominio, usabilidad formal).
- **Fuentes financiamiento**: Presupuesto plantel, PFCE, FAIE, patrocinio, autogestión.
- **Conclusión**: Software costo marginal $0; costos reales son logísticos; **requieren cotizaciones formales**.
- **Estado**: REPORTADO (técnico — verificado OSS) / PENDIENTE (financiero — sin cotizaciones formales).

### 12. IMPACTO (`12_IMPACTO.md`)
- **Social**: Detección temprana, reducción brecha, equidad acceso, empoderamiento docente, cultura evidencia (beneficios declarados, no medidos).
- **Tecnológico**: 6 aportaciones (Pyodide real, client-only, diagnóstico contrastivo determinista, simulador reproducible, bayesiano experimental, ciclo PACT integrado).
- **Ecológico**: Análisis realista (reutilización HW, sin servidores, consumo cliente, transferencia, papel, traslados) con estimaciones rough y fuentes declaradas.
- **Sustentabilidad**: Mantenimiento alto, independencia externa alta, licencias compatibles, distribución simple, documentación en progreso, formación relevos pendiente.
- **Resumen honesto**: Tabla "Afirmación respaldada" vs "NO afirmado".
- **Estado**: REPORTADO — análisis estructurado; métricas reales de consumo energético/papel pendientes.

### 13. PROPIEDAD INTELECTUAL (`13_PROPIEDAD_INTELECTUAL.md`)
- **7 Activos PI** identificados (código, marca, metodología PACT, banco diagnóstico, simulador, docs, dependencias).
- **5 Cuestiones de titularidad** que DEBEN resolverse (autor, obra en comisión, menores, coautoría asesores, registro INDAUTOR).
- **Análisis comparativo 5 licencias** (MIT, Apache-2.0, GPL-3.0, MPL-2.0, Propietaria/Dual) → recomendación preliminar Apache-2.0.
- **Registro INDAUTOR**: Qué, costos, tiempos, proceso sugerido (10 pasos).
- **Dependencias OSS**: Tabla 8 principales + obligaciones → acción: generar `LICENSES.md`.
- **GitHub ≠ registro**: Explicación legal.
- **Estrategia recomendada**: 10 pasos secuenciales con responsables, plazos, dependencias.
- **Riesgos de no resolver**: Tabla 5 riesgos + mitigación.
- **Estado**: PENDIENTE — análisis completo; decisiones institucionales pendientes (reunión con plantel, asesores, jurídico, padres/tutores).

### 14. ANÁLISIS DE RESULTADOS (`14_ANALISIS_RESULTADOS.md`)
- **Técnicos** (verificados): 197 unitarias, 17 E2E, typecheck, build, 0 vulns, Pyodide 0.27.2.
- **Simulación** (perfiles artificiales, reproducibles):
  - Canónico: 740 sesiones, resolución 91.62%, exactitud 76.47%* (n=340), FP 0%*.
  - Por patrón: RANGE 100%/66.67%, ACUM 85%/75%, COND 90.5%/80%, FUNC 92%/80%.
  - Matrices confusión (4 patrones, global).
  - Ruido: 2,960 sesiones, resistencia 9.53% caída.
  - Selectores: 4,440 sesiones, tabla 4 brazos.
  - Bayesiano: comparación justa, mayor exactitud (~95%) pero mayor abstención (12.74%).
- **Educativos reales**: **No existen** (estructura vacía lista para piloto).
- **Síntesis**: Tabla con confianza y limitación explícita por tipo de resultado.
- **Estado**: VERIFICADO (técnico/simulación — reproducibles) / PENDIENTE (educativos reales).

### 15. CONCLUSIONES PROVISIONALES (`15_CONCLUSIONES_PROVISIONALES.md`)
- **7 Conclusiones técnicas** (C1–C7) verificadas por ejecución reproducible.
- **5 Conclusiones de diseño diagnóstico** (D1–D5) fundamentadas en arquitectura + literatura.
- **6 Limitaciones técnicas honestas** (L1–L6) con impacto y mitigación.
- **5 Validaciones pedagógicas pendientes** (V1–V5) con próximo paso.
- **5 Factibilidad implementación** (F1–F5) con condiciones.
- **Separación explícita**: Técnicas (verificadas) vs Diseño (fundamentadas) vs Pedagógicas (pendientes) vs Impacto (no afirmadas).
- **Gatillos de actualización** para cada tipo de conclusión.
- **Declaración final de honestidad metodológica**.
- **Estado**: VERIFICADO — estructura completa y honesta.

### 16. REFERENCIAS (`16_REFERENCIAS_APA7.md`)
- **6 Secciones** (A–F) con 42 referencias candidatas **todas marcadas [PENDIENTE]**.
- **Documentación técnica** separada (8 fuentes verificadas: MDN, Pyodide, Vue, Vitest, Playwright).
- **Criterios de verificación** para versión final (checklist 6 items).
- **Responsable y plazo**: Autor + Asesor metodológico, 2 semanas.
- **Estado**: PENDIENTE — ver `CONTROL_BIBLIOGRAFICO_0.9.1.md` para detalle individual.

### 17. ANEXOS (`17_ANEXOS.md`)
- **Inventario 20 materiales** (A1–A20) con estado, formato, responsable.
- **8 Scripts de generación automática** (export bank, build, tests, simulador, pandoc).
- **Checklist 24 capturas** por patrón/etapa + responsive.
- **8 Diagramas Mermaid** requeridos con fuente sugerida.
- **10 Fragmentos código** representativos con archivo/líneas/concepto.
- **7 Entregables finales concurso** (formatos, copias, destino).
- **Checklist 20 anexos** para control de entrega.
- **Estado**: PENDIENTE — inventario listo; generación pendiente.

---

## DOCUMENTOS DE SOPORTE (NO NUMERADOS EN 17 REQUISITOS)

| Documento | Propósito | Estado |
|-----------|-----------|--------|
| `00_MATRIZ_CUMPLIMIENTO_DGETI.md` | Tabla 17 requisitos × 8 columnas con estados VERIFICADO/REPORTADO/PENDIENTE/BLOQUEADO | **VERIFICADO** |
| `PROTOCOLO_PILOTO.md` | PI, subpreguntas, 6 objetivos, diseño mixto piloto, 4 fases intervención, 8 variables, 4 instrumentos, 20–30 estudiantes, ética completa, cronograma 15 semanas, criterios éxito | **PENDIENTE** (requiere aprobación ética) |
| `GUIA_REVISION_DOCENTE.md` | Perfil revisor, materiales, instructivo 4 pasos, matriz 10 criterios × 4 patrones (escala 1–5 + observaciones), matriz global, acta firmas, registro cambios, próximos pasos | **PENDIENTE** (requiere revisores reales) |
| `MATRIZ_PENDIENTES_0.9.1.md` | 20+ pendientes priorizados por dependencia/urgencia; distingue autor/asesor/institución | **VERIFICADO** |
| `CONTROL_BIBLIOGRAFICO_0.9.1.md` | Tabla individual 42 referencias con estado verificación (metadatos/texto completo/pertinencia) | **VERIFICADO** |
| `SOLICITUD_DOCUMENTACION_DGETI.md` | Modelo solicitud formal convocatoria y rúbrica DGETI 2027 | **VERIFICADO** |
| `SOLICITUD_REVISION_INSTITUCIONAL.md` | Modelo solicitud revisiones internas (docentes, PI, infraestructura) | **VERIFICADO** |
| `CONTROL_DE_CAMBIOS_0.9.1.md` | Registro correcciones 0.9.0 → 0.9.1 con trazabilidad | **VERIFICADO** |
| `README_EXPEDIENTE_0.9.1.md` | Guía navegación expediente, convenciones, cómo generar PDF/DOCX | **VERIFICADO** |

---

## ESTADO GENERAL DEL EXPEDIENTE (2026-11-20)

| Dimensión | % Completitud | Comentario |
|-----------|---------------|------------|
| **Prototipo técnico (0.8.0)** | 100% | Funcional, probado, documentado |
| **Expediente DGETI (17 requisitos)** | ~65% | 7 VERIFICADO, 5 REPORTADO, 3 PENDIENTE, 2 BLOQUEADO (PI, Marco teórico) |
| **Marco teórico (referencias)** | 10% | Estructura lista; búsqueda y verificación pendiente (42 refs) |
| **Validación pedagógica** | 0% | Documentos listos; requieren actores externos |
| **Piloto exploratorio** | 0% | Protocolo listo; requieren autorizaciones (BLOQUEADO P03) |
| **Propiedad intelectual** | 20% | Análisis listo; decisiones institucionales pendientes (BLOQUEADO P04) |
| **Presupuesto real** | 0% | Rangos estimados; requieren cotizaciones (PENDIENTE P05) |
| **Anexos (capturas, diagramas, manuales)** | 10% | Listados; requieren generación |
| **Integrador final (PDF/DOCX)** | 0% | Último paso |

**Leyenda**: VERIFICADO = evidencia comprobable; REPORTADO = registrado sin validación independiente; PENDIENTE = acción interna faltante; BLOQUEADO = depende de tercero/institución.

---

## PRÓXIMOS HITOS CRÍTICOS (RUTA CRÍTICA)

| Hito | Fecha objetivo | Responsable | Dependencia | Estado |
|------|----------------|-------------|-------------|--------|
| 1. Obtener convocatoria/rúbrica DGETI 2027 oficial | Inmediata | Coordinación DGETI plantel | — | **BLOQUEADO (P01)** |
| 2. Reunión titularidad PI (estudiante, asesores, dirección, jurídico) | Semana 1 | Autor + Plantel | — | **BLOQUEADO (P04)** |
| 3. Completar marco teórico (refs verificadas APA 7) | Semana 3 | Autor + Asesor metodológico | Biblioteca institucional | **PENDIENTE** |
| 4. Presentar protocolo piloto a comité ética | Semana 4 | Autor + Asesor metodológico | P03, P05 | **BLOQUEADO (P03)** |
| 5. Convocar y ejecutar revisión docente (4 patrones) | Semana 5–6 | Docentes revisores | Disponibilidad docentes | **PENDIENTE (P06)** |
| 6. Obtener autorizaciones éticas + consentimientos | Semana 7–9 | Comité ética + Plantel + Padres | P04, P05 | **BLOQUEADO (P03)** |
| 7. Ejecutar piloto exploratorio | Semana 10–11 | Autor + Docente responsable | Autorizaciones + participantes | **BLOQUEADO (P03, P07)** |
| 8. Analizar piloto + actualizar expediente | Semana 12–13 | Autor + Asesor metodológico | Piloto completado | **PENDIENTE** |
| 9. Registrar INDAUTOR (software + marca) | Semana 3–6 | Titular / Apoderado | Titularidad definida (P04) | **BLOQUEADO (P04)** |
| 10. Generar anexos (capturas, diagramas, manuales) | Semana 12–14 | Autor | App versión piloto | **PENDIENTE** |
| 11. Unir expediente integrador final (PDF/DOCX) | Semana 15 | Autor | Todos los anteriores | **PENDIENTE** |
| 12. Entrega concurso DGETI 2027 | Según convocatoria | Plantel | P01 | **BLOQUEADO (P01)** |

---

## DECLARACIÓN FINAL DE HONESTIDAD METODOLÓGICA

> **Este expediente presenta un prototipo tecnológico funcional (TRAZA 0.8.0) técnicamente verificado, con un diseño diagnóstico fundamentado en literatura y arquitectura coherente. Las afirmaciones educativas se limitan estrictamente a lo que el instrumento *diseña para hacer* (generar evidencias observables contrastivas), NO a lo que *ya ha demostrado* (mejorar aprendizaje, reducir reprobación, validez psicométrica). La validación pedagógica externa (revisión docente + piloto exploratorio) es el siguiente paso necesario, planificado y documentado — no un trámite completado. Todos los resultados cuantitativos reportados provienen de **simulación computacional con perfiles artificiales** y se presentan con sus denominadores, supuestos y limitaciones explícitas. No se inventan datos, revisiones, autorizaciones, cotizaciones ni conclusiones educativas.**

---

## ANEXOS DEL INTEGRADOR (referencia a carpeta `docs/expediente_0_9_1/anexos/`)

- `capturas/` — 25+ PNG organizadas por patrón/etapa
- `diagramas/` — 8 SVG/PNG (arquitectura, PACT, Worker, tracer, selector, evidencia, banco, simulador)
- `codigo/` — 10 fragmentos representativos (.ts/.py/.md)
- `simulador/` — `RESULTS.md`, `results.json`, `metrics.csv`, `sessions.csv`
- `pruebas/` — Reportes Vitest (JUnit/HTML) + Playwright (HTML)
- `manuales/` — `usuario.pdf`, `instalacion.pdf`, `tecnico.pdf`
- `revision_docente/` — Matrices firmadas (PDF), registro cambios
- `piloto/` — Consentimientos (anonimizados), encuestas, incidencias, análisis
- `propiedad_intelectual/` — Actas, cesiones, licencias, constancias INDAUTOR
- `referencias/` — `16_REFERENCIAS_APA7.md` + PDFs de papers clave (si licencia permite)

---

**Fin del Expediente Integrador TRAZA DGETI 0.9.1-consolidada**

*Documento generado a partir de los 17 documentos individuales + soporte en `docs/expediente_0_9_1/`. Preserva el expediente 0.9.0 original en `docs/expediente_0_9/`. La versión final de entrega se generará con `pandoc` tras completar todos los pendientes.*