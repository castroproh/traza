# 4. Hipótesis — TRAZA 0.9.1

## Distinción fundamental: dos tipos de hipótesis

| Tipo | Naturaleza | Cantidad | Estado |
|------|------------|----------|--------|
| **Hipótesis diagnósticas** | Explicaciones alternativas sobre el razonamiento del estudiante que el instrumento contrasta mediante micropruebas. Parte del *diseño del instrumento*. | 11 (implementadas en `src/domain/diagnosis/hypotheses.ts`) | **VERIFICADO** (extraíbles de código) |
| **Hipótesis de investigación** | Proposición evaluable empíricamente en un estudio piloto. Parte de la *investigación educativa*. | 1 principal + preguntas asociadas | **PENDIENTE** (requiere refinamiento con asesor metodológico) |

> **No se confunden**: Las hipótesis diagnósticas son *objeto del instrumento*; la hipótesis de investigación es *objeto del estudio que evaluará el instrumento*.

---

## 4.1 Hipótesis diagnósticas (11 implementadas)

Son las once hipótesis que TRAZA intenta contrastar mediante las 26 micropruebas de sus cuatro patrones. Cada hipótesis tiene: ID estable, título, descripción, comportamiento esperado, respuestas predichas, evidencias de apoyo/contradicción, alternativas y limitaciones declaradas.

### Patrón RANGE — Límite superior de `range()` (2 hipótesis)

| ID | Título | Descripción | Normativa |
|----|--------|-------------|-----------|
| **H-RANGE-01** | Límite superior inclusivo | El estudiante espera que el segundo argumento de `range()` también se incluya en la secuencia generada. | No |
| **H-RANGE-02** | Límite superior exclusivo | El estudiante reconoce que el límite superior de `range()` se excluye (semántica correcta de Python). | **Sí** |

**Micropruebas asociadas (8)**: `range-iteracion-01`, `range-cero-01`, `range-valor-inicial-01`, `range-pequeno-01`, `range-tabla-01`, `range-negativo-01`, `range-un-argumento-01` (+ 1 más en banco completo).

---

### Patrón ACUMULADORES — Conservación del estado (3 hipótesis)

| ID | Título | Descripción | Normativa |
|----|--------|-------------|-----------|
| **H-ACC-01** | Acumulación correcta | El estudiante comprende que el valor anterior se conserva y se actualiza acumulativamente. | **Sí** |
| **H-ACC-02** | Sustitución del acumulador | El estudiante confunde la acumulación con reemplazar el valor anterior por el valor actual de la iteración. | No |
| **H-ACC-03** | Inicialización no incorporada | El estudiante no incorpora el valor inicial del acumulador y cuenta como si empezara en cero. | No |

**Micropruebas asociadas (7)**: `acc-final-01`, `acc-secuencia-01`, `acc-inicial-01`, `acc-imprime-01`, `acc-general-01`, `acc-parcial-01`, `acc-inicial-cero-02`.

---

### Patrón CONDICIONALES — Evaluación de condiciones (3 hipótesis)

| ID | Título | Descripción | Normativa |
|----|--------|-------------|-----------|
| **H-COND-01** | Confusión entre `and` y `or` | El estudiante evalúa `and` como si fuera `or`: basta que una parte sea verdadera. | No |
| **H-COND-02** | Confusión entre `or` y `and` | El estudiante evalúa `or` como si fuera `and`: exige que ambas partes sean verdaderas. | No |
| **H-COND-03** | Interpretación de `not` | El estudiante invierte o ignora el efecto de `not` al decidir la rama. | No |

**Micropruebas asociadas (6)**: `cond-and-01`, `cond-and-02`, `cond-or-01`, `cond-or-02`, `cond-not-01`, `cond-not-02`.

---

### Patrón FUNCIONES — Funciones, parámetros y ámbito (3 hipótesis)

| ID | Título | Descripción | Normativa |
|----|--------|-------------|-----------|
| **H-FUNC-01** | Confusión entre `return` y `print` | El estudiante cree que imprimir dentro de una función equivale a devolver un valor, o que `return` no produce un valor utilizable. | No |
| **H-FUNC-02** | Confusión entre parámetros y argumentos | El estudiante confunde el nombre del parámetro con el valor del argumento, o invierte el orden de los argumentos. | No |
| **H-FUNC-03** | Alcance local no reconocido | El estudiante espera que las variables locales de una función sigan existiendo fuera de ella o que modifiquen variables globales. | No |

**Micropruebas asociadas (6)**: `func-print-01`, `func-param-01`, `func-local-print-01`, `func-local-param-01`, `func-return-02`, `func-scope-02`.

---

### Resumen del banco diagnóstico 0.8.0

| Métrica | Valor |
|---------|-------|
| Patrones | 4 |
| Hipótesis diagnósticas | 11 |
| Micropruebas | 26 |
| Pares de discriminación | 10 |
| Ejercicios PACT (principal + transferencia) | 8 |
| Límite de micropruebas por sesión | 8 (configurable) |

> **Verificación**: Todos los datos arriba son extraíbles directamente de `src/domain/diagnosis/hypotheses.ts`, `microtests.ts`, `discrimination.ts` y `exercises.ts`. El simulador exporta `bank.json` con estos mismos números (versión 0.8.0, 11 hipótesis, 26 micropruebas, 10 pares).

---

## 4.2 Hipótesis de investigación (para estudio piloto)

### Formulación inicial

> **H1**: "El uso de una secuencia de predicción, análisis, contraste y transferencia (ciclo PACT) permite obtener evidencias más detalladas sobre el razonamiento algorítmico de estudiantes principiantes que la observación exclusiva del resultado final de un programa."

### Evaluación de medibilidad

| Criterio | Evaluación | Acción requerida |
|----------|------------|------------------|
| **Variable independiente** | Ciclo PACT (instrumento TRAZA) vs. observación de resultado final (control) | Definir claramente el protocolo de control |
| **Variable dependiente** | "Evidencias más detalladas" → operacionalizar: número de hipótesis discriminadas, frecuencia de `insufficient`, concordancia docente-instrumento, utilidad percibida | Construir rúbrica de "detalle de evidencia" |
| **Población** | Estudiantes de 3er/4to semestre CBTIS 224, primera materia de programación | Criterios de inclusión/exclusión en protocolo piloto |
| **Diseño** | Piloto exploratorio, no experimental controlado aleatorizado | Justificar alcance exploratorio |
| **Medición** | Cuantitativa (conteos, frecuencias) + cualitativa (observación docente, usabilidad) | Instrumentos en `PROTOCOLO_PILOTO.md` |

**Conclusión**: La formulación inicial **es medible** si se operacionaliza "evidencias más detalladas" como indicadores concretos (ver tabla). Requiere refinamiento con asesor metodológico antes del protocolo final.

---

### Pregunta de investigación asociada

> **PI**: "¿En qué medida una secuencia de predicción, análisis, contraste y transferencia facilita la identificación de dificultades observables en el razonamiento algorítmico de estudiantes principiantes de programación?"

### Subpreguntas operativas

1. **Comprensibilidad**: ¿Entienden los estudiantes las instrucciones de cada etapa PACT sin ayuda continua del docente?
2. **Funcionamiento técnico**: ¿Se completa el ciclo sin errores de Pyodide, timeouts, o pérdida de sesión en equipos escolares?
3. **Discriminación**: ¿Las micropruebas generan evidencias `supports`/`contradicts` (no solo `insufficient`) en perfiles reales?
4. **Duración**: ¿Cuánto tarda una sesión completa (predicción + análisis + contraste + transferencia + resumen)?
5. **Utilidad docente**: ¿El resumen exportado (observaciones, hipótesis sin resolver, limitaciones) es accionable para el docente?
6. **Transferencia**: ¿La observación puntual en el ejercicio de transferencia correlaciona con la evidencia del contraste?

---

### Hipótesis nula (para diseño estadístico futuro)

> **H0**: No hay diferencia en el nivel de detalle de las evidencias sobre razonamiento algorítmico obtenidas mediante el ciclo PACT respecto a la observación del resultado final de un programa, medida mediante los indicadores operacionalizados.

> **Nota**: El piloto 0.9.0 es **exploratorio**; no tiene potencia estadística para rechazar H0. Su objetivo es viabilidad, usabilidad y refinamiento de instrumentos. Un estudio de efectividad requeriría muestra mayor, diseño controlado y aprobación ética completa.