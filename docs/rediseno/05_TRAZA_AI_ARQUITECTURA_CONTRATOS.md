# TRAZA 2.0 — TRAZA AI: arquitectura y contratos

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Commit HEAD:** `39237b6`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` (convenciones y etiquetas)

## 1. Visión y objetivos pedagógicos

## 1.1 Propósito de la asistencia IA

Diseñar una asistencia inteligente que ayude al estudiante a comprender, explicar, depurar y transferir razonamiento algorítmico, manteniendo el aprendizaje activo y el motor determinista de TRAZA como fuente de verdad para la ejecución.

**Principios obligatorios (todos `[PROPUESTA]`):**

1. **Aprendizaje antes que respuesta:** priorizar preguntas orientadoras, pistas graduadas, explicaciones y reflexión. No convertir la actividad en una simple entrega de soluciones.
2. **Fuente de verdad determinista:** la IA no inventa estados de ejecución, valores de variables, salidas ni trazas. Cuando se requieran datos de ejecución, deben provenir del motor y estar identificados como tales.
3. **Separación de responsabilidades:** el motor ejecuta y produce evidencia; la IA interpreta el contexto autorizado y explica; la interfaz presenta la interacción.
4. **Transparencia:** distinguir resultados del motor, contenido generado por IA y explicaciones editoriales.
5. **Control del estudiante y docente:** la ayuda puede limitarse, desactivarse o graduarse.
6. **Privacidad por defecto:** enviar el mínimo contexto imprescindible; no pedir datos personales.
7. **Resiliencia:** si el proveedor no está disponible, TRAZA conserva su funcionalidad central sin IA.
8. **Accesibilidad:** respuestas estructuradas, legibles y compatibles con teclado y tecnologías de asistencia.

---

## 1.2 Objetivos pedagógicos de la IA



## 3. Capas A, B y C

### 3.1 Capa A — Reglas locales deterministas (implementada)

**Estado:** `[HECHO]` — Funciona en Fase 0 sin modificaciones al código base.

**Descripción:** Genera sugerencias breves a partir de la evidencia estructurada permitida. Si no hay evidencia suficiente, lo dice explícitamente. No inventa datos, no etiqueta al estudiante y no modifica snapshots, eventos ni la sesión.

**Componentes clave:**
- `generateLocalRulesSuggestion(packet)` en `src/ai/rules/localRules.ts`.
- `assessEvidence(packet)` en `src/ai/rules/evidenceSufficiency.ts` — determina `EvidenceLevel: none/partial/sufficient`.
- `buildDraft(packet)` — construye la sugerencia (pregunta, pista o resumen) basándose en la evidencia.
- `validateAiSuggestion(candidate, allowedEvidenceRefs)` — valida la sugerencia antes de devolverla.

**Limitaciones declaradas (`LIMITATIONS`):**
- "Reglas locales deterministas: no hay proveedor externo ni red."
- "La lectura se limita a la evidencia estructurada de esta sesión; no es diagnóstico ni evaluación de dominio."
- "La sugerencia no modifica snapshots, eventos ni la sesión."

## 4. Orquestador

### 4.1 `runPedagogicalAssistant(input)` (Fase 0)

**Estado actual:** `[HECHO]` — Código existente en `src/ai/orchestrator.ts`.

**Flujo:**
```ts
export async function runPedagogicalAssistant(
  input: PedagogicalAssistantInput
): Promise<PedagogicalAssistantResult> {
  const config: AiConfig = { ...DEFAULT_AI_CONFIG, ...input.config };

  // 1. IA apagada por defecto
  if (!config.enabled) {
    return { status: "disabled", reason: "La asistencia con IA está apagada por defecto en Fase 0." };
  }

  // 2. Proveedor externo no permitido en Fase 0
  if (config.externalProviderEnabled) {
    return { status: "disabled", reason: "Un proveedor externo no está permitido en Fase 0: requiere backend proxy, consentimiento y revisión legal." };
  }

  // 3. Construir paquete de evidencia y validar
  const packet = validateEvidencePacket(buildEvidencePacket(input.session));

  // 4. Capa A: reglas locales (fallback obligatorio)
  const runLocalRules = (fallbackReason?: string) => {
    const result: PedagogicalAssistantResult = {
      status: "ok",
      suggestion: generateLocalRulesSuggestion(packet),
      usedFallback: fallbackReason !== undefined,
    };
    if (fallbackReason !== undefined) result.fallbackReason = fallbackReason;
    return result;
  };

  // 5. Capa C no implementada
  if (config.adaptiveLayerEnabled) {
    return runLocalRules("La capa C adaptativa no está implementada en Fase 0; se aplican reglas locales.");
  }

  // 6. Si no hay capa contextual activada, ir directo a Capa A
  if (!config.contextualLayerEnabled) {
    return runLocalRules();
  }

  // 7. Si hay contexto pero no adaptador, usar Capa A con motivo
  if (!input.contextualAdapter) {
    return runLocalRules("No se proporcionó adaptador contextual; se aplican reglas locales.");
  }

  // 8. Ejecutar adaptador contextual
  try {
    const candidate = await input.contextualAdapter.generate(packet);
    const suggestion = validateAiSuggestion(
      candidate,
      packet.evidence.map((item) => item.id),
    );
    if (suggestion.generatedBy !== "contextual-adapter") {
      throw new AiValidationError(
        "El adaptador contextual debe declarar generatedBy=contextual-adapter."
      );
    }
    return { status: "ok", suggestion, usedFallback: false };
  } catch (error) {
    return runLocalRules(`Salida contextual rechazada: ${errorText(error)}`);
  }
}
```

**Resultados posibles:**

| Escenario | `status` | `reason` / `suggestion` | `usedFallback` |
|---|---|---|---|
| IA apagada | `disabled` | "La asistencia con IA está apagada por defecto en Fase 0." | — |
| Proveedor externo | `disabled` | "Un proveedor externo no está permitido en Fase 0: requiere backend proxy, consentimiento y revisión legal." | — |
| Capa B falla/Inválida | `ok` | Sugerencia de Capa A con `fallbackReason` | `true` |
| Capa C no impl. | `ok` | "La capa C adaptativa no está implementada en Fase 0; se aplican reglas locales." | — |
| Adaptador OK | `ok` | Sugerencia del adaptador contextual | `false` |

### 4.2 Input y output types

**`PedagogicalAssistantInput`:**
```ts
interface PedagogicalAssistantInput {
  session: PactSession;
  config?: Partial<AiConfig>;
  contextualAdapter?: ContextualAiAdapter;
}
```

**`PedagogicalAssistantResult`:**
```ts
export type PedagogicalAssistantResult =
  | { status: "disabled"; reason: string }
  | {
      status: "ok";
      suggestion: AiSuggestion;
      usedFallback: boolean;
      fallbackReason?: string;
    };
```

### 4.3 Validación de salida

Todas las sugerencias pasan por `validateAiSuggestion()` que verifica:
- `schemaVersion` compatible.
- `id` con formato válido.
- `kind` en `AI_SUGGESTION_KINDS` (`question`, `hint`, `summary`).
- `text` sin caracteres de control, sin sobreafirmaciones, sin instrucciones de control.
- `evidenceRefs` entre 1 y `AI_MAX_EVIDENCE_REFS` (16), todas referenciando evidencia existente.
- `uncertainty` en `AI_UNCERTAINTY_LEVELS` (`low`, `medium`, `high`).
- `layer` en `AI_LAYERS` (`A`, `B`, `C`).
- `generatedBy` en `AI_GENERATED_BY` (`local-rules` o `contextual-adapter`).
- `limitations` entre 1 y 5 elementos.
- `readOnly: true` obligatorio.

**Sugerencias de ejemplo (todas generadas sin red):**
- Sin predicción: "Todavía no hay una predicción registrada. Antes de interpretar la ejecución, escribe qué esperas que haga el programa y por qué."
- Sin ejecución observada: "Tu predicción está registrada, pero todavía no hay una ejecución observada con la que compararla. Ejecuta el ejercicio para contrastar lo que esperabas con lo que ocurre."
- Divergencia de salida: "La comparación registrada muestra una diferencia en la salida observada. Revisa qué esperabas y qué produjo el programa antes de cambiar tu explicación."
- Divergencia de iteraciones: "Tu predicción anticipó N iteraciones y la ejecución observada registró M. Revisa cómo decide el bucle cuántas veces repetirse."
- Contraste con hipótesis apoyadas: "La evidencia registrada en esta sesión apoya H-Hipótesis-1, H-Hipótesis-2."
- Sin evidencia suficiente: "No hay evidencia estructurada suficiente para hacer una afirmación sobre esta sesión."

### 3.2 Capa B — Adaptador contextual (no implementada)

**Estado:** `[PROPUESTA]` — Interfaz definida, sin implementación real.

**Descripción:** Recibe únicamente el paquete de evidencia ya minimizado y congelado; no tiene acceso a sesión, snapshots, eventos, código ni historial. Su salida se valida antes de aceptarse.

**Interfaz propuesta (`ContextualAiAdapter`):**
```ts
export interface ContextualAiAdapter {
  readonly adapterId: string;
  generate(packet: Readonly<AiEvidencePacket>): Promise<unknown> | unknown;
}
```

**Requisitos para una implementación real:**
- Debe declarar `generatedBy: "contextual-adapter"`.
- Su salida pasa por `validateAiSuggestion()` con chequeo de `schemaVersion`, `id`, `kind`, `text`, `evidenceRefs`, `uncertainty`, `layer`, `generatedBy`, `limitations`, `readOnly: true`.
- No puede presentarse como capa A (`generatedBy === "contextual-adapter" && layer !== "A"` es error).
- Solo puede operar si `config.contextualLayerEnabled: true` en `AiConfig`.

**Limitaciones pending:**
- No definir proveedor concreto hasta evaluar precio, privacidad, edad mínima, disponibilidad.
- Revisar requisitos legales para menores de edad.
- Definir política de retención y borrado de datos.
- Implementar sanitización semántica (no solo de estructura).

### 3.3 Capa C — Adaptativa (no implementada)

**Estado:** `[PROPUESTA]` — Comenzaría con reglas deterministas, sin modelos predictivos.

**Descripción:** Sería una capa adicional sobre la B, con modelos predictivos condicionados. Comenzaría con `adaptiveLayerEnabled: false` y se degradaría a B si falla o no está disponible.

**Límite inicial:** "La capa C adaptativa no está implementada en Fase 0; se aplican reglas locales."
## 2. Arquitectura general

### 2.1 Restricción arquitectónica principal

El motor educativo existente conserva la autoridad sobre ejecución y trazas. La IA opera como sistema de asistencia no determinista y de solo lectura respecto de las evidencias de ejecución. Nunca debe reemplazar el resultado del motor.

### 2.2 Capas candidatas

| Capa | Estado | Descripción |
|---|---|---|
| **UI de asistencia** | `[PROPUESTA]` | Recoge la intención del estudiante y presenta respuestas con estados y límites visibles. |
| **Caso de uso / servicio de aplicación** | `[PROPUESTA]` | Valida la solicitud, aplica reglas pedagógicas y solicita la preparación de contexto. |
| **Constructor de contexto** | `[PROPUESTA]` | Selecciona solo los datos necesarios del ejercicio, etapa PACT y resultado del motor. Aplica minimización y redacción de datos. |
| **Orquestador** | `[PROPUESTA]` (parcial) | `runPedagogicalAssistant()` en `src/ai/orchestrator.ts`: apagado por defecto, fallback a reglas locales, rechaza proveedor externo. |
| **Puerto de proveedor** | `[PROPUESTA]` | Interfaz interna desacoplada del proveedor concreto. |
| **Adaptadores** | `[PROPUESTA]` | Implementaciones específicas para proveedores aprobados; no elegir uno antes de evaluar precio, privacidad, edad mínima, disponibilidad y condiciones. |
| **Validador de salida** | `[PROPUESTA]` | Valida estructura, longitud, política, procedencia de afirmaciones y errores. |
| **Evaluación/observabilidad segura** | `[PROPUESTA]` | Métricas agregadas necesarias, sin registrar contenido personal por defecto. |

### 2.3 Flujo conceptual (propuesto)

```
UI → servicio de aplicación → validación → constructor de contexto → orquestador → puerto de proveedor → adaptador → proveedor → validador → UI
```

**Flujo de ejecución del programa (independiente y obligatorio):**

```
Editor/ejercicio → motor determinista → traza tipada → almacenamiento/estado existente → constructor de contexto (solo lectura)
```

**Restricción crítica:** El segundo flujo no debe permitir que el proveedor modifique el motor ni que se presente una respuesta del modelo como resultado de ejecución.

### 2.4 Decisiones que requieren evidencia del propietario

- ¿El proyecto cuenta con backend propio? Si no, no exponer claves de proveedor en el frontend.
- ¿Dónde se alojaría el servicio de IA y quién lo operaría?
- ¿Qué restricciones de hosting, red y presupuesto existen?
- ¿Se requiere sesión persistente o basta con solicitudes sin historial?
- ¿Qué datos exactos emite el motor y cuáles pueden compartirse?
- ¿Cómo se autentica y limita el consumo?
- ¿Qué pasa cuando se agotan créditos o se alcanza un rate limit?
- ¿El uso está destinado a estudiantes menores de edad? Definir controles de privacidad y revisión adulta/institucional antes de cualquier proveedor.

### 2.5 Puerto de proveedor — contrato ilustrativo

```ts
interface AIProvider {
  generate(request: AIProviderRequest): Promise<AIProviderResult>;
}
```

No crear esta interfaz hasta auditar primero los contratos aislados existentes y evitar duplicados.

### 2.6 Contrato de aplicación — campos candidatos

**Solicitud:** `requestId`, `exerciseId` o referencia no identificable, `stage` (PACT), `helpLevel`, `question`, `contextRef` y límites explícitos.

**Contexto:** concepto, enunciado autorizado, fragmento mínimo de código si fuera imprescindible, traza resumida y tipada, predicción del estudiante cuando haya sido proporcionada, idioma y capacidades de presentación.

**Respuesta:** `requestId`, `kind`, `content`, `hintLevel`, `evidenceRefs`, `limitations` y `providerMetadata` no sensible.

**Error:** `code`, `retryable`, `userMessage` y correlación no identificable.

El esquema real debe definir campos opcionales, límites de longitud, validación, compatibilidad/versionado y serialización. No usar los nombres anteriores como contrato definitivo.

### 2.7 Manejo de fallos (propuesto)

- Timeout: cancelar la solicitud y mostrar alternativa local.
- Rate limit: informar disponibilidad sin exponer información técnica innecesaria.
- Respuesta inválida: rechazarla; no mostrar JSON o contenido parcial no validado.
- Proveedor caído: conservar el motor y la experiencia no-IA.
- Contenido fuera de contexto: responder con incertidumbre o pedir aclaración.
- Error de red: permitir reintento explícito con control de duplicados.

### 2.8 Feature flags y despliegue gradual (propuesto)

Estados independientes: `ai_enabled`, `ai_provider_enabled`, `ai_pilot_enabled`. Los nombres definitivos deben ajustarse a la configuración existente. El valor inicial debe permanecer desactivado hasta que los riesgos, controles y pruebas estén aprobados.

### 2.9 Decisiones no tomadas (propuestas)

No se elige proveedor, modelo, backend, base de datos, almacenamiento conversacional ni presupuesto. Compararlos solo tras documentar requisitos y restricciones reales.
**No objetivos iniciales (también `[PROPUESTA]`):**

- Reemplazar el motor Python o Pyodide.
- Ejecutar código generado por el proveedor de IA.
- Modificar archivos o el entorno del estudiante.
- Garantizar que el modelo siempre acierte.
- Calificar de forma autónoma sin rúbrica validada.
- Enviar el código completo o historial del estudiante a un proveedor si no es imprescindible.
- Activar un proveedor externo, facturación, telemetría o persistencia de conversaciones sin aprobación y revisión de privacidad.