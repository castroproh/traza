# Requisitos de privacidad — Fase 0

> Principio rector: **el código y los textos libres escritos por estudiantes también
> pueden contener datos personales**, aunque no existan campos estructurados de
> nombre, correo o teléfono. La minimización debe aplicarse antes de cualquier envío
> a IA y debe documentarse qué se guarda localmente.

## 1. Inventario de datos en el navegador

| Clave / lugar | Qué guarda | Origen y persistencia | Estado |
|---|---|---|---|
| `localStorage["traza:pact-session"]` | Sesión PACT v1: `sessionId` local, patrón, etapa, timestamps, predicción (`expectedOutput`, variables, iteraciones, **`explanation` libre**, confianza), análisis (`observedOutput`, estado final, duración), respuestas de contraste (**`response` libre**, `observedOutput`), evaluaciones y transferencia. | Escritura en `usePact`; se conserva hasta reinicio/descarte de la sesión o borrado del navegador. | `[HECHO]` inventariado desde el código y el fixture real. |
| `localStorage["traza:diagnostic-session"]` | Sesión diagnóstica legacy 0.6.0. | Solo se comprueba su existencia para avisar; no se migra ni se borra automáticamente. | `[HECHO]` `session.ts`; `[LÍMITE]` puede permanecer tras descartar la sesión PACT actual. |
| `localStorage["traza:pact-session:v2"]` | Registro de migración v2 con `sourceStorageKey`, `migratedFromSessionId`, `migratedAt` y `data` definida por el llamador. | Nuevo módulo `sessionV2Storage.ts`; **no integrado en la UI**, solo se escribe con migración explícita. | `[PROPUESTA]` frontera aislada; datos finales v2 aún por definir. |
| `localStorage["traza:onboarding:v1"]` | `"seen"`. | Preferencia de onboarding. | `[HECHO]` en `App.vue`. |
| `localStorage["traza:theme"]` y `localStorage["traza:presentation"]` | Tema y modo proyector. | Preferencias visuales. | `[HECHO]` en `App.vue`. |
| `localStorage["traza:lab-consent:v1"]` | Aceptación del consentimiento del Laboratorio libre. | Preferencia local; no demuestra aislamiento. | `[HECHO]` en `domain/labConsent.ts`. |
| Historial del Laboratorio libre | Últimas 20 ejecuciones de la visita en memoria (`shallowRef`), no persistidas; hay botón `Limpiar historial` y la vista no usa `keep-alive`. | `ExperimentView.vue`. | `[HECHO]` máximo 20 y limpieza manual; `[LÍMITE]` contiene fuente/resultados mientras la vista está abierta. |
| Exportaciones descargadas | Export completo (`session` + `summary`) o resumen de progreso (`pactSession` + `exportedAt`). | Generadas a solicitud del usuario; quedan en el sistema de archivos del usuario. | `[HECHO]` fixtures reales; no hay subida automática. |

- `[HECHO]` No hay backend, cuentas, telemetría ni llamadas de red del producto en el
  código revisado.
- `[LÍMITE]` `localStorage` es legible por cualquier JavaScript del mismo origen y no
  está cifrado; no debe tratarse como secreto ni como almacén resistente a XSS o
  extensiones del navegador.
- `[LÍMITE]` El mensaje de limitaciones de 0.8.0 afirma «No se recogieron nombres,
  correos ni otros datos personales». Esa afirmación describe los campos
  estructurados, pero **no impide que el estudiante escriba datos personales en
  explicaciones, respuestas o código**; deben tratarse como potenciales datos
  personales y no se incluyen en evidencia de IA.
- `[NO VERIFICADO]` Política legal específica, base de legitimación, plazos formales
  de conservación y cumplimiento CNPyPE 2027 o de normativa aplicable.

## 2. Lista blanca de evidencia para IA

`[HECHO]` `buildEvidencePacket` (`src/ai/evidence.ts`) es el único constructor del
paquete que recibe la IA y congela el resultado en profundidad. Incluye únicamente:

| Elemento | Campos permitidos |
|---|---|
| `session.context` | `patternId`, `stage`. |
| `main.prediction` | Solo `confidence` (entero 0–100); no la explicación ni la salida esperada escrita. |
| `main.analysis` | `outputMatches`, `iterationsPredicted`, `iterationsMatch`, `allMatch`, `divergenceKind`, nombres de variables en desajuste **de la lista del ejercicio**, contadores de iteraciones. |
| `contrast.answer.<id>` | `microtestId` de catálogo y evaluaciones `{ hypothesisId, state }` recalculadas desde la respuesta; no la respuesta textual. |
| `contrast.hypotheses` | Ids de hipótesis del patrón en `supported`, `contradicted`, `unresolved`. |
| `transfer.prediction` | Solo la marca de existencia. |
| `transfer.analysis` | `outputMatches`, `allMatch`. |
| `transfer.evidence` | `correct` booleano. |
| Metadatos del paquete | `schemaVersion`, `patternId`, `stage`, `evidence`. |

### Queda excluido de la lista blanca

- `[HECHO]` Código fuente del estudiante o de ejercicios; explicaciones libres;
  respuestas textuales del estudiante; salidas crudas esperadas u observadas;
  historial de ejecuciones; `sessionId`; fechas; mensajes de error; y cualquier campo
  personal estructurado.
- `[HECHO]` Los campos prohibidos están declarados en
  `AI_EVIDENCE_FORBIDDEN_FIELDS` y `validateEvidencePacket` rechaza campos
  desconocidos o prohibidos, referencias inventadas, duplicados y valores fuera de
  catálogo.
- `[HECHO]` `tests/unit/ai/assistant.test.ts` inyecta texto malicioso y un correo de
  ejemplo en la explicación/respuesta de una sesión y verifica que no aparecen en el
  paquete serializado ni en la sugerencia local; también verifica que la sesión no
  cambia (`JSON.stringify` antes/después) y que el paquete es inmutable.

### Reglas de uso de IA en Fase 0

- `[HECHO]` La IA está **apagada por defecto** (`DEFAULT_AI_CONFIG` con todos los
  interruptores en `false`). Apagada devuelve `disabled` sin construir evidencia ni
  llamar a ningún adaptador.
- `[HECHO]` No se envía automáticamente código completo, historial ni datos
  personales. No hay integración de proveedor externo; activar
  `externalProviderEnabled` se rechaza en el orquestador.
- `[HECHO]` La salida de IA es de solo lectura (`readOnly: true`) y la validación
  rechaza campos de mutación (`events`, `snapshots`, `trace`, `source`, `code`,
  `mutations`, `patch`, `replace`), referencias inexistentes, capas inventadas,
  sobreafirmaciones e instrucciones de control.
- `[LÍMITE]` Que la IA nunca pueda modificar snapshots/eventos se garantiza en esta
  fase porque no tiene acceso a la sesión ni a esos objetos y su salida se valida;
  cualquier integración futura deberá conservar esa frontera y probarla de nuevo.
- `[PROPUESTA]` Cualquier campo nuevo añadido al paquete deberá justificarse con
  minimización, finalidad y prueba de fuga; no se ampliará la lista blanca por
  comodidad.
- `[NO VERIFICADO]` Eficacia de filtros semánticos frente a todos los ataques de
  inyección posibles; revisión de privacidad legal antes de un proveedor externo.

## 3. Retención, consentimiento y terceros

- `[HECHO]` Los datos PACT se guardan solo en el navegador; el usuario puede
  descartar la sesión actual desde la interfaz (`clearPactSession` elimina solo
  `traza:pact-session`) o borrar datos del navegador.
- `[LÍMITE]` Descartar la sesión no borra la clave legacy `traza:diagnostic-session`
  ni preferencias; el historial libre es de memoria y se pierde al abandonar la vista
  o se limpia con `Limpiar historial`.
- `[LÍMITE]` La exportación descargada queda fuera del control de la aplicación.
- `[PROPUESTA]` Si en el futuro se integra un proveedor externo, deberá hacerse
  mediante backend proxy, con consentimiento explícito, información de finalidad y
  revisión legal; nunca con claves en el navegador. No está habilitado en Fase 0.
- `[NO VERIFICADO]` No se declara cumplimiento legal ni CNPyPE; falta revisión
  jurídica/institucional.
