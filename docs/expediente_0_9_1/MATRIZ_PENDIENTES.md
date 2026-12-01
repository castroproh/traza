# Matriz Consolidada de Pendientes — TRAZA 0.9.1

**Versión**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Fuente**: Consolidación de `00_MATRIZ_CUMPLIMIENTO_DGETI.md` y análisis de gaps en expediente.

---

## Clasificación de pendientes

| Código | Categoría | Descripción |
|--------|-----------|-------------|
| **P-EXT** | **Requiere intervención humana externa** | No resoluble por el autor solo; necesita docentes, plantel, asesores, autoridades, proveedores. |
| **P-TEC** | **Técnico / Desarrollo** | Resoluble con trabajo de código/pruebas/documentación por el autor (+ asesor técnico). |
| **P-DOC** | **Documentación / Investigación** | Búsqueda bibliográfica, redacción, verificación de referencias, formato. |
| **P-ETI** | **Ética / Legal / Institucional** | Autorizaciones, consentimientos, registro PI, cumplimiento normativo. |
| **P-VAL** | **Validación / Piloto** | Ejecución de revisión docente, piloto, análisis de resultados reales. |

---

## Matriz de pendientes (ordenada por criticidad y dependencia)

| ID | Código | Pendiente | Descripción detallada | Responsable | Dependencia de | Estado | Acción inmediata |
|----|--------|-----------|----------------------|-------------|----------------|--------|------------------|
| **P01** | P-EXT | **Convocatoria y rúbrica DGETI 2027 oficial** | Obtener documento oficial completo (no tabla comparativa) para alinear expediente. | Coordinación DGETI CBTIS 224 | — | 🔴 Bloqueado | Solicitar por oficio a dirección plantel |
| **P02** | P-EXT | **Infraestructura CBTIS 224 confirmada** | Checklist técnico (navegadores, RAM, CPU, red, headers COOP/COEP, localStorage). | Jefatura Informática CBTIS 224 | P01 | 🟡 Pendiente | Enviar checklist (doc 10) + reunión |
| **P03** | P-EXT | **Autorización institucional para piloto** | Oficio dirección CBTIS 224 autorizando reclutamiento, uso de aula, tiempo clase. | Director CBTIS 224 | P02 | 🔴 Bloqueado | Presentar protocolo + carta compromiso |
| **P04** | P-ETI | **Aprobación comité de ética** | Dictamen favorable a protocolo piloto + consentimientos/assentimientos. | Comité Ética CBTIS 224 / DGETI | P03, P05 | 🔴 Bloqueado | Preparar paquete ética (protocolo + formularios) |
| **P05** | P-ETI | **Formularios de consentimiento/asentimiento** | Versión final validada por jurídico/ética: padres/tutores + estudiantes. | Asesor metodológico + Jurídico plantel | P04 | 🟡 Pendiente | Redactar basado en `PROTOCOLO_PILOTO.md` |
| **P06** | P-EXT | **Docentes revisores confirmados** | Mínimo 2 docentes de programación CBTIS 224 / externos, con carta de aceptación. | Coordinación Académica CBTIS 224 | P03 | 🟡 Pendiente | Convocar con `GUIA_REVISION_DOCENTE.md` |
| **P07** | P-VAL | **Ejecución revisión docente (4 patrones)** | Aplicar `GUIA_REVISION_DOCENTE.md`, obtener matrices firmadas, registro de cambios. | Docentes revisores + Autor | P06 | 🔴 Bloqueado | Agendar sesiones (3–4 h c/u) |
| **P08** | P-VAL | **Ejecución piloto exploratorio** | 20–30 estudiantes, 1 patrón c/u, consentimientos, encuestas, incidencias, análisis. | Autor + Docente responsable + Asesor | P04, P05, P07 | 🔴 Bloqueado | Calendarizar tras autorizaciones |
| **P09** | P-ETI | **Definición de titularidad PI** | ¿Autor = estudiante? ¿Coautoría asesores? ¿Obra en comisión (plantel)? ¿Cesión derechos? | Autor + Asesores + Dirección + Jurídico | — | 🔴 Bloqueado | **Reunión urgente** (ver doc 13) |
| **P10** | P-ETI | **Elección de licencia de código** | Tras P09: MIT / Apache-2.0 (recomendado) / GPL-3.0 / Propietaria / Dual. | Titular(es) definidos en P09 | P09 | 🔴 Bloqueado | Decidir en reunión P09 |
| **P11** | P-ETI | **Registro INDAUTOR (software + marca)** | Preparar depósito, presentar solicitud, obtener constancias. | Titular / Apoderado legal | P10 | 🟡 Pendiente | Preparar depósito (hash repo + 50 pág.) |
| **P12** | P-DOC | **Marco teórico: referencias verificadas (APA 7)** | Mínimo 3 refs verificadas por eje (A–F) con DOI/URL funcional. | Autor + Asesor metodológico | — | 🟡 En progreso | Búsqueda sistemática en bases académicas |
| **P13** | P-DOC | **Cotizaciones formales (impresión, traslados, hosting)** | Presupuesto real para doc 11 (rangos → cifras). | Admin CBTIS 224 + Proveedores | P02, P03 | 🟡 Pendiente | Solicitar 3 cotizaciones por ítem |
| **P14** | P-TEC | **Auditoría accesibilidad WCAG 2.1 AA** | Contraste, navegación teclado, ARIA, zoom 200%, lectores pantalla. | Autor + Asesor técnico (o externo) | — | 🟢 Opcional 0.9.0 | Registrar como mejora post-entrega |
| **P15** | P-TEC | **Headers COOP/COEP en servidor de producción** | Configurar nginx/Apache/GitHub Pages para Pyodide 0.27+. | TI Plantel / Autor | P02 | 🟡 Pendiente | Documentar configuración en manual instalación |
| **P16** | P-TEC | **Generar `LICENSES.md` automatizado** | `npx license-checker --production --csv > licenses.csv` → `dist/` + repo. | Autor | P10 | 🟢 Fácil | Ejecutar y añadir a CI |
| **P17** | P-DOC | **Manuales: usuario, instalación, técnico** | PDFs para anexos A12, A13, A14 (doc 17). | Autor + Asesor técnico | — | 🟡 Pendiente | Redactar tras revisión docente (P07) |
| **P18** | P-DOC | **Capturas de pantalla + Diagramas (anexos A2–A4)** | 25+ capturas PACT + 8 diagramas Mermaid → SVG/PNG. | Autor | — | 🟡 Pendiente | Ejecutar app + `mmdc` CLI |
| **P19** | P-DOC | **Expediente integrador final (`EXPEDIENTE_TRAZA_DGETI.md`)** | Unir 17 docs + anexos → PDF/DOCX final para entrega. | Autor | Todos los docs | 🟡 Pendiente | Último paso antes de entrega |
| **P20** | P-VAL | **Análisis resultados piloto + actualización expediente** | Integrar datos reales en `14_ANALISIS_RESULTADOS.md` y `15_CONCLUSIONES_PROVISIONALES.md`. | Autor + Asesor metodológico | P08 | 🔴 Bloqueado | Tras piloto completado |

---

## Dependencias críticas (grafo simplificado)

```
P01 (Rúbrica DGETI)
   ↓
P02 (Infraestructura) → P03 (Autorización piloto) → P04 (Ética) → P05 (Consentimientos)
                                                           ↓
                              P06 (Docentes) → P07 (Revisión docente) → P08 (Piloto) → P20 (Análisis piloto)
P09 (Titularidad PI) → P10 (Licencia) → P11 (INDAUTOR)
P12 (Marco teórico) — independiente, pero alimenta 07, 14, 15
P13 (Cotizaciones) — requiere P02, P03
P14–P18 (Técnicos/Documentales) — pueden avanzar en paralelo
P19 (Integrador) — requiere TODOS los anteriores
```

---

## Pendientes que SOLO el autor puede resolver (sin terceros)

| ID | Pendiente | Esfuerzo estimado |
|----|-----------|-------------------|
| P12 | Búsqueda y verificación de referencias bibliográficas | 2–3 semanas |
| P14 | Auditoría accesibilidad (autoevaluación + correcciones CSS/ARIA) | 1 semana |
| P16 | Generar `LICENSES.md` y añadir a build | 30 min |
| P17 | Redactar manuales (tras P07) | 1–2 semanas |
| P18 | Generar capturas y diagramas | 2–3 días |
| P19 | Unir expediente integrador | 2–3 días |

> **Estos 6 ítems (P12, P14, P16, P17, P18, P19) pueden avanzar EN PARALELO** mientras se gestionan los externos (P01–P11, P13, P20).

---

## Pendientes que REQUIEREN DECISIÓN INSTITUCIONAL (no delegables al autor)

| Decisión | Quién decide | Plazo sugerido |
|----------|--------------|----------------|
| ¿Plantel reclama derechos de autor (obra en comisión)? | Dirección + Jurídico CBTIS 224 | Inmediato (P09) |
| ¿Asesores son coautores o cesan derechos? | Asesores + Autor + Dirección | Inmediato (P09) |
| ¿Licencia elegida para código? | Titular(es) definidos en P09 | Tras P09 (P10) |
| ¿Registro de marca "TRAZA" (clases 9, 41, 42)? | Titular + Plantel | Tras P10 (P11) |
| ¿Presupuesto para concurso (traslados, impresión)? | Dirección + Admin CBTIS 224 | Tras P13 |
| ¿Aprobación ética para piloto? | Comité Ética | Tras P04 |
| ¿Autorización uso aula/equipos/red? | Dirección + Jefatura Informática | P03 |

---

## Seguimiento semanal (plantilla)

| Semana | Avances internos (autor) | Gestiones externas (plantel/asesores) | Bloqueos | Decisiones requeridas |
|--------|--------------------------|--------------------------------------|----------|----------------------|
| 1 (2026-11-20 a 27) | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |

> **Responsable de actualización**: Autor. **Revisión**: Asesor metodológico (quincenal).