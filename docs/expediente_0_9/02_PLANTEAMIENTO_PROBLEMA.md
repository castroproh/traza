# 2. Planteamiento del Problema — TRAZA 0.9.0

## Problema educativo central

**Los estudiantes principiantes de programación en bachillerato tecnológico frecuentemente producen código que "funciona" (genera la salida esperada en casos de prueba) sin haber construido un modelo mental correcto del flujo de ejecución, el estado de las variables o la semántica de las construcciones fundamentales (bucles, condicionales, funciones).**

Este fenómeno está documentado en la literatura internacional de educación en informática (ver Marco Teórico, sección 7) y se observa en el aula como:

- **Predicción fallida**: El estudiante no puede anticipar qué hará un programa antes de ejecutarlo.
- **Trazado inexacto**: Al pedirle que trace manualmente un bucle, omite iteraciones, confunde el valor de la variable de control o ignora la actualización del acumulador.
- **Confusión entre `print` y `return`**: Cree que imprimir dentro de una función equivale a devolver un valor utilizable.
- **Ámbito mal entendido**: Espera que variables locales persistan fuera de la función o que reasignar un parámetro modifique la variable del llamador.
- **Operadores lógicos**: Evalúa `and` como `or` (basta una parte verdadera) u `or` como `and` (exige ambas).
- **Límite de `range()`**: Incluye el valor final (interpretación inclusiva) en lugar de excluirlo (semántica real de Python).

---

## ¿A quién afecta?

- **Estudiantes** de 3er y 4to semestre de bachillerato tecnológico (CBTIS, CETIS, CECYTE) en su primera materia de programación (Python, C++, Java).
- **Docentes** que carecen de instrumentos para diagnosticar *cómo* razona el estudiante, limitándose a calificar productos finales.
- **Instituciones** que reportan altas tasas de reprobación y deserción en materias de programación inicial.

> **Nota**: No se afirma que *todos* los estudiantes presenten estas dificultades. La prevalencia varía por contexto, docente, currículo y cohorte. TRAZA busca hacer *observables* estas dificultades cuando existen, no asumirlas universales.

---

## ¿Por qué es importante?

1. **Efecto base**: Las concepciones erróneas tempranas (ej. "el acumulador se reemplaza") se propagan a temas avanzados (listas, recursión, estructuras de datos, POO).
2. **Costo de detección tardía**: Un error de modelo mental detectado en el primer parcial cuesta una intervención breve; detectado en el examen final, cuesta la reprobación.
3. **Evaluación superficial**: Calificar solo la salida final (caja negra) no distingue entre comprensión, memorización, suerte o copia.
4. **Retroalimentación genérica**: "Estudia más bucles" no dice *qué* del bucle falla (inicialización, condición, actualización, acumulación, ámbito).

---

## Limitaciones de los métodos convencionales para identificar el razonamiento

| Método | Qué observa | Qué NO observa |
|--------|-------------|----------------|
| Examen escrito (código en papel) | Sintaxis, estructura estática | Ejecución mental, estado dinámico, trazado real |
| Ejecución y calificación de salida | Resultado final (caja negra) | Proceso, errores intermedios, modelo mental |
| Preguntas de opción múltiple | Reconocimiento de patrones | Razonamiento propio, explicación, trazado |
| Depurador paso a paso (IDE) | Estados si el estudiante lo usa | Predicción previa, comparación, diagnóstico automático |
| Visualizadores (Python Tutor) | Animación de ejecución | Predicción obligatoria, contraste de hipótesis, evidencias |

**Brecha identificada**: No existe, en el contexto de bachillerato tecnológico mexicano, un instrumento que combine **ejecución real + predicción obligatoria + diagnóstico contrastivo con evidencias observables + funcionamiento local sin datos personales**.

---

## Oportunidad tecnológica propuesta

**Pyodide (Python en WebAssembly)** permite ejecutar CPython real en el navegador sin servidor. Esto habilita:

- Trazado fiel con `sys.settrace()` (eventos de línea, llamada, retorno, excepción).
- Comparación exacta entre predicción y ejecución real (no simulación).
- Micropruebas que se ejecutan *de verdad* al responderlas.
- Arquitectura *client-only*: sin backend, sin cuentas, sin datos personales, instalable como archivos estáticos.

TRAZA aprovecha esta oportunidad para construir un **instrumento de diagnóstico formativo**, no un tutor que "enseña" ni un juez que "califica". Su salida son **evidencias observables** (`supports`, `insufficient`, `contradicts`) sobre hipótesis diagnósticas explícitas, con limitaciones declaradas.

---

## Preguntas que guían el planteamiento

1. ¿Qué concepciones erróneas específicas son frecuentes y discriminables en principiantes de bachillerato tecnológico?
2. ¿Puede un conjunto acotado de micropruebas (máx. 8 por sesión) generar evidencia suficiente para distinguir entre explicaciones rivales?
3. ¿Es la evidencia "insuficiente" un resultado honesto y útil para el docente?
4. ¿Funciona el ciclo PACT (predicción → análisis → contraste → transferencia) como secuencia didáctica coherente en 20–30 minutos?
5. ¿Es el instrumento usable en la infraestructura real de un CBTIS (equipos de 4–6 años, red escolar, sin admin local)?

Estas preguntas se traducen en la hipótesis de investigación y los objetivos (documentos 4 y 5).