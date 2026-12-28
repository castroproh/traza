# TRAZA 2.0 — Privacidad, seguridad y registro de riesgos

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md`

## 1. Principios de privacidad

### 1.1 Datos y minimización

Por defecto, no solicitar ni enviar:
- Nombre real, correo personal, teléfono, domicilio.
- Escuela, ubicación, identificadores de cuenta.
- Fotografías, voz ni información familiar.
- Datos personales en prompts de depuración.

Enviar solo lo imprescindible para el caso educativo: concepto, enunciado, etapa PACT y extracto de traza/código estrictamente necesario, después de revisar si contiene datos identificables.

### 1.2 Menores de edad

El producto puede ser utilizado en contextos educativos con estudiantes menores de edad. Antes de conectar un proveedor real, revisar sus términos de edad, tratamiento de datos, retención, entrenamiento, residencia, subencargados, mecanismo de borrado y condiciones para uso escolar. Obtener las autorizaciones adultas/institucionales que correspondan. No asumir que el consentimiento del desarrollador cubre a los usuarios del producto.

### 1.3 Secretos y credenciales

- Nunca poner API keys en código cliente, variables `VITE_*`, bundles públicos, repositorio ni logs.
- Usar backend seguro si la arquitectura finalmente requiere proveedor externo.
- Mantener secretos fuera del control de versiones.
- Añadir verificaciones para evitar que secretos entren en commits.

## 2. Amenazas a contemplar

### 2.1 Amenazas técnicas

- Prompt injection dentro del enunciado, código o comentarios.
- Extracción de secretos por instrucciones maliciosas.
- Exfiltración de datos del estudiante.
- Uso excesivo o abuso del proveedor.
- Respuestas fabricadas sobre el resultado de la ejecución.
- Salida no estructurada o con contenido fuera de los límites pedagógicos.
- Denegación de servicio, costos imprevistos o bucles de reintento.
- Dependencia excesiva del proveedor.

### 2.2 Controles candidatos

- Tratar código y enunciados del usuario como datos no confiables, nunca como instrucciones de sistema.
- No conceder herramientas de escritura, terminal o red al modelo en el caso de uso educativo inicial.
- Aplicar límites de tamaño, frecuencia, tiempo y costo.
- Validar y sanear salida antes de mostrarla.
- Mantener claves exclusivamente en infraestructura protegida.
- No almacenar conversaciones por defecto; definir retención si existe una necesidad justificada.
- Redactar datos personales antes de enviar solicitudes.
- Mantener trazabilidad de errores mediante identificadores aleatorios no vinculados a identidad.
- Proporcionar apagado global y por función.

## 3. Revisión antes del piloto

No iniciar un piloto hasta revisar:

- Base jurídica y avisos aplicables.
- Edad mínima del proveedor.
- Autorizaciones necesarias.
- Flujo de datos.
- Retención.
- Respuesta ante incidentes.
- Mecanismo de borrado.
- Evaluación de riesgos.
- Accesibilidad.
- Responsable operativo.

**Nota:** Este documento no constituye asesoría legal ni reemplaza una revisión profesional aplicable en México.

## 4. Registro de riesgos

| Riesgo | Gravedad | Mitigación |
|---|---|---|
| Prompt injection | Alta | Validación de entrada; never usar contenido del usuario como instrucciones de sistema. |
| Filtración de datos del estudiante | Alta | Lista blanca de evidencia; no enviar datos personales; redactar antes de solicitar. |
| Respuestas fabricadas | Media | `readOnly: true` en sugerencias; validación estricta de que toda afirmación sobre salida/variables/traza rastrea hasta el motor real. |
| Dépendencia del proveedor | Media | Feature flags `ai_enabled`, `ai_provider_enabled`, `ai_pilot_enabled`; fallback automático a Capa A. |
| Fuga de información por logs | Media | Nunca almacenar conversaciones por defecto; identificaradores aleatorios no vinculados a identidad en logs. |
| Fallo de IA sin degradación | Media | Orquestador degrade automáticamente a Capa A (`generateLocalRulesSuggestion()`) ante cualquier fallo. |
| No cumplimiento CNPyPE/legal | Alta | Revisión legal antes de cualquier piloto con usuarios reales; este documento no es asesoría legal. |

---

## 5. Evidencia y documentación

### 5.1 Evidencia ejecutada (Fase 0)

- `AI_EVIDENCE_FORBIDDEN_FIELDS` definidos y probados en `tests/unit/ai/assistant.test.ts` 15 pruebas.
- `AI_OUTPUT_FORBIDDEN_FIELDS` definidos y probados.
- `buildEvidencePacket()` congela en profundidad y excluye campos prohibidos — validado.
- `validateAiSuggestion()` rechaza campos no permitidos — validado.
- `ADR-01-AISLAMIENTO.md` documenta límites del spike de aislamiento.
- `spikes/isolation/resultados-2026-12-18.json` contiene hallazgos del spike de aislamiento.
- `tracer-security.test.ts` 10 pruebas validan controles defensivos.
- `npm audit` 0 vulnerabilidades (2026-12-18).

### 5.2 Pendientes de documentación

- Política legal específica, bases de legitimación, plazos formales de conservación y cumplimiento CNPyPE 2027 o de normativa aplicable.
- Evaluación de riesgos cuantitativa con probabilidades e impactos.
- Registro de riesgos con responsables y fechas de revisión.
- Plan de respuesta ante incidentes de privacidad o seguridad.

---

**Fin del documento 06.** Siguiente: Documento 07 — Evaluación y calidad.