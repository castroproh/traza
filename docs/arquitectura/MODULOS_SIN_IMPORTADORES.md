# Módulos sin importadores productivos — inventario G10

**Fecha:** 2026-12-13. **Alcance:** compara el inventario con `HEAD` y el árbol de trabajo.
**Método:** se buscaron referencias de importación en `src/`, `tests/` y `e2e/`. La lista original
se elaboró sobre otro corte; después se detectaron 17 eliminaciones locales. Por eso este documento
distingue lo que existe ahora de lo que solo permanece en la historia de Git.

> **Estado actual:** las 17 rutas eliminadas siguen en `HEAD` y en el respaldo anterior a Fase 2,
> pero no están en el árbol de trabajo. No las restauré ni reescribí sus eliminaciones. La tabla
> registra sus equivalentes actuales y los contratos que sí permanecen; una decisión sobre recuperar
> módulos antiguos requiere revisar su comportamiento y dependencias, no asumir equivalencia por el
> nombre.

## 1. Inventario

| Módulo | Importadores productivos | Pruebas / referencias | Valor que justifica conservarlo |
|---|---|---|---|
| `src/components/ExecutionReview.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Vista anterior de revisión; el contraste actual se presenta en `AnalysisSummary` y `TransferStage`, con contratos distintos. |
| `src/components/MethodDiagram.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Diagrama anterior de PACT; el recorrido visible usa `PACTProgress` y los componentes de etapa. |
| `src/components/patterns/PatternGlyph.vue` | Ninguno | Ninguna | **Conservación explícita.** Glifo pedagógico de RANGE, ACUMULADORES, CONDICIONALES y FUNCIONES. Se corrigió su animación opcional y `prefers-reduced-motion`. |
| `src/components/PatternIllustration.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Ilustración anterior; `PatternGlyph` cubre glifos, no todo el mismo contenido visual. |
| `src/components/VariableInspector.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Inspector anterior; `VariableMemoryView` es la presentación actual de memoria. |
| `src/components/ui/AppButton.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Primitiva anterior; las pantallas actuales usan controles compartidos de las vistas y clases globales. |
| `src/components/ui/BrandMark.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Primitiva anterior; la marca actual se presenta desde `App.vue`. |
| `src/components/ui/Eyebrow.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Primitiva tipográfica anterior; las vistas usan sus encabezados actuales. |
| `src/components/ui/Tag.vue` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Primitiva anterior; no se comprobó equivalencia de todas sus variantes. |
| `src/components/trace/TraceValue.vue` | Ninguno | Ninguna | Primitiva de presentación de valores previstos/reales/hipotéticos. |
| `src/components/ui/Panel.vue` | Ninguno | `tests/components/PactPresentation.contract.test.ts` | Primitiva visual genérica con contrato cubierto por pruebas. |
| `src/components/pact/PactThread.vue` | Ninguno | `tests/components/PactPresentation.contract.test.ts` | Hilo de etapas PACT; contrato de progreso cubierto por pruebas. |
| `src/composables/useDiagnosis.ts` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Composable anterior; el modelo vigente permanece en `src/domain/diagnosis` y se coordina desde PACT. |
| `src/domain/diagnosis/export.ts` | Ninguno | `tests/unit/diagnosis/*` | Exportación del banco para revisión docente; contrato de portabilidad TS/Python. |
| `src/domain/diagnosis/validation.ts` | Ninguno | `tests/unit/diagnosis/microtests.test.ts` | Validador estructural del banco; protege la calidad pedagógica del instrumento. |
| `src/domain/pactStorage.ts` | **Ausente en el árbol** | Está en `HEAD` y el respaldo | Adaptador anterior para la clave `traza:pact-session:v1`; el almacenamiento actual está en `src/domain/pact/session.ts`. No se afirma que el esquema antiguo se migre. |

También están ausentes `src/domain/pact.ts`, `src/domain/pactContent.ts`, `src/domain/session.ts`, `tests/diagnosis/pact-integration.test.ts`, `tests/pact-storage.test.ts`, `tests/pact.test.ts` y `tests/session.test.ts`. La estructura actual de PACT está en `src/domain/pact/` y sus contratos se prueban en `tests/unit/pact/`; no se trasladaron las expectativas de las pruebas antiguas una por una.

## 2. Módulos y contratos actuales

`src/domain/pact/{analysis,exercises,session,summary,types}.ts`, `src/domain/diagnosis/validation.ts`,
`src/domain/diagnosis/export.ts` y `src/components/patterns/PatternGlyph.vue` existen en el árbol actual y
se conservan. Las pruebas PACT actuales viven en `tests/unit/pact/`; `tests/unit/diagnosis/` conserva la
validación, hipótesis y micropruebas. La existencia de un módulo histórico en `HEAD` no implica que
forme parte de la aplicación ejecutable local.

## 3. Falsos positivos del escaneo

Estos archivos no tienen importadores porque son puntos de entrada o declaraciones globales, no
módulos huérfanos:

- `src/main.ts` — arranque de la aplicación.
- `src/env.d.ts` — declaraciones de tipos de Vite.
- `src/engine/pyodide.worker.ts` — entrada del Web Worker, referenciada por URL desde el cliente.

## 4. Módulos con importadores solo de prueba

`PactThread.vue`, `Panel.vue`, `domain/diagnosis/export.ts` y `domain/diagnosis/validation.ts` no se
usan directamente en pantallas, pero conservan pruebas de Vitest. `domain/pactStorage.ts` no forma
parte de ese conjunto vigente: su módulo y sus pruebas están entre las eliminaciones locales. La
persistencia activa se prueba con la máquina de estados de `src/domain/pact/session.ts`.

## 5. Criterio para una limpieza futura

Antes de retirar cualquier módulo de esta lista:

1. Confirmar que no es punto de entrada, no se carga por URL y no forma parte de un contrato de
   pruebas.
2. Verificar si documenta una decisión pedagógica, histórica o de accesibilidad.
3. Separar la retirada en un cambio revisable, con el propietario informado.
4. No usar la falta de importadores como único argumento.
