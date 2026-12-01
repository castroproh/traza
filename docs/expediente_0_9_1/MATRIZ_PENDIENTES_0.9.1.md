# Matriz de Pendientes Priorizada — TRAZA 0.9.1

**Versión**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Fuente**: Consolidación de `MATRIZ_PENDIENTES.md` 0.9.0 + auditoría 0.9.1
**Criterio de prioridad**: Dependencia crítica (bloquea otros) > Urgencia temporal > Impacto en entrega

---

## Clasificación de pendientes por responsabilidad

| Código | Responsable principal | Descripción |
|--------|----------------------|-------------|
| **AUTOR** | Estudiante/autor del proyecto | Acciones que puede ejecutar de forma autónoma |
| **ASESOR** | Asesor metodológico/técnico | Acciones que requieren validación o guía del asesor |
| **INSTITUCION** | CBTIS 224 / DGETI / Comité ética | Acciones que requieren decisión, firma o documento oficial externo |
| **TERCEROS** | Proveedores, biblioteca, jurídico, padres/tutores | Acciones que dependen de terceros ajenos al plantel |

---

## Pendientes priorizados (ordenados por criticidad)

| ID | Título | Responsable | Estado | Dependencia | Acción concreta | Evidencia de cierre | Plazo objetivo |
|----|--------|-------------|--------|-------------|-----------------|---------------------|----------------|
| **P01** | **Convocatoria y rúbrica DGETI 2027 oficial** | INSTITUCION | **BLOQUEADO** | — | Enviar oficio formal a coordinación DGETI plantel (ver `SOLICITUD_DOCUMENTACION_DGETI.md`) | Documento PDF oficial recibido | **Inmediato** |
| **P02** | **Infraestructura CBTIS 224 confirmada** | INSTITUCION | **BLOQUEADO** | P01 | Enviar checklist técnico 15 ítems a Jefatura Informática (ver `10_VIABILIDAD.md`) | Respuesta firmada con especificaciones | Semana 1 |
| **P03** | **Autorizaciones éticas (comité + consentimientos)** | INSTITUCION | **BLOQUEADO** | P02, P04 | Presentar `PROTOCOLO_PILOTO.md` a comité ética; gestionar formularios padres/tutores + asentimiento | Dictamen favorable + formularios aprobados | Semana 4 |
| **P04** | **Titularidad PI y estrategia de licencia** | INSTITUCION | **BLOQUEADO** | — | Reunión formal: dirección + asesores + jurídico + padres/tutores (ver `13_PROPIEDAD_INTELECTUAL.md`) | Acta de decisiones firmada | Semana 1 |
| **P05** | **Cotizaciones formales (impresión, traslados, INDAUTOR)** | TERCEROS / INSTITUCION | **PENDIENTE** | P04 | Solicitar 3 cotizaciones por concepto a administración/proveedores | 3 cotizaciones por ítem en PDF | Semana 3 |
| **P06** | **Revisión docente externa (4 patrones)** | AUTOR + INSTITUCION | **PENDIENTE** | P02 | Convocar 2–3 docentes CBTIS 224; distribuir `GUIA_REVISION_DOCENTE.md`; recopilar matrices firmadas | 4 matrices firmadas + acta consolidada | Semana 5–6 |
| **P07** | **Marco teórico: 42 referencias verificadas** | AUTOR + ASESOR | **PENDIENTE** | Biblioteca | Búsqueda sistemática en Scopus/Web of Science/Redalyc/Dialnet; ver `CONTROL_BIBLIOGRAFICO_0.9.1.md` | 42 refs con DOI/URL verificado; ≥3/eje | Semana 3 |
| **P08** | **Ejecución piloto exploratorio (20–30 estudiantes)** | AUTOR + INSTITUCION | **BLOQUEADO** | P03, P06 | Ejecutar protocolo; exportar JSON sesiones; encuestas; incidencias | Datos piloto + análisis preliminar | Semana 10–11 |
| **P09** | **Registro INDAUTOR (software + marca)** | AUTOR / TERCEROS | **BLOQUEADO** | P04, P05 | Preparar expediente INDAUTOR; pagar derechos; dar seguimiento | Constancia de registro / acuse de recibo | Semana 3–6 |
| **P10** | **Generación anexos (capturas, diagramas, manuales)** | AUTOR | **PENDIENTE** | P08 | Ejecutar scripts `17_ANEXOS.md`; generar 24 capturas, 8 diagramas, 3 manuales | Carpeta `anexos/` completa | Semana 12–14 |
| **P11** | **Expediente integrador final (PDF/DOCX)** | AUTOR | **PENDIENTE** | P07, P08, P10 | `pandoc` merge + revisión editorial; portada sin logotipos no autorizados | `TRAZA_Expediente_DGETI_0.9.1.pdf/.docx` | Semana 15 |
| **P12** | **Actualización `16_REFERENCIAS_APA7.md` con refs verificadas** | AUTOR | **PENDIENTE** | P07 | Reemplazar entradas [PENDIENTE] por verificadas; formato APA 7 consistente | Archivo actualizado sin [PENDIENTE] | Semana 3 |
| **P13** | **Cronología Git con fechas comprobables** | AUTOR | **PENDIENTE** | — | Extraer commits relevantes (tags, merges, features) para `08_DESARROLLO_IMPLEMENTACION.md` | Tabla cronológica en documento | Semana 1 |
| **P14** | **Validación medibilidad OE5–OE6 (objetivos)** | ASESOR | **PENDIENTE** | — | Revisar indicadores de objetivos que requieren actores externos | Comentarios asesor en `05_OBJETIVOS.md` | Semana 2 |
| **P15** | **Confirmación "investigación tecnológica" según DGETI** | ASESOR + INSTITUCION | **BLOQUEADO** | P01 | Alinear `06_METODOLOGIA.md` con rúbrica oficial | Documento actualizado | Semana 2 |
| **P16** | **Datos institucionales matrícula/reprobación** | INSTITUCION | **PENDIENTE** | P02 | Solicitar a coordinación académica CBTIS 224 | Datos oficiales en `03_JUSTIFICACION.md` | Semana 2 |
| **P17** | **Métricas reales consumo energético/papel** | AUTOR | **PENDIENTE** | — | Medir o buscar literatura; actualizar `12_IMPACTO.md` con fuentes | Valores con fuente citada | Semana 4 |
| **P18** | **Generar `LICENSES.md` dependencias OSS** | AUTOR | **PENDIENTE** | — | Script: `npx license-checker --json > LICENSES.json` → markdown | `LICENSES.md` en repo | Semana 1 |
| **P19** | **Actualizar `GUIA_REVISION_DOCENTE.md` tras revisión real** | AUTOR | **PENDIENTE** | P06 | Incorporar correcciones de revisores; registro cambios | Documento v0.9.1-revisado | Semana 7 |
| **P20** | **Actualizar `PROTOCOLO_PILOTO.md` tras piloto real** | AUTOR | **PENDIENTE** | P08 | Incorporar hallazgos, incidencias, ajustes | Documento v0.9.1-piloto | Semana 13 |

---

## Grafo de dependencias críticas (ruta crítica)

```
P01 (Convocatoria DGETI) ──────────────────────────────────► P15 (Metodología alineada) ──► P11 (Entrega)
       │
       ▼
P02 (Infraestructura) ─────────────────────────────────────► P03 (Ética) ──► P08 (Piloto) ──► P11
       │                                                         │
       ▼                                                         ▼
P04 (Titularidad PI) ─────────────────────────────────────────► P05 (Cotizaciones) ──► P09 (INDAUTOR)
       │                                                         │
       ▼                                                         ▼
P06 (Revisión docente) ────────────────────────────────────────► P19 (Guía actualizada)
       │
       ▼
P07 (Marco teórico) ────────────────────────────────────────────► P12 (Refs APA 7) ──► P11
```

---

## Acciones que SOLO el autor puede resolver (6 ítems)

| ID | Acción | Tiempo estimado |
|----|--------|-----------------|
| P13 | Extraer cronología Git | 2 horas |
| P18 | Generar `LICENSES.md` | 30 min |
| P17 | Buscar/mejir métricas consumo | 4 horas |
| P10 | Generar anexos (scripts listos) | 8 horas |
| P11 | Generar PDF/DOCX final | 4 horas |
| P12 | Actualizar referencias APA 7 | 4 horas |

**Total autor**: ~22 horas de trabajo autónomo (distribuidas en 3–4 semanas).

---

## Acciones que requieren ASESOR (3 ítems)

| ID | Acción | Tiempo estimado (asesor) |
|----|--------|--------------------------|
| P07 | Verificar estrategia búsqueda bibliográfica | 2 horas |
| P14 | Validar medibilidad OE5–OE6 | 1 hora |
| P15 | Confirmar alcance "investigación tecnológica" | 1 hora (tras P01) |

---

## Acciones que requieren INSTITUCIÓN / TERCEROS (11 ítems — BLOQUEAN la ruta crítica)

| ID | Acción | Instancia | Documento soporte |
|----|--------|-----------|-------------------|
| P01 | Entregar convocatoria/rúbrica oficial | Coordinación DGETI plantel | `SOLICITUD_DOCUMENTACION_DGETI.md` |
| P02 | Responder checklist infraestructura | Jefatura Informática CBTIS 224 | `10_VIABILIDAD.md` (anexo checklist) |
| P03 | Dictamen comité ética + formularios | Comité ética + Plantel | `PROTOCOLO_PILOTO.md` |
| P04 | Acta decisiones titularidad PI | Dirección + Asesores + Jurídico + Padres | `13_PROPIEDAD_INTELECTUAL.md` |
| P05 | 3 cotizaciones por concepto | Administración / Proveedores | `11_FACTIBILIDAD_COSTOS.md` |
| P06 | Matrices firmadas revisión docente | 2–3 docentes CBTIS 224 | `GUIA_REVISION_DOCENTE.md` |
| P08 | Consentimientos/assentimientos pilotos | Padres/tutores + Estudiantes | `PROTOCOLO_PILOTO.md` (anexos éticos) |
| P09 | Trámite INDAUTOR | Titular/Apoderado + INDAUTOR | `13_PROPIEDAD_INTELECTUAL.md` (pasos 1–10) |
| P16 | Datos matrícula/reprobación oficiales | Coordinación académica CBTIS 224 | `03_JUSTIFICACION.md` |
| P15 | Confirmación alcance metodológico | Asesor + Convocatoria oficial | `06_METODOLOGIA.md` |
| P19 | Correcciones revisión docente | Docentes revisores | `GUIA_REVISION_DOCENTE.md` |

---

## Plantilla de seguimiento semanal (para uso del autor)

| Semana | P01 | P02 | P03 | P04 | P05 | P06 | P07 | P08 | P09 | P10 | P11 | P12 | P13 | P14 | P15 | P16 | P17 | P18 | P19 | P20 | Notas |
|--------|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-----|-------|
| 1 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 2 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 3 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 4 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 5 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 6 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 7 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 8 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 9 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 10 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 11 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 12 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 13 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 14 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |
| 15 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | |

> **Uso**: Marcar ☑ cuando se tiene la evidencia de cierre en mano. No marcar por "gestiones en curso".