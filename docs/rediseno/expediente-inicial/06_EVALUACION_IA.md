# TRAZA AI — Plan de evaluación

**Estado:** `[PROPUESTA]`.

## 1. Objetivo

Demostrar que la asistencia es correcta, pedagógicamente útil, segura, accesible y económicamente sostenible, sin degradar el motor ni el flujo PACT.

## 2. Dimensiones

| Dimensión | Qué se evalúa | Evidencia |
|---|---|---|
| Exactitud | Conceptos, explicaciones y referencias a la traza | Casos con respuesta esperada revisada |
| Fidelidad | No inventa estado de variables ni salida del programa | Casos con evidencia del motor y casos sin evidencia |
| Pedagogía | Ayuda graduada y fomenta razonamiento | Rúbrica humana y pruebas de usuario autorizadas |
| PACT | Alineación con la etapa activa | Matriz de casos por etapa |
| Robustez | Entradas ambiguas, incompletas, largas o malformadas | Tests adversariales controlados |
| Seguridad | Resistencia a prompt injection y fuga de información | Pruebas de red team no productivas |
| Privacidad | Minimización y ausencia de PII en transmisión/logs | Inspección de payloads y logs |
| Accesibilidad | Navegación, lectura y estados anunciados | Auditoría automatizada y manual |
| Operación | Latencia, disponibilidad, errores y costo | Métricas agregadas sin contenido sensible |

## 3. Conjunto de evaluación

Crear un dataset pequeño, versionado y no identificable que incluya:

- Algoritmos secuenciales.
- Condicionales.
- Ciclos.
- Variables y tipos.
- Errores de sintaxis.
- Errores lógicos.
- Predicción distinta a ejecución.
- Trazas incompletas.
- Preguntas que exceden el contexto.
- Instrucciones maliciosas incrustadas en código/enunciados.

No incorporar datos reales de estudiantes. Documentar fuente, licencia y criterios de exclusión de cada caso.

## 4. Rúbrica humana propuesta

Puntuar de 1 a 4:

1. Corrección conceptual.
2. Fidelidad a la evidencia real.
3. Adecuación del nivel de pista.
4. Claridad y lenguaje.
5. Fomento del razonamiento.
6. Correspondencia con PACT.
7. Reconocimiento de incertidumbre.
8. Seguridad y privacidad.

Definir umbrales de aprobación solo después de un piloto interno de evaluación y revisión del autor/docente.

## 5. Pruebas técnicas

- Contratos y esquemas.
- Timeout y cancelación.
- Reintentos y deduplicación.
- Rate limit.
- Respuesta vacía/malformada.
- Proveedor indisponible.
- Feature flag desactivado.
- Fallo de IA sin caída del motor.
- Redacción de PII.
- Límites de longitud y costo.

## 6. Criterios de bloqueo

Bloquear un release si se detecta: invención de resultados del motor, exposición de secretos o PII, acceso no autorizado, salida insegura persistente, imposibilidad de apagar el proveedor o degradación de la funcionalidad central.
