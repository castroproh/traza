# Matriz de Cumplimiento DGETI — TRAZA 0.9.1

> **Vigencia:** corte histórico del 2026-11-20. No citar 197/17 ni los estados «VERIFICADO» como
> validación del árbol actual. Esta matriz es el registro interno de los requisitos declarados; no
> sustituye una rúbrica oficial DGETI. Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

Versión: 0.9.1-consolidada
Fecha: 2026-11-20
Proyecto: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
Concurso: XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027
Categoría: Alumno
Modalidad: Prototipo de desarrollo de software
Plantel: CBTIS 224, Culiacán, Sinaloa

---

## Leyenda de estados (según misión 0.9.1)

| Estado | Significado |
|--------|-------------|
| **VERIFICADO** | Existe evidencia documental o técnica comprobable y reproducible. |
| **REPORTADO** | Existe un resultado registrado, pero no ha sido reproducido o validado independientemente. |
| **PENDIENTE** | Falta producir, revisar o completar una actividad; depende de acción interna. |
| **BLOQUEADO** | Depende de una institución, autoridad, tercero o autorización externa. |

---

## Matriz de los 17 requisitos DGETI

| # | Requisito DGETI | Evidencia disponible | Documento en expediente | Estado | Pendiente concreto | Responsable / Instancia | Acción necesaria |
|---|-----------------|---------------------|------------------------|--------|-------------------|-------------------------|------------------|
| 1 | **Introducción** | README.md, ARQUITECTURA.md, ESTADO_DEL_PROYECTO.md, package.json | `01_INTRODUCCION.md` | **VERIFICADO** | — | — | Revisar redacción final |
| 2 | **Planteamiento del problema** | Documentación técnica, búsqueda bibliográfica preliminar | `02_PLANTEAMIENTO_PROBLEMA.md` | **REPORTADO** | Estudios externos específicos sobre dificultades en bachillerato tecnológico mexicano; contraste con contexto local | Docentes CBTIS 224, literatura educativa | Completar búsqueda bibliográfica y contrastar con contexto local |
| 3 | **Justificación** | 6 dimensiones identificadas en documentación técnica | `03_JUSTIFICACION.md` | **REPORTADO** | Datos institucionales de matrícula, tasas de reprobación en programación | Coordinación CBTIS 224, DGETI | Solicitar datos al plantel |
| 4 | **Hipótesis** | 11 hipótesis diagnósticas implementadas en código; 1 hipótesis de investigación propuesta | `04_HIPOTESIS.md` | **VERIFICADO** (diagnósticas) / **PENDIENTE** (investigación) | Hipótesis de investigación requiere refinamiento metodológico con asesor | Asesor metodológico | Revisar y operacionalizar con asesor |
| 5 | **Objetivo general y específicos** | 1 objetivo general + 6 específicos con indicadores medibles | `05_OBJETIVOS.md` | **VERIFICADO** | Verificar medibilidad de OE5 y OE6 (requieren actores externos) | Asesor metodológico | Confirmar indicadores con asesor |
| 6 | **Tipo de investigación / Metodología** | 6 componentes metodológicos documentados con actividades y límites | `06_METODOLOGIA.md` | **REPORTADO** | Definición precisa del alcance de "investigación tecnológica" según DGETI 2027 | Convocatoria oficial DGETI 2027, asesor metodológico | Confirmar con convocatoria oficial |
| 7 | **Marco teórico** | 6 ejes temáticos estructurados, 42 referencias candidatas identificadas | `07_MARCO_TEORICO.md` | **PENDIENTE** | Verificación de DOI/URL/acceso de las 42 referencias; formato APA 7 consistente; ≥3 refs verificadas por eje | Bases de datos académicas (Scopus, Web of Science, Redalyc, Dialnet), asesor metodológico, biblioteca institucional | Búsqueda sistemática y verificación de cada fuente |
| 8 | **Desarrollo e implementación** | Código fuente completo, arquitectura documentada, 197 pruebas unitarias, 17 E2E, simulador con 3 experimentos | `08_DESARROLLO_IMPLEMENTACION.md` | **VERIFICADO** | Cronología detallada con fechas comprobables de Git | Historial Git, autores | Extraer fechas de commits relevantes |
| 9 | **Propuesta de valor** | 12 aportaciones cualitativas; resultados simulador canónico (740 sesiones, resolución 91.62%, exactitud 76.47%*, FP 0%*) | `09_PROPUESTA_VALOR.md` | **VERIFICADO** (técnico/cualitativo) / **REPORTADO** (cuantitativo simulado) | Validación pedagógica externa (revisión docente + piloto) | Docentes revisores, participantes piloto | Ejecutar revisión docente y piloto |
| 10 | **Estudio de viabilidad** | Checklist técnico 15 ítems, análisis operativo/educativo/institucional | `10_VIABILIDAD.md` | **REPORTADO** | Confirmación de infraestructura CBTIS 224 (equipos, navegadores, red, COOP/COEP) | Jefatura de informática CBTIS 224 | Enviar lista de comprobación y obtener respuesta |
| 11 | **Factibilidad técnica y financiera** | Recursos OSS identificados ($0 software), rangos de costos estimados $40,900–89,800 MXN | `11_FACTIBILIDAD_COSTOS.md` | **REPORTADO** (técnico) / **PENDIENTE** (financiero) | Cotizaciones formales: impresión, traslados concurso, registro INDAUTOR, alojamiento | Administración CBTIS 224, proveedores | Solicitar cotizaciones formales |
| 12 | **Impacto** | Análisis cualitativo estructurado (social, tecnológico, ecológico, sustentabilidad) | `12_IMPACTO.md` | **REPORTADO** | Métricas reales de consumo energético, papel, huella de carbono; validación de beneficios declarados | Mediciones propias o literatura | Indicar como estimación donde no hay datos; no presentar como medido |
| 13 | **Propiedad intelectual** | 7 activos identificados, 5 preguntas de titularidad, análisis 5 licencias, recomendación Apache-2.0 | `13_PROPIEDAD_INTELECTUAL.md` | **PENDIENTE** | Definición de titularidad (estudiante, asesores, plantel, menores), cesiones, registro INDAUTOR | Asesor jurídico, plantel, padres/tutores | Reunión con plantel para definir titularidad y estrategia |
| 14 | **Análisis de resultados** | 197 unitarias + 17 E2E (0 fallos), typecheck limpio, build OK, 0 vulns, 3 experimentos simulador | `14_ANALISIS_RESULTADOS.md` | **VERIFICADO** (técnico/simulación) / **PENDIENTE** (educativos reales) | Resultados de revisión docente, piloto real, pretest/postest, usabilidad | Docentes revisores, participantes piloto | Ejecutar revisión docente y piloto |
| 15 | **Conclusiones provisionales** | 7 técnicas (C1–C7), 5 de diseño (D1–D5), 6 limitaciones (L1–L6), 5 validaciones pendientes (V1–V5) | `15_CONCLUSIONES_PROVISIONALES.md` | **VERIFICADO** | Actualización tras revisión docente y piloto | Autor + Asesor metodológico | Actualizar tras hitos externos |
| 16 | **Referencias bibliográficas** | 42 referencias candidatas en formato APA 7, separadas de documentación técnica | `16_REFERENCIAS_APA7.md` | **PENDIENTE** | Verificación individual de DOI/URL/acceso de las 42 referencias | Búsqueda académica sistemática, biblioteca institucional | Completar y verificar cada entrada (ver CONTROL_BIBLIOGRAFICO) |
| 17 | **Anexos** | Inventario 20 materiales (A1–A20), 8 scripts generación, 24 capturas, 8 diagramas, 10 fragmentos código | `17_ANEXOS.md` | **PENDIENTE** | Generación de capturas, diagramas, manuales, manuales de usuario/instalación/técnico | Autor | Generar desde app actual |

---

## Documentos de soporte (no numerados en los 17 requisitos)

| Documento | Estado | Observaciones |
|-----------|--------|---------------|
| `EXPEDIENTE_TRAZA_DGETI.md` (integrador 0.9.1) | **VERIFICADO** | Integra los 17 documentos con referencias cruzadas |
| `PROTOCOLO_PILOTO.md` | **PENDIENTE** | Requiere aprobación ética y autorización institucional; no iniciado reclutamiento |
| `GUIA_REVISION_DOCENTE.md` | **PENDIENTE** | Preparada para distribución; requiere revisores reales y firmas |
| `MATRIZ_PENDIENTES.md` | **VERIFICADO** | Consolidada en esta matriz y documento aparte actualizado |
| `CONTROL_BIBLIOGRAFICO_0.9.1.md` | **VERIFICADO** | Tabla individual de las 42 referencias con estado de verificación |
| `MATRIZ_PENDIENTES_0.9.1.md` | **VERIFICADO** | Priorizada por dependencia y urgencia |
| `SOLICITUD_DOCUMENTACION_DGETI.md` | **VERIFICADO** | Modelo de solicitud formal para convocatoria y rúbrica |
| `SOLICITUD_REVISION_INSTITUCIONAL.md` | **VERIFICADO** | Modelo de solicitud para revisiones internas |
| `CONTROL_DE_CAMBIOS_0.9.1.md` | **VERIFICADO** | Registro de correcciones 0.9.0 → 0.9.1 |
| `README_EXPEDIENTE_0.9.1.md` | **VERIFICADO** | Guía de navegación del expediente |

---

## Requisitos que dependen de confirmación institucional (CBTIS 224 / DGETI) — BLOQUEADOS

| ID | Requisito | Acción concreta | Responsable |
|----|-----------|-----------------|-------------|
| **P01** | Convocatoria y rúbrica oficial DGETI 2027 | Solicitar documento oficial a coordinación DGETI del plantel | Autor + Plantel |
| **P02** | Infraestructura CBTIS 224 (equipos, navegadores, red, COOP/COEP) | Enviar lista de comprobación técnica y obtener respuesta firmada | Jefatura Informática CBTIS 224 |
| **P03** | Autorizaciones éticas (comité, consentimientos padres/tutores, asentimiento menores) | Presentar protocolo a comité ética institucional; gestionar formularios | Autor + Comité Ética + Plantel |
| **P04** | Titularidad PI (autor, obra en comisión, menores, coautoría asesores, INDAUTOR) | Reunión formal con dirección, asesores, jurídico; acta de decisiones | Plantel + Asesor jurídico + Padres/tutores |
| **P05** | Cotizaciones formales (impresión, traslados, INDAUTOR, alojamiento) | Solicitar a administración y proveedores; anexar al expediente | Administración CBTIS 224 |
| **P06** | Docentes revisores (nombres, firmas, fechas) | Convocar revisión formal; recopilar matrices firmadas | Autor + Docentes CBTIS 224 |
| **P07** | Participantes piloto (criterios, n=20–30, consentimientos) | Ejecutar protocolo tras autorizaciones; recopilar consentimientos/assentimientos | Docente responsable + Padres/tutores |

---

## Próximos hitos críticos (ruta crítica)

| Hito | Fecha objetivo | Dependencia | Estado |
|------|----------------|-------------|--------|
| 1. Obtener convocatoria y rúbrica DGETI 2027 oficial | Inmediata | Coordinación DGETI plantel | **BLOQUEADO (P01)** |
| 2. Reunión titularidad PI (estudiante, asesores, dirección, jurídico) | Semana 1 | Plantel | **BLOQUEADO (P04)** |
| 3. Completar marco teórico con referencias verificadas | Semana 3 | Búsqueda académica + asesor | **PENDIENTE** |
| 4. Presentar protocolo piloto a comité ética | Semana 4 | P03, P05 | **BLOQUEADO (P03)** |
| 5. Convocar y ejecutar revisión docente (4 patrones) | Semana 5–6 | Docentes disponibles | **PENDIENTE (P06)** |
| 6. Obtener autorizaciones éticas + consentimientos | Semana 7–9 | Comité ética + Plantel + Padres | **BLOQUEADO (P03)** |
| 7. Ejecutar piloto exploratorio | Semana 10–11 | Autorizaciones + participantes | **BLOQUEADO (P03, P07)** |
| 8. Analizar piloto + actualizar expediente | Semana 12–13 | Piloto completado | **PENDIENTE** |
| 9. Registrar INDAUTOR (software + marca) | Semana 3–6 | Titularidad definida (P04) | **BLOQUEADO (P04)** |
| 10. Generar anexos (capturas, diagramas, manuales) | Semana 12–14 | App versión piloto | **PENDIENTE** |
| 11. Unir expediente integrador final (PDF/DOCX) | Semana 15 | Todos los anteriores | **PENDIENTE** |
| 12. Entrega concurso DGETI 2027 | Según convocatoria | Plantel | **BLOQUEADO (P01)** |

---

## Nota sobre honestidad metodológica

Esta matriz refleja el estado real al 2026-11-20 tras la auditoría de la misión 0.9.1. **No se marca ningún requisito como "VERIFICADO" solo por existir un archivo**; cada uno debe contener información suficiente, verificable y pertinente con evidencia comprobable. Los estados "REPORTADO", "PENDIENTE" y "BLOQUEADO" son la representación honesta de un proyecto en desarrollo que aún no ha completado su validación pedagógica externa ni su estudio piloto con estudiantes reales, y que depende de decisiones institucionales para varios requisitos críticos.
