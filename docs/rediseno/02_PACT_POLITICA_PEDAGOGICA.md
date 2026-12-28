# TRAZA 2.0 — Metodología PACT y política pedagógica

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Commit HEAD:** `39237b6`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` (convenciones y etiquetas)

---

## 1. Metodología PACT

**PACT** significa **Predicción, Análisis, Contraste y Transferencia**. Es el marco pedagógico que estructura cada recorrido del estudiante en TRAZA. Cada etapa tiene un propósito distinto y están diseñadas para construirse recursivamente.

### 1.1 Etapas del PACT

| Etapa | Propósito | Marca de evidencia requerida |
|---|---|---|
| **Predicción** `[HECHO]` | El estudiante escribe qué espera que suceda (salida, variables, iteraciones) antes de ejecutar. | `prediction_submitted` en evidencia IA `[PROPUESTA]`; sesión `prediction` en `PactSession` `[HECHO]` |
| **Análisis** `[HECHO]` | Se compara la predicción con la ejecución real. Se identifican coincidencias y divergencias. | `main_analysis` en evidencia IA; `outputMatches`, `iterationsMatch`, `allMatch`, `divergenceKind` `[HECHO]` |
| **Contraste** `[HECHO]` | El estudiante revisa la traza y responde a micropruebas. Sus respuestas se evalúan contra hipótesis objetivo. | `contrast_answer` en evidencia IA; `evaluations`, `hypothesis_status` `[HECHO]` |
| **Transferencia** `[HECHO]` | El estudiante resuelve un ejercicio variante, aplicando el razonamiento anterior. | `transfer_prediction`, `transfer_analysis`, `transfer_evidence` en evidencia IA `[PROPUESTA]` |
| **Completado** `[HECHO]` | El recorrido PACT finaliza. La sesión se marca como `completed`. | `completedAt` en `PactSession` `[HECHO]` |

### 1.2 Componentes del dominio

| Componente | Archivo | Descripción |
|---|---|---|
| Patrones de diagnóstico | `src/domain/diagnosis/hypotheses.ts` | 4 patrones (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES) con hipótesis objetivo |
| Micropruebas | `src/domain/diagnosis/microtests.ts` | 26 micropruebas distribuidas en los 4 patrones |
| Ejercicios | `src/domain/pact/exercises.ts` | 4 ejercicios (uno por patrón) con principal y transferencia |
| Variables a predecir | `src/domain/pact/exercises.ts` | Lista de variables a predecir por patrón |
| Evaluación de micropruebas | `src/domain/diagnosis/evidence.ts` | `evaluateMicrotest` determina `supported`, `contradicted`, `insufficient` |
| Selección adaptativa | `src/domain/diagnosis/selection.ts` | `selectMicrotest` recalcula desde las respuestas |
| Estado de hipótesis | `src/domain/diagnosis/hypotheses.ts` | `supported`, `contradicted`, `unresolved` por patrón |

---

### 1.3 Flujo PACT en el código

1. **Crear sesión:** `createPactSession()` — inicia en `prediction`, `mainExerciseId`, hipótesis todas en `insufficient`.
2. **Registrar predicción:** `submitPrediction()` — valida campos, avanza a `analysis`, congela predicción con `freezePrediction()`.
3. **Ejecutar ejercicio:** `runSource()` → motor Python → `ExecutionResult` con snapshots.
4. **Registrar análisis:** `recordAnalysis()` — compara predicción vs resultado real, produce `PactAnalysis` con `variableDiffs`, `outputMatches`, etc.
5. **Entrar contraste:** `enterContrast()` — avanza a `contrast`, limpia respuestas previas.
6. **Registrar respuesta de contraste:** `recordContrastAnswer()` — evalúa microprueba, produce `ContrastAnswer` con `evaluations`.
7. **Selección adaptativa:** `contrastSelection()` — recalcula qué hipótesis están `supported`, `contradicted`, `unresolved`.
8. **Completar contraste:** `completeContrast()` — si no hay hipótesis pendientes, marca `contrast.completed: true`.
9. **Transferencia:** `submitTransferPrediction()` → `recordTransferAnalysis()` → `completeSession()`.

---

## 2. Política pedagógica por etapa PACT

### 2.1 Predicción

**Principio:** La predicción debe registrarse antes de ejecutar el programa. No se revela la solución.

**Criterios de aceptación pedagógicas:**
- La predicción debe incluir `expectedOutput`, `expectedVariables`, `expectedIterations` y `confidence` (0–100).
- La explicación (`explanation` libre) es del estudiante y **no se envía a IA por defecto** (`AI_EVIDENCE_FORBIDDEN_FIELDS` incluye `explanation`).
- El estudiante debe escribir su razonamiento; no se muestra la respuesta correcta hasta después del contraste.

**Sugerencia de ayuda (Capa A) si no hay predicción:**
> "Todavía no hay una predicción registrada. Antes de interpretar la ejecución, escribe qué esperas que haga el programa y por qué."

### 2.2 Análisis

**Principio:** El análisis debe orientar al estudiante para leer la traza real, no para copiarla.

**Criterios de aceptación pedagógicas:**
- `outputMatches`: ¿la salida observada coincide con la predicción?
- `iterationsPredicted` vs `iterationsMatch`: ¿el número de iteraciones fue correcto?
- `allMatch`: ¿todo coincide?
- `divergenceKind`: si hay divergencia, ¿es de `output`, `iterations` o `variables`?
- `variableMismatchNames`: qué variables tenían valores diferentes.

**Sugerencia de ayuda (Capa A) si el análisis no está completo:**
> "Tu predicción está registrada, pero todavía no hay una ejecución observada con la que compararla. Ejecuta el ejercicio para contrastar lo que esperabas con lo que ocurre."

### 2.3 Contraste

**Principio:** El contraste es donde el estudiante demuestra comprensión mediante respuestas a micropruebas. No es un examen de "verdad o falsedad", sino una evidencia estructurada.

**Criterios de aceptación pedagógicas:**
- Cada microprueba tiene una `microtestId`, una pregunta y la respuesta del estudiante.
- La respuesta se evalúa con `evaluateMicrotest()`, que determina el `EvidenceState` (`supported`, `insufficient`, `contradicted`).
- `hypothesis_status` registra qué hipótesis del patrón están `supported`, `contradicted`, `unresolved`.
- Se deben responder todas las hipótesis objetivo del patrón para completar el contraste.

**Sugerencia de ayuda (Capa A) si no hay respuestas de contraste:**
> "Aún no hay respuestas de contraste que permitan distinguir explicaciones alternativas. Responde a las micropruebas del ejercicio para comparar tu comprensión con los resultados observados."

### 2.4 Transferencia

**Principio:** La transferencia evalúa si el estudiante puede aplicar el razonamiento a un nuevo ejercicio variante. No se califica automáticamente como "verdadero".

**Criterios de aceptación pedagógicas:**
- Se propone una actividad variante (no el mismo ejercicio exacto).
- Se pide al estudiante que anticipe su efecto (predicción de transferencia).
- Se registra `transfer_prediction` y `transfer_analysis` como evidencia estructurada.
- Se emite una observación puntual: `correct: booleano` pero **nunca se afirma comprensión consolidada**.

**Sugerencia de ayuda (Capa A) en transferencia:**
> "La transferencia coincide en este ejercicio puntual; no mide dominio consolidado." o  
> "La transferencia no coincide en este ejercicio puntual; es una observación para revisar, no una etiqueta."

---

## 3. Lista blanca de evidencia para IA

`buildEvidencePacket()` (`src/ai/evidence.ts`) es el **único** constructor que recibe la IA. Congela en profundidad y incluye únicamente:

| Elemento | Campos permitidos | Queda excluido |
|---|---|---|
| `session.context` | `patternId`, `stage` | — |
| `main.prediction` | Solo `confidence` (entero 0–100); **no** la explicación ni la salida esperada escrita | `explanation`, `expectedOutput` completa |
| `main.analysis` | `outputMatches`, `iterationsPredicted`, `iterationsMatch`, `allMatch`, `divergenceKind`, nombres de variables en desajuste (solo de la lista del ejercicio), contadores de iteraciones | Explicación libre, variables no en la lista, salida cruda |
| `contrast.answer.<id>` | `microtestId` de catálogo y evaluaciones `{ hypothesisId, state }` recalculadas desde la respuesta; **no** la respuesta textual | Respuesta del estudiante completa, texto libre |
| `contrast.hypotheses` | Ids de hipótesis del patrón en `supported`, `contradicted`, `unresolved` | — |
| `transfer.prediction` | Solo la marca de existencia | Predicción completa, explicación |
| `transfer.analysis` | `outputMatches`, `allMatch` | Análisis completo |
| `transfer.evidence` | `correct` booleano | Evidencia completa |
| Metadatos del paquete | `schemaVersion`, `patternId`, `stage`, `evidence` | — |

### Queda excluido de la lista blanca (campo prohibido para IA):
- Código fuente del estudiante o de ejercicios
- Explicaciones libres, respuestas textuales del estudiante
- Salidas crudas esperadas u observadas
- Historial de ejecuciones
- `sessionId`
- Fechas
- Mensajes de error
- Cualquier campo personal estructurado

Validado en `tests/unit/ai/assistant.test.ts` 15 pruebas: inyecta texto malicioso y un correo de ejemplo; verifica que no aparecen en el paquete serializado ni en la sugerencia local.