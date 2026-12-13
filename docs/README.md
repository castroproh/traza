# Documentación de TRAZA

Índice general de la documentación del repositorio. Su objetivo es separar lo **vigente** de lo **histórico**, evitar fuentes de estado duplicadas y dejar claro qué documento debe consultarse para cada tema.

**Última revisión del índice:** 2026-12-11  
**Convención de estados:** `VIGENTE` · `ESTADO ACTUAL` · `HISTÓRICO` · `PROPUESTA` · `EVIDENCIA` · `REFERENCIA`

> Ningún documento marcado como histórico se considera fuente de estado actual. Las cifras y afirmaciones de los documentos históricos se conservan como registro, no como verdad vigente.

---

## 1. Documentación vigente

| Documento | Estado | Uso |
|---|---|---|
| [`../README.md`](../README.md) | `VIGENTE` | Puerta de entrada al producto: recorrido PACT, patrones, Laboratorio libre, comandos y límites. Separa cifras históricas, registros declarados y resultados verificados. |
| [`ARQUITECTURA.md`](ARQUITECTURA.md) | `VIGENTE` | Arquitectura técnica y capas de la aplicación. |
| [`DISENO_UI.md`](DISENO_UI.md) | `VIGENTE` | Sistema visual «Cinta de registro» y criterios de interfaz. |
| [`MOTION.md`](MOTION.md) | `VIGENTE` | Sistema de movimiento y transiciones. |
| [`SEGURIDAD.md`](SEGURIDAD.md) | `VIGENTE` | Modelo de amenazas, Worker, Pyodide y límites de seguridad. |
| [`expediente_0_9_1/README_EXPEDIENTE_0.9.1.md`](expediente_0_9_1/README_EXPEDIENTE_0.9.1.md) | `HISTÓRICO — CIFRAS NO VIGENTES` | Navegación del expediente DGETI **histórico documental** (corte 2026-11-20). Sus cifras de pruebas (197 Vitest / 17 E2E / 20 archivos) no describen el árbol actual; no citarlas como verificación. |
| [`rediseno/BITACORA.md`](rediseno/BITACORA.md) | `VIGENTE` | Memoria cronológica del trabajo de rediseño. No se reescribe: se amplía. |

---

## 2. Estado actual del producto

| Documento | Estado | Nota |
|---|---|---|
| [`ESTADO_ACTUAL.md`](ESTADO_ACTUAL.md) | `ESTADO ACTUAL` | Snapshot técnico del árbol local al 2026-12-11: HEAD `e888ae7`, 0/0 con origin, 55 renombres staged, 29 modificados y 123 untracked al inicio de la Fase 3 (31 modificados tras la corrección documental). Incluye la ficha de congelación de alcance y distingue pruebas declaradas, descubiertas, históricas y no reejecutadas. No es release ni certificación. |
| [`ESTADO_DEL_PROYECTO.md`](ESTADO_DEL_PROYECTO.md) | `HISTÓRICO — 0.7.0` | Registro de la entrega 0.7.0. No describe 0.8.0 y se conserva sin reescribir. |
| [`REVISION_DOCENTE.md`](REVISION_DOCENTE.md) | `HISTÓRICO — 0.7.0` | Instrumento de revisión pedagógica de 0.7.0: dos patrones, 12 micropruebas y ausencia de Laboratorio libre. No describe el producto 0.8.0. |
| [`PLAN_PATRONES_0_8.md`](PLAN_PATRONES_0_8.md) | `HISTÓRICO — IMPLEMENTADO` | Registro de diseño de CONDICIONALES y FUNCIONES, implementados en 0.8.0. No usar como estado actual. |

**Regla:** para cifras de pruebas, versiones y funcionalidades, la respuesta debe salir de un estado actualizado con evidencia ejecutada, no de este índice ni de un documento histórico.

---

## 3. Arquitectura y seguridad

- [`ARQUITECTURA.md`](ARQUITECTURA.md) — capas, flujo PACT, motor y persistencia.
- [`SEGURIDAD.md`](SEGURIDAD.md) — Worker, Pyodide, límites y riesgos.
- [`DISENO_UI.md`](DISENO_UI.md) — sistema visual y tokens.
- [`MOTION.md`](MOTION.md) — movimiento y reduced motion.
- Código de referencia: [`../src/`](../src/), [`../tests/`](../tests/), [`../e2e/`](../e2e/).

---

## 4. Expediente DGETI 0.9.1 — histórico documental

Snapshot documental del 20 de noviembre de 2026. Se conserva como registro; no describe el árbol actual ni es un release de la aplicación:

> **Advertencias de vigencia del expediente 0.9.1**
>
> 1. Snapshot documental 2026-11-20; no describe el árbol 2026-12-11.
> 2. 197 Vitest / 17 E2E / 20 archivos: cifras históricas; no usar como validación actual.
> 3. Offline tras carga: no verificado en el árbol actual; sin service worker y con prueba histórica fallida.
> 4. 0 vulnerabilidades: revisión histórica 2026-11-18/20; no reejecutada.
> 5. No es un release de la aplicación; la versión de `package.json` es 0.8.0.

| Documento | Uso |
|---|---|
| [`expediente_0_9_1/README_EXPEDIENTE_0.9.1.md`](expediente_0_9_1/README_EXPEDIENTE_0.9.1.md) | Guía de navegación del expediente. |
| [`expediente_0_9_1/EXPEDIENTE_TRAZA_DGETI.md`](expediente_0_9_1/EXPEDIENTE_TRAZA_DGETI.md) | Documento integrador. |
| [`expediente_0_9_1/00_MATRIZ_CUMPLIMIENTO_DGETI.md`](expediente_0_9_1/00_MATRIZ_CUMPLIMIENTO_DGETI.md) | Matriz de cumplimiento y bloqueos institucionales. |
| [`expediente_0_9_1/MATRIZ_PENDIENTES_0.9.1.md`](expediente_0_9_1/MATRIZ_PENDIENTES_0.9.1.md) | Matriz priorizada citada por el README del expediente y el documento integrador; autoridad canónica pendiente de reconciliación. |
| [`expediente_0_9_1/MATRIZ_PENDIENTES.md`](expediente_0_9_1/MATRIZ_PENDIENTES.md) | Matriz paralela no reconciliada; conserva contenido exclusivo (WCAG, COOP/COEP y decisiones institucionales) que debe preservarse. |
| [`expediente_0_9_1/CONTROL_BIBLIOGRAFICO_0.9.1.md`](expediente_0_9_1/CONTROL_BIBLIOGRAFICO_0.9.1.md) | Control de referencias bibliográficas. |
| [`expediente_0_9_1/PROTOCOLO_PILOTO.md`](expediente_0_9_1/PROTOCOLO_PILOTO.md) | Protocolo del piloto exploratorio. |
| [`expediente_0_9_1/GUIA_REVISION_DOCENTE.md`](expediente_0_9_1/GUIA_REVISION_DOCENTE.md) | Guía para la revisión docente. |
| [`expediente_0_9_1/CONTROL_DE_CAMBIOS_0.9.1.md`](expediente_0_9_1/CONTROL_DE_CAMBIOS_0.9.1.md) | Trazabilidad 0.9.0 → 0.9.1. |

> Ambas matrices de 0.9.1 se conservan como documentos **no reconciliados**. `MATRIZ_PENDIENTES_0.9.1.md` es la citada por el README del expediente y el documento integrador, pero ninguna de las dos se declara autoridad definitiva. El contenido exclusivo de `MATRIZ_PENDIENTES.md` (WCAG, COOP/COEP y decisiones institucionales) debe preservarse antes de cualquier archivado.

El expediente 0.9.0 se conserva como histórico:

- [`99-archivo/expediente_0_9/EXPEDIENTE_TRAZA_DGETI.md`](99-archivo/expediente_0_9/EXPEDIENTE_TRAZA_DGETI.md) — `HISTÓRICO` (0.9.0).

---

## 5. Rediseño DOBLE TRAZO

| Documento / ruta | Estado | Uso |
|---|---|---|
| [`rediseno/00_LINEA_BASE.md`](rediseno/00_LINEA_BASE.md) | `HISTÓRICO / BASELINE` | Línea base del rediseño en `16c2db1`. No describe el estado actual ni los defectos ya corregidos. |
| [`rediseno/BITACORA.md`](rediseno/BITACORA.md) | `VIGENTE` | Registro cronológico y decisiones. |
| [`rediseno/PROMPT_MAESTRO_OPENCODE.md`](rediseno/PROMPT_MAESTRO_OPENCODE.md) | `VIGENTE CON REFERENCIAS PENDIENTES` | Instrucciones maestras; contiene referencias a documentos que no existen y deben corregirse. |
| [`rediseno/evidencia/linea-base/`](rediseno/evidencia/linea-base/) | `EVIDENCIA HISTÓRICA` | Capturas y datos de la línea base rastreada; no acreditan el árbol actual. |

La evidencia final local no rastreada corresponde al 5–6 de diciembre y se mantiene fuera de este índice; no cubre el ajuste móvil del 11 de diciembre. El set `docs/evidencias/entrega-visual/` no es evidencia válida: solo tiene 4 imágenes únicas y 9 archivos byte-idénticos entre sí.

---

## 6. Auditorías

Las auditorías son **registros históricos o referencias de trabajo**, no la fuente del estado actual:

- [`auditoria/INDEX.md`](auditoria/INDEX.md) — índice activo de las ocho auditorías, con propósito, fecha/referencia y estado.
- [`99-archivo/auditorias/`](99-archivo/auditorias/) — informes originales archivados; no se modifican.

Para el estado vigente, usar la sección 2 de este índice y el documento de estado actualizado.

---

## 7. Documentación histórica y paquetes de agentes

| Documento / paquete | Estado | Nota |
|---|---|---|
| [`99-archivo/claude_package/ESTADO_HISTORICO.md`](99-archivo/claude_package/ESTADO_HISTORICO.md) | `HISTÓRICO` | Identificación del paquete Claude como snapshot `16c2db1`, 1 dic 2026, versión 0.8.0. No es fuente de estado actual. |
| [`99-archivo/claude_package/`](99-archivo/claude_package/) | `HISTÓRICO` | Material de transferencia y documentos fuente del paquete. No regenerar ni usar como estado vigente. |
| [`99-archivo/expediente_0_9/`](99-archivo/expediente_0_9/) | `HISTÓRICO` | Expediente DGETI 0.9.0. Se conserva como archivo. |
| [`99-archivo/planes/PLAN_TRAZA_2_0.md`](99-archivo/planes/PLAN_TRAZA_2_0.md) | `HISTÓRICO / PROPUESTA` | Plan 2.0 con referencias a componentes y documentos que no existen. No es implementación ni estado actual. |
| [`99-archivo/README.md`](99-archivo/README.md) | `ARCHIVO` | Índice de los cuatro grupos históricos archivados. |

---

## 8. Evidencia, pruebas y scripts

- [`../tests/`](../tests/) — suite Vitest.
- [`../e2e/`](../e2e/) — suite Playwright principal.
- [`../tests/e2e/`](../tests/e2e/) — configuraciones de motor/Preview y pruebas auxiliares.
- [`../scripts/`](../scripts/) — build, exportación del banco y auditorías/capturas.
- [`rediseno/evidencia/linea-base/`](rediseno/evidencia/linea-base/) — evidencia visual rastreada.

Las cifras de pruebas deben registrarse con fecha, comando y salida. No se copian cifras históricas a este índice.

---

## 9. Convenciones de mantenimiento

1. **Una fuente por tema.** El estado actual vive en un solo documento; los demás enlazan, no copian.
2. **Toda cifra lleva evidencia.** Fecha, commit, comando y resultado. No usar «verificado» sin artefacto.
3. **No reescribir historia.** Los documentos históricos se conservan; las correcciones se añaden como errata o entrada de bitácora.
4. **Estados explícitos.** `VIGENTE`, `ESTADO ACTUAL`, `HISTÓRICO`, `PROPUESTA`, `EVIDENCIA` o `REFERENCIA`.
5. **Sin duplicados numéricos.** Evitar dos documentos con el mismo prefijo (por ejemplo, dos `06_`).
6. **Enlaces relativos.** Los enlaces de este índice se resuelven desde `docs/`.

---

## 10. Registro de cambios documentales

- **2026-12-11 — Fase 3 (corrección documental):** se añadió la ficha de congelación de alcance; se calificaron como declaradas o históricas las cifras sin log; se corrigió la descripción de accesibilidad (53 comprobaciones de viewport y 2 `screenChecks` históricos, sin auditoría actual); se marcó el expediente 0.9.1 como histórico documental; se corrigieron las afirmaciones de contraste y tipografía. Sin cambios en código, pruebas, evidencias ni documentos históricos.
