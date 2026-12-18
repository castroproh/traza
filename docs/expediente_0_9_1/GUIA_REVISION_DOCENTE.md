# Guía de Revisión Docente — TRAZA 0.9.1 (4 Patrones)

**Versión**: 0.9.1-borrador (actualizada desde `docs/pedagogia/REVISION_DOCENTE.md` 0.7.0)
**Fecha**: 2026-11-20
**Estado**: Para distribución a revisores. **No constituye revisión completada hasta firmas reales.**

---

## 1. Objetivo de la revisión

Validar la **pertinencia, claridad, calidad y adecuación al nivel educativo** del instrumento diagnóstico TRAZA (versión 0.8.0) antes de su uso con estudiantes en piloto exploratorio.

**Alcance**: 4 patrones diagnósticos (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES), 11 hipótesis, 26 micropruebas, 8 ejercicios PACT (principal + transferencia), ciclo completo PACT.

**No evalúa**: Efectividad educativa, validez psicométrica, aprendizaje de estudiantes (eso corresponde al piloto).

---

## 2. Perfil del revisor requerido

| Requisito | Descripción |
|-----------|-------------|
| **Experiencia docente** | Mínimo 2 años impartiendo programación en bachillerato tecnológico (CBTIS/CETIS/CECYTE) o nivel equivalente. |
| **Conocimiento técnico** | Dominio de Python básico (bucles, condicionales, funciones, `range`, `print` vs `return`, ámbito local). |
| **Independencia** | No haber participado en el diseño/desarrollo de TRAZA. |
| **Disponibilidad** | ~3–4 horas para revisión completa (2 sesiones de ~90 min). |
| **Compromiso ético** | Aceptar que su nombre figure en acta de revisión (opcional pero recomendado). |

---

## 3. Materiales a revisar (entregables al revisor)

| Material | Formato | Ubicación |
|----------|---------|-----------|
| **Aplicación TRAZA 0.8.0** | Ejecutable (`npm run dev` o `dist/` en servidor local) | Repositorio / USB / URL |
| **Guía rápida de uso** | PDF (2 págs) | `docs/expediente_0_9/anexos/manual_usuario_corto.pdf` |
| **Banco diagnóstico (hoja de referencia)** | PDF (4 patrones × hipótesis × micropruebas) | `docs/expediente_0_9/anexos/banco_diagnostico_ref.pdf` |
| **Ejercicios PACT (principal + transferencia)** | PDF (8 ejercicios con código y pregunta) | `docs/expediente_0_9/anexos/ejercicios_pact.pdf` |
| **Matrices de discriminación** | PDF (10 pares) | `docs/expediente_0_9/anexos/matrices_discriminacion.pdf` |
| **Formato de evaluación (esta guía, Sección 5)** | PDF editable / Impreso | `GUIA_REVISION_DOCENTE.md` → PDF |
| **Instructivo de revisión** | Esta sección (Sección 4) | En esta guía |

---

## 4. Instructivo de revisión (paso a paso)

### Paso 1: Preparación (15 min)
1. Leer esta guía completa.
2. Abrir la aplicación (`npm run dev` o URL provista).
3. Tener a mano los PDFs de referencia (banco, ejercicios, matrices).

### Paso 2: Recorrido completo por CADA patrón (4 × ~25 min = ~100 min)
Para **cada uno de los 4 patrones** (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES):

1. **Seleccionar el patrón** en la pantalla inicial.
2. **Completar el ciclo PACT completo** como lo haría un estudiante:
   - **Predicción**: Escribir salida, variables, iteraciones, explicación, confianza. **No ejecutar aún**.
   - **Análisis**: Enviar predicción → observar ejecución real, tabla, divergencia.
   - **Contraste**: Responder micropruebas (máx. 8) → observar evidencias (`supports`/`insufficient`/`contradicts`) y feedback.
   - **Transferencia**: Predecir ejercicio nuevo → ejecutar → comparar → leer nota de limitación.
   - **Resumen**: Revisar observaciones, inferencias, hipótesis sin resolver, limitaciones. Exportar JSON.
3. **Registrar observaciones inmediatas** en la matriz (Sección 5) para ese patrón.

> **Importante**: No intentes "acertar todo". Simula también respuestas incorrectas o ambiguas ("No estoy seguro") para ver cómo responde el sistema.

### Paso 3: Revisión de materiales estáticos (30 min)
Sin la aplicación, revisar los PDFs de referencia:
- Banco diagnóstico: ¿Las hipótesis cubren las concepciones erróneas que tú observas en clase?
- Micropruebas: ¿Discriminan realmente entre las hipótesis? ¿Hay pistas involuntarias?
- Ejercicios de transferencia: ¿Son contextos y valores genuinamente distintos?
- Matrices de discriminación: ¿Los pares son los relevantes? ¿Falta alguno?

### Paso 4: Consolidación y firma (15 min)
1. Completar la **Matriz Global** (Sección 6).
2. Firmar el acta (Sección 7) con fecha.
3. Entregar al investigador (físico o escaneo PDF).

---

## 5. Matriz de evaluación por patrón (completar una por patrón)

**Patrón**: ☐ RANGE  ☐ ACUMULADORES  ☐ CONDICIONALES  ☐ FUNCIONES
**Revisor**: _________________________  **Fecha**: _______________

| # | Criterio | Escala (1–5) | Observaciones (obligatorio si ≤ 3) |
|---|----------|--------------|-------------------------------------|
| **1** | **Pertinencia del concepto**: ¿El concepto central del patrón (ej. límite exclusivo de `range`) es relevante y prioritario en el programa DGETI de 3er/4to semestre? | 1 2 3 4 5 | |
| **2** | **Claridad de la hipótesis**: ¿El título y descripción de cada hipótesis (ej. "Límite superior inclusivo") son claros y distinguibles entre sí? | 1 2 3 4 5 | |
| **3** | **Corrección de la explicación**: ¿La explicación pedagógica en cada microprueba y en el feedback es técnicamente correcta y pedagógicamente precisa? | 1 2 3 4 5 | |
| **4** | **Calidad de las micropruebas**: ¿El código, la pregunta y las opciones de respuesta son claros, sin ambigüedad, y evalúan el objetivo declarado? | 1 2 3 4 5 | |
| **5** | **Capacidad discriminante**: ¿Las micropruebas del patrón separan efectivamente las hipótesis rivales (ver matrices de discriminación)? | 1 2 3 4 5 | |
| **6** | **Adecuación al nivel principiante**: ¿La dificultad (`beginner`/`intermediate`) y el andamiaje son apropiados para estudiantes que ven el tema por primera vez? | 1 2 3 4 5 | |
| **7** | **Calidad de la retroalimentación**: ¿El feedback educativo (`supports`/`contradicts`/`insufficient`) es constructivo, no etiqueta al estudiante, y guía hacia la siguiente evidencia? | 1 2 3 4 5 | |
| **8** | **Pertinencia de la transferencia**: ¿El ejercicio de transferencia usa un contexto y valores distintos, y evalúa el mismo concepto sin pistas? | 1 2 3 4 5 | |
| **9** | **Ambigüedades detectadas**: ¿Encontraste instrucciones, preguntas, opciones o feedback que puedan interpretarse de más de una forma? | 1 2 3 4 5 | (5 = ninguna ambigüedad) |
| **10** | **Mejoras propuestas**: Lista concreta de cambios (texto, código, orden, adición/eliminación) para este patrón. | — | (Texto libre) |

**Escala**: 1 = Totalmente en desacuerdo / Muy deficiente → 5 = Totalmente de acuerdo / Excelente.

---

## 6. Matriz global (consolidación tras los 4 patrones)

| Dimensión | Fortalezas principales (resumen) | Debilidades / Riesgos principales | Prioridad de corrección (Alta/Media/Baja) |
|-----------|----------------------------------|-----------------------------------|------------------------------------------|
| **Contenido curricular** | | | |
| **Diseño diagnóstico** | | | |
| **Experiencia de usuario (estudiante)** | | | |
| **Utilidad para docente** | | | |
| **Lenguaje y tono** | | | |
| **Viabilidad técnica en aula** | | | |

**Veredicto global del revisor** (marcar uno):
- ☐ **Aprobado sin cambios mayores** (lista de mejoras menores en Sección 5, col. "Mejoras propuestas")
- ☐ **Aprobado con cambios menores** (requiere correcciones en ítems específicos antes de piloto)
- ☐ **Requiere cambios mayores** (revisar patrón(es) _______________ antes de piloto)
- ☐ **No aprobado** (fundamentar en observaciones)

**Comentario general del revisor**:
______________________________________________________________________________
______________________________________________________________________________

---

## 7. Acta de revisión (firmas)

| Patrón | Revisor (Nombre completo) | Cargo / Plantel | Firma | Fecha |
|--------|---------------------------|-----------------|-------|-------|
| RANGE | | | | |
| ACUMULADORES | | | | |
| CONDICIONALES | | | | |
| FUNCIONES | | | | |
| **Consolidación global** | | | | |

> **Nota**: Un mismo revisor puede evaluar varios patrones. Se recomienda **mínimo 2 revisores independientes** para triangulación. Cada firmante autoriza que su nombre figure en el expediente DGETI como revisor del instrumento.

---

## 8. Registro de cambios derivados de la revisión (para trazabilidad)

| Fecha | Patrón | Ítem matriz | Cambio realizado | Archivo(s) modificado(s) | Responsable | Verificación |
|-------|--------|-------------|------------------|--------------------------|-------------|--------------|
| | | | | | | |
| | | | | | | |
| | | | | | | |

> Este registro se mantiene en el repositorio (`docs/expediente_0_9/registro_cambios_revision.md`) y se actualiza tras cada ciclo de revisión.

---

## 9. Próximos pasos tras revisión docente

1. **Incorporar correcciones** (código, textos, micropruebas, matrices) → versión 0.8.1 o 0.9.0 según magnitud.
2. **Ejecutar suite completa de pruebas** (`npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run build`).
3. **Re-ejecutar simulador canónico** para confirmar que métricas no regresan.
4. **Actualizar expediente**: `04_HIPOTESIS.md`, `07_MARCO_TEORICO.md` (referencias validadas), `14_ANALISIS_RESULTADOS.md`, `15_CONCLUSIONES_PROVISIONALES.md`.
5. **Proceder a piloto exploratorio** con versión revisada y aprobada.

---

## 10. Contacto para dudas durante la revisión

- **Investigador principal**: [Nombre, correo institucional, teléfono]
- **Asesor metodológico**: [Nombre, correo]
- **Asesor técnico**: [Nombre, correo]

> **Recordatorio**: Esta revisión es **confidencial** hasta su inclusión en el expediente público DGETI. No compartir capturas, textos, ni resultados preliminares fuera del equipo de revisión.