# 5. Objetivo General y Objetivos Específicos — TRAZA 0.9.1

> **Vigencia:** los indicadores «17 E2E» y «197 unitarias» son históricos. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

## Objetivo General

**Desarrollar, documentar y preparar para evaluación externa un prototipo funcional de instrumento de diagnóstico contrastivo del razonamiento algorítmico (TRAZA 0.8.0) que implemente el ciclo PACT con ejecución real de Python en el navegador, y generar el expediente técnico-metodológico completo requerido para su presentación al XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027.**

### Alcance del objetivo general

- **Qué se entrega**: Prototipo 0.8.0 funcional + expediente DGETI 0.9.1 (17 requisitos + documentos de soporte).
- **Qué NO se entrega**: Validación psicométrica, estudio de efectividad educativa, código libre del estudiante, backend, cuentas de usuario.
- **Criterio de éxito**: Expediente completo, técnicamente verificado, honesto en sus limitaciones, listo para revisión docente y protocolo piloto.

---

## Objetivos Específicos (6)

| # | Objetivo Específico | Relación con funcionalidad/actividad | Indicador de cumplimiento (medible) |
|---|---------------------|--------------------------------------|--------------------------------------|
| **OE1** | **Consolidar el motor de ejecución Python real en el navegador** mediante Pyodide 0.27.2, Web Worker ESM, y trazador `sys.settrace()` con límites de eventos (2000) y tiempo (15 s). | `src/engine/pyodide.worker.ts`, `src/python/tracer.py`, `src/domain/parseTrace.ts` | ✅ 17 E2E pasan en Chromium con Pyodide real; 0 vulnerabilidades; trazador verificado para 4 patrones |
| **OE2** | **Implementar el ciclo PACT completo** (Predicción → Análisis → Contraste → Transferencia → Resumen) con máquina de estados validada, persistencia local versionada y exportación JSON sin PII. | `src/domain/pact/*`, `src/composables/usePact.ts`, `src/App.vue` | ✅ Máquina de estados con 6 guardas; persistencia validada; E2E de recarga y sesión corrupta |
| **OE3** | **Diseñar e implementar el banco diagnóstico de 4 patrones, 11 hipótesis y 26 micropruebas** con reglas de evidencia deterministas (`supports`/`insufficient`/`contradicts`) y selección adaptativa explicable (máx. 8/sesión). | `src/domain/diagnosis/*`, `src/components/feedback/DiagnosticPanel.vue` | ✅ 11 hipótesis, 26 micropruebas, 10 pares discriminantes; reglas en `evidence.ts`; selector en `selection.ts` |
| **OE4** | **Ejecutar y documentar la validación técnica automatizada** (unitarias, integración real con Pyodide, E2E navegador) y la validación por simulación computacional (3 experimentos, 740–4440 sesiones sintéticas). | `tests/*`, `e2e/*`, `analysis/simulator/*` | ✅ 197 pruebas unitarias/integración; 17 E2E; 3 experimentos simulador con resultados reproducibles (semillas 2026, 2027, 2028) |
| **OE5** | **Preparar la validación pedagógica externa** mediante guía de revisión docente actualizada a 4 patrones, matriz de evaluación por criterio, y formato para registro de observaciones y mejoras. | `docs/pedagogia/REVISION_DOCENTE.md` → `GUIA_REVISION_DOCENTE.md`, `PROTOCOLO_PILOTO.md` | 📝 Documentos preparados; **pendiente**: revisión real por docentes identificables |
| **OE6** | **Diseñar el protocolo de estudio piloto exploratorio** con pregunta de investigación, objetivos, diseño metodológico, criterios de participantes, instrumentos, y requisitos éticos (consentimiento padres/tutores, asentimiento menores, autorización institucional). | `PROTOCOLO_PILOTO.md`, documentos éticos | 📝 Protocolo documentado; **pendiente**: aprobaciones éticas/institucionales y ejecución |

---

## Correspondencia con requisitos DGETI

| Objetivo Específico | Requisitos DGETI que atiende |
|---------------------|------------------------------|
| OE1 | 8 (Desarrollo), 9 (Valor cuantitativo: ejecución real) |
| OE2 | 8 (Desarrollo: ciclo PACT), 14 (Resultados técnicos: persistencia, exportación) |
| OE3 | 4 (Hipótesis diagnósticas), 8 (Banco diagnóstico), 9 (Valor: diagnóstico contrastivo) |
| OE4 | 14 (Análisis de resultados: técnicos + simulación), 10 (Viabilidad técnica) |
| OE5 | 7 (Marco teórico: revisión experta), 9 (Valor cualitativo: pertinencia), 14 (Resultados educativos: estructura para futuros) |
| OE6 | 6 (Tipo de investigación: piloto exploratorio), 11 (Factibilidad: recursos para piloto), Ética (documentos de preparación) |

---

## Estado de cumplimiento al 2026-11-20

| Objetivo | Estado | Evidencia |
|----------|--------|-----------|
| OE1 | **VERIFICADO** | Build OK, typecheck OK, 17 E2E OK, 0 vulns |
| OE2 | **VERIFICADO** | Máquina de estados, 6 guardas, E2E persistencia/corrupta |
| OE3 | **VERIFICADO** | 4 patrones, 11 hipótesis, 26 micropruebas, 10 pares, selector adaptativo |
| OE4 | **VERIFICADO** | 197 unitarias, 17 E2E, 3 experimentos simulador (resultados en `outputs/`) |
| OE5 | **PENDIENTE** | Documentos listos; **falta revisión real** (requiere docentes) |
| OE6 | **PENDIENTE** | Protocolo documentado; **falta autorizaciones y ejecución** (requiere comité ética, plantel) |

> **Honestidad**: OE5 y OE6 son "PENDIENTE" porque la **validación pedagógica externa y el piloto requieren actores externos** (docentes, estudiantes, plantel, comité de ética) que no pueden simularse ni sustituirse con documentación.