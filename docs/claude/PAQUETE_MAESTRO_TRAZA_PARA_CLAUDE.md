# PAQUETE MAESTRO PARA CLAUDE - TRAZA
## 0. INSTRUCCIONES DE LECTURA

Este documento debe leerse en conjunto con:
1. Los PDF oficiales de la convocatoria XXIX CNPyPE 2027 (bases, anexos, rúbricas).
2. Los documentos en `docs/claude/` subdirectorios.
3. La inspección del repositorio `/Users/castrohernandez/Developer/traza` cuando sea necesario.

**Atención:** No asumas que las estrellas, diagnósticos o afirmaciones de informes anteriores son hechos comprobados. Contrasta toda afirmación técnica con el código real del repositorio.

**Fecha de referencia:** 1 de diciembre de 2026  
**Rama Git:** `redesign/doble-trazo`  
**HEAD:** `16c2db1`  
**Versión del proyecto:** 0.8.0 (package.json)  
**Pruebas:** 232 de 232 Vitest passing, build exitoso

---

## 1. IDENTIDAD DE TRAZA

### 1.1 Idea central
**El estudiante predice. Python ejecuta. TRAZA revela qué ocurrió y dónde se separaron ambas cosas.**

### 1.2 Metodología PACT
- **P — Predicción:** El estudiante anticipa qué ocurrirá con el programa.
- **A — Análisis:** Se ejecuta Python real en el navegador mediante Pyodide/Web Worker.
- **C — Contraste:** Se comparan la predicción y la realidad.
- **T — Transferencia:** Se aplica el razonamiento a un nuevo ejercicio.

### 1.3 Público objetivo
Estudiantes de bachillerato tecnológico. El diseño debe ser accesible y comprensible sin asumir conocimientos previos de programación avanzada.

### 1.4 Zonas protegidas (no modificar)
- `src/engine/`, `src/python/tracer.py`, `TRACE_LIMITS`, `src/domain/types.ts`, `parseTrace.ts`
- Contrato de eventos de traza, `src/domain/diagnosis/`, `src/content/**`
- `docs/expediente_*`, `analysis/`, `PLAN_TRAZA_2_0.md`

---

## 1. IDENTIDAD DE TRAZA

### 1.1 Idea central
**El estudiante predice. Python ejecuta. TRAZA revela qué ocurrió y dónde se separaron ambas cosas.**

### 1.2 Metodología PACT
- **P — Predicción:** El estudiante anticipa qué ocurrirá con el programa.
- **A — Análisis:** Se ejecuta Python real en el navegador mediante Pyodide/Web Worker.
- **C — Contraste:** Se comparan la predicción y la realidad.
- **T — Transferencia:** Se aplica el razonamiento a un nuevo ejercicio.

### 1.3 Público objetivo
Estudiantes de bachillerato tecnológico. El diseño debe ser accesible y comprensible sin asumir conocimientos previos de programación avanzada.

### 1.4 Zonas protegidas (no modificar)
- `src/engine/`, `src/python/tracer.py`, `TRACE_LIMITS`, `src/domain/types.ts`, `parseTrace.ts`
- Contrato de eventos de traza, `src/domain/diagnosis/`, `src/content/**`
- `docs/expediente_*`, `analysis/`, `PLAN_TRAZA_2_0.md`
---

## 2. ARQUITECTURA TÉCNICA

### 2.1 Stack tecnológico

| Tecnología | Uso en TRAZA | Versión | Archivos clave |
|------------|-------------|---------|----------------|
| **Vue 3** | Framework de interfaz | 3.x | `src/main.ts`, `src/App.vue` |
| **TypeScript** | Tipado estricto | `tsconfig.json` | `src/domain/types.ts` |
| **Vite** | Build tool | `package.json` | `vite.config.ts` |
| **Pyodide** | Ejecución Python en navegador | `scripts/copy-pyodide.mjs` | `public/pyodide/` |
| **Web Worker** | Aislamiento de ejecución | `src/engine/browserWorker.ts` | `src/engine/` |
| **CSS propio** | Sistema visual | `src/styles.css`, `src/styles/tokens.css` | Varios componentes |
| **Vitest** | Testing unitario | `package.json` | `tests/` |
| **Playwright** | Testing E2E | `package.json` | `playwright.config.ts` |

### 2.2 Mapa de arquitectura (capas)

1. **Presentación** — Componentes Vue, vistas, UI
2. **Componen** — `src/components/`, `src/components/ui/`
3. **Estado** — `useTraceEngine`, `usePact`, composables
4. **Dominio** — `src/domain/`, tipos, ejercicios, diagnóstico
5. **Ejecución** — Motor Python, Pyodide, Worker
6. **Persistencia** — `localStorage`, `sessionStorage`
7. **Pruebas** — Vitest, Playwright

### 2.3 Flujo de ejecución real

1. Estudiante escribe código en el editor (PythonEditor.vue)
2. Presiona Ctrl/Cmd+Enter o hace clic en Ejecutar
3. El código se envía al Web Worker
4. Pyodide carga y ejecuta el código
5. Se generan eventos de traza por cada paso
6. La interfaz actualiza: cabeza de ejecución, valores de variables, salida
7. La traza se representa visualmente (Pista Doble, Marcas de registro)
8. El estudiante puede predecir, ejecutar, contrastar y transferir
---
## 3. FUNCIONAMIENTO REAL DE TRAZA

### 3.1 Recorrido del estudiante

| Paso | Acción del usuario | Interfaz | Sistema interno | Componente |
|------|-------------------|----------|-----------------|------------|
| 1 | Abre la aplicación | Inicio, Laboratorio | Carga de recursos | `src/main.ts` |
| 2 | Accede al laboratorio | Selecciona "Experimentar" | Estado "Preparando Python" | `src/views/ExperimentView.vue` |
| 3 | Escribe o carga código | `textarea` en PythonEditor | Validación sintáctica | `src/components/PythonEditor.vue` |
| 4 | Realiza predicción | Completar campos PACT | Guarda predicción | `src/components/PredictionForm.vue` |
| 5 | Ejecuta Python | Ctrl+Enter o botón Ejecutar | `Pyodide.runPython()` | `src/engine/browserWorker.ts` |
| 6 | Observa la salida | Consola, Variables | `stdout` del código | `src/components/core/ConsoleView.vue` |
| 7 | Examina variables | Tabla de variables | Estado por paso | `src/components/core/VariableMemoryView.vue` |
| 8 | Recorre la traza | Reproductor, slider | Events por paso | `src/components/PACTProgress.vue` |
| 9 | Contrasta predicción | Pista Doble, Marca de registro | Dif. entre esperado/real | `src/components/ui/DoubleTrace.vue` |
| 10 | Transfiere aprendizaje | Nuevo ejercicio, ficha de memoria | Datos reales de sesión | `src/components/TransferStage.vue` |

### 3.2 Estados funcionales comprobados

| Estado | Qué muestra | Componente | Verificado |
|--------|-------------|------------|------------|
| Vacío | Código sin ejecutar, "Predecir primero" | `PythonEditor.vue` | ✓ |
| Preparando Python | Indicador indeterminado, escritura bloqueada | `ExecutionControls.vue` | ✓ |
| Ejecutando | Botón "Ejecutando…", cursor en traza | `ExecutionControls.vue` | ✓ |
| Terminó | Cabezal en paso 1, regla poblada | `TraceTable.vue` | ✓ |
| Traza desactualizada | Aviso "El código cambió" | `TraceTable.vue` | ✓ |
| Error | Marque ✕ en margen, código intacto | `TraceTable.vue` | ✓ |
| Python no disponible | Mensaje "Reintentar" | `ConsoleView.vue` | ✓ |

### 3.3 Matriz de trazabilidad documental

| Afirmación | Implementada | Documentada | Evidencia |
|------------|-------------|-------------|-----------|
| Predicción guarda información | ✓ | ✓ | `PredictionForm.vue` |
| Ejecutar usa Pyodide | ✓ | ✓ | `browserWorker.ts` |
| Traza muestra eventos por paso | ✓ | ✓ | `TraceTable.vue` |
| Estados Vacío/Error/Terminado | ✓ | ✓ | Múltiples componentes |
| Laboratorio funciona offline | ✓ | ✓ | Testing offline |
| Modo proyector disponible | ✓ | parcial | `src/styles.css` media queries |

---
## 4. METODOLOGÍA PACT EN PROFUNDIDAD

### P — Predicción

- **Qué solicita al estudiante:** Anticipar el comportamiento del programa antes de ejecutarlo
- **Qué campos existen:** Campo de texto para la predicción, selector de confianza (si aplica), espacio para explicación
- **Cómo se guarda:** Almacenado en `traza:pact-session` o almacenamiento local equivalente
- **Qué validaciones utiliza:** Que el campo no esté vacío, formato de sintaxis básica
- **Qué función pedagógica pretende cumplir:** Forzar al estudiante a pensar antes de ver el resultado, crear un punto de comparación

### A — Análisis

- **Cómo ocurre la ejecución:** Pyodide carga el entorno Python, se ejecuta el código paso a paso
- **Cómo se representa:** A través de la Pista Doble, el cabezal de ejecución, los valores en línea
- **Qué información puede observarse:** Valores de variables después de cada paso, salida estándar, eventos de traza
- **Qué variables están disponibles:** Las que fueron definidas y modificadas durante la ejecución
- **Cómo se recorre la traza:** Usando el reproductor (anterior, play, siguiente), el slider de velocidad, el cabezal en la línea de código

### C — Contraste

- **Cómo se comparan la predicción y la ejecución:** A través de la Pista Doble (fila superior: predicción/índigo, fila inferior: realidad/verde azulado)
- **Qué comparaciones existen realmente:** Coincidencia (los trazos se fusionan), Divergencia (marca de registro ámbar en el primer punto de separación)
- **Cómo se identifican diferencias:** La marca de registro señala la línea y paso exacto donde ocurrieron; los hilos de conexión muestran qué tokens coinciden o no
- **Qué evidencias proporciona el sistema:** La Pista Doble con los glifos ✓ (coincidencia) y ≠ (divergencia); las evidencias navegables que saltan al paso correspondiente
- **Qué limitaciones presenta:** No infiere causas ni hipótesis; solo muestra diferencias léxicas; requiere datos reales del modelo

### T — Transferencia

- **Cómo se plantea:** Nuevo ejercicio con la misma disposición (Hoja/Evidencia/Regla), ficha de memoria con datos reales
- **Cómo se conecta con el ejercicio siguiente:** La ficha solo muestra información real de la sesión anterior; resalta únicamente diferencias respaldadas por datos
- **Qué información se conserva:** Datos reales de la sesión previa, no probabilidades ni hipótesis
- **Qué está implementado:** Ficha de memoria con datos reales; resumen de tres voces (Observado, Inferido, Límites)
- **Qué está pendiente:** Validación empírica de que la transferencia ocurre en el aula

---
## 5. DOBLE TRAZO: SISTEMA VISUAL Y ESTADO DE IMPLEMENTACIÓN

### P — Predicción

- **Qué solicita al estudiante:** Anticipar el comportamiento del programa antes de ejecutarlo
- **Qué campos existen:** Campo de texto para la predicción, selector de confianza (si aplica), espacio para explicación
- **Cómo se guarda:** Almacenado en `traza:pact-session` o almacenamiento local equivalente
- **Qué validaciones utiliza:** Que el campo no esté vacío, formato de sintaxis básica
- **Qué función pedagógica pretende cumplir:** Forzar al estudiante a pensar antes de ver el resultado, crear un punto de comparación

### A — Análisis

- **Cómo ocurre la ejecución:** Pyodide carga el entorno Python, se ejecuta el código paso a paso
- **Cómo se representa:** A través de la Pista Doble, el cabezal de ejecución, los valores en línea
- **Qué información puede observarse:** Valores de variables después de cada paso, salida estándar, eventos de traza
- **Qué variables están disponibles:** Las que fueron definidas y modificadas durante la ejecución
- **Cómo se recorre la traza:** Usando el reproductor (anterior, play, siguiente), el slider de velocidad, el cabezal en la línea de código

### C — Contraste

- **Cómo se comparan la predicción y la ejecución:** A través de la Pista Doble (fila superior: predicción/índigo, fila inferior: realidad/verde azulado)
- **Qué comparaciones existen realmente:** Coincidencia (los trazos se fusionan), Divergencia (marca de registro ámbar en el primer punto de separación)
- **Cómo se identifican diferencias:** La marca de registro señala la línea y paso exacto donde ocurrieron; los hilos de conexión muestran qué tokens coinciden o no
- **Qué evidencias proporciona el sistema:** La Pista Doble con los glifos ✓ (coincidencia) y ≠ (divergencia); las evidencias navegables que saltan al paso correspondiente
- **Qué limitaciones presenta:** No infiere causas ni hipótesis; solo muestra diferencias léxicas; requiere datos reales del modelo

### T — Transferencia

- **Cómo se plantea:** Nuevo ejercicio con la misma disposición (Hoja/Evidencia/Regla), ficha de memoria con datos reales
- **Cómo se conecta con el ejercicio siguiente:** La ficha solo muestra información real de la sesión anterior; resalta únicamente diferencias respaldadas por datos
- **Qué información se conserva:** Datos reales de la sesión previa, no probabilidades ni hipótesis
- **Qué está implementado:** Ficha de memoria con datos reales; resumen de tres voces (Observado, Inferido, Límites)
- **Qué está pendiente:** Validación empírica de que la transferencia ocurre en el aula

---
## 5. DOBLE TRAZO: SISTEMA VISUAL Y ESTADO DE IMPLEMENTACIÓN
