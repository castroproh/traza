# TRAZA 2.0 — Estado real y matriz de evidencias

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md`

## 1. Cuadro general del estado

| Criterio | Estado | Evidencia | Comentario |
|---|---|---|---|
| **Contratos v1 preservados** | `[VERIFICADO]` | 7 archivos con hashes SHA-256 verificados; `npm test` y E2E aprobadas | Ningún archivo v1 modificado; `git status` confirma |
| **Contratos v2 aditivos** | `[PROPUESTA]` | Archivos en `src/domain/trace/v2/`, `src/engine/contracts/`, `src/domain/pact/sessionV2Storage.ts` sin importar a UI/Worker | Funcionales aisladamente, no integrados |
| **Prototipo IA Fase 0** | `[PROPUESTA]` | `src/ai/` completo: contratos, orquestador, evidencia, validación, reglas locales, apagado por defecto | Capa A implementada; capas B/C no operativas; sin proveedor externo |
| **Pruebas Vitest** | `[VERIFICADO]` | 39 archivos / **384 pruebas aprobadas** (`npm test`) | 344 = Fase 0 (274 base + 70 nuevas); +40 = Fase 1A: 11 unit + 7 integración + 22 caracterización |
| **E2E principal** | `[VERIFICADO]` | 46/46 aprobadas (`CI=1 PW_PORT=4181 npm run test:e2e:main`) | Motor Pyodide local, Vite + Pyodide local |
| **E2E motor** | `[VERIFICADO]` | 4/4 aprobadas (`CI=1 npm run test:e2e:engine`) | Worker/Pyodide real, timeout/recuperación |
| **E2E preview** | `[VERIFICADO]` | 7/7 aprobadas (`CI=1 npm run test:e2e:preview`) | Bundle producción, carga diferida, responsive |
| **Build** | `[VERIFICADO]` | `npm run build` exit 0; 120 módulos; avisos esperados de Pyodide | `evidencia/build.txt` |
| **Typecheck** | `[VERIFICADO]` | `npm run typecheck` exit 0 | `evidencia/typecheck.txt` |
| **Lint** | `[VERIFICADO]` | `npm run lint` exit 0 | `evidencia/lint.txt` |
| **npm audit** | `[VERIFICADO]` | `found 0 vulnerabilities` (2026-12-18) | Foto de base de datos pública |
| **Motor Python** | `[VERIFICADO]` | 34 programas caracterizados con Pyodide 0.27.2; 384 pruebas incluyen 70 nuevas de Fase 1A | `docs/rediseno/fase-1/evidencia/caracterizacion-2026-12-18.json` |
| **Aislamiento M3** | `[HECHO]` | M3 desactivada; `ADR-01-AISLAMIENTO.md`; spike ejecutado con Chromium 159.0.8154.6 | `importScripts` no bloqueado por CSP; sin cuota determinista de memoria |
| **Privacidad IA** | `[HECHO]` | Lista blanca de evidencia congelada; `AI_EVIDENCE_FORBIDDEN_FIELDS` y `AI_OUTPUT_FORBIDDEN_FIELDS`; pruebas inyectan texto malicioso/correo; verifican que no filtran | `tests/unit/ai/assistant.test.ts` 15 pruebas |
| **Publicación** | `[PENDIENTE]` | No se ha declarado listo para publicación pública; decisión pendiente del propietario | Sin commit, push, deploy. Árbol de trabajo con cambios sin commitear. |

## 2. Diferencia de conteo de pruebas: 344 vs 384

| Conteo | Origen | Qué incluye |
|---|---|---|
| **344** | Fase 0 (referencia `docs/baseline-2026-12-17.txt`) | 27 archivos base + 9 nuevos = 36 archivos; 274 pruebas base + 70 nuevas de Fase 0 |
| **384** | Árbol de trabajo actual (Fase 0 + Fase 1A) | 39 archivos; 344 (Fase 0) + 40 (Fase 1A): 11 unit + 7 integración + 22 caracterización |
| **Diferencia** | +40 pruebas | Exactamente: 11 + 7 + 22 = 40 |

## 3. Matriz de evidencia resumida

| Área | Implementado | Probado | Pendiente | Bloqueado |
|---|---|---|---|---|
| Ejecución Python | `[HECHO]` | `[HECHO]` | — | — |
| PACT | `[HECHO]` | `[HECHO]` | — | — |
| 4 patrones | `[HECHO]` | `[HECHO]` | — | — |
| 26 micropruebas | `[HECHO]` | `[HECHO]` | — | — |
| IA (capa A) | `[HECHO]` | `[HECHO]` | Capa B, capa C | — |
| Contratos v2 | `[PROPUESTO]` | `[HECHO]` (isolado) | Integración UI/Worker | — |
| Seguridad | `[HECHO]` | `[HECHO]` | — | — |
| Accesibilidad | `[HECHO]` | `[HECHO]` | WCAG 2.2 AA (no declarada) | — |
| Privacidad datos estudiantes | `[HECHO]` | `[HECHO]` | — | — |
| E2E completa | `[VERIFICADO]` | | | |

## 4. Evidencia ejecutada

- `npm test`: 39 archivos / 384 pruebas aprobadas, exit 0
- `shasum -a 256` (7 archivos Fase 0): todos coinciden con hashes documentados
- `npm run typecheck`: exit 0
- `npm run lint`: exit 0
- `npm run build`: exit 0; 120 módulos; built in 851ms
- E2E: 46 main + 4 motor + 7 preview aprobadas
- `npm audit`: found 0 vulnerabilities (2026-12-18)

## 5. Pendientes de verificación externa

- Revisión legal/CNPyPE 2027
- Auditoría WCAG 2.2 AA
- Effective pedagógica con estudiantes reales
- Pentest independiente contra Pyodide
- Despliegue en producción
- Comportamiento en navegadores distintos a Chromium
- Instalación/revisión D-11 de dependencias nuevas
- Backend proxy para proveedor IA