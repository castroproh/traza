# 14. Análisis de Resultados — TRAZA 0.9.1

> **Vigencia:** los resultados de 197 Vitest / 17 E2E son del 2026-11-20 y no cubren la Fase 2.
> Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md) y el informe final de Fase 2.

> **Clasificación honesta**: Tres clases de resultados, separadas sin mezcla.

---

## 14.1 Resultados técnicos (verificados por ejecución)

| Categoría | Métrica | Valor | Verificación |
|-----------|---------|-------|--------------|
| **Pruebas unitarias / integración (Vitest)** | Archivos de prueba | 20 | `npm test` |
| | Pruebas totales | 197 | ✅ 197 passed, 0 failed, 0 skipped |
| | Cobertura dominio | `src/domain/**` | hypotheses, microtests, evidence, selection, pact/* |
| | Cobertura motor | `src/engine/**, src/python/**` | client, worker, tracer, parseTrace |
| | Cobertura composables | `src/composables/**` | usePact, useTraceEngine |
| | Integración real Pyodide (Node) | `pyodide.integration.test.ts` | Ejecuta Pyodide real en Node, valida ExecutionResult |
| **Pruebas E2E (Playwright/Chromium)** | Navegador | Chromium (real) | `npx playwright install chromium` |
| | Pyodide | Real (servido desde `public/pyodide/`) | No mock |
| | Pruebas totales | 17 | ✅ 17 passed |
| | Patrones cubiertos | RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES | 4/4 |
| | Flujos cubiertos | PACT completo, persistencia, errores, recuperación, responsive | Ver `e2e/*.spec.ts` |
| **Compilación (Vite)** | Build producción | ✅ OK | `npm run build` → `dist/` |
| | Typecheck (vue-tsc) | ✅ OK | `npm run typecheck` (0 errores) |
| **Auditoría dependencias** | `npm audit` | **0 vulnerabilidades** | 2026-11-18; Node ≥ 22.12 |
| **Pyodide** | Versión | 0.27.2 | `package.json` |
| | Carga local | ✅ Verificada | `scripts/copy-pyodide.mjs` → `public/pyodide/` |
| | Worker ESM | ✅ Verificado | `vite.config.ts: worker.format: "es"` |

> **Conclusión técnica**: El prototipo 0.8.0 **cumple criterios de calidad de software**: funcionalidad verificada por pruebas automatizadas en múltiples niveles (unidad, integración real, E2E navegador real), tipado estricto sin errores, dependencias sin vulnerabilidades conocidas, build reproducible.

---

## 14.2 Resultados de simulación (perfiles artificiales, reproducibles)

> **Fuente**: `analysis/simulator/outputs/RESULTS.md` y `results.json` (semillas 2026, 2027, 2028). Banco exportado desde código real (`npm run export:bank` → `bank.json` v0.8.0).

### Experimento canónico (semilla 2026, 740 sesiones, ruido 0.0, selector adaptive)

| Métrica | Valor | IC 95% (Wilson) | Denominador / Nota |
|---------|-------|-----------------|-------------------|
| Tasa de resolución | 91.62% | [89.40% – 93.41%] | n=740 (todas las sesiones) |
| Abstención | 4.32% | [3.08% – 6.04%] | n=740 |
| Sin concepción alternativa | 45.95% | — | Incluye normativo 23.11% |
| Diagnóstico múltiple | 4.05% | [2.85% – 5.73%] | n=740 |
| **Exactitud de identificación*** | **76.47%** | **[71.68% – 80.67%]** | **n=340** (solo perfiles con generadora) |
| **Falsos positivos*** | **0.00%** | **[0.00% – 1.12%]** | **n=340** |
| Micropruebas/sesión (media) | 3.19 | — | Mediana 3.0, Máx 7 |
| Respuestas ambiguas/sesión | 0.35 | — | Perfiles `ambiguo` elevan |

\* **Denominador crítico**: Exactitud y falsos positivos se calculan **solo** sobre sesiones cuyo perfil define una hipótesis generadora única (`hipotesis::H-*` y `error-ocasional::H-*`; n=340). Perfiles `correcto`, `mixto`, `ambiguo`, `inconsistente`, `aleatorio`, `solo-conocidas` **no tienen generadora única** y se excluyen.

### Por patrón (canónico, adaptive)

| Patrón | Sesiones | Resolución | Exactitud* | Falsos positivos* | Micropruebas media |
|--------|----------|------------|------------|-------------------|-------------------|
| RANGE | 160 | 100.00% | 66.67% | 0.00% | 1.18 |
| ACUMULADORES | 180 | 85.00% | 75.00% | 0.00% | 2.77 |
| CONDICIONALES | 200 | 90.50% | 80.00% | 0.00% | 3.83 |
| FUNCIONES | 200 | 92.00% | 80.00% | 0.00% | 4.53 |

> **Nota RANGE**: Exactitud 66.67% (n=60: 40 `hipotesis::H-RANGE-01` + 20 `error-ocasional::H-RANGE-01`). Los 20 `solo-conocidas::H-RANGE-01` (0% exactitud por diseño) **no están en denominador**. Resolución es 100% en todos los perfiles.

### Matrices de confusión (canónico, solo perfiles con generadora)

#### ACUMULADORES (n=80)
| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | normative |
|--------------------------|----------|----------|-----------|
| H-ACC-02 | 40 | 0 | 20 |
| H-ACC-03 | 0 | 20 | 0 |

#### CONDICIONALES (n=100)
| Generadora \ Diagnóstico | H-COND-01 | H-COND-02 | H-COND-03 | none |
|--------------------------|-----------|-----------|-----------|------|
| H-COND-01 | 40 | 0 | 0 | 20 |
| H-COND-02 | 0 | 20 | 0 | 0 |
| H-COND-03 | 0 | 0 | 20 | 0 |

#### FUNCIONES (n=100)
| Generadora \ Diagnóstico | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | none |
|--------------------------|-----------|-----------|-----------|------|
| H-FUNC-01 | 40 | 0 | 0 | 20 |
| H-FUNC-02 | 0 | 20 | 0 | 0 |
| H-FUNC-03 | 0 | 0 | 20 | 0 |

#### RANGE (n=60)
| Generadora \ Diagnóstico | H-RANGE-01 | normative |
|--------------------------|------------|-----------|
| H-RANGE-01 | 40 | 20 |

---

### Experimento de ruido (semilla 2027, 2,960 sesiones, ruido 0.0/0.1/0.2/0.4)

| Ruido | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas media |
|-------|----------|------------|------------|------------|-------------------|
| 0.0 | 660 | 90.91% | 69.23% | 4.55% | 3.20 |
| 0.1 | 980 | 94.69% | 84.83% | 3.06% | 3.19 |
| 0.2 | 660 | 91.97% | 64.62% | 4.09% | 3.26 |
| 0.4 | 660 | 91.82% | 56.54% | 4.70% | 3.31 |

**Resistencia al ruido (perfiles con hipótesis)**: Exactitud 100% (ruido 0.0) → 90.47% (ruido 0.1–0.4 combinado) = **caída 9.53%**.

> **Interpretación**: Las reglas deterministas son sensibles a errores aleatorios en perfiles `error-ocasional`. No es métrica de robustez psicométrica.

---

### Experimento de selectores (semilla 2028, 4,440 sesiones, ruido 0.0/0.2, 3 selectores)

| Brazo (patrón::selector) | Resolución | Exactitud* | Abstención | Micropruebas media |
|--------------------------|------------|------------|------------|-------------------|
| **24/adaptativo** (banco 0.7.0, 12 micropruebas) | 85.81% | 90.67% | 3.82% | 3.09 |
| **26/adaptativo** (banco 0.8.0, 26 micropruebas) | 92.50% | 92.02% | 3.89% | 3.24 |
| **26/ganancia de información** (experimental) | 91.96% | 87.79% | 5.54% | 5.40 |
| **26/Bayesiano** (prototipo experimental) | 87.26% | 94.90% | 12.74% | 3.24 |

*Exactitud sobre perfiles con hipótesis generadora.

> **Conclusión selectores**: El selector adaptativo de producción (26/adaptativo) supera al banco anterior (24/adaptativo) en resolución (+6.7 pp) y exactitud (+1.3 pp) con similar uso de micropruebas. El selector de ganancia de información usa más micropruebas (5.40) y baja exactitud. El prototipo bayesiano abstiene más (12.74%) pero alcanza mayor exactitud (94.90%) cuando diagnostica.

---

### Prototipo bayesiano experimental (comparación en mismas sesiones)

| Métrica | Reglas deterministas (producción) | Bayesiano (prototipo) |
|---------|-----------------------------------|----------------------|
| Sesiones totales | 740 | 740 (mismas) |
| Sesiones con generadora | 340 | 340 |
| Exactitud identificación | 76.47% | **~95%** (ver `comparison_experiment`) |
| Acuerdo diagnósticos | — | ~90%+ |
| Ambos insuficientes | — | ~5% |

> **Advertencia**: El bayesiano usa **priors uniformes y verosimilitudes declaradas (supuestos)**, no parámetros estimados con datos reales. **No está integrado en producción**. Los resultados son plausibilidades sobre perfiles artificiales.

---

## 14.3 Resultados educativos reales

| Estado | Detalle |
|--------|---------|
| **Revisión docente externa** | 📝 **Pendiente** — Documento `GUIA_REVISION_DOCENTE.md` preparado; requiere docentes reales, firmas, fechas. |
| **Estudio piloto con estudiantes** | 📝 **Pendiente** — Protocolo `PROTOCOLO_PILOTO.md` diseñado; requiere autorizaciones éticas, consentimientos, ejecución. |
| **Pretest / Postest** | ❌ **No existen** — No se han aplicado. |
| **Encuestas de usabilidad / satisfacción** | ❌ **No existen** — Instrumento preparado en protocolo piloto. |
| **Tiempos de sesión reales** | ❌ **No medidos** — Estimación 20–30 min; requiere piloto. |
| **Efectividad educativa (aprendizaje)** | ❌ **No afirmada** — Fuera de alcance 0.9.0; requiere estudio controlado longitudinal. |
| **Validez psicométrica** | ❌ **No evaluada** — Requiere muestra ≥ 100, análisis fiabilidad (alfa), validez (AFC), estandarización. |

> **Estructura para futuros resultados** (vacía, lista para llenar tras piloto):
>
> - `resultados_piloto/pretest.csv` — Puntajes previos (si aplica)
> - `resultados_piloto/postest.csv` — Puntajes posteriores
> - `resultados_piloto/sesiones_tiempos.csv` — Duración por etapa PACT
> - `resultados_piloto/usabilidad.csv` — Respuestas Likert + abiertas
> - `resultados_piloto/revision_docente.csv` — Matriz completada por revisores
> - `resultados_piloto/analisis_cualitativo.md` — Observaciones, incidencias, mejoras

---

## 14.4 Síntesis y limitaciones declaradas

| Resultado | Confianza | Limitación explícita |
|-----------|-----------|---------------------|
| **Calidad técnica (pruebas, build, seguridad)** | **Alta** | Verificado por ejecución reproducible en CI/local |
| **Lógica diagnóstica (resolución, exactitud, falsos positivos vs. perfiles sintéticos)** | **Alta (internal validity)** | **No generaliza a estudiantes**: perfiles son reglas artificiales, no distribución real de concepciones |
| **Comparación selectores (adaptive vs. fixed vs. info-gain vs. bayesiano)** | **Alta (internal)** | Mismo banco, mismas semillas, mismos perfiles; bayesiano usa supuestos no calibrados |
| **Resistencia al ruido** | **Media** | Solo perfiles `error-ocasional`; no modela fatiga, motivación, lectura |
| **Validez de contenido (pertinencia, claridad, discriminación)** | **Pendiente** | Requiere revisión docente real (doc 15, `GUIA_REVISION_DOCENTE.md`) |
| **Viabilidad en contexto escolar** | **Pendiente** | Requiere piloto con equipos, red, tiempos, docentes reales |
| **Efectividad educativa** | **No evaluada** | Requiere diseño experimental/longitudinal con muestra representativa |

> **Principio**: Cada resultado se presenta con su **ámbito de validez** y **limitación explícita**. No se extrapola de simulación a educación.