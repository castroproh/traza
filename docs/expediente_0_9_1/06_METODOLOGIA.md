# 6. Tipo de Investigación y Metodología — TRAZA 0.9.1

> **Vigencia:** «197 unitarias + 17 E2E + 0 vulns» es el corte del 2026-11-20; no describe la
> Fase 2. Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

## Enfoque general: Investigación tecnológica con componente educativo exploratorio

TRAZA 0.9.1 se clasifica como **investigación tecnológica aplicada** (desarrollo de prototipo funcional) con **componente de investigación educativa exploratorio** (diseño de validación pedagógica y protocolo piloto). No es una investigación experimental concluida ni un estudio de efectividad educativa.

> **Declaración honesta**: No hay participantes reales, no hay datos de aprendizaje, no hay validación psicométrica. El "estudio" reportado en el simulador es **simulación computacional con perfiles artificiales**, no investigación con sujetos humanos.

---

## Componentes metodológicos y actividades correspondientes

| Componente | Descripción | Actividades realizadas en 0.6.0–0.8.0 | Actividades planificadas 0.9.1+ |
|------------|-------------|----------------------------------------|----------------------------------|
| **A. Investigación documental** | Revisión de literatura sobre dificultades en programación inicial, code tracing, sistemas tutores, evaluación diagnóstica, métodos contrastivos. | Búsqueda preliminar; ejes definidos en Marco Teórico (doc 7). | Búsqueda sistemática en bases académicas; verificación de DOI/URL; formato APA 7 completo. |
| **B. Diseño y desarrollo tecnológico** | Arquitectura Vue 3 + TypeScript + Pyodide + Web Worker; máquina de estados PACT; banco diagnóstico; trazador; persistencia; exportación. | 0.6.0: diagnóstico; 0.7.0: PACT; 0.8.0: 4 patrones, 26 micropruebas. | Corrección de bugs si surgen; mejoras de accesibilidad; hardening de seguridad si se abre código libre (fuera de 0.9.0). |
| **C. Evaluación técnica** | Pruebas unitarias (Vitest), integración real con Pyodide en Node, E2E en Chromium/Playwright, auditoría dependencias (`npm audit`). | 197 unitarias + 17 E2E + 0 vulns (verificados 2026-11-20). | Repetir auditoría periódicamente; añadir pruebas de regresión para cambios. |
| **D. Simulación computacional** | Simulador independiente (Python) que genera perfiles sintéticos, ejecuta el mismo ciclo diagnóstico y produce métricas reproducibles (resolución, exactitud, abstención, matriz de confusión, resistencia al ruido, comparación de selectores). | 3 experimentos canónicos (740, 2960, 4440 sesiones); prototipo bayesiano experimental. | Ejecutar simulación con cada release; documentar desviaciones; no ajustar parámetros post-hoc. |
| **E. Revisión pedagógica externa** | Validación de contenido, claridad, pertinencia, discriminación, lenguaje, y adecuación al nivel por docentes especialistas. | Documento `REVISION_DOCENTE.md` preparado (0.7.0, 2 patrones). | **Actualizar a 4 patrones** (`GUIA_REVISION_DOCENTE.md`); convocar revisores reales; registrar observaciones firmadas. |
| **F. Estudio piloto exploratorio** | Prueba de viabilidad, usabilidad, comprensibilidad, duración y utilidad percibida con estudiantes reales en contexto escolar, con autorizaciones éticas. | Protocolo diseñado (`PROTOCOLO_PILOTO.md`). | Obtener autorizaciones; ejecutar piloto; analizar resultados; actualizar expediente. |

---

## Justificación de cada componente

### A. Investigación documental
**Fundamento**: Todo instrumento diagnóstico debe basarse en conocimiento establecido sobre *qué* dificultades tienen los principiantes y *cómo* se pueden observar. El marco teórico (doc 7) estructura esta base.

### B. Diseño y desarrollo tecnológico
**Fundamento**: La propuesta de valor de TRAZA (ejecución real + diagnóstico contrastivo + local) solo es viable si la tecnología la soporta. Pyodide + `sys.settrace()` en Worker ESM es la arquitectura elegida y verificada.

### C. Evaluación técnica
**Fundamento**: Un prototipo para concurso DGETI debe demostrar calidad de software: funcionalidad correcta, pruebas automatizadas, seguridad básica, dependencias limpias. 197 pruebas + 17 E2E + 0 vulns es evidencia verificable.

### D. Simulación computacional
**Fundamento**: Antes de exponer estudiantes a un instrumento diagnóstico, es responsable probar su lógica interna con miles de perfiles sintéticos controlados. El simulador:
- Usa el **mismo banco** exportado del código real (`npm run export:bank` → `bank.json`).
- Replica **exactamente** las reglas de evidencia y selección.
- Genera **métricas reproducibles** con semillas fijas.
- **No sustituye** validación con personas; **informa** el diseño y detecta bugs lógicos.

> **Límite explícito**: Los resultados de simulación (91.62% resolución, 76.47% exactitud, 0% falsos positivos en canónico) son **propiedades del instrumento contra perfiles artificiales**, no predicciones de desempeño con estudiantes.

### E. Revisión pedagógica externa
**Fundamento**: La validez de contenido (pertinencia, claridad, adecuación al nivel) solo la pueden juzgar docentes que conocen a la población objetivo. No es delegable a simulación ni a autores.

### F. Estudio piloto exploratorio
**Fundamento**: La viabilidad en contexto real (equipos escolares, red, tiempo de clase, comprensión de instrucciones, utilidad docente) solo se sabe probando. El piloto es **exploratorio**: muestra pequeña, sin inferencia causal, centrado en factibilidad y refinamiento.

---

## Qué NO es esta investigación (límites declarados)

| No es... | Porque... |
|----------|-----------|
| Investigación experimental concluida | No hay participantes, no hay pretest/postest, no hay grupo control, no hay análisis estadístico de efectividad. |
| Validación psicométrica | No hay análisis de fiabilidad (alfa de Cronbach, test-retest), validez de constructo (AFC, AFC), ni estandarización. |
| Estudio de efectividad educativa | No se mide aprendizaje (ganancia pre-post), ni transferencia consolidada, ni retención a largo plazo. |
| Investigación-acción en aula | No hay ciclos de planificación-acción-observación-reflexión con docente participante. |
| Desarrollo de tutor inteligente completo | No hay modelo de estudiante probabilístico, ni planificación pedagógica, ni generación de contenido adaptativo. |

---

## Alineación con convocatoria DGETI (modalidad Prototipo de desarrollo de software)

| Requisito DGETI (modalidad Prototipo) | Cobertura en TRAZA 0.9.0 |
|--------------------------------------|---------------------------|
| Prototipo funcional demostrable | ✅ App web instalable, E2E verificables |
| Documentación técnica completa | ✅ Arquitectura, código, pruebas, simulador |
| Fundamentación teórica | 📝 Marco teórico en construcción (doc 7) |
| Viabilidad técnica y económica | 📝 Análisis documentado (docs 10, 11) |
| Impacto social/tecnológico | 📝 Análisis documentado (doc 12) |
| Propiedad intelectual | 📝 Estrategia documentada (doc 13) |
| Presentación y defensa | 📝 Expediente integrador + anexos (docs 15–17) |

---

## Cronología metodológica (hitos verificables)

| Hito | Fecha estimada/real | Verificación |
|------|---------------------|--------------|
| Inicio desarrollo diagnóstico (0.6.0) | 2025-Q2 | Commits Git |
| Ciclo PACT completo (0.7.0) | 2025-Q4 | Tag `v0.7.0`, `ESTADO_DEL_PROYECTO.md` |
| 4 patrones, 26 micropruebas (0.8.0) | 2026-11 | Tag `v0.8.0`, `package.json` version 0.8.0 |
| Simulador canónico ejecutado | 2026-11-18 | `analysis/simulator/outputs/RESULTS.md` |
| Auditoría dependencias (0 vulns) | 2026-11-18 | `npm audit` output |
| E2E 17 pruebas pasan | 2026-11-20 | Playwright report |
| Expediente DGETI 0.9.0 iniciado | 2026-11-20 | Esta carpeta `docs/expediente_0_9/` |
| Revisión docente completada | Pendiente | Firmas en `GUIA_REVISION_DOCENTE.md` |
| Protocolo piloto autorizado | Pendiente | Oficio comité ética / plantel |
| Piloto ejecutado | Pendiente | Datos anonimizados + análisis |
| Entrega concurso DGETI 2027 | Según convocatoria | Registro oficial |

> **Fuente de fechas**: Historial Git (`git log --oneline --all`), tags, fechas de archivos, `ESTADO_DEL_PROYECTO.md`. No se inventan horas de trabajo.