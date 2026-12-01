# Matriz de Cumplimiento DGETI — TRAZA 0.9.0

Versión: 0.9.0-borrador
Fecha: 2026-11-20
Proyecto: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
Concurso: XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027
Categoría: Alumno
Modalidad: Prototipo de desarrollo de software
Plantel: CBTIS 224, Culiacán, Sinaloa

---

## Leyenda de estados

| Estado | Significado |
|--------|-------------|
| **Completo** | Contiene información suficiente, verificable y pertinente para el requisito. |
| **Parcial** | Existe contenido pero faltan secciones, evidencia o revisión. |
| **Pendiente** | No se ha iniciado o requiere información externa no disponible. |
| **Bloqueado** | Requiere documentación, autorización o decisión institucional que no se puede resolver en esta misión. |

---

## Matriz de los 17 requisitos DGETI

| # | Requisito DGETI | Evidencia disponible | Documento en expediente | Estado | Información faltante | Responsable / Fuente necesaria | Próxima acción |
|---|-----------------|---------------------|------------------------|--------|---------------------|-------------------------------|----------------|
| 1 | **Introducción** | README.md, ARQUITECTURA.md, ESTADO_DEL_PROYECTO.md | `01_INTRODUCCION.md` | Completo | — | — | Revisar redacción final |
| 2 | **Planteamiento del problema** | Investigación bibliográfica preliminar, documentación técnica | `02_PLANTEAMIENTO_PROBLEMA.md` | Parcial | Estudios externos específicos sobre dificultades en bachillerato tecnológico mexicano | Docentes CBTIS 224, literatura educativa | Completar búsqueda bibliográfica y contrastar con contexto local |
| 3 | **Justificación** | Dimensiones identificadas en documentación técnica | `03_JUSTIFICACION.md` | Parcial | Datos institucionales de matrícula, tasas de reprobación en programación | Coordinación CBTIS 224, DGETI | Solicitar datos al plantel |
| 4 | **Hipótesis** | 11 hipótesis diagnósticas implementadas; 1 hipótesis de investigación propuesta | `04_HIPOTESIS.md` | Completo (diagnósticas) / Parcial (investigación) | Hipótesis de investigación requiere refinamiento metodológico | Asesor metodológico | Revisar con asesor |
| 5 | **Objetivo general y específicos** | Funcionalidades implementadas y documentadas | `05_OBJETIVOS.md` | Completo | — | — | Verificar medibilidad |
| 6 | **Tipo de investigación** | Clasificación de actividades realizadas | `06_METODOLOGIA.md` | Parcial | Definición precisa del alcance de "investigación tecnológica" según DGETI | Convocatoria oficial DGETI 2027, asesor metodológico | Confirmar con convocatoria oficial |
| 7 | **Marco teórico** | Ejes identificados, búsqueda iniciada | `07_MARCO_TEORICO.md` | Parcial | Referencias verificadas con DOI/URL, revisión por pares confirmada | Bases de datos académicas (Scopus, Web of Science, Redalyc, Dialnet), asesor metodológico | Completar búsqueda y verificación de cada fuente |
| 8 | **Desarrollo e implementación** | Código fuente, arquitectura, pruebas, simulador | `08_DESARROLLO_IMPLEMENTACION.md` | Completo | Cronología detallada con fechas comprobables de Git | Historial Git, autores | Extraer fechas de commits relevantes |
| 9 | **Propuesta de valor** | Resultados del simulador, características técnicas | `09_PROPUESTA_VALOR.md` | Completo (técnico/cualitativo) / Parcial (cuantitativo verificado) | Verificación independiente de números del simulador | Ejecución reproducible del simulador | Ejecutar simulador y confirmar cifras |
| 10 | **Estudio de viabilidad** | Análisis técnico de requisitos | `10_VIABILIDAD.md` | Parcial | Confirmación de infraestructura del CBTIS 224 (equipos, navegadores, red) | Jefatura de informática CBTIS 224 | Enviar lista de comprobación al plantel |
| 11 | **Factibilidad técnica y financiera** | Herramientas de código abierto identificadas | `11_FACTIBILIDAD_COSTOS.md` | Parcial | Cotizaciones reales (equipos, impresión, traslados, alojamiento si aplica) | Administración CBTIS 224, proveedores | Solicitar cotizaciones |
| 12 | **Impacto** | Análisis cualitativo estructurado | `12_IMPACTO.md` | Parcial | Métricas reales de consumo energético, papel, etc. | Mediciones propias o literatura | Indicar como estimación donde no hay datos |
| 13 | **Propiedad intelectual** | Código en GitHub, dependencias OSS | `13_PROPIEDAD_INTELECTUAL.md` | Parcial | Definición de titularidad (estudiante, asesores, plantel), registro INDAUTOR | Asesor jurídico, plantel, padres/tutores | Reunión con plantel para definir titularidad |
| 14 | **Análisis de resultados** | Pruebas técnicas (197 unitarias, 17 E2E), simulador (3 experimentos) | `14_ANALISIS_RESULTADOS.md` | Completo (técnico/simulación) / Pendiente (educativos reales) | Resultados de revisión docente y piloto real | Docentes revisores, participantes piloto | Ejecutar revisión docente y piloto |
| 15 | **Conclusiones provisionales** | Estado documentado | `15_CONCLUSIONES_PROVISIONALES.md` | Completo | — | — | Actualizar tras revisión y piloto |
| 16 | **Referencias bibliográficas** | Lista de temas, formato APA 7 definido | `16_REFERENCIAS_APA7.md` | Parcial | Referencias completas verificadas con DOI/URL | Búsqueda académica sistemática | Completar y verificar cada entrada |
| 17 | **Anexos** | Inventario identificado | `17_ANEXOS.md` | Parcial | Capturas de pantalla versión actual, diagramas actualizados, manuales | Generación desde la app actual | Generar capturas y diagramas |

---

## Documentos de soporte (no numerados en los 17 requisitos)

| Documento | Estado | Observaciones |
|-----------|--------|---------------|
| `EXPEDIENTE_TRAZA_DGETI.md` (integrador) | Pendiente | Unir los 17 documentos tras completarlos |
| `PROTOCOLO_PILOTO.md` | Parcial | Requiere aprobación ética y autorización institucional |
| `GUIA_REVISION_DOCENTE.md` | Parcial | Basado en REVISION_DOCENTE.md 0.7.0; requiere actualización a 4 patrones |
| `MATRIZ_PENDIENTES.md` | Completo | Consolidado en esta matriz y documento aparte |

---

## Requisitos que dependen de confirmación institucional (CBTIS 224 / DGETI)

1. **Rúbrica oficial de evaluación DGETI 2027** — No se ha localizado el documento oficial completo; la tabla comparativa proporcionada por el usuario puede no reflejar la versión final. *Acción: Solicitar convocatoria y rúbrica oficiales a la coordinación DGETI del plantel.*

2. **Infraestructura del CBTIS 224** — Número y especificaciones de computadoras, versiones de navegador, conectividad real. *Acción: Enviar lista de comprobación técnica al plantel.*

3. **Autorizaciones éticas** — Comité de ética, consentimiento padres/tutores, asentimiento menores. *Acción: Gestionar ante plantel y, si procede, comité de ética institucional.*

4. **Titularidad de propiedad intelectual** — Quién es autor (estudiante, asesores), derechos del plantel, registro INDAUTOR. *Acción: Reunión con dirección y asesores.*

5. **Costos reales** — Cotizaciones de impresión, traslados, materiales, alojamiento web si se requiere. *Acción: Solicitar a administración del plantel.*

6. **Docentes revisores** — Nombres, firmas, fechas de revisión real. *Acción: Convocar revisión formal.*

7. **Participantes piloto** — Criterios de inclusión, tamaño muestral justificado, consentimientos. *Acción: Diseñar protocolo y obtener autorizaciones.*

---

## Próximos hitos críticos

| Hito | Fecha objetivo | Dependencia |
|------|----------------|-------------|
| Obtener convocatoria y rúbrica DGETI 2027 oficial | Inmediata | Coordinación DGETI plantel |
| Completar marco teórico con referencias verificadas | 2 semanas | Búsqueda académica + asesor |
| Revisión docente de los 4 patrones | 3 semanas | Convocatoria a docentes |
| Definir titularidad PI y estrategia de licencia | 2 semanas | Reunión plantel + asesor jurídico |
| Protocolo piloto aprobado éticamente | 4 semanas | Comité ética + plantel |
| Ejecutar piloto exploratorio | 6-8 semanas | Autorizaciones + participantes |
| Entrega final DGETI | Según convocatoria | Todos los anteriores |

---

## Nota sobre honestidad metodológica

Esta matriz refleja el estado real al 2026-11-20. **No se marca ningún requisito como "Completo" solo por existir un archivo**; cada uno debe contener información suficiente, verificable y pertinente. Los estados "Parcial" y "Pendiente" son la representación honesta de un proyecto en desarrollo que aún no ha completado su validación pedagógica externa ni su estudio piloto con estudiantes reales.