# Documentación de TRAZA

Este índice separa documentación vigente, expediente académico y evidencia histórica. Las cifras antiguas se conservan como registro y no deben citarse como verificaciones del árbol actual.

## Guías vigentes

| Tema | Documentos |
|---|---|
| Presentación y demo reproducible | [Paquete técnico y ejecución](presentacion/README.md), [guion por patrón](presentacion/GUION_DEMOSTRACION.md), [ficha técnica](presentacion/FICHA_TECNICA.md), [validación P1.3](presentacion/VALIDACION_P1_3.md) |
| Arquitectura y desarrollo | [Arquitectura](arquitectura/ARQUITECTURA.md), [Pruebas](arquitectura/PRUEBAS.md), [inventario de módulos](arquitectura/MODULOS_SIN_IMPORTADORES.md) |
| Diseño | [Sistema visual Doble Trazo](diseno/DISENO_UI.md), [movimiento](diseno/MOTION.md) |
| Seguridad | [Modelo de amenazas y límites](seguridad/SEGURIDAD.md) |
| Estado e integridad | [Estado actual](estado/ESTADO_ACTUAL.md), [informe de consolidación](estado/INTERVENCION_INTEGRAL_2026-12-13.md), [checksums](estado/CHECKSUMS.md) |
| Pedagogía | [Plan de patrones](pedagogia/PLAN_PATRONES_0_8.md), [revisión docente](pedagogia/REVISION_DOCENTE.md) |

La aplicación sigue la secuencia Predicción, Análisis, Contraste y Transferencia. La documentación técnica no sustituye los objetivos ni las actividades del expediente.

## Expediente académico

[`expediente_0_9_1/`](expediente_0_9_1/) conserva el expediente 0.9.1, su control bibliográfico, las matrices internas y las solicitudes de revisión institucional. Consulta primero el [índice del expediente](expediente_0_9_1/README_EXPEDIENTE_0.9.1.md) y su [nota de vigencia](expediente_0_9_1/NOTA_DE_VIGENCIA_FASE2.md). Las matrices son instrumentos internos; no reemplazan una rúbrica oficial DGETI.

## Auditorías y evidencia

- [`auditoria/`](auditoria/) contiene el índice de auditorías y referencias de revisión.
- [`evidencias/`](evidencias/) conserva capturas e informes entregados anteriormente. Revisa fecha y alcance antes de tratarlos como evidencia vigente.
- [`rediseno/`](rediseno/) conserva la bitácora del rediseño y sus líneas base. Los registros de esa carpeta describen el momento en que se escribieron.

## Archivo histórico

[`../archive/historical/`](../archive/historical/) contiene documentos y paquetes anteriores. No representa la arquitectura o el estado actual del producto. El material académico de la versión 0.9.0 se conserva en `archive/historical/99-archivo/expediente_0_9/`; las utilidades visuales heredadas están identificadas en `archive/historical/tooling/README.md`.

## Estructura para desarrollo

- [`../src/`](../src/) — interfaz, dominio, contenido y motor.
- [`../tests/`](../tests/) — `unit/`, `integration/`, `components/`, `security/` y `fixtures/` para Vitest.
- [`../e2e/`](../e2e/) — `app/`, `engine/` y `production/` para Playwright; `engine/support/` contiene el harness del Worker.
- [`../scripts/`](../scripts/) — tareas de desarrollo, compilación y revisión.

Para instalar y ejecutar el proyecto, comienza en el [README principal](../README.md).
