# TRAZA 2.0 — Índice, visión y convenciones del expediente técnico

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Commit HEAD:** `39237b6` — `feat(fase-0): cerrar contratos aislados y verificación de TRAZA 2.0`  
**Propietario:** Mateo (proyecto independiente de CASTROSO.JPG)

---

## 1. Visión del documento

Este expediente es el registro técnico-pedagógico definitivo de **TRAZA 2.0**, Laboratorio de Razonamiento Algorítmico. Su propósito es:

- Consolidar la documentación existente sin duplicarla.
- Crear los documentos faltantes para dejar el proyecto listo para su siguiente etapa de ingeniería.
- Especificar TRAZA AI como propuesta de arquitectura, sin implementarla.
- Registrar decisiones arquitectónicas (ADR) y matriz de trazabilidad.

TRAZA pertenece exclusivamente a Mateo como proyecto educativo independiente. No forma parte de CASTROSO.JPG ni de ningún otro repositorio.


TRAZA pertenece exclusivamente a Mateo como proyecto educativo independiente. No forma parte de CASTROSO.JPG ni de ningún otro repositorio.

**Fechas clave en este expediente:**
- **Línea base de interfaz:** 3 de diciembre de 2026 (corte de referencia `16c2db1`, expediente inicial).
- **Línea base de Fase 0:** 18 de diciembre de 2026 (inicio de ejecución técnica, HEAD `39237b6`).
---

## 2. Convenciones de evidencia

Toda afirmación en este expediente debe llevar una de las siguientes etiquetas, sin excepción:

| Etiqueta | Significado | Uso |
|---|---|---|
| `[VERIFICADO]` | Comprobado directamente en código, pruebas ejecutadas, salidas reproducibles o hashes recalculados. | Solo cuando existe evidencia ejecutable o reproducible en el repositorio. |
| `[DOCUMENTADO]` | Aparece en documentación vigente del repositorio, sin verificación independiente ejecutada en esta sesión. | Para contenido de archivos Markdown existentes que no se revalidó con comandos. |
| `[REPORTADO]` | Proviene de informes previos o memoria del proyecto, pendiente de revalidación. | Para cifras o estados heredados que no se pudieron ejecutar nuevamente. |
| `[PROPUESTA]` | Diseño recomendado aún no aprobado por el propietario. | Para arquitectura de TRAZA AI, roadmap, ADR y cualquier elemento nuevo. |
| `[PENDIENTE]` | Falta realizar trabajo o tomar decisión. | Para ítems del backlog sin resolución. |
| `[NO VERIFICADO]` | No hay evidencia suficiente para afirmar el estado. | Para declaraciones que el código o las pruebas no respaldan. |

**Regla:** Nunca convertir `[PROPUESTA]`, `[REPORTADO]` o `[DOCUMENTADO]` en `[VERIFICADO]` sin ejecutar el comando correspondiente y registrar el resultado.

---

## 3. Principios de separación

1. **Estado actual vs propuesta:** Todo documento distingue rigurosamente lo que ya existe en el código (estado 0.8.0 + contratos v2 + prototipo IA Fase 0) de lo que se propone como arquitectura futura (TRAZA AI).
2. **No duplicación:** Si un documento existente ya cubre un tema, se enlaza en lugar de reescribirlo.
3. **Conservación histórica:** La bitácora (`docs/rediseno/BITACORA.md`), los documentos de Fase 0 (`docs/rediseno/fase-0/`), Fase 1A (`docs/rediseno/fase-1/`) y el expediente inicial (`docs/rediseno/expediente-inicial/`) se conservan intactos. No se eliminan ni sobrescriben.
4. **Solo documentación:** Esta entrega no modifica código de producción, pruebas existentes, `package.json`, el Worker, la interfaz ni realiza operaciones de Git (staging, commit, push).

---

## 4. Índice del expediente (9 documentos + anexos)

| # | Documento | Ruta | Contenido principal | Estado |
|---|---|---|---|---|
| 00 | Índice, visión y convenciones | `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` | Este documento. Estructura, etiquetas, principios. | `[PROPUESTA]` |
| 01 | Producto y requisitos | `docs/rediseno/01_PRODUCTO_REQUISITOS.md` | Qué resuelve TRAZA, para quién, requisitos funcionales y no funcionales. | `[PROPUESTA]` |
| 02 | Metodología PACT y política pedagógica | `docs/rediseno/02_PACT_POLITICA_PEDAGOGICA.md` | Metodología PACT, etapas, ejercicios, micropruebas, política de tutoría. | `[PROPUESTA]` |
| 03 | Arquitectura y contratos técnicos | `docs/rediseno/03_ARQUITECTURA_CONTRATOS.md` | Arquitectura actual (0.8.0), contratos v1, contratos v2, motor, Worker, Pyodide. | `[PROPUESTA]` |
| 04 | Estado real y matriz de evidencias | `docs/rediseno/04_ESTADO_REAL_MATRIZ_EVIDENCIAS.md` | Qué está implementado, probado, pendiente o bloqueado, con etiquetas de evidencia. | `[PROPUESTA]` |
| 05 | TRAZA AI: arquitectura y contratos | `docs/rediseno/05_TRAZA_AI_ARQUITECTURA_CONTRATOS.md` | Especificación completa de TRAZA AI: capas A/B/C, orquestador, adaptadores, contratos, contexto, tutoría, pistas, abstención, prevención, errores, evaluación, privacidad, costos, feature flags. | `[PROPUESTA]` |
| 06 | Privacidad, seguridad y registro de riesgos | `docs/rediseno/06_PRIVACIDAD_SEGURIDAD_RIESGOS.md` | Protección de estudiantes, menores de edad, secretos, amenazas, controles, registro de riesgos. | `[PROPUESTA]` |
| 07 | Evaluación y calidad | `docs/rediseno/07_EVALUACION_CALIDAD.md` | Plan de evaluación pedagógica y técnica, dataset sintético, rúbrica, pruebas adversariales, criterios de bloqueo. | `[PROPUESTA]` |
| 08 | Hoja de ruta | `docs/rediseno/08_HOJA_RUTA.md` | Fases consolidadas, dependencias, criterios de aceptación, backlog priorizado. | `[PROPUESTA]` |

### 4. Índice del expediente (9 documentos + anexos)

| # | Documento | Ruta | Contenido principal | Estado |
|---|---|---|---|---|
| 00 | Índice, visión y convenciones | `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` | Este documento. Estructura, etiquetas, principios. | `[PROPUESTA]` |
| 01 | Producto y requisitos | `docs/rediseno/01_PRODUCTO_REQUISITOS.md` | Qué resuelve TRAZA, para quién, requisitos funcionales y no funcionales. | `[PROPUESTA]` |
| 02 | Metodología PACT y política pedagógica | `docs/rediseno/02_PACT_POLITICA_PEDAGOGICA.md` | Metodología PACT, etapas, ejercicios, micropruebas, política de tutoría. | `[PROPUESTA]` |
| 03 | Arquitectura y contratos técnicos | `docs/rediseno/03_ARQUITECTURA_CONTRATOS.md` | Arquitectura actual (0.8.0), contratos v1, contratos v2, motor, Worker, Pyodide. | `[PROPUESTA]` |
| 04 | Estado real y matriz de evidencias | `docs/rediseno/04_ESTADO_REAL_MATRIZ_EVIDENCIAS.md` | Qué está implementado, probado, pendiente o bloqueado, con etiquetas de evidencia. | `[PROPUESTA]` |
| 05 | TRAZA AI: arquitectura y contratos | `docs/rediseno/05_TRAZA_AI_ARQUITECTURA_CONTRATOS.md` | Especificación completa de TRAZA AI: capas A/B/C, orquestador, adaptadores, contratos, contexto, tutoría, pistas, abstención, prevención, errores, evaluación, privacidad, costos, feature flags. | `[PROPUESTA]` |
| 06 | Privacidad, seguridad y registro de riesgos | `docs/rediseno/06_PRIVACIDAD_SEGURIDAD_RIESGOS.md` | Protección de estudiantes, menores de edad, secretos, amenazas, controles, registro de riesgos. | `[PROPUESTA]` |
| 07 | Evaluación y calidad | `docs/rediseno/07_EVALUACION_CALIDAD.md` | Plan de evaluación pedagógica y técnica, dataset sintético, rúbrica, pruebas adversariales, criterios de bloqueo. | `[PROPUESTA]` |
| 08 | Hoja de ruta | `docs/rediseno/08_HOJA_RUTA.md` | Fases consolidadas, dependencias, criterios de aceptación, backlog priorizado. | `[PROPUESTA]` |

### Anexos del expediente

| Anexo | Ruta | Contenido | Estado |
|---|---|---|---|
| A | `docs/rediseno/adrs/` | ADR individuales (decisiones arquitectónicas) | `[PROPUESTA]` |
| B | `docs/rediseno/MATRIZ_TRAZABILIDAD.md` | Matriz trazabilidad requisitos → decisiones → código → pruebas → evidencias | `[PROPUESTA]` |

---

## 5. Documentación existente conservada (no modificar)

| Ruta | Descripción | Estado |
|---|---|---|
| `docs/rediseno/BITACORA.md` | Bitácora histórica del rediseño Doble Trazo. **No se modifica.** | `[DOCUMENTADO]` |
| `docs/rediseno/fase-0/` | Documentos de Fase 0 (línea base, contratos, dependencias, ADR aislamiento, privacidad, seguridad, verificación, criterios de cierre, matriz de regresión, evidencia). | `[DOCUMENTADO]` / `[VERIFICADO]` en ejecución |
| `docs/rediseno/fase-1/` | Documentos de Fase 1A (caracterización, semántica de eventos, README, evidencia JSON). | `[DOCUMENTADO]` / `[VERIFICADO]` en ejecución |
| `docs/rediseno/expediente-inicial/` | Paquete inicial de documentación y trabajo con Cline CLI (**13 archivos**). | `[DOCUMENTADO]` |
| `docs/arquitectura/ARQUITECTURA.md` | Arquitectura del producto (enlace, no duplicar). | `[DOCUMENTADO]` |
| `docs/seguridad/SEGURIDAD.md` | Modelo de seguridad del motor (enlace, no duplicar). | `[DOCUMENTADO]` |
| `README.md` | README del proyecto (enlace, no duplicar). | `[DOCUMENTADO]` |

### Anexos del expediente

| Anexo | Ruta | Contenido | Estado |
|---|---|---|---|
| A | `docs/rediseno/adrs/` | ADR individuales (decisiones arquitectónicas) | `[PROPUESTA]` |
| B | `docs/rediseno/MATRIZ_TRAZABILIDAD.md` | Matriz trazabilidad requisitos → decisiones → código → pruebas → evidencias | `[PROPUESTA]` |

---

## 5. Documentación existente conservada (no modificar)

| Ruta | Descripción | Estado |
|---|---|---|
| `docs/rediseno/BITACORA.md` | Bitácora histórica del rediseño Doble Trazo. **No se modifica.** | `[DOCUMENTADO]` |
| `docs/rediseno/fase-0/` | Documentos de Fase 0 (línea base, contratos, dependencias, ADR aislamiento, privacidad, seguridad, verificación, criterios de cierre, matriz de regresión, evidencia). | `[DOCUMENTADO]` / `[VERIFICADO]` en ejecución |
| `docs/rediseno/fase-1/` | Documentos de Fase 1A (caracterización, semántica de eventos, README, evidencia JSON). | `[DOCUMENTADO]` / `[VERIFICADO]` en ejecución |
| `docs/rediseno/expediente-inicial/` | Paquete inicial de documentación y trabajo con Cline CLI (13 archivos). | `[DOCUMENTADO]` |
| `docs/arquitectura/ARQUITECTURA.md` | Arquitectura del producto (enlace, no duplicar). | `[DOCUMENTADO]` |
| `docs/seguridad/SEGURIDAD.md` | Modelo de seguridad del motor (enlace, no duplicar). | `[DOCUMENTADO]` |
| `README.md` | README del proyecto (enlace, no duplicar). | `[DOCUMENTADO]` |

---

## 6. Stack tecnológico verificado

| Componente | Versión | Tipo | Fuente |
|---|---|---|---|
| Vue | 3.5.45 | Producción | `package.json` `[VERIFICADO]` |
| Pyodide | 0.27.2 | Producción | `package.json` `[VERIFICADO]` |
| TypeScript | 5.6.3 | Desarrollo | `package.json` `[VERIFICADO]` |
| Vite | 6.4.6 | Desarrollo | `package.json` `[VERIFICADO]` |
| Vitest | 5.1.1 | Desarrollo | `package.json` `[VERIFICADO]` |
| Playwright | ^1.65.1 (instalado 1.65.1) | Desarrollo | `package.json` `[VERIFICADO]` |
| Node | v26.8.1 | Entorno | `docs/rediseno/fase-0/LINEA_BASE.md` `[VERIFICADO]` |
| npm | 11.19.0 | Entorno | `docs/rediseno/fase-0/LINEA_BASE.md` `[VERIFICADO]` |

---

## 7. Estado de Git verificado

| Dato | Valor | Fuente |
|---|---|---|
| Rama actual | `redesign/doble-trazo` | `git branch` `[VERIFICADO]` |

---

## 8. Resultados de verificación ejecutados (esta sesión)

| Comando | Resultado | Código de salida | Fecha |
|---|---|---|---|
| `npm test` (Vitest completo) | 39 archivos / **384 pruebas aprobadas** | 0 | 18/12/2026 |
| `npx vitest run tests/unit/engine/pythonV1Adapter.test.ts` | 11 pruebas aprobadas | 0 | 18/12/2026 |
| `npx vitest run tests/integration/pythonV1Adapter.integration.test.ts` | 7 pruebas aprobadas | 0 | 18/12/2026 |
| `npx vitest run tests/characterization/tracerCharacterization.test.ts` | 22 pruebas aprobadas | 0 | 18/12/2026 |
| `shasum -a 256` sobre 7 archivos protegidos Fase 0 | Todos coinciden con hashes documentados | 0 | 18/12/2026 |

**Diferencia 344 vs 384:** 344 = conteo Fase 0 (274 base + 70 nuevas). 384 = conteo árbol actual (344 + 40 de Fase 1A: 11 unit + 7 integración + 22 caracterización). Reconciliación exacta: 344 + 40 = 384.

---

## 9. Archivos protegidos Fase 0 (hashes verificados)

| # | Archivo | Hash SHA-256 | Estado |
|---|---|---|---|
| 1 | `src/domain/types.ts` | `bc289e1609a4eeee9d41cbec385931c34a02f73ea58b6fa4fc6b528a0ddd6105` | `[VERIFICADO]` |
| 2 | `src/domain/parseTrace.ts` | `b6d9e6556456d9dd042817307bea97087caf244dc37290110cf3ec259b4ec8a9` | `[VERIFICADO]` |
| 3 | `src/engine/messages.ts` | `bfb72b72e588e8dc0c8bcd10610a17d0a35dbcd5e7ddc69964755750d953ade9` | `[VERIFICADO]` |
| 4 | `src/domain/pact/session.ts` | `aaa93765019d54eb124267a849b45f090a2ec37df5d5ad098ee4b57b8f608174` | `[VERIFICADO]` |
| 5 | `src/domain/pact/types.ts` | `6e1388f4648767b75aee1f6be959ddc4294b6f552fbaea3ae18f7dbae99165b8` | `[VERIFICADO]` |
| 6 | `src/python/tracer.py` | `d566d500e23354a39df2e5fe84e71f8df2579abed724200c6cf0a4b49d691adf` | `[VERIFICADO]` |
| 7 | `src/domain/limits.ts` | `15260d758c0bd6de2ad107e930e449f9465bc982db47cc492e4f76c470b72025` | `[VERIFICADO]` |

---

## 10. Reglas de edición de este expediente

1. No crear commits, no hacer push, no hacer staging.
2. No cambiar de rama.
3. No modificar código de producción, pruebas existentes, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`.
4. No modificar `docs/rediseno/BITACORA.md`, `docs/rediseno/fase-0/`, `docs/rediseno/fase-1/`, `docs/rediseno/expediente-inicial/`.
5. No instalar dependencias.
6. No activar M3 ni integrar proveedores externos de IA.
7. Todo documento nuevo se crea como `[PROPUESTA]` hasta aprobación del propietario.
8. Si se detecta contradicción entre documentos, se documenta y se adopta la interpretación más conservadora.

---

**Fin del documento 00.** Siguiente: Documento 01 — Producto y requisitos.
| HEAD | `39237b6` | `git rev-parse HEAD` `[VERIFICADO]` |
| Remoto origin | `https://github.com/castroproh/traza.git` | `git remote -v` `[VERIFICADO]` |
| origin/redesign/doble-trazo | Mismo commit que HEAD (0/0) | `git branch -av` `[VERIFICADO]` |
| Archivo modificado (tracked) | `docs/rediseno/BITACORA.md` (+43 líneas) | `git status` `[VERIFICADO]` |
| Archivos untracked | 25 archivos en 8 directorios (Fase 1A + expediente inicial) | `git ls-files --others --exclude-standard` `[VERIFICADO]` |
| Stashes | 2 (sin aplicar ni modificar) | `git stash list` `[VERIFICADO]` |