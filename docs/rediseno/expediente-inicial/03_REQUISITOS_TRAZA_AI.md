# TRAZA AI — Requisitos de producto y pedagogía

**Estado:** `[PROPUESTA]`. Ningún requisito de este documento se considera aprobado por defecto.

## 1. Propósito

Diseñar una asistencia inteligente que ayude al estudiante a comprender, explicar, depurar y transferir razonamiento algorítmico, manteniendo el aprendizaje activo y el motor determinista de TRAZA como fuente de verdad para la ejecución.

## 2. Principios obligatorios

1. **Aprendizaje antes que respuesta:** priorizar preguntas orientadoras, pistas graduadas, explicaciones y reflexión. No convertir la actividad en una simple entrega de soluciones.
2. **Fuente de verdad determinista:** la IA no inventa estados de ejecución, valores de variables, salidas ni trazas. Cuando se requieran datos de ejecución, deben provenir del motor y estar identificados como tales.
3. **Separación de responsabilidades:** el motor ejecuta y produce evidencia; la IA interpreta el contexto autorizado y explica; la interfaz presenta la interacción.
4. **Transparencia:** distinguir resultados del motor, contenido generado por IA y explicaciones editoriales.
5. **Control del estudiante y docente:** la ayuda puede limitarse, desactivarse o graduarse.
6. **Privacidad por defecto:** enviar el mínimo contexto imprescindible; no pedir datos personales.
7. **Resiliencia:** si el proveedor no está disponible, TRAZA conserva su funcionalidad central sin IA.
8. **Accesibilidad:** respuestas estructuradas, legibles y compatibles con teclado y tecnologías de asistencia.

## 3. Casos de uso candidatos

- Explicar un concepto algorítmico relacionado con el ejercicio actual.
- Ofrecer una pista incremental sin revelar inmediatamente la solución.
- Ayudar a interpretar una traza ya producida por el motor.
- Comparar la predicción del estudiante con la ejecución observada.
- Detectar una posible contradicción en la explicación del estudiante y formular una pregunta de seguimiento.
- Proponer una actividad de transferencia, sin calificar automáticamente como verdadero algo que no haya sido evaluado.
- Explicar un error de sintaxis o lógica con base en evidencia disponible.

Cada caso requiere criterios de aceptación y límites propios.

## 4. No objetivos iniciales

- Reemplazar el motor Python o Pyodide.
- Ejecutar código generado por el proveedor de IA.
- Modificar archivos o el entorno del estudiante.
- Garantizar que el modelo siempre acierte.
- Calificar de forma autónoma sin rúbrica validada.
- Enviar el código completo o historial del estudiante a un proveedor si no es imprescindible.
- Activar un proveedor externo, facturación, telemetría o persistencia de conversaciones sin aprobación y revisión de privacidad.

## 5. Requisitos funcionales candidatos

| ID | Requisito | Verificación propuesta |
|---|---|---|
| AI-F-01 | Recibir el objetivo de ayuda y el contexto mínimo autorizado del ejercicio. | Tests de contrato |
| AI-F-02 | Ofrecer niveles graduados de ayuda (orientación, pista, explicación). | Tests de comportamiento y evaluación humana |
| AI-F-03 | Usar datos de ejecución solo cuando estén presentes y tipados como evidencia del motor. | Tests contra afirmaciones no respaldadas |
| AI-F-04 | Diferenciar predicción del estudiante y resultado real. | Casos PACT |
| AI-F-05 | Devolver una respuesta estructurada con texto, tipo de ayuda y referencias al contexto. | Validación de esquema |
| AI-F-06 | Manejar timeout, rate limit, proveedor no disponible y respuesta inválida. | Tests de fallos |
| AI-F-07 | Permitir desactivar IA mediante configuración/feature flag. | Test de apagado |
| AI-F-08 | No impedir el uso del motor si IA falla. | Tests de degradación |

## 6. Requisitos no funcionales por definir

- Latencia objetivo por caso de uso.
- Presupuesto máximo por sesión o usuario.
- Disponibilidad y límites de uso.
- Retención y borrado de datos.
- Requisitos de accesibilidad.
- Compatibilidad con navegadores y dispositivos objetivo.
- Política de registro de errores sin capturar contenido sensible.
- Soporte de español y terminología didáctica consistente.

No fijar valores numéricos hasta disponer de necesidades, pruebas y restricciones de proveedor.

## 7. PACT y asistencia

La IA podría apoyar las cuatro fases sin sustituir la evidencia de aprendizaje:

- **Predicción:** preguntar qué cree el estudiante que ocurrirá y por qué; evitar revelar la salida antes de registrar su razonamiento.
- **Análisis:** orientar la lectura de variables, condiciones y pasos de la traza real.
- **Contraste:** facilitar comparación entre predicción y resultado observado, resaltando diferencias sustentadas.
- **Transferencia:** proponer variaciones pequeñas del problema y pedir que el estudiante anticipe su efecto.

La correspondencia exacta con el diseño pedagógico oficial debe verificarse con los materiales existentes y validarse con el autor/docente.

## 8. Requisitos de aceptación pedagógica

- La ayuda debe explicar el razonamiento, no solo presentar una respuesta final.
- Una pista no debe filtrar inadvertidamente la solución completa.
- La respuesta debe poder justificarse con el contexto suministrado.
- El sistema debe reconocer falta de información y pedir contexto pertinente o abstenerse.
- Las respuestas se evalúan con una rúbrica de exactitud, utilidad, progresión de pistas, alineación con PACT, claridad y seguridad.
