# 17. Anexos e Inventario de Materiales — TRAZA 0.9.1

> **Vigencia:** las cifras de pruebas de este anexo son del 2026-11-20. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

## 17.1 Inventario de materiales requeridos para entrega DGETI

| # | Material | Estado | Formato | Responsable | Observaciones |
|---|----------|--------|---------|-------------|---------------|
| **A1** | **Expediente integrador** | 📝 En construcción | `EXPEDIENTE_TRAZA_DGETI.md` / PDF / DOCX | Autor | Unir 17 documentos + anexos |
| **A2** | **Capturas de pantalla TRAZA 0.8.0** | 📝 Pendiente | PNG (1920×1080) | Autor | 4 patrones × 5 etapas PACT + vista técnica + resumen = ~25 capturas |
| **A3** | **Diagrama de arquitectura** | 📝 Pendiente | Mermaid / SVG / PNG | Autor | Capas, flujo PACT, Worker/Pyodide, persistencia |
| **A4** | **Diagrama del ciclo PACT** | 📝 Pendiente | Mermaid / SVG / PNG | Autor | Máquina de estados con 6 guardas |
| **A5** | **Tabla de patrones e hipótesis** | ✅ Existe | Markdown / Tabla en `04_HIPOTESIS.md` | Autor | 4 patrones, 11 hipótesis, 26 micropruebas |
| **A6** | **Matrices de discriminación** | ✅ Existe | Markdown / Tabla en `04_HIPOTESIS.md` | Autor | 10 pares (1 RANGE, 3 ACUM, 3 COND, 3 FUNC) |
| **A7** | **Banco de micropruebas completo** | ✅ Existe | `src/domain/diagnosis/microtests.ts` + export `bank.json` | Autor | 26 micropruebas con firmas, código, reglas |
| **A8** | **Fragmentos representativos de código** | 📝 Pendiente | Markdown / PDF | Autor | tracer.py, evidence.ts, selection.ts, session.ts, pact/exercises.ts |
| **A9** | **Resultados del simulador (canónico, ruido, selectores)** | ✅ Existe | `analysis/simulator/outputs/RESULTS.md`, `results.json`, `metrics.csv`, `sessions.csv` | Autor | 3 experimentos, semillas 2026/2027/2028 |
| **A10** | **Matrices de confusión por patrón** | ✅ Existe | En `RESULTS.md` y `results.json` | Autor | 4 matrices + global |
| **A11** | **Pruebas técnicas (unitarias, E2E, typecheck, build)** | ✅ Existe | Salidas de comandos / CI logs | Autor | 197 unitarias, 17 E2E, 0 vulns |
| **A12** | **Manual de usuario (estudiante)** | 📝 Pendiente | PDF (10–15 págs) | Autor + Asesor | Guía paso a paso PACT, capturas, FAQ |
| **A13** | **Manual de instalación (plantel)** | 📝 Pendiente | PDF (5–8 págs) | Autor + TI plantel | Requisitos, copia `dist/`, headers COOP/COEP, verificación |
| **A14** | **Manual técnico (desarrollador)** | 📝 Pendiente | PDF (15–20 págs) | Autor | Arquitectura, APIs, extender patrones, simulador, build |
| **A15** | **Formato de revisión docente** | 📝 Actualizando | `GUIA_REVISION_DOCENTE.md` / PDF | Autor + Asesor | Matriz 4 patrones × 10 criterios + observaciones |
| **A16** | **Protocolo piloto** | 📝 En borrador | `PROTOCOLO_PILOTO.md` / PDF | Autor + Asesor metodológico | Pregunta PI, diseño, instrumentos, ética, cronograma |
| **A17** | **Inventario de recursos (plantel)** | 📝 Pendiente | Checklist (doc 10) + cotizaciones | TI plantel + Admin | Equipos, red, impresión, traslados |
| **A18** | **Documentos de propiedad intelectual** | 📝 Pendiente | Actas, cesiones, licencias, registros | Autor + Plantel + Jurídico | Ver doc 13 |
| **A19** | **Constancias de autorización ética** | 📝 Pendiente | PDF (comité ética, consentimientos) | Plantel / Comité | Requerido antes de piloto |
| **A20** | **Evidencias de revisión docente (firmas)** | 📝 Pendiente | PDF escaneado / firmas digitales | Docentes revisores | Matriz `GUIA_REVISION_DOCENTE.md` completada |

---

## 17.2 Materiales generados automáticamente (scripts)

| Script | Entrada | Salida | Uso en anexos |
|--------|---------|--------|---------------|
| `npm run export:bank` | `src/domain/diagnosis/*` | `analysis/simulator/bank.json` | A7, simulador |
| `npm run build` | `src/`, `public/` | `dist/` (app estática) | A12, A13, demo |
| `npm test -- --reporter=verbose` | `tests/` | Reporte JUnit/HTML | A11 (evidencia) |
| `npm run test:e2e -- --reporter=html` | `e2e/` | Reporte HTML Playwright | A11 (evidencia) |
| `python3 -m analysis.simulator` | `bank.json` | `outputs/RESULTS.md`, `results.json`, `metrics.csv`, `sessions.csv` | A9, A10 |
| `python3 -m unittest discover -s analysis/simulator/tests -v` | `analysis/simulator/tests/` | Test results | Validez simulador |
| `pandoc EXPEDIENTE_TRAZA_DGETI.md -o EXPEDIENTE_TRAZA_DGETI.pdf` | `EXPEDIENTE_TRAZA_DGETI.md` | PDF final | Entrega DGETI |
| `pandoc EXPEDIENTE_TRAZA_DGETI.md -o EXPEDIENTE_TRAZA_DGETI.docx` | `EXPEDIENTE_TRAZA_DGETI.md` | DOCX final | Entrega DGETI (editable) |

---

## 17.3 Capturas de pantalla requeridas (lista de chequeo)

| Pantalla | Patrón | Etapa PACT | Comentario |
|----------|--------|------------|------------|
| Inicio / Selección de patrón | — | — | Vista inicial |
| Predicción (formulario completo) | RANGE | Predicción | Salida, variables, iteraciones, explicación, confianza |
| Predicción (revisión/bloqueo) | RANGE | Predicción | Botón "Enviar predicción" |
| Análisis (salida real + tabla) | RANGE | Análisis | `TraceTable.vue`, divergencia |
| Análisis (divergencia determinable) | ACUMULADORES | Análisis | Primera divergencia en iteración |
| Contraste (panel diagnóstico) | CONDICIONALES | Contraste | Hipótesis en juego, microprueba, evidencias |
| Contraste (evidencia supports) | FUNCIONES | Contraste | Badge verde + feedback |
| Contraste (evidencia contradicts) | RANGE | Contraste | Badge rojo + feedback |
| Contraste (evidencia insufficient) | ACUMULADORES | Contraste | Badge amarillo + "necesitamos otra evidencia" |
| Transferencia (predicción) | CONDICIONALES | Transferencia | Contexto distinto |
| Transferencia (análisis + nota) | FUNCIONES | Transferencia | "Observación puntual, no dominio consolidado" |
| Resumen (observaciones + inferencias) | RANGE | Resumen | Exportar JSON |
| Vista técnica (estado Worker, Pyodide) | — | — | `useTraceEngine` panel |
| Persistencia (recarga en contraste) | ACUMULADORES | Contraste | Aviso "Sesión reanudada" |
| Error Pyodide (fallback + reintento) | — | — | `errors.spec.ts` escenario |
| Responsive: Desktop (1280×800) | — | — | `responsive.spec.ts` |
| Responsive: Tablet (820×1180) | — | — | `responsive.spec.ts` |
| Responsive: Móvil (390×844) | — | — | `responsive.spec.ts` |

> **Generación**: Ejecutar `npm run dev`, navegar manualmente o usar Playwright `page.screenshot()` en tests E2E existentes. Guardar en `docs/expediente_0_9/anexos/capturas/`.

---

## 17.4 Diagramas requeridos (Mermaid → SVG/PNG)

| Diagrama | Fuente sugerida | Archivo destino |
|----------|-----------------|-----------------|
| Arquitectura en capas | `docs/arquitectura/ARQUITECTURA.md` (tabla capas) | `anexos/diagramas/arquitectura.svg` |
| Flujo PACT (estados + guardas) | `src/domain/pact/session.ts` | `anexos/diagramas/ciclo_pact.svg` |
| Flujo mensajes Worker ↔ Python | `docs/arquitectura/ARQUITECTURA.md` (protocolo) | `anexos/diagramas/worker_messages.svg` |
| Trazador `sys.settrace()` | `src/python/tracer.py` | `anexos/diagramas/tracer_flow.svg` |
| Selección adaptativa (árbol decisiones) | `src/domain/diagnosis/selection.ts` | `anexos/diagramas/selector_logic.svg` |
| Reglas de evidencia (flujo decisiones) | `src/domain/diagnosis/evidence.ts` | `anexos/diagramas/evidence_rules.svg` |
| Banco diagnóstico (patrones → hipótesis → micropruebas) | `hypotheses.ts`, `microtests.ts` | `anexos/diagramas/banco_diagnostico.svg` |
| Simulador (perfiles → respuestas → métricas) | `analysis/simulator/simulation.py` | `anexos/diagramas/simulador_flow.svg` |

> **Generación**: Editar `.mermaid` en `docs/expediente_0_9/anexos/diagramas/`, renderizar con Mermaid CLI (`mmdc -i file.mmd -o file.svg`) o copiar a Mermaid Live Editor.

---

## 17.5 Fragmentos de código representativos (para anexo técnico)

| Archivo | Líneas clave | Concepto ilustrado |
|---------|-------------|-------------------|
| `src/python/tracer.py` | `run_traced()`, `trace_func()` | Trazador real CPython en WASM |
| `src/engine/pyodide.worker.ts` | `loadPyodide()`, `run_traced()` binding | Worker ESM + Pyodide |
| `src/domain/pact/session.ts` | `PactState`, `submitPrediction()`, `enterContrast()` | Máquina de estados PACT |
| `src/domain/diagnosis/evidence.ts` | `interpretResponse()`, `evaluatePattern()` | Reglas deterministas 3 estados |
| `src/domain/diagnosis/selection.ts` | `selectMicrotest()`, `pairResolved()` | Selección adaptativa explicable |
| `src/domain/pact/analysis.ts` | `comparePrediction()`, `findFirstDivergence()` | Comparación canónica + divergencia |
| `src/domain/pact/summary.ts` | `generateSummary()`, `exportSession()` | Resumen + exportación JSON versionado |
| `analysis/simulator/bayesian.py` | `bayesian_diagnosis()`, `comparison_experiment()` | Prototipo bayesiano + comparación justa |
| `src/domain/diagnosis/microtests.ts` | `microtest()` factory, `MICROTESTS` array | Banco 26 micropruebas con firmas |
| `src/domain/exercises.ts` | `EXERCISES` record, `PACT_EXERCISE_IDS` | Lista blanca seguridad |

---

## 17.6 Entregables finales para concurso DGETI

| Entregable | Formato | Copias | Destino |
|------------|---------|--------|---------|
| Expediente técnico integrador | PDF (A4, numerado, índice) | 3 físicas + 1 digital (USB) | Jurado DGETI |
| Expediente técnico integrador | DOCX (editable) | 1 digital | Plantel / Asesores |
| Aplicación TRAZA (demo) | Carpeta `dist/` en USB / URL GitHub Pages | 1 USB + 1 URL | Jurado (ejecución en vivo) |
| Manual de usuario | PDF | 3 físicas | Jurado / Docentes |
| Manual de instalación | PDF | 1 digital (USB) | TI plantel |
| Video demo (3–5 min) | MP4 (1080p) | 1 digital (USB) | Jurado (respaldo si falla red) |
| Constancias éticas y autorizaciones | PDF | Originales + copias | Jurado / Comité ética |
| Constancias PI (INDAUTOR, marca) | PDF | Copias | Jurado / Plantel |

---

## 17.7 Checklist de anexos (para control de entrega)

- [ ] A1 Expediente integrador (MD + PDF + DOCX)
- [ ] A2 Capturas (25+ PNG organizadas en carpetas por patrón/etapa)
- [ ] A3 Diagrama arquitectura (SVG + PNG)
- [ ] A4 Diagrama ciclo PACT (SVG + PNG)
- [ ] A5 Tabla patrones/hipótesis (en expediente)
- [ ] A6 Matrices discriminación (en expediente)
- [ ] A7 Banco micropruebas (código + `bank.json`)
- [ ] A8 Fragmentos código (10 archivos clave)
- [ ] A9 Resultados simulador (MD + JSON + CSV)
- [ ] A10 Matrices confusión (en resultados simulador)
- [ ] A11 Pruebas técnicas (logs CI + reportes HTML)
- [ ] A12 Manual usuario (PDF)
- [ ] A13 Manual instalación (PDF)
- [ ] A14 Manual técnico (PDF)
- [ ] A15 Formato revisión docente (PDF + MD)
- [ ] A16 Protocolo piloto (PDF + MD)
- [ ] A17 Inventario recursos + cotizaciones (PDF + XLSX)
- [ ] A18 Documentos PI (actas, licencias, registros)
- [ ] A19 Constancias éticas (PDF)
- [ ] A20 Evidencias revisión docente (PDF firmado)

> **Responsable final**: Autor + Asesores. **Fecha límite**: Según convocatoria DGETI 2027.