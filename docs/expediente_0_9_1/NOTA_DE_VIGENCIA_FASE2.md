# Nota de vigencia — Fase 2 (2026-12-13)

Este expediente es un **corte documental del 20 de noviembre de 2026** (misión 0.9.1). No es un
release ni una fotografía del árbol actual. Varias cifras y estados de sus documentos quedaron
desactualizados por el rediseño y por la Fase 2. Esta nota no reescribe la historia: identifica las
contradicciones y remite a la evidencia vigente.

## Contradicciones detectadas

| Afirmación en el expediente | Estado real al 2026-12-13 | Fuente vigente |
|---|---|---|
| `HEAD e888ae7f…` | `HEAD acee08d5…` en la rama `redesign/doble-trazo` | `git rev-parse HEAD` |
| 197 pruebas Vitest / 20 archivos | Última corrida completa de Fase 2: **31 archivos / 295 pruebas** | `npm test`, 2026-12-13 |
| 17 pruebas E2E | **45 pruebas ejecutadas** (34 principales + 4 de motor + 7 de preview), en tres configuraciones; no existe una corrida única de 45/45 | `npx playwright test` con las tres configuraciones |
| «0 vulnerabilidades» verificado | Histórico del 18–20 de noviembre; reejecutado el 2026-12-13: **0 vulnerabilidades** | `npm audit` |
| «Build reproducible» | El build actual incluye CSP y cambios de Fase 2; el registro histórico no cubre ese árbol | `npm run build` |
| «VERIFICADO» sin artefacto en varios requisitos | Debe leerse como **REPORTADO** si no hay log o artefacto conservado; la Fase 2 conserva sus propias salidas | Informe final de Fase 2 |
| Worker/Pyodide como aislamiento | No es un sandbox; la Fase 2 añadió controles y documentó riesgos residuales | `docs/seguridad/SEGURIDAD.md` |
| 740/2960/4440 sesiones sintéticas | Siguen siendo simulación, no un piloto con estudiantes | `analysis/simulator/` |

## Regla de lectura

- **Cifra histórica:** aparece en este expediente y no debe citarse como validación del árbol
  actual.
- **Cifra vigente:** solo si tiene comando, fecha, salida y artefacto en el informe de Fase 2 o en
  `docs/estado/ESTADO_ACTUAL.md`.
- **Estado `VERIFICADO`:** exige evidencia comprobable y conservada. La mera existencia de un
  archivo no basta.

## Qué no cambia

El diseño pedagógico, los objetivos, las hipótesis diagnósticas, las 26 micropruebas, los cuatro
patrones y la metodología PACT no se modifican por esta nota. La corrección es de vigencia técnica
y documental, no de significado pedagógico.

## Reconciliación de matrices (2026-12-13)

- `00_MATRIZ_CUMPLIMIENTO_DGETI.md` es una matriz interna de los 17 requisitos declarados en el
  expediente. No se cuenta aquí con la convocatoria y rúbrica oficiales que permitan afirmar
  cumplimiento de DGETI.
- `MATRIZ_PENDIENTES_0.9.1.md` es la tabla de seguimiento que citan el README y el integrador del
  expediente 0.9.1. Se usa como índice de pendientes de esa versión documental, no como estado actual
  del software.
- `MATRIZ_PENDIENTES.md` conserva una organización heredada y algunos temas técnicos propios. Sus
  identificadores P01–P20 no tienen correspondencia uno a uno con los de la matriz priorizada; se
  mantiene como complemento histórico, no como una segunda fuente vigente.
- Se preservan ambos textos y sus asuntos exclusivos. No se cambian los objetivos, actividades,
  criterios pedagógicos ni resultados del expediente.

## Verificación de software posterior a Fase 2

La evidencia más reciente del código vive en [`../estado/INTERVENCION_INTEGRAL_2026-12-13.md`](../estado/INTERVENCION_INTEGRAL_2026-12-13.md).
El informe y las salidas de pruebas de diciembre describen TRAZA 0.8.0; no actualizan la versión del
expediente ni transforman una ejecución automatizada en validación académica externa. Los datos del
simulador siguen siendo sintéticos; no hay revisión docente, piloto ni resultados de aprendizaje con
estudiantes documentados.
