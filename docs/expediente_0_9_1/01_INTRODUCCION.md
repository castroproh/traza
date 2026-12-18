# 1. Introducción — TRAZA 0.9.1

> **Vigencia:** las cifras técnicas de este documento son del 2026-11-20. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md) para la corrección de cifras y estados.

## Qué es TRAZA

**TRAZA** (Laboratorio de diagnóstico contrastivo del razonamiento algorítmico) es una aplicación web educativa que permite a estudiantes principiantes de programación ejecutar código Python real en el navegador, predecir su comportamiento, contrastar su predicción con la ejecución real y recibir retroalimentación diagnóstica basada en evidencias observables —no en calificaciones—.

La versión 0.9.1 corresponde al estado del prototipo funcional (0.8.0) documentado, auditado y consolidado metodológicamente para su presentación ante el XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027, categoría Alumno, modalidad Prototipo de desarrollo de software, desde el CBTIS 224 de Culiacán, Sinaloa.

---

## A quién está dirigido

- **Estudiantes** de bachillerato tecnológico (CBTIS, CETIS, CECYTE) que cursan su primera materia de programación, típicamente en 3er o 4to semestre.
- **Docentes** de programación que necesitan un instrumento para observar el razonamiento algorítmico de sus estudiantes más allá del resultado final de un programa.
- **Instituciones** que buscan herramientas de diagnóstico formativo sin infraestructura de servidores, sin recopilación de datos personales y que funcionen en equipos escolares existentes.

---

## Qué necesidad aborda

La enseñanza introductoria de programación enfrenta un problema persistente: **los estudiantes pueden producir código que "funciona" (pasa pruebas de salida) sin comprender el flujo de ejecución, el estado de las variables o la semántica de las construcciones que usan**. Los métodos convencionales (calificar solo la salida, revisar código estático, pruebas de opción múltiple) no revelan *cómo* razona el estudiante ni *dónde* falla su modelo mental.

TRAZA atiende esta necesidad mediante:

1. **Ejecución real** (Pyodide/WebAssembly), no simulación: el estudiante ve la salida auténtica de su predicción.
2. **Ciclo PACT** (Predicción → Análisis → Contraste → Transferencia): obliga a externalizar el razonamiento *antes* de ver la ejecución.
3. **Diagnóstico contrastivo**: no etiqueta al estudiante; compara explicaciones rivales (hipótesis diagnósticas) usando micropruebas diseñadas para discriminar entre ellas.
4. **Evidencias en tres estados** (`supports`, `insufficient`, `contradicts`): una respuesta puede apoyar una explicación, contradecirla, o simplemente no permitir decidir —esta última es un resultado válido y honesto.
5. **Funcionamiento local**: no requiere backend, cuentas, ni conexión a internet tras la carga inicial; no recopila datos personales.

---

## Cómo funciona (resumen para no especialistas)

1. **Predicción**: El estudiante ve un programa Python corto y escribe qué cree que imprimirá, qué valores tendrán las variables, cuántas iteraciones habrá, y explica su razonamiento. Indica su confianza (0–100). La predicción se bloquea; no se muestra la respuesta correcta.
2. **Análisis**: Se ejecuta el programa *de verdad* en Python (Pyodide). Se muestra la salida real, la tabla de iteraciones, el estado final de las variables y, cuando es determinable, la primera línea donde la predicción diverge de la realidad.
3. **Contraste**: El sistema plantea micropruebas cortas (variaciones del mismo concepto). El estudiante predice cada una y la comprueba ejecutándola. Cada respuesta genera evidencia sobre hipótesis diagnósticas rivales (p. ej., "cree que `range(1,4)` incluye el 4" vs. "entiende que el límite se excluye"). La selección de micropruebas es adaptativa, determinista y explicable (máximo 8 por sesión).
4. **Transferencia**: Un ejercicio nuevo, con otros valores y contexto, evalúa si el estudiante aplica lo contrastado. Una predicción acertada se registra como *observación puntual*, no como prueba de dominio consolidado.
5. **Resumen**: Observaciones, inferencias, hipótesis sin resolver y limitaciones explícitas. La sesión se exporta como JSON versionado, sin datos personales.

---

## Qué aporta TRAZA respecto a herramientas existentes

| Característica | TRAZA | Visualizadores (pythontutor, etc.) | Sistemas tutores clásicos | Plataformas de ejercicios (CodeRunner, etc.) |
|----------------|-------|-----------------------------------|---------------------------|---------------------------------------------|
| Ejecución Python real en navegador | ✅ | ✅ (algunos) | ❌ (simulados) | ✅ (servidor) |
| Predicción obligatoria antes de ejecutar | ✅ | ❌ | Parcial | ❌ |
| Diagnóstico contrastivo (hipótesis rivales) | ✅ | ❌ | Basado en reglas/bug library | ❌ |
| Evidencia "insuficiente" como resultado válido | ✅ | ❌ | ❌ | ❌ |
| Selección adaptativa determinista y explicable | ✅ | ❌ | Estadística/opaca | ❌ |
| Transferencia a contexto nuevo | ✅ | ❌ | Raro | Parcial |
| Sin backend, sin datos personales | ✅ | ✅ (algunos) | ❌ | ❌ |
| Código libre del estudiante | ❌ (lista blanca) | ✅ | ✅ | ✅ |

> **Limitación honesta**: TRAZA 0.8.0 **no** permite que el estudiante escriba código libre. Solo ejecuta ejercicios controlados de una lista blanca (8 ejercicios PACT + 26 micropruebas). Esta es una decisión de seguridad y validez diagnóstica, no una limitación técnica insalvable.

---

## En qué etapa de desarrollo se encuentra

| Aspecto | Estado |
|---------|--------|
| **Prototipo funcional (0.8.0)** | ✅ Completo y verificado: 4 patrones, 11 hipótesis, 26 micropruebas, 8 ejercicios PACT, ciclo PACT completo, ejecución Pyodide real, trazador `sys.settrace()`, selección adaptativa, persistencia local, exportación JSON. |
| **Pruebas técnicas** | ✅ 197 pruebas unitarias/integración (Vitest) + 17 pruebas E2E (Playwright/Chromium/Pyodide real) + 0 vulnerabilidades `npm audit`. |
| **Simulador de estudiantes sintéticos** | ✅ 3 experimentos reproducibles (canónico, ruido, selectores) con 740–4440 sesiones cada uno. Resultados documentados y auditables. |
| **Prototipo bayesiano experimental** | ✅ Implementado en simulador, **no integrado** en producción. |
| **Revisión pedagógica externa** | ⏳ **Pendiente** — Guía preparada (`GUIA_REVISION_DOCENTE.md`); requiere docentes reales y firmas. |
| **Estudio piloto con estudiantes** | ⏳ **Pendiente** — Protocolo diseñado (`PROTOCOLO_PILOTO.md`); requiere autorizaciones éticas e institucionales. |
| **Validación psicométrica** | ⏳ **No iniciada** — Fuera del alcance de 0.9.1; requiere piloto y muestra suficiente. |
| **Efectividad educativa comprobada** | ❌ **No afirmada** — TRAZA no declara mejorar el aprendizaje; es un instrumento de diagnóstico en validación. |

---

## Conclusión de la introducción

TRAZA 0.9.1 presenta un **prototipo tecnológico funcional y técnicamente verificado** que implementa una propuesta metodológica concreta: el diagnóstico contrastivo del razonamiento algorítmico mediante un ciclo PACT con ejecución real y evidencias observables. El expediente DGETI documenta qué está hecho, qué evidencia técnica existe, qué falta validar pedagógicamente y cómo se procederá. La solidez técnica del prototipo es la base; la validación educativa es el siguiente paso necesario y planificado.