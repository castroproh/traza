# 8. Descripción del Desarrollo e Implementación del Prototipo — TRAZA 0.9.1

> **Vigencia:** las cifras de pruebas de este documento son del 2026-11-20. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md) para el estado actual.

## 8.1 Arquitectura tecnológica

| Capa | Tecnología | Versión | Papel en TRAZA |
|------|------------|---------|----------------|
| **Framework UI** | Vue 3 (Composition API, `<script setup>`) | 3.5.45 | Reactividad, componentes, enrutamiento implícito por etapas PACT |
| **Lenguaje** | TypeScript (strict mode) | 5.6.x | Tipado estático en dominio, mensajes Worker, máquina de estados |
| **Bundler/Dev** | Vite | 6.4.6 | Dev server, build producción, copia Pyodide a `public/`, Worker ESM |
| **Ejecución Python** | Pyodide (CPython compilado a WebAssembly) | 0.27.2 | Runtime real en navegador; `sys.settrace()`, `print`, `range`, builtins reducidos |
| **Concurrencia** | Web Worker (tipo módulo, ESM) | Nativo | Aislamiento de hilo principal; carga Pyodide una vez; mensajes tipados JSON |
| **Trazador** | `sys.settrace()` en `src/python/tracer.py` | CPython 3.11 (WASM) | Eventos `line`, `call`, `return`, `exception`; límite 2000 eventos |
| **Pruebas unitarias** | Vitest | 5.1.1 | 197 pruebas: dominio, integración Pyodide real en Node, máquina de estados |
| **Pruebas E2E** | Playwright + Chromium | 1.65.1 | 17 pruebas: navegador real, Pyodide real, flujo PACT completo, errores, persistencia |
| **Estilos** | CSS propio (custom properties, Grid/Flex) | — | Sin frameworks UI; diseño adaptable (desktop/tablet/móvil) |
| **Persistencia** | `localStorage` (clave `traza:pact-session`) | Nativo | Esquema versionado (v1), validación al cargar, recálculo de evidencias |
| **Exportación** | JSON (Blob + `URL.createObjectURL`) | Nativo | Sesión completa con versión de instrumento y esquema, sin PII |

> **Decisiones clave**:
> - **Worker ESM** (`worker.format: "es"`) evita pre-empaquetado de Pyodide (`optimizeDeps.exclude: ["pyodide"]`).
> - **Mensajes JSON stringificados** entre Python y TS evitan problemas de proxies `Map` de Pyodide (`parseEngineJson`).
> - **Lista blanca de ejercicios** (`EXERCISES` en `src/domain/exercises.ts`): la interfaz envía solo `exerciseId`, nunca código.
> - **Builtins reducidos**: solo `print` y `range` expuestos al código ejecutado; `import` falla.

---

## 8.2 Motor Python (Pyodide + `sys.settrace()`)

### Flujo de ejecución

```
Interfaz (Vue) → TraceEngineClient → Worker (ESM) → Pyodide.loadPackage()
                                                    ↓
                              define run_traced(code, exerciseId) en Python
                                                    ↓
                              sys.settrace(tracer) → exec(code, globals, locals)
                                                    ↓
                              Captura: stdout, eventos trace, variables finales, iteraciones
                                                    ↓
                              JSON string → postMessage → TraceEngineClient → parseEngineJson
                                                    ↓
                              ExecutionResult (tipado TS) → useTraceEngine → App.vue
```

### `src/python/tracer.py` — Puntos clave

```python
def run_traced(code: str, exercise_id: str) -> str:  # retorna JSON string
    # 1. Builtins reducidos: solo print, range
    # 2. sys.settrace(trace_func) con contador de eventos (max 2000)
    # 3. trace_func(event): line, call, return, exception
    #    - line: captura número de línea, variables locales (serializables)
    #    - call/return: seguimiento de funciones (limitado a nivel superior en 0.8.0)
    # 4. exec(code, restricted_globals, restricted_locals)
    # 5. stdout capturado via io.StringIO / redirect_stdout
    # 6. Resultado: {output, trace_events, final_variables, iterations, error?}
```

### Eventos de traza capturados

| Campo | Descripción |
|-------|-------------|
| `line` | Número de línea ejecutada (1-indexed) |
| `event` | `'line' \| 'call' \| 'return' \| 'exception'` |
| `locals` | Diccionario de variables locales serializables (int, float, str, bool, None) |
| `iteration` | Contador de iteración del bucle actual (reinicia por bucle) |
| `depth` | Profundidad de llamada (0 = nivel superior) |

### Límites de seguridad y recursos (ver `docs/seguridad/SEGURIDAD.md`)

- **Límite de eventos**: 2000 → `TraceLimitError` (evita bucles infinitos que sí emiten eventos).
- **Timeout cliente**: 15 s → `Worker.terminate()` (detiene bucles que no emiten eventos).
- **Builtins**: Solo `print`, `range`. No `import`, no `open`, no `os`, no `sys` (excepto trace).
- **Memoria**: Sin tope explícito (riesgo conocido, documentado).
- **Worker no es sandbox**: Introspección posible (`().__class__.__mro__…`); por eso **no hay código libre**.

---

## 8.3 Ciclo PACT (Detalle técnico)

### Máquina de estados (`src/domain/pact/session.ts`)

```
PactStage = "prediction" | "analysis" | "contrast" | "transfer" | "completed" | "error"

Transiciones válidas (guardas):
1. prediction ──submitPrediction()──▶ analysis
   - Requiere: salida, variables, iteraciones, explicación, confianza (0-100)
   - Bloquea predicción; nunca muestra respuesta correcta

2. analysis ──recordAnalysis()──▶ (auto) ──enterContrast()──▶ contrast
   - Ejecuta motor real; compara predicción vs. realidad
   - Calcula divergencia determinable (iteraciones → variables/salida → unknown)

3. contrast ──recordContrastAnswer()──▶ contrast (repite)
   - Selección adaptativa: selectMicrotest(patternId, answers, maxPerSession=8)
   - EvidenceEvaluation por hipótesis objetivo de la microprueba
   - completeContrast() exige ≥1 respuesta y selección ≠ "selected"

4. transfer ──submitTransferPrediction()──▶ transfer
   - Nuevo ejercicio (distinto patrón, valores, contexto)
   - Predicción + ejecución + comparación
   - Nota: "Un acierto aislado no demuestra comprensión consolidada"

5. transfer ──recordTransferAnalysis()──▶ completed
   - completeSession() → resumen + exportación
```

### Persistencia (`localStorage`, clave `traza:pact-session`)

```typescript
interface PersistedSession {
  schemaVersion: 1;
  instrumentVersion: "0.8.0";
  stage: PactStage;
  patternId: DiagnosisPatternId;
  prediction: FrozenPrediction;      // congelada tras submit
  analysis: AnalysisResult | null;
  contrastAnswers: ContrastAnswer[]; // microtestId, response, evaluations[]
  transfer: TransferData | null;
  completedAt: string | null;        // ISO 8601
}
```

- **Validación al cargar**: esquema, tipos, coherencia etapa/datos.
- **Recálculo de evidencias**: no se confía en JSON guardado; se re-evalúan respuestas con reglas actuales.
- **Sesión corrupta/legacy**: aviso claro, descarte **solo** de `traza:pact-session`.

---

## 8.4 Banco diagnóstico (4 patrones, 11 hipótesis, 26 micropruebas)

### Patrones y hipótesis (resumen)

| Patrón | Concepto central | Hipótesis (ID) | Normativa |
|--------|------------------|----------------|-----------|
| **RANGE** | `range(inicio, fin)` excluye `fin` | H-RANGE-01 (inclusivo), H-RANGE-02 (exclusivo) | H-RANGE-02 |
| **ACUMULADORES** | Conservación + actualización del estado | H-ACC-01 (correcta), H-ACC-02 (sustitución), H-ACC-03 (inicial ignorada) | H-ACC-01 |
| **CONDICIONALES** | Semántica `and`/`or`/`not` | H-COND-01 (and→or), H-COND-02 (or→and), H-COND-03 (not invertido) | — |
| **FUNCIONES** | `return` vs `print`, parámetros/argumentos, ámbito local | H-FUNC-01 (return/print), H-FUNC-02 (params/args), H-FUNC-03 (ámbito) | — |

### Micropruebas por patrón

| Patrón | Micropruebas (IDs) | Objetivos representativos |
|--------|-------------------|---------------------------|
| RANGE (8) | `range-iteracion-01`, `range-cero-01`, `range-valor-inicial-01`, `range-pequeno-01`, `range-tabla-01`, `range-negativo-01`, `range-un-argumento-01` | Longitud, inicio en 0, valores variados, tabla, negativos, un argumento |
| ACUMULADORES (7) | `acc-final-01`, `acc-secuencia-01`, `acc-inicial-01`, `acc-imprime-01`, `acc-general-01`, `acc-parcial-01`, `acc-inicial-cero-02` | Final, secuencia, inicial, impresión, generalizar, parcial, separar sustitución/inicial-cero |
| CONDICIONALES (6) | `cond-and-01`, `cond-and-02`, `cond-or-01`, `cond-or-02`, `cond-not-01`, `cond-not-02` | and con una parte falsa, or con una verdadera, not simple, not en comparación |
| FUNCIONES (6) | `func-print-01`, `func-param-01`, `func-local-print-01`, `func-local-param-01`, `func-return-02`, `func-scope-02` | print vs return, orden args, local no existe, param no muta caller, reusar return, global vs local |

### Reglas de evidencia (`src/domain/diagnosis/evidence.ts`)

1. **Respuesta ambigua/incierta** (`"No estoy seguro"`, `"No sé"`, etc.) → `insufficient`.
2. **Respuesta coincide con predicción de la hipótesis** → `supports`.
3. **Hipótesis NO normativa predice resultado correcto** y respuesta es correcta → `insufficient` (compatibilidad ≠ apoyo).
4. **Hipótesis predice resultado correcto** pero respuesta es incorrecta → `contradicts`.
5. **Respuesta correcta** e hipótesis predice otra cosa → `contradicts`.
6. **Cualquier otro caso** → `insufficient`.

> **Diseño intencional**: Una respuesta correcta **nunca** apoya automáticamente a la hipótesis normativa si otra hipótesis no normativa también la predice. La evidencia `insufficient` preserva la ambigüedad honesta.

### Selección adaptativa (`src/domain/diagnosis/selection.ts`)

Prioridades deterministas (sin azar):

1. **Cobertura**: Hipótesis sin evaluación concluyente (`supports`/`contradicts`) → microprueba que la desafíe.
2. **Discriminación**: Pares no resueltos → microprueba discriminante para ese par.
3. **Suficiencia**: Si todos los pares resueltos → `action: "sufficient"`.
4. **Insuficiencia**: Si ninguna microprueba pendiente resuelve ambigüedad → `action: "insufficient"`.
5. **Límite**: 8 micropruebas/sesión (configurable) → `action: "limit"`.

Cada decisión devuelve `reason` auditable (p.ej., *"Se seleccionó range-iteracion-01 porque permite distinguir entre H-RANGE-01 y H-RANGE-02"*).

---

## 8.5 Simulador de estudiantes sintéticos (`analysis/simulator/`)

### Propósito

**Validación interna de la lógica diagnóstica** antes de exposición a estudiantes. No sustituye validación pedagógica.

### Arquitectura (Python, independiente del bundle TS)

```
bank.json (exportado desde TS) → Bank (modelos) → Profiles (reglas) → Responses (firmas)
                                       ↓
                            Simulation.run_session(adaptive/fixed/information_gain)
                                       ↓
                            Metrics: resolution, accuracy, abstention, confusion matrix
                                       ↓
                            Reporting: JSON, CSV, Markdown, charts (opcional matplotlib)
```

### Perfiles sintéticos (reglas declarativas)

| Perfil | Regla | Uso |
|--------|-------|-----|
| `correcto` | Siempre respuesta correcta | Verificar que no se inventan concepciones |
| `hipotesis::H-*` | Firma de H cuando la prueba la evalúa; acierta en demás | Medir identificación de esa hipótesis |
| `mixto` | Mezcla firmas del patrón | Comprobar inestabilidad |
| `ambiguo::p` | "No estoy seguro" con probabilidad p | Medir abstención |
| `inconsistente::p` | Alterna firmas rivales | Verificar no forzado de diagnóstico |
| `aleatorio` | Opción visible al azar | Línea base negativa |
| `error-ocasional::H-*` | Firma fija + errores aleatorios | Medir tolerancia al ruido |
| `solo-conocidas` | Acierta iniciales, falla intermedias | Verificar no generalización |

> **Crítico**: Perfiles `aleatorio`, `ambiguo`, `inconsistente`, `mixto`, `solo-conocidas` **no tienen hipótesis generadora única**; se excluyen de exactitud y falsos positivos.

### Experimentos canónicos (resultados reproducibles, semillas fijas)

| Experimento | Semilla | Sesiones | Patrones | Ruido | Selectores | Resultados clave |
|-------------|---------|----------|----------|-------|------------|------------------|
| **Canónico** | 2026 | 740 | 4 | 0.0 | adaptive | Resolución 91.62%, Exactitud* 76.47%, Falsos positivos 0%, Media 3.19 micropruebas |
| **Ruido** | 2027 | 2,960 | 4 | 0.0, 0.1, 0.2, 0.4 | adaptive | Resistencia al ruido: exactitud 100% → 90.47% (caída 9.53%) |
| **Selectores** | 2028 | 4,440 | 4 | 0.0, 0.2 | adaptive, fixed, information_gain | Adaptive: 3.19 tests; Fixed: 7.0 tests; InfoGain: 5.40 tests |

\* Exactitud calculada **solo sobre perfiles con hipótesis generadora** (denominador = 340 en canónico).

### Discrepancia histórica RANGE (documentada honesta)

- **Reporte anterior (0.7.0)**: RANGE 66.7% exactitud (denominador incluía perfiles `solo-conocidas` sin hipótesis estable).
- **Corrección 0.8.0**: Exactitud sobre perfiles con hipótesis generadora (`hipotesis::H-RANGE-01` + `error-ocasional::H-RANGE-01`) = **100%** (40/40). Los 20 `solo-conocidas::H-RANGE-01` no tienen generadora única y se excluyen del denominador de exactitud.
- **Resolución RANGE**: 100% en todos los perfiles (incluye `solo-conocidas`).

---

## 8.6 Modelo bayesiano experimental (`analysis/simulator/bayesian.py`)

**NO integrado en producción**. Prototipo aislado en simulador para evaluar viabilidad.

- **Prior**: Uniforme configurable sobre hipótesis del patrón.
- **Verosimilitudes** (supuestos declarados, no estimados):
  - Respuesta = firma de h (≠ correcta): 0.90
  - Respuesta = correcta ∧ h predice correcta: 0.50 (compatible, no distintiva)
  - Respuesta = correcta ∧ h predice otra: 0.05
  - Ambigua: 1/n_opciones
  - Ruido: ε = 0.01 uniforme
- **Actualización**: Bayesiana secuencial normalizada.
- **Diagnóstico**: Hipótesis con plausibilidad ≥ 0.70 (umbral); múltiple si varias ≥ umbral; insuficiente si ninguna.
- **Comparación** (`comparison_experiment`): Mismas sesiones, semillas, perfiles que producción; solo difiere regla de decisión final.

> **Advertencia**: Plausibilidades bayesianas son **sobre perfiles artificiales con supuestos declarados**. No son probabilidades calibradas de estudiantes reales. No se usan en el motor de producción.

---

## 8.7 Cronología de desarrollo (fechas comprobables)

| Hito | Fecha | Verificación |
|------|-------|--------------|
| Primer commit (publicación inicial) | 2025-03-15 | `git log --reverse --oneline` → `9a9e860` |
| Diagnóstico 0.6.0 (hipótesis, 12 micropruebas, evidencia, selector) | 2025-06 | Tag `v0.6.0` (si existe) o commits `98373e4`, `944a3e0` |
| Ciclo PACT 0.7.0 (máquina estados, persistencia, transferencia, E2E) | 2025-10 | Tag `v0.7.0`, `ESTADO_DEL_PROYECTO.md` fecha 2026-11-18 |
| 4 patrones 0.8.0 (CONDICIONALES, FUNCIONES, 26 micropruebas, simulador) | 2026-11 | `package.json` version 0.8.0, commits recientes `a73bb0a`, `4f29cdb` |
| Simulador canónico ejecutado | 2026-11-18 | `analysis/simulator/outputs/RESULTS.md` timestamp |
| Auditoría 0 vulnerabilidades | 2026-11-18 | `npm audit` en `SEGURIDAD.md` |
| E2E 17 pruebas pasan | 2026-11-20 | Playwright output esta sesión |
| Expediente DGETI 0.9.0 iniciado | 2026-11-20 | Creación carpeta `docs/expediente_0_9/` |

> **No se inventan horas de trabajo**. Las fechas derivan de historial Git, timestamps de archivos, y documentación versiónada.

---

## 8.8 Recursos materiales

| Recurso | Disponibilidad | Especificación mínima verificada |
|---------|----------------|----------------------------------|
| **Computadora desarrollo** | ✅ Autor | Cualquier OS con Node 22.12+, npm, Git |
| **Computadoras escolares (CBTIS 224)** | 📝 **Pendiente confirmación** | 4 GB RAM, doble núcleo, Chrome/Edge/Firefox ≥ 2020, 2 GB espacio libre |
| **Navegadores compatibles** | ✅ Verificado | Chrome 89+, Edge 89+, Firefox 90+, Safari 15+ (WASM, Web Worker, ES2020) |
| **Almacenamiento local** | ✅ Navegador | `localStorage` ≥ 5 MB (sesión ~50 KB) |
| **Conectividad inicial** | ✅ Requerida once | Descarga Pyodide (~15 MB) + `npm install` (solo desarrollo) |
| **Funcionamiento offline** | ✅ Verificado | Tras carga inicial, 100% local (service worker opcional para cache) |
| **Software desarrollo** | ✅ Código abierto | Node, npm, Vite, Vue, TypeScript, Vitest, Playwright, Python 3.10+ (simulador) |

---

## 8.9 Recursos humanos

| Rol | Nombre | Confirmación | Observaciones |
|-----|--------|--------------|---------------|
| **Autor/Desarrollador** | [Estudiante autor] | ✅ | Código, arquitectura, simulador, documentación técnica |
| **Asesor técnico** | [Nombre asesor técnico] | 📝 Pendiente | Validación arquitectura, seguridad, pruebas |
| **Asesor metodológico** | [Nombre asesor metodológico] | 📝 Pendiente | Marco teórico, hipótesis investigación, protocolo piloto, ética |
| **Docentes revisores** | [Nombres por confirmar] | 📝 Pendiente | Revisión banco diagnóstico (4 patrones), guía `GUIA_REVISION_DOCENTE.md` |
| **Participantes piloto** | Estudiantes 3er/4to semestre | 📝 Pendiente | Criterios en `PROTOCOLO_PILOTO.md`; requieren consentimiento padres/tutores + asentimiento |
| **Comité ética institucional** | CBTIS 224 / DGETI | 📝 Pendiente | Aprobación protocolo piloto |
| **Administración plantel** | Dirección CBTIS 224 | 📝 Pendiente | Infraestructura, costos, autorizaciones, propiedad intelectual |

> **Regla**: No se inventan nombres ni se asumen confirmaciones. Cada rol marcado 📝 requiere acción institucional concreta.