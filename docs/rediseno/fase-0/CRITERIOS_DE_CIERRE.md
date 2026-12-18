# Criterios de cierre — Fase 0 (TRAZA 2.0)

> Fecha de evaluación: 2026-12-18. Rama `redesign/doble-trazo`, HEAD base
> `8d9c719a7af4076480bcaf4eaf333d19c80f3ede`, sin commit ni push.
> Esta lista separa lo **inspeccionado**, lo **ejecutado** y lo **verificado**; no
> convierte una propuesta aislada en funcionalidad integrada.

## 1. Estado por criterio

| # | Criterio de Fase 0 | Evidencia | Estado real |
|---|---|---|---|
| 1 | Congelar línea base real del repositorio, entorno y estado Git | `LINEA_BASE.md`; `git status`, `git rev-parse`, `docs/baseline-2026-12-17.txt` | `[HECHO]` documentado; base congelada 27 archivos / 274 pruebas; sin cambios en HEAD. |
| 2 | Preservar contratos v1 y PACT 0.8.0 intactos | `tests/unit/domain/v1Boundary.test.ts`; hashes en `LINEA_BASE.md`; pruebas v1 y E2E | `[HECHO]` archivos v1 sin modificar y suite/E2E aprobadas. |
| 3 | Inventariar contratos v1/v2, protocolo y adaptadores | `INVENTARIO_CONTRATOS.md` | `[HECHO]` inventario con rutas y pruebas; `[PROPUESTA]` integración futura no iniciada. |
| 4 | Definir contrato semántico v2 aditivo y parser estricto | `src/domain/trace/v2/types.ts`, `parseTraceEnvelopeV2.ts`; `tests/unit/trace/v2/parser.test.ts` (9) | `[HECHO]` tipos y parser probados; `[LÍMITE]` el parser valida forma, no la veracidad de hechos ni ejecuta lenguajes. |
| 5 | Definir proyección conservadora v2→v1 | `src/domain/trace/v2/projectToV1.ts`; `projection.test.ts` (6) | `[HECHO]` estados `projected`/`partial`/`unavailable` probados; `[PROPUESTA]` aún no usada por vistas. |
| 6 | Separar protocolo Worker v2 del v1 | `src/engine/contracts/protocolV2.ts`; `protocolV2.test.ts` (6) | `[HECHO]` contrato y frontera probados; `[NO VERIFICADO]` Worker v2 real en navegador. |
| 7 | Contrato de adaptadores con capacidades reales | `src/engine/contracts/LanguageAdapter.ts`; `languageAdapter.test.ts` (5) | `[HECHO]` contrato y aserción probados; `[NO VERIFICADO]` adaptadores concretos y depuración real de motores. |
| 8 | Almacenamiento v2 separado y migración explícita reversible | `src/domain/pact/sessionV2Storage.ts`; `sessionV2Storage.test.ts` (8), `realExports.test.ts` (14) | `[HECHO]` clave `traza:pact-session:v2`, conflicto, fallos, descarte y migración con exportes reales de los cuatro patrones y variante `RANGE` insuficiente; `[NO VERIFICADO]` UI y cuotas de navegador reales. |
| 9 | Capturar fixtures reales 0.8.0 | `tests/fixtures/exports/` + README; 10 archivos capturados desde la UI el 2026-12-18 | `[HECHO]` exportes completos de los cuatro patrones y variante `RANGE` insuficiente/divergente, más progreso de las cinco etapas; `[LÍMITE]` export completo solo en `completed`, progreso intermedio solo con resumen, sin fixtures reales de corrupción/legacy ni estados mixtos. |
| 10 | IA local en capas A/B/C, apagada por defecto, con reglas locales | `src/ai/`; `tests/unit/ai/assistant.test.ts` (15) | `[HECHO]` capa A y orquestador aislados, fallback, rechazo de proveedor externo; `[PROPUESTA]` integración futura; `[LÍMITE]` capas B/C no operan con proveedor real. |
| 11 | Lista blanca de evidencia y minimización de datos | `PRIVACIDAD.md`; `src/ai/evidence.ts`; pruebas de exclusión de código/textos/respuestas/historial/`sessionId` | `[HECHO]` lista blanca congelada y probada; `[LÍMITE]` no filtra semánticamente el contenido de campos permitidos. |
| 12 | Validación estricta de salida IA y no mutación | `src/ai/validation.ts`; `assistant.test.ts` | `[HECHO]` rechazo de mutaciones, campos prohibidos/desconocidos, referencias inventadas, sobreafirmaciones e inyección; `[LÍMITE]` heurísticas de texto no son filtro exhaustivo. |
| 13 | Privacidad documentada: almacenamiento local, exportaciones, retención y consentimiento | `PRIVACIDAD.md` | `[HECHO]` inventario local y reglas; `[NO VERIFICADO]` cumplimiento legal o CNPyPE 2027. |
| 14 | Spike de aislamiento y decisión sobre M3 | `spikes/isolation/`; `resultados-2026-12-18.json`; `ADR-01-AISLAMIENTO.md`; `SEGURIDAD_FASE_0.md` | `[HECHO]` spike ejecutado; `[HECHO]` **M3 desactivada**; `[LÍMITE]` `importScripts` no quedó bloqueado y no hay cuota determinista de memoria; `[NO VERIFICADO]` aislamiento absoluto. |
| 15 | Inventario de dependencias y política D-11 | `INVENTARIO_DEPENDENCIAS.md`; `evidencia/npm-audit.txt` | `[HECHO]` sin dependencias nuevas; `npm audit` 0 vulnerabilidades el 2026-12-18; `[LÍMITE]` foto temporal, no garantía. |
| 16 | Matriz de regresión PACT de los cuatro patrones | `MATRIZ_REGRESION.md`; `regressionMatrix.test.ts`; E2E | `[HECHO]` 4 patrones, 26 micropruebas, fixtures reales y E2E aprobadas. |
| 17 | Documentación con etiquetas de procedencia | `docs/rediseno/fase-0/*.md`; cabeceras de módulos y pruebas nuevas | `[HECHO]` documentos nuevos usan `[HECHO]`, `[PROPUESTA]`, `[LÍMITE]`, `[NO VERIFICADO]`. |
| 18 | Verificación final local | `VERIFICACION.md`; `docs/rediseno/fase-0/evidencia/` | `[HECHO]` typecheck, lint, Vitest, build, E2E principal/motor/preview y auditoría ejecutados con salida 0. |
| 19 | No romper la aplicación actual ni adelantar integración | `git status`; búsqueda de importaciones de módulos nuevos desde UI/Worker | `[HECHO]` ningún módulo nuevo importado por la aplicación actual; sin archivos v1 modificados. |
| 20 | No hacer commit ni push sin autorización | `git status`; `git diff --stat` | `[HECHO]` sin commits ni push; cambios nuevos sin seguimiento y solo `docs/rediseno/BITACORA.md` modificado como registro documental. |

## 2. Pendientes explícitos fuera de Fase 0

- `[PROPUESTA]` Integrar contratos v2 y almacenamiento v2 en UI/Worker con pruebas de
  integración propias.
- `[PROPUESTA]` Implementar adaptadores concretos en el orden D-03 (Python envuelto →
  v2 → pseudocódigo formal → JavaScript didáctico → TS → C/C++/Java) sin anunciar
  multilenguaje hasta que Python y JS sean ejecutables e instrumentados.
- `[LÍMITE]` La depuración real del motor sigue siendo distinta de la reproducción de
  trazas y no está implementada.
- `[PROPUESTA]` Definir el esquema final de sesión v2 y su política de migración en
  UI; probar con localStorage real y cuotas llenas.
- `[PROPUESTA]` Cualquier capa B/C con proveedor externo requiere backend proxy,
  consentimiento explícito, revisión legal y pruebas de seguridad; no está habilitado.
- `[LÍMITE]` M3 permanece desactivada hasta nueva evidencia de aislamiento que
  supere los límites del spike y aprobación explícita.
- `[NO VERIFICADO]` Revisión legal/CNPyPE, accesibilidad WCAG 2.2 AA, efectividad
  pedagógica, navegadores distintos de Chromium, pentest independiente y despliegue
  productivo.
- `[PROPUESTA]` Cualquier dependencia nueva requiere revisión D-11 antes de instalar.

## 3. Decisión de cierre

`[HECHO]` Fase 0 queda **ejecutada y verificada localmente** dentro del alcance de
contratos, almacenamiento, prototipo aislado de IA, privacidad, seguridad, evidencia y
documentación. Los artefactos nuevos están sin confirmar en Git; no se declara la
Fase 0 integrada en el producto ni autorizada para publicación. La decisión de commit,
integración y activación de M3 queda pendiente de revisión del propietario.
