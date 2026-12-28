# TRAZA AI — Arquitectura conceptual propuesta

**Estado:** `[PROPUESTA]`. Este documento describe una arquitectura candidata. No afirma que sus componentes existan actualmente en TRAZA.

## 1. Restricción arquitectónica principal

El motor educativo existente conserva la autoridad sobre ejecución y trazas. La IA opera como sistema de asistencia no determinista y de solo lectura respecto de las evidencias de ejecución. Nunca debe reemplazar el resultado del motor.

## 2. Capas candidatas

1. **UI de asistencia:** recoge la intención del estudiante y presenta respuestas con estados y límites visibles.
2. **Caso de uso / servicio de aplicación:** valida la solicitud, aplica reglas pedagógicas y solicita la preparación de contexto.
3. **Constructor de contexto:** selecciona solo los datos necesarios del ejercicio, etapa PACT y resultado del motor. Aplica minimización y redacción de datos.
4. **Orquestador:** decide el tipo de ayuda permitido, construye el mensaje al modelo, aplica timeout, límites y políticas.
5. **Puerto de proveedor:** interfaz interna desacoplada del proveedor concreto.
6. **Adaptadores:** implementaciones específicas para proveedores aprobados; no elegir uno antes de evaluar precio, privacidad, edad mínima, disponibilidad y condiciones.
7. **Validador de salida:** valida estructura, longitud, política, procedencia de afirmaciones y errores.
8. **Evaluación/observabilidad segura:** métricas agregadas necesarias, sin registrar contenido personal por defecto.

## 3. Flujo conceptual

`UI → servicio de aplicación → validación → constructor de contexto → orquestador → puerto de proveedor → adaptador → proveedor → validador → UI`

El flujo de ejecución del programa es independiente:

`Editor/ejercicio → motor determinista → traza tipada → almacenamiento/estado existente → constructor de contexto (solo lectura)`

El segundo flujo no debe permitir que el proveedor modifique el motor ni que se presente una respuesta del modelo como resultado de ejecución.

## 4. Decisiones que requieren evidencia

- ¿El proyecto cuenta con backend propio? Si no, no exponer claves de proveedor en el frontend.
- ¿Dónde se alojaría el servicio de IA y quién lo operaría?
- ¿Qué restricciones de hosting, red y presupuesto existen?
- ¿Se requiere sesión persistente o basta con solicitudes sin historial?
- ¿Qué datos exactos emite el motor y cuáles pueden compartirse?
- ¿Cómo se autentica y limita el consumo?
- ¿Qué pasa cuando se agotan créditos o se alcanza un rate limit?
- ¿El uso está destinado a estudiantes menores de edad? Definir controles de privacidad y revisión adulta/institucional antes de cualquier proveedor.

## 5. Puerto de proveedor — contrato ilustrativo

El contrato final debe alinearse con convenciones de TypeScript ya existentes. Este esquema es solo una ilustración conceptual:

```ts
interface AIProvider {
  generate(request: AIProviderRequest): Promise<AIProviderResult>;
}
```

No crear esta interfaz hasta auditar primero los contratos aislados existentes y evitar duplicados.

## 6. Contrato de aplicación — campos candidatos

**Solicitud:** `requestId`, `exerciseId` o referencia no identificable, `stage` (PACT), `helpLevel`, `question`, `contextRef` y límites explícitos.

**Contexto:** concepto, enunciado autorizado, fragmento mínimo de código si fuera imprescindible, traza resumida y tipada, predicción del estudiante cuando haya sido proporcionada, idioma y capacidades de presentación.

**Respuesta:** `requestId`, `kind`, `content`, `hintLevel`, `evidenceRefs`, `limitations` y `providerMetadata` no sensible.

**Error:** `code`, `retryable`, `userMessage` y correlación no identificable.

El esquema real debe definir campos opcionales, límites de longitud, validación, compatibilidad/versionado y serialización. No usar los nombres anteriores como contrato definitivo.

## 7. Manejo de fallos

- Timeout: cancelar la solicitud y mostrar alternativa local.
- Rate limit: informar disponibilidad sin exponer información técnica innecesaria.
- Respuesta inválida: rechazarla; no mostrar JSON o contenido parcial no validado.
- Proveedor caído: conservar el motor y la experiencia no-IA.
- Contenido fuera de contexto: responder con incertidumbre o pedir aclaración.
- Error de red: permitir reintento explícito con control de duplicados.

## 8. Feature flags y despliegue gradual

Propuesta de estados independientes: `ai_enabled`, `ai_provider_enabled`, `ai_pilot_enabled`. Los nombres definitivos deben ajustarse a la configuración existente. El valor inicial debe permanecer desactivado hasta que los riesgos, controles y pruebas estén aprobados.

## 9. Decisiones no tomadas

No se elige proveedor, modelo, backend, base de datos, almacenamiento conversacional ni presupuesto. Compararlos solo tras documentar requisitos y restricciones reales.
