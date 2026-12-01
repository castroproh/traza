# 9. Propuesta de Valor — TRAZA 0.9.1

## 9.1 Valor cualitativo (aportaciones de diseño)

| Aportación | Descripción | Estado | Evidencia |
|------------|-------------|--------|-----------|
| **Observación de estados reales de ejecución** | Pyodide + `sys.settrace()` captura cada línea, variables, iteraciones, stdout. No simulación. | ✅ Implementado | `src/python/tracer.py`, E2E real |
| **Predicción obligatoria antes de ejecutar** | El estudiante externaliza su razonamiento (salida, variables, iteraciones, explicación, confianza) *antes* de ver la realidad. | ✅ Implementado | `PredictionForm.vue`, máquina de estados |
| **Comparación predicción vs. realidad con divergencia determinable** | Análisis canónico (números/texto), variables, iteraciones; primera divergencia solo cuando determinable. | ✅ Implementado | `analysis.ts`, `AnalysisSummary.vue`, `TraceTable.vue` |
| **Diagnóstico contrastivo (hipótesis rivales explícitas)** | 11 hipótesis diagnósticas en 4 patrones; no una sola "respuesta correcta/incorrecta". | ✅ Implementado | `hypotheses.ts`, `discrimination.ts` |
| **Evidencias en tres estados (`supports`/`insufficient`/`contradicts`)** | `insufficient` es resultado válido y honesto; no se fuerza conclusión. | ✅ Implementado | `evidence.ts`, `educationalFeedback()` |
| **Selección adaptativa determinista y explicable** | Máx. 8 micropruebas; prioriza cobertura → discriminación; cada decisión tiene `reason` auditable. | ✅ Implementado | `selection.ts`, `DiagnosticPanel.vue` |
| **Transferencia a ejercicio nuevo (contexto y valores distintos)** | Observación puntual, no sobreinterpretada; nota de limitación en resumen. | ✅ Implementado | `pact/exercises.ts` (8 ejercicios), `summary.ts` |
| **Funcionamiento 100% local sin servidor de aplicación** | Archivos estáticos; Pyodide en `public/`; `localStorage`; sin backend, sin API. | ✅ Implementado | Build `dist/`, `npm run dev` |
| **Diseño sin recopilación necesaria de datos personales** | Sin formularios de identidad, sin cuentas, sin cookies de tracking, exportación sin PII. | ✅ Implementado | `session.ts`, `summary.ts`, `SEGURIDAD.md` |
| **Arquitectura transparente y auditable** | Código abierto (TypeScript/Python), reglas deterministas, sin IA generativa, sin caja negra. | ✅ Implementado | Repositorio Git, `src/domain/` |
| **Simulador reproducible para validación interna** | Perfiles sintéticos, semillas fijas, 3 experimentos, métricas exportables (JSON/CSV/MD). | ✅ Implementado | `analysis/simulator/` |
| **Prototipo bayesiano experimental aislado** | Comparación con reglas deterministas en mismas sesiones; no integrado en producción. | ✅ Implementado | `bayesian.py`, `comparison_experiment()` |

---

## 9.2 Valor cuantitativo (resultados verificables)

> **Fuente**: Simulador canónico (semilla 2026, 20 sesiones/perfil, 740 sesiones totales, ruido 0.0, selector adaptive). Ver `analysis/simulator/outputs/RESULTS.md` y `results.json`.

### Resultados globales (canónico)

| Métrica | Valor | IC 95% (Wilson, n=740) | Nota |
|---------|-------|------------------------|------|
| **Tasa de resolución** | 91.62% | [89.40% – 93.41%] | Sesiones donde ninguna hipótesis quedó `insufficient` |
| **Abstención (evidencia insuficiente)** | 4.32% | [3.08% – 6.04%] | Sesión sin diagnóstico ni resolución |
| **Sin concepción alternativa** | 45.95% | — | Incluye normativo (23.11%) |
| **Diagnóstico múltiple** | 4.05% | [2.85% – 5.73%] | Varias hipótesis ≥ umbral |
| **Exactitud de identificación*** | 76.47% | [71.68% – 80.67%] | *Solo perfiles con hipótesis generadora (n=340) |
| **Falsos positivos*** | 0.00% | [0.00% – 1.12%] | *Diagnóstico incorrecto ≠ abstención/múltiple |
| **Micropruebas por sesión (media)** | 3.19 | — | Mediana: 3.0; Máx: 7 |
| **Respuestas ambiguas por sesión** | 0.35 | — | Perfiles `ambiguo` elevan este valor |

\* **Denominador de exactitud y falsos positivos**: Solo perfiles con hipótesis generadora única (`hipotesis::H-*` y `error-ocasional::H-*`; n=340). Perfiles `correcto`, `mixto`, `ambiguo`, `inconsistente`, `aleatorio`, `solo-conocidas` **no tienen generadora única** y se excluyen.

---

### Por patrón (selector adaptive, canónico)

| Patrón | Sesiones | Resolución | Exactitud* | Falsos positivos* | Micropruebas media |
|--------|----------|------------|------------|-------------------|-------------------|
| **RANGE** | 160 | 100.00% | 66.67% | 0.00% | 1.18 |
| **ACUMULADORES** | 180 | 85.00% | 75.00% | 0.00% | 2.77 |
| **CONDICIONALES** | 200 | 90.50% | 80.00% | 0.00% | 3.83 |
| **FUNCIONES** | 200 | 92.00% | 80.00% | 0.00% | 4.53 |

*Exactitud y falsos positivos: solo perfiles con hipótesis generadora (n=60, 80, 100, 100 respectivamente).

> **Nota sobre RANGE**: La exactitud 66.67% refleja que el denominador (60) incluye 20 sesiones `error-ocasional::H-RANGE-01` (100% exactitud) y 40 `hipotesis::H-RANGE-01` (100% exactitud), pero los 20 `solo-conocidas::H-RANGE-01` (0% exactitud por diseño) **no están en el denominador**. La resolución es 100% en todos los perfiles.

---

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

> **Interpretación**: `normative` = hipótesis normativa (correcta); `none` = abstención/insuficiente. Cero falsos positivos en canónico (ningún diagnóstico incorrecto ≠ abstención/múltiple).

---

### Experimento de ablación: comparación de selectores (semilla 2028, ruido 0.0 y 0.2, 4,440 sesiones)

| Brazo (patrón::selector) | Resolución | Exactitud* | Abstención | Micropruebas media |
|--------------------------|------------|------------|------------|-------------------|
| **24/adaptativo** (banco 0.7.0: 12 micropruebas) | 85.81% | 90.67% | 3.82% | 3.09 |
| **26/adaptativo** (banco 0.8.0: 26 micropruebas) | 92.50% | 92.02% | 3.89% | 3.24 |
| **26/ganancia de información** (experimental) | 91.96% | 87.79% | 5.54% | 5.40 |
| **26/Bayesiano** (prototipo experimental) | 87.26% | 94.90% | 12.74% | 3.24 |

*Exactitud sobre perfiles con hipótesis generadora.

> **Fuente**: Experimento `selectores` del simulador (semilla 2028). El brazo "24/adaptativo" usa el banco de 0.7.0 (solo RANGE y ACUMULADORES, 12 micropruebas) para comparar evolución. Ver `analysis/simulator/outputs/RESULTS.md` sección "Experimento: selectores".

---

### Resistencia al ruido (perfiles con hipótesis, experimento ruido)

| Métrica | Valor |
|---------|-------|
| Exactitud sin ruido (0.0) | 100.00% |
| Exactitud con ruido (0.1) | 100.00% |
| Exactitud con ruido (0.2) | 59.49% |
| Exactitud con ruido (0.4) | 56.54% |
| **Caída máxima (0.0 → 0.4)** | **43.46%** |

> **Nota**: La caída refleja la sensibilidad de las reglas deterministas a errores aleatorios en perfiles `error-ocasional`. No es una métrica de robustez psicométrica.

---

## 9.3 Clasificación honesta: implementado vs. potencial

| Aportación | Implementada y verificada | Potencial (requiere validación) |
|------------|---------------------------|---------------------------------|
| Ejecución Python real | ✅ | — |
| Predicción obligatoria | ✅ | — |
| Diagnóstico contrastivo | ✅ | — |
| Evidencia `insufficient` | ✅ | — |
| Selección adaptativa explicable | ✅ | — |
| Transferencia observacional | ✅ | — |
| Funcionamiento local/sin PII | ✅ | — |
| **Mejora del aprendizaje** | ❌ | 📝 Requiere piloto + estudio controlado |
| **Reducción de reprobación** | ❌ | 📝 Requiere estudio longitudinal |
| **Validez psicométrica** | ❌ | 📝 Requiere análisis de fiabilidad/validez |
| **Efectividad vs. otras herramientas** | ❌ | 📝 Requiere estudio comparativo |
| **Generalización a otros contextos** | ❌ | 📝 Requiere réplica en otros planteles |

> **Conclusión**: El valor cuantitativo **solo cubre propiedades técnicas del instrumento contra perfiles artificiales**. Cualquier afirmación sobre impacto educativo real está en "Potencial" y requiere la validación planificada (revisión docente + piloto).