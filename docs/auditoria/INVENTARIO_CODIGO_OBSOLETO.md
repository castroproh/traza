# Inventario de código posiblemente obsoleto — TRAZA 0.8.0

**Fecha:** 2026-12-01
**Método:** búsqueda de imports en `src/`, `tests/` y `e2e/` (grep sobre líneas `import`/`from`).
**Criterio de "posiblemente obsoleto":** no existe ruta viva desde `src/main.ts` → `App.vue` hasta el
módulo; solo lo importan otros módulos también muertos y/o archivos de prueba.
**Estado:** inventario. **No se eliminó ningún archivo.** La limpieza física queda pendiente de
autorización.

> Aclaración de nombres: `src/domain/pact.ts` (archivo) es distinto de `src/domain/pact/` (directorio).
> La app viva usa el **directorio** (`../domain/pact/session`, `/summary`, `/types`, `/exercises`,
> `/analysis`). El **archivo** `pact.ts` solo lo usan módulos muertos y pruebas.

## Tabla

| Archivo | Importado por (vivo) | Importado por (muerto / prueba) | Riesgo de eliminación |
|---|---|---|---|
| `src/domain/pact.ts` | — | `pactStorage.ts`, `pactContent.ts` (muertos); `tests/pact.test.ts`, `tests/pact-storage.test.ts` | Rompe 2 tests; sin ruta viva. |
| `src/domain/session.ts` | — | `composables/useDiagnosis.ts` (muerto); `tests/session.test.ts`, `tests/diagnosis/pact-integration.test.ts` | Rompe 2 tests; sin ruta viva. |
| `src/domain/pactStorage.ts` | — | `tests/pact-storage.test.ts` | Rompe 1 test; sin ruta viva. |
| `src/domain/pactContent.ts` | — | `pact.ts` (muerto) | Sin ruta viva; solo alimenta a un muerto. |
| `src/composables/useDiagnosis.ts` | — | (ninguno) | Sin importadores; código muerto total. |
| `src/components/ExecutionReview.vue` | — | (ninguno) | Sin importadores; superado por `AnalysisSummary.vue`. |
| `src/components/MethodDiagram.vue` | — | (ninguno) | Sin importadores. |
| `src/components/PatternGlyph.vue` | — | (ninguno) | Sin importadores; `patternMeta.ts` (vivo) es la fuente de datos. |
| `src/components/PatternIllustration.vue` | — | (ninguno) | Sin importadores. |
| `src/components/VariableInspector.vue` | — | (ninguno) | Sin importadores; superado por `core/VariableMemoryView.vue` + `TraceTable.vue`. |

## Evidencia (extractos de grep)

- `pact.ts`: `src/domain/pactStorage.ts:1 from "./pact"`; `src/domain/pactContent.ts:1 from "./pact"`;
  `tests/pact.test.ts`, `tests/pact-storage.test.ts`. App.vue usa `./domain/pact/types` (directorio).
- `session.ts`: `src/composables/useDiagnosis.ts:8 from "../domain/session"`; `tests/session.test.ts`,
  `tests/diagnosis/pact-integration.test.ts`. `useDiagnosis.ts` no tiene importadores.
- `pactStorage.ts`: solo `tests/pact-storage.test.ts`.
- `pactContent.ts`: solo `src/domain/pact.ts` (muerto).
- `useDiagnosis.ts`, `ExecutionReview.vue`, `MethodDiagram.vue`, `PatternGlyph.vue`,
  `PatternIllustration.vue`, `VariableInspector.vue`: **0 importadores** en `src/`, `tests/`, `e2e/`.

## Dependencias entre los sospechosos

```
pactContent.ts  ← pact.ts → pactStorage.ts
useDiagnosis.ts → session.ts
(los 6 componentes/composable restantes no dependen de nada vivo)
```

## Riesgos de eliminación

1. **Tests asociados**: `pact.ts`, `session.ts` y `pactStorage.ts` tienen pruebas que fallarían si se
   borran sin actualizar/eliminar sus specs. Debe decidir si esas pruebas se migran, se conservan o se
   retiran junto con el código.
2. **Contrato/compatibilidad**: `session.ts` y `pact.ts` podrían conservarse por compatibilidad con
   sesiones antiguas; confirmar antes de borrar.
3. **Orden**: eliminar primero los que no tienen tests (`useDiagnosis`, y los 5 componentes), y dejar
   para el final los que sí (`pact.ts`, `session.ts`, `pactStorage.ts`).

## Recomendación

- **Borrado seguro inmediato (sin tests que romper):** `useDiagnosis.ts`, `ExecutionReview.vue`,
  `MethodDiagram.vue`, `PatternGlyph.vue`, `PatternIllustration.vue`, `VariableInspector.vue`.
- **Borrado con actualización de tests:** `pactContent.ts` (sin tests propios), y tras decidir el
  destino de sus specs, `pact.ts`, `session.ts`, `pactStorage.ts`.

**Pendiente de autorización del responsable.** No se realizó ninguna eliminación.