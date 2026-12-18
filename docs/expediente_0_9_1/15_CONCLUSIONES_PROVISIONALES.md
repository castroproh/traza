# 15. Conclusiones Provisionales — TRAZA 0.9.1

> **Vigencia:** las cifras técnicas citadas son del 2026-11-20. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md) antes de reutilizarlas.

> **Estado**: Basadas exclusivamente en el estado actual del proyecto (0.8.0 + expediente 0.9.1 consolidado). **No son conclusiones finales**; se actualizarán tras revisión docente y piloto real.

---

## 15.1 Conclusiones técnicas (verificadas)

| # | Conclusión | Evidencia |
|---|------------|-----------|
| **C1** | El prototipo TRAZA 0.8.0 es **funcionalmente completo** para los 4 patrones diseñados (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES): 11 hipótesis, 26 micropruebas, 8 ejercicios PACT, ciclo completo. | Código fuente, `package.json` v0.8.0, `ESTADO_DEL_PROYECTO.md` |
| **C2** | La **ejecución real de Python en navegador** mediante Pyodide 0.27.2 + `sys.settrace()` en Web Worker ESM funciona correctamente: captura eventos de línea, variables, iteraciones, stdout, con límites de 2000 eventos y 15 s timeout. | `src/python/tracer.py`, `src/engine/pyodide.worker.ts`, 17 E2E pasan |
| **C3** | El **ciclo PACT** (Predicción → Análisis → Contraste → Transferencia → Resumen) está implementado con máquina de estados validada, 6 guardas de transición, persistencia local versionada y exportación JSON sin PII. | `src/domain/pact/session.ts`, `src/domain/pact/summary.ts`, E2E persistencia/corrupta |
| **C4** | El **diagnóstico contrastivo** opera con 11 hipótesis diagnósticas explícitas, reglas de evidencia deterministas (`supports`/`insufficient`/`contradicts`), y selección adaptativa explicable (máx. 8 micropruebas, `reason` auditable). | `src/domain/diagnosis/*`, `DiagnosticPanel.vue` |
| **C5** | La **calidad de software** es alta: 197 pruebas unitarias/integración (Vitest), 17 E2E (Playwright/Chromium/Pyodide real), typecheck estricto limpio, build reproducible, 0 vulnerabilidades `npm audit`. | `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run build`, `npm audit` |
| **C6** | El **simulador de estudiantes sintéticos** es reproducible, independiente del bundle, y usa el banco diagnóstico real exportado (`bank.json`). Tres experimentos canónicos (740, 2,960, 4,440 sesiones) con semillas fijas producen métricas consistentes. | `analysis/simulator/`, `outputs/RESULTS.md`, `results.json` |
| **C7** | El **prototipo bayesiano experimental** está aislado en el simulador, no integrado en producción. La comparación justa (mismas sesiones) muestra mayor exactitud cuando diagnostica, pero mayor abstención (12.74%). | `bayesian.py`, `comparison_experiment()` |

---

## 15.2 Conclusiones sobre el diseño diagnóstico (fundamentadas en literatura y arquitectura)

| # | Conclusión | Fundamento |
|---|------------|------------|
| **D1** | La **evidencia `insufficient` como resultado válido** (no fallo) es una decisión de diseño correcta: evita sobrediagnosticar concepciones erróneas a partir de errores puntuales o respuestas ambiguas, consistente con la crítica a *bug libraries* (VanLehn, 1988; Kardan & Conati, 2015). | Marco teórico (Sección D), `evidence.ts` línea 94–104 |
| **D2** | La **selección adaptativa determinista y explicable** (cobertura → discriminación → suficiencia) es preferible a selectores probabilísticos opacos para un instrumento educativo que debe ser auditable por docentes. | `selection.ts`, experimento selectores (adaptive 3.24 tests vs info-gain 5.40) |
| **D3** | La **transferencia como observación puntual** (no medida de dominio consolidado) alinea con la literatura sobre transferencia (Barnett & Ceci, 2002): un acierto en contexto nuevo es necesario pero no suficiente para inferir comprensión robusta. | `summary.ts` (limitaciones), `pact/exercises.ts` (contexto distinto) |
| **D4** | El **diseño de micropruebas discriminantes** (pares de hipótesis + firmas de respuesta) permite separar concepciones que producen la misma respuesta correcta (ej. H-ACC-01 vs H-ACC-03 en `acc-inicial-cero-02`), abordando el problema de "compatibilidad ≠ apoyo". | `microtests.ts` (`acc-inicial-cero-02`), `evidence.ts` línea 97–104 |
| **D5** | La **arquitectura client-only (sin backend, sin PII)** cumple con principios de privacidad by design y soberanía de datos escolares, eliminando riesgos de fuga de datos de menores. | `SEGURIDAD.md`, `session.ts`, `summary.ts` |

---

## 15.3 Conclusiones sobre limitaciones técnicas (honestas)

| # | Limitación | Impacto | Mitigación / Estado |
|---|------------|---------|---------------------|
| **L1** | **No hay código libre del estudiante**: solo lista blanca de 34 ejercicios (8 PACT + 26 micropruebas). | No evalúa razonamiento en programas propios del estudiante. | Decisión de seguridad/validez; documentada en `SEGURIDAD.md` y `README.md`. Requiere sandbox (iframe + CSP + Worker por ejecución) para abrir. |
| **L2** | **Trazador limitado a nivel superior**: no rastrea funciones definidas por usuario, recursión, generadores, `while` complejos, bucles anidados. | Patrones FUNCIONES usan solo funciones predefinidas en ejercicios controlados. | Documentado en `ARQUITECTURA.md` (límites) y `SEGURIDAD.md` (riesgos). Ampliación requiere diseño específico. |
| **L3** | **Worker no es sandbox de seguridad**: introspección posible (`().__class__.__mro__…`), memoria sin tope, bucles sin eventos no detenidos por límite de 2000. | Riesgo si se abre a código libre. | **No se abre código libre en 0.9.0**. Documentado exhaustivamente en `SEGURIDAD.md`. |
| **L4** | **CSP no configurada en `index.html`**. | Recomendación de seguridad para despliegue productivo. | Añadir `Content-Security-Policy` con `wasm-unsafe-eval` para Pyodide antes de producción. |
| **L5** | **Accesibilidad no auditada formalmente (WCAG 2.1 AA)**. | Posibles barreras para estudiantes con discapacidad. | Registrado como mejora pendiente post-0.9.0. |
| **L6** | **Simulador usa perfiles artificiales, no distribución real de concepciones**. | Exactitud 76.47% no predice desempeño con estudiantes. | Declarado en cada reporte de simulación; no se extrapola. |

---

## 15.4 Conclusiones sobre validación pedagógica (pendientes)

| # | Aspecto | Estado | Próximo paso |
|---|---------|--------|--------------|
| **V1** | **Pertinencia curricular** (alineación DGETI) | 📝 Documentada en expediente; **pendiente confirmación docente** | Revisión docente con matriz `GUIA_REVISION_DOCENTE.md` |
| **V2** | **Claridad de instrucciones y micropruebas** | 📝 Preparada guía; **pendiente prueba con estudiantes** | Piloto exploratorio (usabilidad, comprensibilidad) |
| **V3** | **Capacidad discriminante real** (vs. perfiles sintéticos) | 📝 Simulador muestra discriminación en perfiles controlados; **pendiente estudiantes reales** | Piloto: frecuencia de `supports`/`contradicts` vs `insufficient` |
| **V4** | **Lenguaje respetuoso, sin etiquetar** | 📝 Diseñado (`insufficient`, "evidencia disponible apoya..."); **pendiente validación externa** | Revisión docente: criterio 7 (lenguaje) |
| **V5** | **Utilidad para docente** (resumen exportado accionable) | 📝 Diseñado; **pendiente prueba en contexto real** | Piloto: encuesta docente + análisis de resúmenes exportados |

---

## 15.5 Conclusiones sobre factibilidad de implementación en CBTIS 224

| # | Conclusión | Condición |
|---|------------|-----------|
| **F1** | Técnicamente viable en equipos escolares estándar (4 GB RAM, navegador moderno, 50 MB disco). | Confirmar inventario real con Jefatura de Informática (checklist doc 10). |
| **F2** | Operativamente simple: archivos estáticos, sin backend, sin cuentas, offline tras carga. | Requiere servidor web con headers COOP/COEP (nginx/Apache/GitHub Pages). |
| **F3** | Costos marginales de software ($0 licencias); costos reales en logística (impresión, traslados concurso). | Requiere cotizaciones formales y autorización presupuestal (doc 11). |
| **F4** | Propiedad intelectual requiere definición de titularidad (estudiante, asesores, plantel) antes de registro INDAUTOR y elección de licencia. | Reunión urgente con dirección, asesores, jurídico (doc 13). |
| **F5** | Piloto exploratorio requiere autorizaciones: comité ética, consentimiento padres/tutores, asentimiento menores, autorización plantel. | Iniciar trámites **ya** (plazos 4–8 semanas). |

---

## 15.6 Separación explícita: Conclusiones técnicas vs. educativas

| Tipo | Conclusiones | Estado |
|------|--------------|--------|
| **Técnicas** | C1–C7, L1–L6 | **Verificadas** por ejecución reproducible |
| **De diseño diagnóstico** | D1–D5 | **Fundamentadas** en arquitectura + literatura |
| **Pedagógicas / Educativas** | V1–V5 | **Pendientes** de validación externa (docentes + piloto) |
| **De impacto / efectividad** | — | **No afirmadas** (requieren estudio controlado longitudinal) |

> **Regla**: Este expediente **no concluye** que TRAZA mejora el aprendizaje, reduce reprobación, es válido psicométricamente, ni es superior a otras herramientas. Concluye que: **el prototipo funciona técnicamente, el diseño diagnóstico es coherente con la literatura, y existe un plan honesto para validar pedagógicamente**.

---

## 15.7 Próximas actualizaciones de conclusiones (gatillos)

| Gatillo | Documentos a actualizar |
|---------|------------------------|
| Revisión docente completada (firmas en `GUIA_REVISION_DOCENTE.md`) | `07_MARCO_TEORICO.md` (referencias validadas), `14_ANALISIS_RESULTADOS.md` (resultados educativos), `15_CONCLUSIONES_PROVISIONALES.md` (sección V) |
| Protocolo piloto aprobado por comité ética | `PROTOCOLO_PILOTO.md` (estado), `10_VIABILIDAD.md` (viabilidad educativa), `11_FACTIBILIDAD_COSTOS.md` (costos piloto) |
| Piloto ejecutado y analizado | `14_ANALISIS_RESULTADOS.md` (sección 14.3), `15_CONCLUSIONES_PROVISIONALES.md` (V1–V5), `EXPEDIENTE_TRAZA_DGETI.md` |
| Registro INDAUTOR concedido | `13_PROPIEDAD_INTELECTUAL.md` (estado), anexos (constancias) |
| Entrega concurso DGETI | `EXPEDIENTE_TRAZA_DGETI.md` (versión final), todos los documentos (revisión final) |

---

## 15.8 Declaración final de honestidad metodológica

> **TRAZA 0.9.0 presenta un prototipo tecnológico funcional y técnicamente verificado, con un diseño diagnóstico fundamentado y un expediente metodológicamente honesto. Las afirmaciones educativas se limitan a lo que el instrumento *diseña para hacer* (generar evidencias observables), no a lo que *ya ha demostrado* (mejorar aprendizaje). La validación pedagógica externa (revisión docente + piloto exploratorio) es el siguiente paso necesario, planificado y documentado — no un trámite completado.**