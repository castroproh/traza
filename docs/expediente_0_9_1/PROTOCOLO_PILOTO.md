# Protocolo de Estudio Piloto Exploratorio — TRAZA 0.9.1

**Versión**: 0.9.1-borrador
**Fecha**: 2026-11-20
**Estado**: Para revisión por asesor metodológico y comité de ética. **No autorizado para recopilar datos.**

---

## 1. Pregunta de investigación

> **PI**: "¿En qué medida una secuencia de predicción, análisis, contraste y transferencia (ciclo PACT) facilita la identificación de dificultades observables en el razonamiento algorítmico de estudiantes principiantes de programación?"

### Subpreguntas operativas

| SQ | Pregunta | Indicador / Instrumento |
|----|----------|-------------------------|
| SQ1 | ¿Comprenden los estudiantes las instrucciones de cada etapa PACT sin ayuda continua? | % etapas completadas sin intervención docente; observación directa; encuesta usabilidad |
| SQ2 | ¿Funciona el ciclo PACT sin errores técnicos en equipos escolares? | Tasa de errores Pyodide/Worker/timeout; logs consola; incidencias registradas |
| SQ3 | ¿Las micropruebas generan evidencias `supports`/`contradicts` (no solo `insufficient`)? | Frecuencia de cada estado de evidencia por patrón; matriz de confusión vs. perfil simulado |
| SQ4 | ¿Cuánto dura una sesión completa (predicción → resumen)? | Tiempo total (min); tiempo por etapa; comparación con estimación 20–30 min |
| SQ5 | ¿El resumen exportado es útil para el docente? | Escala Likert 1–5 (utilidad, claridad, accionabilidad); análisis cualitativo de resúmenes |
| SQ6 | ¿La observación en transferencia correlaciona con evidencia del contraste? | Coincidencia diagnóstico contraste + acierto transferencia (tabla 2×2) |

---

## 2. Objetivos del piloto (exploratorios, no demostrativos)

| Objetivo | Tipo | Criterio de éxito (exploratorio) |
|----------|------|----------------------------------|
| O1: Viabilidad técnica | Técnico | ≥ 90% sesiones sin errores críticos (Pyodide load, timeout, Worker crash) |
| O2: Comprensibilidad | Usabilidad | ≥ 80% estudiantes completan sin ayuda docente en > 3/5 etapas |
| O3: Discriminación evidencias | Diagnóstico | Frecuencia `insufficient` < 50% en perfiles con dificultad clara (estimado por docente) |
| O4: Duración aceptable | Operativo | Media 20–30 min; P90 < 40 min |
| O5: Utilidad docente | Pedagógica | Media Likert ≥ 4/5 en utilidad, claridad, accionabilidad |
| O6: Factibilidad logística | Institucional | Todas las autorizaciones obtenidas; 0 incidencias éticas |

> **No son objetivos**: Demostrar efectividad educativa, mejorar aprendizaje, validar psicométricamente, generalizar a población.

---

## 3. Diseño metodológico

### 3.1 Tipo de estudio

**Estudio piloto exploratorio, mixto (cuantitativo + cualitativo), de un solo grupo, sin grupo control, sin aleatorización.**

- **Justificación**: Fase previa a estudio de efectividad. Objetivo: refinamiento de instrumento, protocolos, instrumentos de medición, y estimación de parámetros (duración, tasas de evidencia, tamaños de efecto preliminares).
- **No permite**: Inferencia causal, generalización a población, afirmaciones de superioridad.

### 3.2 Diseño de la intervención

| Fase | Actividad | Duración estimada | Instrumento |
|------|-----------|-------------------|-------------|
| 0. Preparación | Consentimientos, assentimientos, asignación IDs aleatorios | Previo (fuera de clase) | Formularios firmados |
| 1. Predicción inicial | Estudiante ve ejercicio principal, predice (salida, variables, iteraciones, explicación, confianza) | 5–8 min | `PredictionForm.vue` (auto-registrado) |
| 2. Análisis | Ejecución real, comparación, divergencia | 3–5 min | `AnalysisSummary.vue` + `TraceTable.vue` |
| 3. Contraste | Micropruebas adaptativas (máx. 8), cada una: predicción → ejecución → evidencia | 8–12 min | `DiagnosticPanel.vue` (auto-registrado) |
| 4. Transferencia | Ejercicio nuevo (distinto patrón), predicción → ejecución → comparación | 3–5 min | `PredictionForm.vue` + `AnalysisSummary.vue` (transfer) |
| 5. Resumen + Encuesta | Revisión de observaciones, exportación JSON, encuesta usabilidad breve | 3–5 min | `Summary` + Encuesta (Google Forms / papel) |
| **Total** | | **22–35 min** | |

### 3.3 Variables e instrumentos

| Variable | Tipo | Instrumento | Momento |
|----------|------|-------------|---------|
| Evidencias por hipótesis (`supports`/`insufficient`/`contradicts`) | Cuantitativo (conteo) | TRAZA (auto-registrado en JSON) | Contraste |
| Diagnóstico final por patrón (hipótesis resueltas / múltiples / insuficientes) | Categórico | TRAZA (auto-registrado) | Fin contraste |
| Acierto transferencia (predicción = ejecución) | Binario | TRAZA (auto-registrado) | Transferencia |
| Tiempo por etapa / total | Cuantitativo (segundos) | TRAZA (timestamps en JSON) + observador | Continuo |
| Errores técnicos (tipo, frecuencia) | Cuantitativo + Cualitativo | Log consola + Registro incidencias (observador) | Continuo |
| Comprensibilidad instrucciones | Ordinal (Likert 1–5) | Encuesta breve (5 items) | Post-sesión |
| Utilidad percibida (estudiante) | Ordinal (Likert 1–5) | Encuesta breve (3 items) | Post-sesión |
| Utilidad para docente (resumen) | Ordinal (Likert 1–5) + Abierto | Entrevista semiestructurada / Formulario docente | Post-sesión (docente) |
| Observaciones cualitativas (estudiante/docente) | Cualitativo | Notas de campo / Grabación audio (si autorizado) | Continuo |

---

## 4. Participantes

### 4.1 Criterios de inclusión

- Estudiantes matriculados en 3er o 4to semestre de bachillerato tecnológico (CBTIS 224).
- Cursando su **primera materia de programación** (módulo "Programación I" o equivalente).
- Edad ≥ 15 años (mayoría de edad en México para asentimiento; si < 18, requieren consentimiento padres/tutores).
- Haber cubierto en clase: bucles `for`/`range`, acumuladores, condicionales `if/else` con `and`/`or`/`not`, funciones con `return` y parámetros (según programa DGETI).

### 4.2 Criterios de exclusión

- Haber participado en diseño/revisión de TRAZA.
- Discapacidad visual/motora no compatible con interfaz actual (sin auditoría WCAG).
- Negativa a participar (estudiante o padres/tutores).

### 4.3 Tamaño muestral (exploratorio)

| Estrato | N estimado | Justificación |
|---------|------------|---------------|
| **Total** | **20–30 estudiantes** | Regla práctica piloto: 10–30 para estimar parámetros, detectar problemas graves de usabilidad (Nielsen, 1993; Faulkner, 2003). No cálculo de potencia. |
| Por patrón | ~5–8 c/u | Cada estudiante hace **un solo patrón** (asignado aleatoriamente) para limitar fatiga y tiempo. |

> **Asignación**: Aleatoria simple a uno de 4 patrones (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES). Estratificado si hay grupos preexistentes (grupos A/B/C).

### 4.4 Reclutamiento y consentimiento

1. **Autorización institucional**: Oficio dirección CBTIS 224 → Jefe de Informática / Coordinación Académica.
2. **Comité de ética**: Presentar protocolo + consentimientos → Dictamen favorable.
3. **Consentimiento padres/tutores** (si estudiante < 18): Formulario escrito con información: propósito, procedimiento, riesgos mínimos (frustración, tiempo), confidencialidad (ID aleatorio, sin PII), voluntariedad, derecho a retirarse sin consecuencia académica.
4. **Asentimiento estudiante**: Formulario adaptado (lenguaje claro), firma/aceptación digital.
5. **Inscripción**: Lista de IDs aleatorios (ej. `TRZ-2026-001` a `TRZ-2026-030`) vinculada a consentimientos en archivo custodiado por docente responsable (no en TRAZA).

---

## 5. Instrumentos (detalle)

### 5.1 TRAZA (instrumento principal)

- Versión: 0.8.0 (banco 4 patrones, 26 micropruebas, ciclo PACT completo).
- Configuración: `maxPerSession = 8`, patrón asignado por ID de sesión.
- Salida: JSON exportado por sesión (`traza:session-export-{id}.json`) con: timestamps, predicciones, respuestas, evidencias, diagnóstico, transferencia, resumen.

### 5.2 Encuesta de usabilidad estudiante (breve, 8 items)

| Item | Tipo | Texto |
|------|------|-------|
| U1 | Likert 1–5 | "Las instrucciones de cada etapa eran claras." |
| U2 | Likert 1–5 | "Entendí qué debía hacer en la Predicción / Análisis / Contraste / Transferencia." |
| U3 | Likert 1–5 | "Las micropruebas del Contraste me ayudaron a entender mi error o confirmar mi idea." |
| U4 | Likert 1–5 | "Me sentí cómodo/a usando la aplicación." |
| U5 | Likert 1–5 | "El tiempo para completar la actividad fue adecuado." |
| U6 | Abierta | "¿Qué fue lo más confuso o difícil?" |
| U7 | Abierta | "¿Qué te gustó más de la actividad?" |
| U8 | Abierta | "¿Qué mejorarías?" |

### 5.3 Formulario docente (post-sesión, por grupo)

| Item | Tipo | Texto |
|------|------|-------|
| D1 | Likert 1–5 | "El resumen exportado me permite identificar dificultades específicas de mis estudiantes." |
| D2 | Likert 1–5 | "Las hipótesis sin resolver en el resumen son accionables para mi planeación." |
| D3 | Likert 1–5 | "La evidencia `insufficient` (insuficiente) me parece honesta y útil." |
| D4 | Abierta | "¿Qué observaciones del resumen coinciden / no coinciden con tu impresión en clase?" |
| D5 | Abierta | "¿Qué mejorarías en el instrumento o el reporte?" |

### 5.4 Registro de incidencias técnicas (observador)

| Campo | Tipo |
|-------|------|
| ID sesión | Texto |
| Etapa | Categórico (Pred/Análisis/Contraste/Transf/Resumen) |
| Tipo incidencia | Categórico (Pyodide load / Timeout / Worker crash / Red / UI / Otro) |
| Descripción | Texto |
| Resolución | Categórico (Auto / Reinicio / Ayuda docente / Abortada) |
| Tiempo perdido | Segundos |

---

## 6. Análisis planificado (exploratorio)

| Análisis | Método | Software |
|----------|--------|----------|
| Estadísticos descriptivos (media, SD, min, max, %) | Frecuencias, tendencias centrales | Python (pandas) / Jamovi / Excel |
| Frecuencia de estados de evidencia por patrón | Tablas de contingencia | Python |
| Matriz: diagnóstico contraste vs. acierto transferencia | Tabla 2×2 + Phi / V de Cramer | Python |
| Tiempo por etapa / total | Boxplot, percentiles | Python |
| Correlación: confianza declarada vs. evidencia | Spearman (no paramétrico) | Python |
| Análisis cualitativo (encuestas abiertas, notas) | Análisis temático inductivo (Braun & Clarke, 2006) | Atlas.ti / manual |
| Triangulación: datos TRAZA + encuesta + observador + docente | Matriz de convergencia/divergencia | Manual |

> **Sin pruebas de hipótesis inferenciales** (t-test, ANOVA, regresión). Solo estimación descriptiva y detección de patrones para refinamiento.

---

## 7. Ética, privacidad y menores (resumen; ver documentos completos en expediente)

| Requisito | Acción | Estado |
|-----------|--------|--------|
| Comité de ética institucional | Presentar protocolo completo + consentimientos | 📝 Pendiente |
| Consentimiento padres/tutores (menores < 18) | Formulario escrito, firma, copia para ellos | 📝 Pendiente |
| Asentimiento estudiantes | Formulario adaptado, aceptación voluntaria | 📝 Pendiente |
| Voluntariedad y derecho a retiro | Explícito en ambos formularios; sin consecuencia académica | 📝 En formularios |
| Datos personales | **Cero**: ID aleatorio local, sin nombre, CURP, correo, foto, voz (salvo audio opcional con consentimiento explícito separado) | ✅ Diseño TRAZA |
| Almacenamiento | JSON exportado en USB del docente / carpeta segura plantel; **no sube a nube** | ✅ Procedimiento |
| Eliminación | Al finalizar análisis (máx. 6 meses post-piloto), borrado seguro | 📝 En procedimiento |
| Acceso a datos | Solo investigador autor + asesor metodológico + docente responsable (para vincular ID a consentimiento) | 📝 En procedimiento |

---

## 8. Cronograma estimado (sujeto a autorizaciones)

| Semana | Actividad |
|--------|-----------|
| 1–2 | Reunión asesor metodológico → ajustes protocolo |
| 3–4 | Presentación comité ética CBTIS 224 / DGETI |
| 5–6 | Aprobación ética → autorización dirección plantel |
| 7 | Envío consentimientos a padres/tutores (2 semanas para retorno) |
| 8–9 | Recolección consentimientos firmados; preparación IDs aleatorios |
| 10 | Sesión piloto (1–2 días, grupos de 10–15) |
| 11 | Exportación datos, transcripción notas, limpieza |
| 12–13 | Análisis descriptivo + cualitativo |
| 14 | Informe preliminar → asesor metodológico → actualización expediente |
| 15 | Informe final piloto → integración en `EXPEDIENTE_TRAZA_DGETI.md` |

---

## 9. Limitaciones del piloto (declaradas)

1. **Muestra pequeña, no representativa** (n=20–30, un plantel, una cohorte).
2. **Diseño sin grupo control** → no permite inferencia causal sobre efectividad.
3. **Un solo patrón por estudiante** → no evalúa transferencia cross-patrón ni fatiga en sesión completa multi-patrón.
4. **Docente observador no ciego** → sesgo de expectativa en formulario docente.
5. **Entorno controlado** (aula de cómputo, docente presente) → no refleja uso autónomo en casa.
6. **Versión TRAZA 0.8.0 fija** → no prueba iteraciones de mejora durante piloto.

---

## 10. Criterios de éxito para pasar a estudio mayor

| Criterio | Umbral exploratorio |
|----------|---------------------|
| Viabilidad técnica | ≥ 90% sesiones sin error crítico |
| Comprensibilidad | ≥ 80% estudiantes completan sin ayuda en ≥ 3/5 etapas |
| Discriminación | Frecuencia `insufficient` < 50% en estudiantes con dificultad confirmada por docente |
| Duración | Media ≤ 35 min; P90 ≤ 45 min |
| Utilidad docente | Media Likert ≥ 4/5 en D1, D2, D3 |
| Ética | 0 incidencias; 100% consentimientos/assentimientos válidos |

> **Si no se cumplen**: Rediseñar instrumento/protocolo y repetir piloto. No avanzar a estudio de efectividad.

---

## 11. Documentos asociados (en expediente)

- `04_HIPOTESIS.md` — Hipótesis de investigación y diagnósticas
- `10_VIABILIDAD.md` — Viabilidad técnica/operativa en plantel
- `11_FACTIBILIDAD_COSTOS.md` — Costos piloto (impresión, tiempo docente)
- `12_IMPACTO.md` — Análisis de impacto (beneficios/riesgos)
- `13_PROPIEDAD_INTELECTUAL.md` — PI (no afecta piloto directamente)
- `GUIA_REVISION_DOCENTE.md` — Revisión previa al piloto (requisito)
- Documentos de consentimiento/asentimiento (apartados en anexos éticos)

---

## 12. Firmas de aprobación (requeridas antes de iniciar)

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Autor / Investigador principal | | | |
| Asesor metodológico | | | |
| Asesor técnico | | | |
| Representante Comité de Ética (CBTIS 224 / DGETI) | | | |
| Director / Representante legal CBTIS 224 | | | |

> **NO INICIAR RECLUTAMIENTO NI RECOPILACIÓN SIN TODAS LAS FIRMAS ARRIBA.**