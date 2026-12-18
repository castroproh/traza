# Inventario de contratos — Fase 0

Este inventario separa los contratos v1 preservados de los contratos v2 aditivos y
de los contratos de asistencia. Ningún contrato v2 se integra aún en la UI o el Worker.

## 1. Contratos v1 preservados

| Contrato | Archivo | Versión/clave | Estado y prueba |
|---|---|---|---|
| Modelo de traza y ejecución | `src/domain/types.ts` | `TraceValue`, `TraceSnapshot`, `ExecutionResult`; sin versión propia | `[HECHO]` sin cambios; parser v1, motor y UI lo siguen usando. |
| Parser de traza v1 | `src/domain/parseTrace.ts` | `parseEngineJson` solo v1 | `[HECHO]` sin cambios; rechaza el envelope v2 probado en `tests/unit/domain/v1Boundary.test.ts`. |
| Protocolo Worker v1 | `src/engine/messages.ts` | `init`, `run`, `run-source` y respuestas v1 | `[HECHO]` sin cambios; `isWorkerRequest` no acepta `run-v2` (`v1Boundary.test.ts`). |
| Sesión PACT v1 | `src/domain/pact/types.ts`, `session.ts` | `PACT_SCHEMA_VERSION = 1`, `PACT_INSTRUMENT_VERSION = "0.8.0"`, clave `traza:pact-session` | `[HECHO]` sin cambios; serialización/deserialización campo por campo, descarte de campos desconocidos y recálculo de evidencias. |
| Clave legacy | `src/domain/pact/session.ts` | `traza:diagnostic-session` | `[HECHO]` solo se lee su existencia para avisar; no se borra ni se migra automáticamente. |
| Ejercicios PACT | `src/domain/pact/exercises.ts`, `src/domain/exercises.ts` | 4 patrones, ejercicios principal/transferencia con lista blanca | `[HECHO]` conservados; matriz y pruebas de regresión. |
| Análisis PACT | `src/domain/pact/analysis.ts` | Comparación de predicción congelada y ejecución real | `[HECHO]` conservado; `tests/unit/pact/analysis.test.ts`. |
| Resumen y export | `src/domain/pact/summary.ts` | Export completo `{ schemaVersion: 1, instrumentVersion, exportedAt, session, summary }`; progreso `{ pactSession, exportedAt }` | `[HECHO]` conservado y contrastado con exportes reales 0.8.0 de los cuatro patrones, variante `RANGE` insuficiente y las cinco etapas (`realExports.test.ts`). |
| Diagnóstico | `src/domain/diagnosis/*` | 26 micropruebas, 4 patrones, hipótesis y matrices | `[HECHO]` conservado; `regressionMatrix.test.ts` y pruebas existentes. |
| Límites centrales | `src/domain/limits.ts` y `src/python/tracer.py` | 16 KiB fuente, 64 KiB salida, 2000 snapshots, 15 s timeout, profundidad 8, 200 llamadas, profundidad de valor 3, 50 elementos, 200 caracteres | `[HECHO]` sin cambios; paridad TS/Python cubierta por `tests/integration/limits-parity.test.ts`. |
| Almacenamiento v1 | `localStorage["traza:pact-session"]` | Solo sesión PACT v1 | `[HECHO]` no se reutiliza para v2; la clave v2 es separada. |

### Garantías v1 observadas

- `[HECHO]` `deserializePactSession` reconstruye la sesión campo por campo y descarta
  campos desconocidos; una sesión real 0.8.0 se carga sin pérdida
  (`tests/unit/pact/realExports.test.ts`).
- `[HECHO]` Un envelope v2 no se interpreta como salida v1: `parseEngineJson` lanza
  `EngineProtocolError` por falta de la lista de eventos.
- `[HECHO]` Los mensajes v1 y v2 no se confunden: `isWorkerRequest(run-v2) === false` e
  `isWorkerRequestV2(run) === false`.
- `[LÍMITE]` La compatibilidad se prueba con los casos de la suíte y exportes
  reales de los cuatro patrones completados más una variante `RANGE` con evidencia
  insuficiente; los estados corruptos/legacy y mixtos se cubren con datos
  construidos, no con exportes reales.

## 2. Contratos v2 aditivos (no integrados)

| Contrato | Archivo | Definición | Prueba asociada | Estado |
|---|---|---|---|---|
| Envelope semántico v2 | `src/domain/trace/v2/types.ts` | `TraceEnvelopeV2` con `protocolVersion: 2`, identidad de ejecución, `languageId`, `sourceHash`, capacidades por lenguaje, límites aplicados, status, salida, error, eventos semánticos y `provenance` (`engine: "observed"`, `truncated`, `limitations`). | `tests/unit/trace/v2/parser.test.ts` | `[PROPUESTA]` contrato aditivo; no reemplaza `ExecutionResult`. |
| Capacidades de lenguaje | `src/domain/trace/v2/types.ts` | 19 claves `full/partial/none`; separa `replayDebug`, `engineBreakpoints`, `stepInto`, `stepOver`, `stepOut`; prohíbe pasos sin breakpoints reales, alias sin identidad de objetos. | `parser.test.ts`, `languageAdapter.test.ts` | `[HECHO]` validación probada; declarar capacidad no demuestra implementación. |
| Parser v2 estricto | `src/domain/trace/v2/parseTraceEnvelopeV2.ts` | Rechaza campos desconocidos y claves prohibidas (`__proto__`, `constructor`, `prototype`), valida secuencias continuas, `eventId` únicos, límites centrales, coherencia status/error y referencias a eventos; devuelve copias nuevas. | 9 pruebas en `parser.test.ts` | `[HECHO]` parser probado; `[LÍMITE]` no valida verdad de los hechos ni ejecuta lenguajes. |
| Proyección v2→v1 | `src/domain/trace/v2/projectToV1.ts` | `projectTraceV2ToLegacy` devuelve `projected`, `partial` con advertencias o `unavailable` con razones; copia estados y condiciones; no inventa campos. | 6 pruebas en `projection.test.ts` | `[PROPUESTA]` compatibilidad temporal; pérdida explícita de metadatos v2. |
| Protocolo Worker v2 | `src/engine/contracts/protocolV2.ts` | Mensajes `run-v2`, `result-v2`, `error-v2`; opciones acotadas por `TRACE_LIMITS`; comprueba `runId`/`languageId` contra el envelope; sin mezcla con v1. | 6 pruebas en `protocolV2.test.ts` | `[PROPUESTA]` contrato de mensajes; no conectado al Worker actual. |
| Contrato de adaptadores | `src/engine/contracts/LanguageAdapter.ts` | `languageId`, `displayName`, `adapterVersion`, capacidades, `formatValue`, `validateSource`, `execute`; `assertLanguageAdapter` valida forma y contradicciones. | 5 pruebas en `languageAdapter.test.ts` | `[PROPUESTA]` interfaz para fases posteriores; sin adaptadores concretos nuevos. |
| Almacenamiento v2 | `src/domain/pact/sessionV2Storage.ts` | Clave separada `traza:pact-session:v2`; registro con `schemaVersion: 2`, origen v1, `migratedFromSessionId`, `migratedAt`, `data`; migración explícita no destructiva; detección de conflicto; descarte solo de copia v2 reconocible. | 8 pruebas en `sessionV2Storage.test.ts` + caso real en `realExports.test.ts` | `[PROPUESTA]` frontera probada; no integrada en UI. |

### Frontera entre v1 y v2

- `[HECHO]` `traza:pact-session` sigue siendo exclusivamente v1; la nueva clave
  `traza:pact-session:v2` convive sin sobrescribirla.
- `[HECHO]` La migración v2 se ejecuta solo si el llamador la pide; no sobrescribe una
  v2 existente (`conflict-v2`) y verifica la escritura posterior.
- `[HECHO]` El descarte de una copia v2 no toca la v1 ni otras claves.
- `[LÍMITE]` La migración real probada usa exportes completos de los cuatro patrones
  y una variante `RANGE` con evidencia insuficiente; no cubre sesiones corruptas,
  legacy ni etapas intermedias completas, y la transformación concreta de datos v1
  a un modelo v2 de sesión todavía es decisión de una fase posterior.
- `[NO VERIFICADO]` Esquema final de sesión v2, su UI y su convivencia operativa.

## 3. Contratos de asistencia pedagógica (IA)

| Pieza | Archivo | Contrato | Estado |
|---|---|---|---|
| Configuración y capas | `src/ai/contracts.ts` | `DEFAULT_AI_CONFIG` con todo apagado, `AI_PROVIDER_POLICY = "sin-proveedor-externo-en-fase-0"`, capas A/B/C, sugerencia `readOnly: true`, listas de campos prohibidos y `ContextualAiAdapter`. | `[HECHO]` apagado por defecto y validado. |
| Evidencia permitida | `src/ai/evidence.ts` | `buildEvidencePacket(session)` arma lista blanca estructural congelada en profundidad: contexto de sesión, confianza, análisis estructurado, evaluaciones de micropruebas, estados de hipótesis y evidencia booleana de transferencia. | `[HECHO]` sin código/textos libres/historial/`sessionId`; probado con inyección. |
| Validación | `src/ai/validation.ts` | `validateEvidencePacket` y `validateAiSuggestion` rechazan campos desconocidos/prohibidos, referencias inexistentes, valores fuera de catálogo, duplicados, sobreafirmaciones, instrucciones de control, caracteres de control y falta de `readOnly`. | `[HECHO]` probado; `[LÍMITE]` heurísticas de texto no son filtro semántico exhaustivo. |
| Suficiencia | `src/ai/rules/evidenceSufficiency.ts` | Niveles `none`/`partial`/`sufficient` según evidencia estructurada y estado de hipótesis. | `[HECHO]` no equivale a dominio consolidado. |
| Reglas locales | `src/ai/rules/localRules.ts` | Capa A determinista sin red; devuelve pregunta/hint/resumen con referencias existentes e incertidumbre; no muta sesión. | `[HECHO]` fallback y salida validada. |
| Orquestador | `src/ai/orchestrator.ts` | `runPedagogicalAssistant`: apagado devuelve `disabled` sin llamar adaptador; rechaza proveedor externo; capa B valida salida y degrada a A si falla; capa C no implementada degrada a A. | `[HECHO]` probado con adaptadores falsos. |
| Integración | — | Sin UI, sin Worker y sin backend proxy. | `[PROPUESTA]` fases posteriores; `[NO VERIFICADO]` operación real. |

## 4. Invariantes de contrato que no deben romperse

- `[HECHO]` v1 es la fuente de verdad de la sesión persistida y exportada actual.
- `[HECHO]` La IA no recibe la sesión ni objetos mutables: recibe únicamente el paquete
  congelado de evidencia y no puede escribir snapshots, eventos ni sesión.
- `[HECHO]` Cualquier salida de IA con campos `events`, `snapshots`, `trace`, `source`,
  `code`, `mutations`, `patch` o `replace` es rechazada por validación.
- `[PROPUESTA]` Los adaptadores futuros deberán declarar capacidades reales y no
  anunciar depuración del motor si solo reproducen una traza.
- `[LÍMITE]` Los contratos nuevos están probados de forma aislada; su adopción futura
  requiere pruebas de integración adicionales.
