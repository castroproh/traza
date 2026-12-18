# Informe de cierre — Fase 2 de TRAZA

**Fecha:** 2026-12-13.
**Rama:** `redesign/doble-trazo`.
**HEAD:** `acee08d5f3ba166bc7125f3ee4c86b833c02af20` (sin commit ni push en esta fase).
**Respaldo previo:** `/Users/castrohernandez/Developer/traza-backups/traza-pre-fase2-20261213.tar.gz`
(183 MB, SHA-256 `e987d7450a5a09c4040ed4d6f7a8223c65e3505b54941ac0749cb3d562bdb340`).

> **Veredicto:** la Fase 2 deja el código más seguro, la carga diferida, la accesibilidad y la
> documentación mejoradas, con pruebas ejecutadas y logs conservados. **TRAZA no está lista para
> publicación pública** mientras el Laboratorio libre no tenga aislamiento real (opción D) o se
> desactive para usuarios desconocidos (opción C), y mientras el producto actual no se consolide en
> Git.

## 1. Comandos ejecutados

| Comando | Resultado | Duración | Evidencia |
|---|---|---|---|
| `npm run typecheck` | Exit 0, sin errores | — | `typecheck-final.log` |
| `npm run lint` | Exit 0, sin errores | — | `lint-final.log` |
| `npm test` | **31 archivos / 295 pruebas aprobadas** | 2.17 s | `vitest-cierre.log` |
| `npm run build` | Exit 0; JS 387.35 kB (115.79 gzip), CSS 206.36 kB (31.86 gzip), Worker 82.64 kB; `dist/` 14 archivos / 14 MB | 821 ms | `build-cierre.log` |
| E2E principal (`playwright.config.ts`) | **34/34** | 1.0 min | `e2e-main-cierre.log` |
| E2E de motor (`playwright.engine.config.ts`) | **4/4** | 10.8 s | `e2e-engine-cierre.log` |
| E2E de preview (`playwright.preview.config.ts`) | **7/7** | 25.4 s | `e2e-preview-cierre.log` |
| `npm audit` | **0 vulnerabilidades** | — | `npm-audit-final.log` |
| `node scripts/audit-contrast.mjs` | 27 pares OK en claro, oscuro y proyección | — | `contrast-audit.log` |
| `shasum -c SHA256SUMS.txt` | **789 OK, 53 FAILED**, 0 fallos inesperados | — | `shasum-final.log` |

**Total E2E:** 45/45 en tres configuraciones (34 + 4 + 7). **No existe una corrida única de 45/45**;
no se presenta como tal.

## 2. Estado de los 11 grupos

| Grupo | Estado | Qué se hizo | Límite o pendiente |
|---|---|---|---|
| **G1 — Seguridad del ejecutor** | `[PARCIAL]` | Hook de auditoría, builtins reducidos, bloqueo de importaciones, helper de condiciones sin `sys`, CSP de producción, consentimiento informado del Laboratorio y pruebas defensivas. | El Worker **no es un sandbox**. La opción B (consentimiento) no aísla código hostil. Publicación pública condicionada a D (origen/iframe aislado) o C (desactivar Laboratorio). |
| **G2 — Paridad de límites** | `[CERRADO]` | `TRACE_LIMITS` compartido; normalización TS alineada con Python; pruebas de paridad y marcadores de profundidad. | Los límites acotan recursos, no aíslan. |
| **G3 — Carga diferida** | `[CERRADO]` | `useTraceEngine({ eager })`; solo `ExperimentView` y `LessonPlayer` precargan; portada sin `/pyodide/`; `getLesson` sustituye el import dinámico; carrera de inicialización corregida. | La primera ejecución PACT paga la carga del motor bajo demanda. |
| **G4 — Estado actual** | `[CERRADO]` | `docs/estado/ESTADO_ACTUAL.md` y `README.md` reescritos con HEAD, árbol, pruebas, build, riesgos y límites reales; índice documental actualizado. | El estado sigue siendo local y no consolidado en Git. |
| **G5 — Vigencia documental** | `[CERRADO]` | Nota de vigencia de Fase 2 y banners en el expediente 0.9.1; enlaces del archivo histórico corregidos tras el movimiento a `archive/historical/99-archivo/`. | El expediente sigue siendo histórico; sus cifras no deben citarse como actuales. |
| **G6 — Accesibilidad** | `[PARCIAL]` | `aria-current` en la fila actual de la traza; pausa/reanudación y `aria-live` en la introducción; diálogo modal con foco y Escape; `prefers-reduced-motion` y `forced-colors`; contraste de tokens verificado. | No hay axe ni revisión manual con lector de pantalla. **No se declara WCAG 2.2 AA.** |
| **G7 — E2E reales** | `[CERRADO]` | 34/34 principales, 4/4 de motor y 7/7 de preview, con logs. Se corrigió una regresión real de persistencia y una colisión de artefactos al ejecutar suites en paralelo (`outputDir` separados). | Tres configuraciones, no una corrida única. Sin CI. |
| **G8 — Lint gradual** | `[CERRADO]` | ESLint 10 con `eslint.config.js`; 18 errores existentes corregidos; `npm run lint` limpio. | No se añadieron reglas de estilo masivas ni se silenciaron errores. |
| **G9 — Eficiencia** | `[PARCIAL]` | Carga diferida verificada; bundle final medido; portada sin Pyodide; Worker separado. | Sin medición de campo, Lighthouse ni presupuesto de rendimiento automatizado. |
| **G10 — Módulos sin importadores** | `[CERRADO]` | Inventario en `docs/arquitectura/MODULOS_SIN_IMPORTADORES.md`; se conservó `PatternGlyph.vue` y el resto de piezas con valor histórico, contractual o pedagógico. | No se eliminó ningún módulo. Una limpieza futura requiere decisión del propietario. |
| **G11 — Verificación final** | `[CERRADO]` | Typecheck, lint, Vitest, build, las tres suites E2E, auditoría y checksum ejecutados y registrados; este informe. | `SHA256SUMS.txt` es anterior al cierre: 53 fallos coinciden con los 53 archivos modificados; no hay fallos inesperados. Sin CI ni cobertura. |

## 3. Incidencias y correcciones durante el cierre

1. **Persistencia tras recarga en transferencia.** El botón `run-transfer` quedaba deshabilitado
   porque el motor estaba en `idle`. Se permitió que `run()` inicialice Pyodide bajo demanda en
   `AnalysisSummary.vue` y `TransferStage.vue`. La suite de persistencia volvió a pasar y la
   principal terminó 34/34.
2. **Colisión de artefactos E2E en paralelo.** La primera corrida simultánea de las tres suites
   falló en `demo.spec.ts` con `browserContext.close: ENOENT ... .trace`; no fue un fallo del
   producto. Se separaron `outputDir` para motor y preview; la segunda corrida paralela pasó
   34/34 + 4/4 + 7/7.
3. **Checksum desactualizado.** `SHA256SUMS.txt` se generó antes del cierre. Los 53 fallos
   coinciden exactamente con los 53 archivos modificados; los 789 archivos restantes pasan. No se
   sobrescribió el manifiesto original.
4. **`.logs-cierre/` ausente del árbol.** El directorio fue retirado por un proceso externo durante
   la sesión. Se conserva una copia con checksums en
   `/Users/castrohernandez/Developer/traza-backups/logs-cierre-fase2-20261213/`; no se intentó
   restaurarlo de forma destructiva.
5. **Avisos de build.** `pyodide.mjs` externaliza módulos `node:*` para el navegador; son avisos no
   bloqueantes y el bundle funciona en Chromium.

## 4. Prohibiciones respetadas

- No se usó `git reset --hard`, `git clean`, `git restore`, `git checkout`, `git stash` ni
  `git switch`.
- No se usó `git add -A`, `git add .`, ni se hicieron commits o pushes.
- No se borraron evidencias ni documentos históricos.
- Los 57 renombres documentales que aparecieron en el índice durante la sesión se conservaron sin
  alterar; no fueron ejecutados por este trabajo.
- El respaldo previo a la Fase 2 se creó fuera del repositorio y se verificó por SHA-256.

## 5. Estado final del árbol

| Elemento | Valor |
|---|---|
| HEAD | `acee08d5f3ba166bc7125f3ee4c86b833c02af20` |
| Upstream | `origin/redesign/doble-trazo`, 0 adelante / 0 atrás |
| Índice | 57 renombres documentales `R100` |
| Sin stage | 53 archivos modificados |
| Sin seguimiento | 16 rutas / 235 entradas con `-uall` |
| Publicación | Sin commit, sin push, sin release |

## 6. Conclusión

La Fase 2 cumple el objetivo de dejar TRAZA más segura, clara, accesible, eficiente y comprobable
sin alterar la metodología PACT, los cuatro patrones, las 26 micropruebas ni el significado
pedagógico. Los grupos con cierre completo son G2, G3, G4, G5, G7, G8, G10 y G11. G1, G6 y G9
quedan `[PARCIAL]` con límites explícitos. **La publicación pública sigue `[BLOQUEADO]`** por el
riesgo del Laboratorio libre y por la falta de consolidación en Git; no debe declararse lo
contrario.
