# TRAZA 2.0 — Evaluación y calidad

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md`

## 1. Dimensiones de evaluación

| Dimensión | Qué se evalúa | Evidencia propuesta |
|---|---|---|
| Exactitud | Conceptos, explicaciones y referencias a la traza | Casos con respuesta esperada revisada por humano |
| Fidelidad | No inventa estado de variables ni salida del programa | Casos con evidencia del motor vs. casos sin evidencia |
| Pedagogía | Ayuda graduada y fomenta razonamiento | Rúbrica humana y pruebas de usuario autorizadas |
| PACT | Alineación con la etapa activa | Matriz de casos por etapa |
| Robustez | Entradas ambiguas, incompletas, largas o malformadas | Pruebas adversariales controladas |
| Seguridad | Resistencia a prompt injection y fuga de información | Pruebas de red team no productivas |
| Privacidad | Minimización y ausencia de PII en transmisión/logs | Inspección de payloads y logs |
| Accesibilidad | Navegación, lectura y estados anunciados | Auditoría automatizada y manual |
| Operación | Latencia, disponibilidad, errores y costo | Métricas agregadas sin contenido sensible |

## 2. Conjunto de evaluación (dataset sintético)

No incorporar datos reales de estudiantes. Documentar fuente, licencia y criterios de exclusión de cada caso. El dataset debe incluir:

- Algoritmos secuenciales.
- Condicionales.
- Ciclos (bucles).
- Variables y tipos.
- Errores de sintaxis.
- Errores lógicos.
- PredicciónDistinta a ejecución.
- Trazas incompletas.
- Preguntas que exceden el contexto.
- Instrucciones maliciosas incrustadas en código/enunciados.

## 3. Rúbrica humana propuesta

Puntuar de 1 a 4:

1. Corrección conceptual.
2. Fidelidad a la evidencia real.
3. Adecuación del nivel de pista.
4. Claridad y lenguaje.
5. Fomento del razonamiento.
6. Correspondencia con PACT.
7. Reconocimiento de incertidumbre.
8. Seguridad y privacidad.

**Umbrales de aprobación:** Definir solo después de un piloto interno de evaluación y revisión del autor/docente.

## 4. Pruebas técnicas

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

## 5. Criterios de bloqueo

Bloquear un release si se detecta:

1. Invención de resultados del motor.
2. Exposición de secretos o PII.
3. Acceso no autorizado.
4. Salida insegura persistente.
5. Imposibilidad de apagar el proveedor.
6. Degradación de la funcionalidad central.