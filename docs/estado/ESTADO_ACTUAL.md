# Estado actual de TRAZA — 0.8.0

> **Nota de vigencia:** este documento conserva el corte de Fase 2 del 2026-12-13 y sus resultados. La verificación posterior de la intervención integral y su consolidación, con 286 pruebas unitarias y 57 E2E, está registrada en [`INTERVENCION_INTEGRAL_2026-12-13.md`](./INTERVENCION_INTEGRAL_2026-12-13.md). Las cifras históricas de abajo no describen ese árbol posterior.

**Proyecto:** TRAZA — Laboratorio de Razonamiento Algorítmico.
**Institución:** CBTis 224.
**Concurso:** XXIX CNPyPE 2027, DGETI. TRAZA está registrado en SIGPE.
**Versión declarada:** 0.8.0 en `package.json`. El expediente documental 0.9.1 no cambia la versión de la aplicación.
**Snapshot:** 2026-12-13. Rama `redesign/doble-trazo`, HEAD `acee08d5f3ba166bc7125f3ee4c86b833c02af20`.
**Relación con el remoto:** `origin/redesign/doble-trazo` apunta al mismo commit; 0 adelante / 0 atrás.
**Carácter:** estado del árbol local al cierre de la Fase 2. **No es un release, no está publicado y no está consolidado en Git.**

> Regla de lectura: «estático» = inventario del árbol; «descubierto» = listado de Playwright;
> «ejecutado» = corrida con fecha y salida conservada. Una cifra estática o descubierta no es una
> prueba aprobada. Los logs de esta fase están en `docs/evidencias/fase2/`.

## Ficha de congelación de alcance

| Campo | Definición |
|---|---|
| Nombre | **TRAZA — Laboratorio de Razonamiento Algorítmico** |
| Versión declarada | **0.8.0** en `package.json` y `package-lock.json` |
| Identificador documental | **TRAZA 0.8.0 — Cierre de Fase 2, 2026-12-13** (no es release, tag ni publicación) |
| Fecha de referencia | **2026-12-13** |
| Referencia Git | Rama `redesign/doble-trazo`, HEAD `acee08d5f3ba166bc7125f3ee4c86b833c02af20`, 0/0 con `origin/redesign/doble-trazo` |
| Estado del árbol | 57 renombres documentales en el índice; 53 archivos modificados sin stage; 16 rutas sin seguimiento (235 entradas expandidas); sin commit ni push en esta fase |

**Alcance funcional congelado:** recorrido PACT (Predicción, Análisis, Contraste, Transferencia y
Resumen); cuatro patrones (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES); 26 micropruebas;
ejecución real de Python con Pyodide en Web Worker; Laboratorio libre acotado por `TRACE_LIMITS` y
con consentimiento informado; persistencia local y exportación JSON sin datos personales; marca
actual con dos logos y favicon; ajuste responsive del laboratorio a 390×844; base de accesibilidad
con foco visible, movimiento reducido y tokens con objetivos de contraste. Sin backend, cuentas,
sincronización ni datos personales.

**Requisitos de ejecución:** Node.js ≥ 22.12 y npm; Chromium para Playwright; Pyodide local en
`public/pyodide/` regenerado con `prepare:pyodide`; servidor local o despliegue estático de `dist/`;
internet solo para instalación y descarga inicial de Chromium; `localStorage`; navegador con
WebAssembly, Workers ESM y ES2022. **No está verificado** un despliegue con headers COOP/COEP:
`vite.config.ts` declara COOP y cabeceras de seguridad, pero no COEP.

**Limitaciones conocidas:** el Worker no es un sandbox de seguridad; código libre acotado por
límites y consentimiento, no por aislamiento; sin recursión, generadores ni bucles anidados
probados; límites de 16 KiB de fuente, 2000 eventos, 64 KiB de salida y 15 s de timeout; sin
service worker y recarga en frío sin red no verificada; sin certificación WCAG 2.2 AA ni revisión
manual completa con lector de pantalla; sin auditoría de seguridad externa; sin piloto, validez
psicométrica ni eficacia pedagógica demostrada; IBM Plex no se distribuye y se usa la pila del
sistema si no está instalada; sin corrida única de las 45 E2E ni CI; sin `coverage/`; no se declara
cumplimiento oficial de CNPyPE 2027.

**Fuera de alcance:** backend, cuentas, sincronización y datos personales; aislamiento de seguridad
fuerte o sandbox; certificación WCAG 2.2 AA; validación pedagógica, piloto o psicometría;
cumplimiento oficial CNPyPE 2027; release, tag, commit o push en esta fase; reescritura del
expediente 0.9.1 o de la bitácora histórica.

## 1. Identificación y propósito

TRAZA es una aplicación web educativa para el razonamiento algorítmico. El estudiante predice el
comportamiento de un programa, lo ejecuta con Python real en el navegador, contrasta explicaciones
rivales con micropruebas y aplica el concepto en un ejercicio de transferencia. La sesión se guarda
solo en el navegador y puede exportarse como JSON.

El recorrido PACT organiza la actividad en Predicción, Análisis, Contraste y Transferencia, con un
resumen final. Además del recorrido guiado, la aplicación incluye un **Laboratorio libre** para
escribir y ejecutar código Python propio con traza.

Alcance declarado:

- Cuatro patrones: RANGE, ACUMULADORES, CONDICIONALES y FUNCIONES (`PATTERN_IDS` en
  `src/domain/diagnosis/hypotheses.ts`).
- 26 micropruebas: 7 RANGE, 7 ACUMULADORES, 6 CONDICIONALES y 6 FUNCIONES (`MICROTESTS` en
  `src/domain/diagnosis/microtests.ts`).
- Recorrido PACT, Laboratorio libre con consentimiento, persistencia local y exportación JSON.
- Sin backend, cuentas, sincronización ni datos personales.

## 2. Estado de Git

| Elemento | Estado actual |
|---|---|
| Rama | `redesign/doble-trazo` |
| HEAD | `acee08d5f3ba166bc7125f3ee4c86b833c02af20` |
| `origin/redesign/doble-trazo` | Mismo commit que HEAD |
| Adelanto / atraso | 0 / 0 |
| Índice (staged) | 57 renombres `R100` de documentación: `docs/99-archivo/` → `archive/historical/99-archivo/` |
| Sin stage | 53 archivos modificados |
| Sin seguimiento | 16 rutas (235 entradas con `-uall`) |
| Publicación | Sin commit, sin push y sin release en esta fase |

**Lectura correcta:** los 57 renombres staged son un movimiento documental que apareció durante la
sesión y **no fue ejecutado por el trabajo de Fase 2**. Se conserva sin alterar. El producto actual
—código, pruebas, configuración y documentación— sigue fuera del índice y, en buena parte, fuera de
`HEAD`. Un commit de lo staged por sí solo publicaría los renombres y dejaría atrás el producto
actual.

Archivos relevantes que **no están en `HEAD`**:

- `public/logo-traza-negro.png` y `public/logo-traza-blanco.png` (untracked), junto con
  `public/favicon.svg` modificado. `src/App.vue` los referencia; si se separan, la marca falla con
  404 y el test de marca no pasa.
- `e2e/app/brand.spec.ts` (untracked) y las regresiones de `e2e/app/responsive.spec.ts`,
  `e2e/app/experiment-source.spec.ts`, `e2e/app/source-limits.spec.ts` y `e2e/app/demo.spec.ts` (modificadas).
- `docs/evidencias/fase2/` (untracked): logs de typecheck, lint, Vitest, build, E2E, auditoría y
  checksums de esta fase.
- `docs/rediseno/evidencia/final/` (untracked): 94 PNG y `final.json`.
- `docs/evidencias/entrega-visual/` (untracked), set duplicado que no debe usarse como evidencia
  actual.
- `tests/security/`, `tests/unit/domain/labConsent.test.ts`, `tests/integration/limits-parity.test.ts`,
  `tests/components/TraceTable.contract.test.ts`, `src/domain/labConsent.ts` y
  `src/components/layout/LabConsentDialog.vue`, añadidos en Fase 2.
- `docs/expediente_0_9_1/NOTA_DE_VIGENCIA_FASE2.md` y este documento.

`e2e/app/mobile-test.spec.ts`, `archive/historical/tooling/extract_capture.mjs`, `archive/historical/tooling/screenshot.sh`, `.logs-cierre/` y
`SHA256SUMS.txt` se conservan como evidencia local. `.logs-cierre/` se restauró desde el respaldo
`/Users/castrohernandez/Developer/traza-backup-pre-g12/.logs-cierre` porque no estaba presente en
el árbol al cierre; sus manifiestos están untracked y sus `.log` están ignorados por Git.

No se debe usar `git add -A` ni un commit único sin revisar el manifiesto. La preparación y la
publicación requieren selección explícita y autorización del owner.

## 3. Arquitectura y tecnologías

- **Interfaz:** Vue 3 con TypeScript estricto, Vite y CSS propio.
- **Motor:** Pyodide (Python en WebAssembly) dentro de un Web Worker de tipo módulo;
  instrumentación con `sys.settrace()`.
- **Capas principales:**
  - `src/App.vue` y `src/components/`: recorrido PACT, formularios, panel diagnóstico, laboratorio
    y tablas de traza.
  - `src/composables/usePact.ts` y `useTraceEngine.ts`: estado de sesión, transiciones y ciclo de
    vida del Worker.
  - `src/domain/pact/`: máquina de estados, validación, persistencia y resumen.
  - `src/domain/diagnosis/`: hipótesis, micropruebas, evidencia y selección adaptativa determinista.
  - `src/engine/pyodide.worker.ts` y `src/python/tracer.py`: ejecución real y serialización tipada.
- **Persistencia:** `traza:pact-session`, esquema `PACT_SCHEMA_VERSION = 1`
  (`src/domain/pact/types.ts`). La interfaz usa `loadPactSession`, `savePactSession` y
  `clearPactSession` desde `src/composables/usePact.ts`. El adaptador histórico para
  `traza:pact-session:v1` (`src/domain/pactStorage.ts`) no está presente en el árbol local; sigue en
  `HEAD` y en el respaldo previo a Fase 2. `traza:diagnostic-session` se detecta como legado de solo
  lectura y no se migra. El consentimiento del Laboratorio usa
  `traza:lab-consent:v1`.
- **Build:** `npm run build` ejecuta `prepare:pyodide`, `vue-tsc --noEmit` y `vite build`.
  `public/pyodide/` está ignorado por Git, pero se regenera localmente con
  `scripts/copy-pyodide.mjs`.
- **Pruebas:** Vitest para dominio, contratos de componentes e integración con Pyodide en Node;
  Playwright/Chromium para la aplicación real, con Pyodide real y servidor Vite propio.

## 4. Funcionalidades existentes en el árbol

- Recorrido PACT completo: predicción bloqueada, análisis con ejecución real, contraste con
  evidencia `supports` / `insufficient` / `contradicts`, transferencia y resumen exportable.
- Cuatro patrones y 26 micropruebas con selección determinista y explicable.
- Laboratorio libre con código del estudiante acotado por `TRACE_LIMITS` (16 KiB de fuente, 2000
  eventos de traza, 64 KiB de salida) y consentimiento informado antes de la primera ejecución.
- Persistencia local con reanudación de sesión, validación de esquema y recálculo de evidencias
  desde las respuestas.
- Exportación JSON versionada, sin datos personales.
- Marca actual: dos logos de 1424×392, favicon y ajustes de visibilidad en modo claro/oscuro y
  `forced-colors`. Los logos y el favicon **no están en `HEAD`**.
- Ajuste responsive del laboratorio (2026-12-11): a `max-width: 560px` el grid pasa a una columna y
  declara las áreas `sheet`, `rule` y `evidence` en `src/views/ExperimentView.vue`. No está
  commiteado.
- Base de accesibilidad: foco visible, movimiento reducido, `aria-current` en la fila actual de la
  traza, pausa del recorrido introductorio con `aria-live`, diálogo de consentimiento modal y
  `prefers-reduced-motion`/`forced-colors` en las piezas nuevas. **No hay certificación WCAG 2.2 AA**
  ni revisión manual completa con lector de pantalla.

Fuera del alcance comprobado: recursión, generadores, bucles anidados y un aislamiento de seguridad
real para código libre.

## 5. Estado de validación

### 5.1. Árbol actual — 2026-12-13

| Comprobación | Resultado | Evidencia |
|---|---|---|
| `npm run typecheck` | Exit 0, sin errores | `docs/evidencias/fase2/` (Fase 2) |
| `npm run lint` | Exit 0, sin errores | ESLint 10, configuración gradual `eslint.config.js` |
| `npm test` | **31 archivos / 295 pruebas aprobadas**, 2.17 s | `docs/evidencias/fase2/vitest-cierre.log` |
| `npm run build` | Exit 0; 821 ms de `vite build` | `docs/evidencias/fase2/build-cierre.log` |
| E2E principal | **34/34**, 1.0 min | `docs/evidencias/fase2/e2e-main-cierre.log` |
| E2E de motor | **4/4**, 10.8 s | `docs/evidencias/fase2/e2e-engine-cierre.log` |
| E2E de preview | **7/7**, 25.4 s | `docs/evidencias/fase2/e2e-preview-cierre.log` |
| Total E2E ejecutado | **45/45** en tres configuraciones | Sin corrida única de 45/45 |
| `npm audit` | **0 vulnerabilidades** | `docs/evidencias/fase2/npm-audit-final.log` |
| Contraste de tokens | 27 pares OK en claro, oscuro y proyección | `docs/evidencias/fase2/contrast-audit.log`; no equivale a WCAG 2.2 AA |
| `shasum -c SHA256SUMS.txt` | **789 OK, 53 FAILED**, 0 fallos inesperados | Los 53 fallos coinciden exactamente con los 53 archivos modificados; el manifiesto es anterior al cierre |
| Revisión manual WCAG 2.2 AA | No realizada | No afirmar conformidad; tampoco hay axe configurado |
| CI | No existe ejecución en CI | Cifras locales, no certificadas |

El bundle de producción final mide:

- JavaScript: `dist/assets/index-CDViovce.js` — 387.35 kB (115.79 kB gzip).
- CSS: `dist/assets/index-Cq-5QsMz.css` — 206.36 kB (31.86 kB gzip).
- Worker: `dist/assets/pyodide.worker-CFtLTrZ6.js` — 82.64 kB.
- `dist/`: 14 MB, 14 archivos.
- Avisos no bloqueantes: módulos Node de `pyodide.mjs` externalizados para el navegador.

La portada no solicita `/pyodide/`: la precarga se reserva para `ExperimentView` y `LessonPlayer`.
La prueba de producción lo verifica con intercepción de red. El motor se inicializa bajo demanda
cuando una ejecución lo necesita, incluso después de una recarga en análisis o transferencia.

### 5.2. Histórico G4 — 2026-12-08

| Resultado | Ámbito | Estado |
|---|---|---|
| 23 archivos / 246 aprobadas (2.02 s) | Vitest | Ejecutado y válido en G4 |
| 30/30 (51.4 s) | Playwright principal | Ejecutado y válido en G4 |
| 4/4 (11.5 s) | Playwright motor | Ejecutado y válido en G4 |
| 6/6 (29.9 s) | Playwright preview | Ejecutado y válido tras una incidencia no reproducida |
| **286 aprobadas** | Total G4 (246 + 30 + 4 + 6) | Histórico |
| Typecheck y build exit 0 | `vue-tsc --noEmit` y `vite build` | Ejecutado en G4 |

Los logs de G4 vivían en `/tmp` y ya no están disponibles. Su conservación permanente es **P-40** y
sigue abierta. Estas cifras son históricas y no describen el árbol de Fase 2.

Aclaraciones que se conservan:

- La primera corrida principal de G4 reutilizó un servidor ajeno en 4173 y **no es válida** para
  este árbol. El 30/30 válido se obtuvo con `CI=1 PW_PORT=4181`.
- La primera corrida de preview terminó 5/6 por un timeout esperando «Python listo». La causa no
  quedó demostrada y el fallo no se reprodujo; las repeticiones posteriores pasaron con
  `--strictPort`.

## 6. Pruebas: inventario, descubrimiento y ejecución

| Suite | Archivos | Casos | Última ejecución | Estado |
|---|---:|---:|---|---|
| Vitest | 31 | 295 | **295/295** (13 dic, 2.17 s) | Ejecutada y registrada |
| Playwright principal | 15 | 34 | **34/34** (13 dic, 1.0 min) | Ejecutada y registrada |
| Playwright motor | 2 | 4 | **4/4** (13 dic, 10.8 s) | Ejecutada y registrada |
| Playwright preview | 1 | 7 | **7/7** (13 dic, 25.4 s) | Ejecutada y registrada |
| **Total E2E activo** | **18** | **45** | **45/45 en tres corridas** | Sin corrida única |

- `e2e/app/mobile-test.spec.ts` está excluido por `playwright.config.ts` (`testIgnore`). No se ejecutó,
  no se cuenta y no debe incluirse en el paquete.
- El spec legado `pact.spec.ts` y su helper se archivaron en
  `archive/historical/99-archivo/tests/`; ninguna configuración los descubre.
- `package.json` define `test:e2e` como alias de `test:e2e:main`. Las suites de motor y preview se
  ejecutan con sus propias configuraciones; preview construye antes el bundle.
- No hay reporte `coverage/`. No hay ejecución en CI. Las cifras son locales y no están certificadas
  externamente.
- La prueba de persistencia detectó una regresión real durante el cierre: tras recargar en
  transferencia, el botón de ejecución quedaba deshabilitado porque el motor estaba en `idle`. Se
  corrigió permitiendo que `run()` inicialice Pyodide bajo demanda; la suite principal volvió a
  34/34. Queda registrado para no presentar la corrida fallida como si no hubiera existido.
- La primera corrida de cierre con las tres suites en paralelo falló en `demo.spec.ts` por una
  colisión de artefactos de Playwright (`browserContext.close: ENOENT ... .trace`), no por el
  producto. Se separaron los `outputDir` de motor y preview; la segunda corrida en paralelo pasó
  34/34 + 4/4 + 7/7.

### 6.1. Afirmaciones pendientes de validación técnica

| Afirmación | Estado | Qué falta |
|---|---|---|
| 45/45 E2E en una sola corrida | No existe | Unificar las tres configuraciones o registrar que son suites separadas |
| Contraste AA | Objetivo de tokens | Reejecutar `scripts/audit-contrast.mjs` y guardar artefacto; no equivale a WCAG 2.2 AA |
| Objetivos táctiles de 44 px | Configuración parcial | Remedir; `.coach-skip` declara mínimo 24×24 en el código actual |
| Offline tras carga y recarga en frío | No verificado | Sin service worker; la prueba histórica falló (`engineAfterNetworkOff.ok = false`) |
| `npm audit` sin vulnerabilidades | Verificado 2026-12-13 | Repetir antes de desplegar |
| COOP/COEP automáticos en Vite | Parcial | COOP y cabeceras presentes; COEP no declarado ni probado |
| 740 sesiones sintéticas | Simulación | No es un estudio con estudiantes |
| WCAG 2.2 AA, sandbox, eficacia pedagógica y CNPyPE 2027 | No verificado / fuera de alcance | No afirmar sin evidencia |

## 7. Pendientes de entrega

1. **Commit del producto actual:** código, logos, favicon, configuración, pruebas válidas y
   documentación. Incluir siempre `src/App.vue` con `public/logo-traza-negro.png` y
   `public/logo-traza-blanco.png`. Excluir `e2e/app/mobile-test.spec.ts`, `archive/historical/tooling/extract_capture.mjs` y
   `archive/historical/tooling/screenshot.sh`.
2. **Compuerta final sobre el paquete exacto:** `npm run build` y las tres configuraciones E2E;
   guardar logs en una ruta persistente, no en `/tmp`. Los de Fase 2 ya están en
   `docs/evidencias/fase2/`.
3. **Verificación del índice staged:** revisar `git diff --cached --name-status` contra el
   manifiesto aprobado; confirmar que no entran `dist/`, `public/pyodide/`, `screenshots/`,
   `node_modules/` ni binarios no deseados. Los 57 renombres documentales requieren revisión
   explícita antes de cualquier commit.
4. **Evidencia:** decidir si el set final (94 PNG, 89 únicas, `final.json`) se versiona o se entrega
   como paquete externo. Excluir `docs/evidencias/entrega-visual/`: contiene solo 4 imágenes únicas
   (9 archivos byte-idénticos entre sí) y un ZIP con `__MACOSX`. Si el jurado requiere prueba del
   laboratorio móvil corregido, regenerar una captura posterior al ajuste.
5. **Documentación 0.9.1:** conservar la nota de vigencia de Fase 2 y corregir sus cifras históricas
   antes de citarla como actual.
6. **Accesibilidad:** completar revisión manual con lector de pantalla y, si se autoriza, incorporar
   axe u otra herramienta; ninguna de las dos existe todavía.
7. **Revisión pedagógica externa:** sigue pendiente; no hay estudio de efectividad ni validación
   psicométrica.
8. **Convocatoria CNPyPE 2027 (P01):** verificar convocatoria y rúbrica oficiales antes de declarar
   cumplimiento.
9. **P-40:** conservar y archivar los logs de evidencia; los de G4 se perdieron y los de Fase 2 ya
   están en `docs/evidencias/fase2/`.
10. **Scripts:** decidir si `scripts/publicar.sh` y `scripts/audit-final.mjs` se versionan.
    `archive/historical/tooling/extract_capture.mjs` y `archive/historical/tooling/screenshot.sh` no deben entrar al paquete.
11. **G10:** revisar `docs/arquitectura/MODULOS_SIN_IMPORTADORES.md`; no se eliminó ningún módulo. Cualquier
    limpieza futura requiere decisión del propietario.
12. **G1:** la publicación a usuarios desconocidos sigue condicionada a aislamiento real del
    Laboratorio libre (opción D de `docs/seguridad/SEGURIDAD.md`) o a desactivarlo (opción C). El
    consentimiento implementado es la opción B y no elimina el riesgo residual.

## 8. Riesgos conocidos

### P0 — Bloquean la publicación tal cual

1. **`HEAD` no representa el producto actual.** Publicar `HEAD` mostraría la interfaz anterior, sin
   los logos actuales, el consentimiento ni los ajustes de Fase 2.
2. **Separar `App.vue` de los logos rompe la marca.** El código referencia ambos PNG; sin ellos hay
   404 y falla `e2e/app/brand.spec.ts`.
3. **El Laboratorio libre no está aislado.** El consentimiento mejora la transparencia, pero el
   Worker sigue ejecutando código no confiable en el mismo origen. No publicar para usuarios
   desconocidos sin opción D (o C).

### P1 — Riesgos altos de entrega

4. **Evidencia `entrega-visual` inválida:** 12 PNG, solo 4 únicas; 9 archivos son byte-idénticos y
   el índice describe 12 pantallas distintas. El ZIP repite el contenido e incluye `__MACOSX`.
5. **Evidencia final anterior al código actual:** el set del 5–6 de diciembre no muestra el ajuste
   móvil, la marca del 11 de diciembre ni los cambios de Fase 2. `final.json` lo mapea
   correctamente (94/94), pero no hay un índice Markdown que lo explique.
6. **Documentación histórica que puede leerse como actual:** el expediente 0.9.1 conserva cifras
   anteriores y varios «VERIFICADO» sin artefacto. No debe citarse sin la nota de vigencia.
7. **Evidencia de accesibilidad no concluyente:** no hay axe ni revisión manual completa; las
   comprobaciones de viewport no sustituyen una auditoría WCAG 2.2 AA.
8. **Sin corrida única de 45 E2E ni CI:** las suites se ejecutaron por separado y en configuraciones
   distintas. El total 45/45 es una suma verificada, no una corrida única.
9. **Logs G4 perdidos:** solo queda la cita documental, no el artefacto.
10. **Checksum manifiesto desactualizado:** `SHA256SUMS.txt` es anterior al cierre; sus 53 fallos
    son exactamente los archivos modificados. No es un fallo inesperado, pero tampoco una
    verificación limpia del árbol final.
11. **Claims que no deben hacerse:** WCAG 2.2 AA certificado, sandbox de seguridad, revisión
    pedagógica, estudio de efectividad, piloto o cumplimiento oficial CNPyPE 2027.

### P2 — Deuda de mantenimiento

12. `e2e/app/mobile-test.spec.ts` y scripts one-off con rutas absolutas: excluir para evitar accidentes.
13. Índices del archivo aún untracked (`archive/historical/99-archivo/README.md`,
    `docs/auditoria/INDEX.md`, `archive/historical/99-archivo/claude_package/ESTADO_HISTORICO.md`):
    un commit parcial dejaría enlaces sin destino.
14. Dos matrices 0.9.1 sin reconciliar; el propio índice lo advierte.
15. `.DS_Store`, `__MACOSX` y ZIP redundante en evidencia.
16. `docs/rediseno/00_LINEA_BASE.md` es una línea base histórica en `16c2db1`, no el estado actual.
17. Módulos sin importadores productivos: ver `docs/arquitectura/MODULOS_SIN_IMPORTADORES.md`; se conservan con
    justificación y no se borran automáticamente.

## 9. Limitaciones verificadas

- El Worker **no es un sandbox de seguridad**. El Laboratorio libre ejecuta código del estudiante
  acotado por `TRACE_LIMITS` y un consentimiento, no por aislamiento.
- No hay backend, cuentas, sincronización ni recogida de datos personales.
- El motor instrumenta `print`, `range`, condicionales y funciones de nivel superior; no hay
  recursión, generadores ni bucles anidados probados.
- La numeración de iteraciones es por bucle; los bucles anidados no están diseñados.
- Límite de 2000 eventos de traza y timeout en el cliente que termina el Worker.
- La confianza declarada no es una calificación y no se usa para diagnosticar.
- La transferencia es una observación puntual, no una medida de dominio consolidado.
- No hay service worker: la afirmación «incluso sin conexión» no está demostrada. En la prueba
  offline de `final.json`, el Worker nuevo no pudo cargar Pyodide (`ERR_ABORTED`).
- No hay certificación externa, ejecución en CI ni reporte de cobertura.
- La revisión pedagógica externa y cualquier estudio de efectividad educativa están pendientes.
- No se declara cumplimiento oficial de la convocatoria CNPyPE 2027.

## 10. Documentos relacionados

- Puerta de entrada: [`../README.md`](../../README.md).
- Índice documental: [`README.md`](../README.md).
- Arquitectura: [`ARQUITECTURA.md`](../arquitectura/ARQUITECTURA.md).
- Seguridad y límites: [`SEGURIDAD.md`](../seguridad/SEGURIDAD.md).
- Módulos sin importadores (G10): [`MODULOS_SIN_IMPORTADORES.md`](../arquitectura/MODULOS_SIN_IMPORTADORES.md).
- Diseño visual: [`DISENO_UI.md`](../diseno/DISENO_UI.md).
- Cronología y decisiones: [`rediseno/BITACORA.md`](../rediseno/BITACORA.md).
- Línea base histórica del rediseño: [`rediseno/00_LINEA_BASE.md`](../rediseno/00_LINEA_BASE.md)
  (baseline en `16c2db1`; no es estado actual).
- Histórico 0.7.0: [`ESTADO_DEL_PROYECTO.md`](./ESTADO_DEL_PROYECTO.md).
- Revisión docente preparada (0.7.0): [`REVISION_DOCENTE.md`](../pedagogia/REVISION_DOCENTE.md).
- Diseño histórico de patrones: [`PLAN_PATRONES_0_8.md`](../pedagogia/PLAN_PATRONES_0_8.md).
- Expediente DGETI 0.9.1: [`expediente_0_9_1/README_EXPEDIENTE_0.9.1.md`](../expediente_0_9_1/README_EXPEDIENTE_0.9.1.md).
  Es documental; sus cifras de pruebas requieren corrección antes de citarse. La
  [`NOTA_DE_VIGENCIA_FASE2.md`](../expediente_0_9_1/NOTA_DE_VIGENCIA_FASE2.md) explica qué cambió.
- Pruebas E2E legado archivadas: [`archive/historical/99-archivo/tests/`](../../archive/historical/99-archivo/tests).
- Archivo histórico: [`archive/historical/99-archivo/README.md`](../../archive/historical/99-archivo/README.md).
