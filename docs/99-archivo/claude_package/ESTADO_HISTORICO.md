# Paquete Claude — snapshot histórico `16c2db1`

**Identificador de snapshot:** `16c2db1`  
**Fecha de referencia:** 1 de diciembre de 2026  
**Versión del producto reflejada:** 0.8.0  
**Rama de referencia:** `redesign/doble-trazo`  
**Estado:** `HISTÓRICO` — material de transferencia, no fuente de estado actual.

---

## 1. Qué es este paquete

`docs/claude/` contiene un paquete documental preparado para transferir el contexto de TRAZA a Claude. Fue construido sobre el snapshot `16c2db1` y describe el producto tal como estaba en esa fecha.

El paquete incluye:

- **11 documentos fuente** en `docs/claude/*.md`.
- **10 archivos de subida** en `docs/claude/UPLOAD_CLAUDE/*.txt`.
- **1 ZIP** de respaldo: `docs/claude/PAQUETE_MAESTRO_TRAZA_PARA_CLAUDE.zip`.

El ZIP contiene los 11 documentos fuente; no contiene los 10 `.txt` de `UPLOAD_CLAUDE`. Los 11 miembros del ZIP coinciden byte a byte con sus archivos individuales (verificación SHA-256: 11/11 idénticos; ZIP `c44a56c9bac218a71baed25dadc81f026d3513e82478d3821b6e5d5a9310f064`).

---

## 2. Por qué es histórico

El repositorio avanzó después del snapshot:

- HEAD actual al 2026-12-08: `f4f37abfe07f9b260dd02c250eb14d6efc6b0e34`.
- El paquete sigue anclado a `16c2db1` (1 de diciembre de 2026).
- Las cifras, estados de pruebas y referencias internas del paquete corresponden a esa fecha, no al estado actual.
- El paquete incluye documentos derivados y materiales de transferencia que no deben tratarse como fuente canónica del producto.

**No es fuente de estado actual.** Para el estado vigente deben usarse:

- [`../../README.md`](../../README.md) — índice general de documentación.
- [`../../ESTADO_DEL_PROYECTO.md`](../../ESTADO_DEL_PROYECTO.md) — documento de estado designado, pendiente de actualización.
- [`../../../README.md`](../../../README.md) — descripción del producto.
- [`../../expediente_0_9_1/README_EXPEDIENTE_0.9.1.md`](../../expediente_0_9_1/README_EXPEDIENTE_0.9.1.md) — expediente DGETI activo.
- [`../../auditoria/INDEX.md`](../../auditoria/INDEX.md) — auditorías históricas y referencias.

---

## 3. Reglas de uso

1. **No usar este paquete para afirmar el estado actual** de versiones, pruebas, funcionalidades o pendientes.
2. **No regenerar el ZIP** ni actualizar los 11 documentos fuente como parte de una tarea de estado; si se necesita un paquete nuevo, debe ser un artefacto nuevo y fechado.
3. **No eliminar** los archivos del paquete sin autorización; son material histórico de transferencia.
4. Si se cita una cifra del paquete, indicar que corresponde al snapshot `16c2db1` y a la fecha de referencia.
5. Las correcciones al estado actual se hacen en los documentos vigentes, no reescribiendo este paquete.

---

## 4. Integridad

- Este documento es una nota independiente de identificación; **no modifica** los 11 `.md`, el ZIP ni los 10 `.txt`.
- El contenido interno del paquete se conserva tal como fue publicado.
- Cualquier verificación futura debe comparar hashes y dejar constancia de la fecha.
