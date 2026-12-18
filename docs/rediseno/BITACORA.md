# BITÁCORA — Rediseño DOBLE TRAZO

> Memoria persistente del trabajo. Cada entrada debe permitir retomar sin depender del contexto de la conversación.

## 2026-12-03 — Toma de control y persistencia del encargo

### Estado encontrado

- Raíz Git: `/Users/castrohernandez/Developer/traza`.
- Rama actual: `redesign/doble-trazo` (nombre en inglés; el prompt pide `rediseno/doble-trazo`).
- HEAD: `16c2db1 fix(fase 4): transparencia y seguridad del laboratorio`.
- La rama `mejoras-cnpype` apunta al mismo commit y está 17 commits por delante de `origin/mejoras-cnpype`.
- El árbol **no está limpio**: 17 archivos modificados y 5 informes nuevos sin seguimiento en `docs/auditoria/`.
- El estado descrito en el contexto anterior (`765090b`, Fase C recién empezada) **ya no corresponde** al repositorio. Otra sesión continuó el trabajo: hay commits de rediseño «Cinta de registro» y fases 1–4 de DOBLE TRAZO.
- No se cambió de rama: hacerlo con cambios sin confirmar podría mezclarlos o perderlos, y el prompt lo prohíbe en ese caso.

### Cambios sin confirmar (no tocar sin revisar)

```
 M src/components/CodeWindow.vue
 M src/components/PACTProgress.vue
 M src/components/PredictionForm.vue
 M src/components/PythonEditor.vue
 M src/components/core/ConsoleView.vue
 M src/components/core/ExecutionControls.vue
 M src/components/core/VariableMemoryView.vue
 M src/components/ui/AppButton.vue
 M src/components/ui/ControlStrip.vue
 M src/components/ui/EvidenceChip.vue
 M src/components/ui/PactThread.vue
 M src/components/ui/StageIndicator.vue
 M src/components/ui/Tag.vue
 M src/components/ui/TraceValue.vue
 M src/styles.css
 M src/styles/tokens.css
 M tests/diagnosis/bank-portability.test.ts
?? docs/auditoria/AUDITORIA_INTEGRAL_TRAZA_INFORME.md
?? docs/auditoria/DIAGNOSTICO_REDISENO_TRAZA_PARA_CLAUDE.md
?? docs/auditoria/PLAN_MAESTRO_CORRECCIONES_TRAZA.md
?? docs/auditoria/REVISION_FINAL_PLAN_MAESTRO.md
?? docs/auditoria/VALIDACION_AUDITORIA_TRAZA_43c8520.md
```

### Documentos existentes relevantes

- `docs/auditoria/ESTADO_REAL_TRAZA.md`.
- `docs/auditoria/AUDITORIA_INTEGRAL_TRAZA_INFORME.md` (nuevo, 547 líneas).
- `docs/auditoria/DIAGNOSTICO_REDISENO_TRAZA_PARA_CLAUDE.md` (nuevo, 372 líneas).
- `docs/auditoria/PLAN_MAESTRO_CORRECCIONES_TRAZA.md` (nuevo, 298 líneas).
- `docs/auditoria/REVISION_FINAL_PLAN_MAESTRO.md` (nuevo, 89 líneas).
- `docs/auditoria/VALIDACION_AUDITORIA_TRAZA_43c8520.md` (nuevo, 98 líneas).
- `docs/auditoria/EVIDENCIA_VISUAL_ETAPA2.md`.
- `docs/auditoria/INVENTARIO_CODIGO_OBSOLETO.md`.
- `docs/diseno/DISENO_UI.md`, `docs/diseno/MOTION.md`, `docs/seguridad/SEGURIDAD.md`, `docs/estado/ESTADO_DEL_PROYECTO.md`.
- Auditoría externa localizada: `/Users/castrohernandez/Developer/AUDITORIA_FORENSE_INTEGRAL_TRAZA_DESDE_CERO.md`.
- No se localizó un ZIP de documentación en `traza` ni en `Developer` (máximo 6 niveles). Búsqueda pendiente en `Downloads`, `Desktop` y `Documents` con límite.

### Decisiones de continuidad

- Se conserva la rama actual `redesign/doble-trazo`; se documenta la diferencia de nombre con el prompt.
- Se preservan los 17 cambios y los 5 informes sin confirmar. Antes de modificarlos se leerán y se ejecutarán las compuertas.
- El encargo anterior FASE 0–E queda reemplazado por este prompt. Sus reglas de no push, no force, no destructivos y no tocar zonas protegidas se mantienen.
- `docs/rediseno/` se crea como carpeta nueva; no existía.

### Próximo paso concreto

1. Leer los cinco informes nuevos y la auditoría externa.
2. Revisar el diff completo de los 17 archivos modificados para entender la fase 5/6 en curso.
3. Ejecutar la línea base (`typecheck`, Vitest, build, Playwright, capturas) sin modificar `src/`.
4. Inventariar Markdown, imágenes y recursos.
5. Redactar `00_LINEA_BASE.md` y actualizar esta bitácora.

---

## 2026-12-03 — Fase 0 cerrada: línea base real

### Lo que se ejecutó

- `npm run typecheck`: limpio.
- `npm test -- --run`: 22 archivos, 232 pruebas aprobadas.
- `npm run build`: termina con 10 fuentes no resueltas y 2 advertencias de sintaxis CSS.
- Playwright principal: 29/29; motor: 4/4 tras reintento; preview: 6/6.
- `node scripts/audit-baseline.mjs`: 9 viewports, 68 pantallas/estados medidos, 94 capturas nuevas.
- `npm audit --omit=dev`: 0 vulnerabilidades de producción.
- Auditoría del ZIP `MD TRAZA.zip`: 302 KB, 65 Markdown, 0 imágenes, 0 enlaces simbólicos, todos los Markdown byte-idénticos al repositorio.
- Inventario del repositorio: 71 Markdown, 12,187 líneas, 796,888 bytes.
- Inventario de capturas antiguas: 351 PNG, 193 MB; 26 pares claro/oscuro son idénticos.
- Búsqueda de convocatoria CNPyPE 2027: no localizada; solo aparece la convocatoria 2026 de DGETi.

### Hallazgos que cambian el diagnóstico anterior

1. **La capa DOBLE TRAZO no está activa.** El bloque de tokens está fuera de `:root`; el build lo descarta. En vivo, `--prediccion`, `--realidad`, `--divergencia`, `--funde` y `--color-*` están vacíos.
2. **No es solo código muerto.** `--color-prediccion` tiene 22 referencias en componentes activos; `--color-realidad`, 11; `--color-divergencia`, 6. Faltan bordes, fondos y focos que el código cree estar aplicando.
3. **`#fbeyd9` es inválido** y hay 7 usos de `rgba(var(--paper), …)` / `rgba(var(--ink), …)` que el navegador no puede interpretar.
4. **Las fuentes IBM Plex no existen.** `public/fonts/` está ausente; `document.fonts.check` devuelve `false` para Sans y Mono. El build avisa 10 veces.
5. **Los primitivos nuevos no se usan.** `AppButton`, `StageIndicator`, `PactThread`, `EvidenceChip`, `TraceValue` y `Tag` tienen cero usos; solo `ControlStrip` se usa en `TraceTable`. La interfaz real sigue en clases globales.
6. **`AppButton` sólido tiene un defecto propio:** fondo `var(--color-realidad)` vacío y texto `var(--paper)` claro. Si se usara, sería casi invisible. El botón visible en las capturas es `.btn-primary`, no `AppButton`.
7. **La home desborda a 382 px en 360/320 y en el proxy de zoom 400 %.** El culpable principal es `.hero-code-card` (`right: 382px`). La captura de 320 muestra la tarjeta cortada.
8. **El topbar se solapa a 768×1024:** el subtítulo del logotipo choca con la píldora “PYTHON LISTO”.
9. **La vista Experimentar es muy larga:** 2.48× el viewport a 1440×900 y 6.09× en 844×390. No es desbordamiento horizontal, pero es un problema de lectura móvil.
10. **Hay 190 objetivos táctiles menores de 24×24 px** en 38 pantallas: puntos de 8×8, radios de 18×18, sliders de 6–8 px. No todos son incumplimientos, pero es un riesgo real.
11. **La afirmación “incluso sin conexión” no está demostrada.** No hay service worker; el harness apagó toda la red, incluido localhost, y un Worker nuevo no pudo cargar Pyodide. Falta la prueba de recarga en frío con servidor local.
12. **La auditoría externa no es evidencia confiable:** sus secciones de ZIP e imágenes están vacías, afirma 73 capturas cuando hay 351, y está congelada en `43c8520`.

### Lo que se corrigió en la interpretación

- El fallo inicial de Playwright del motor **no era del producto**: dos configuraciones concurrentes comparten `test-results/.playwright-artifacts-*`. Se repitió en serie y pasó 4/4. No ejecutar configuraciones en paralelo.
- “2 minutos” en la demo no es una cifra inventada: las escenas suman 122 segundos de avance automático. El problema de honestidad es la viñeta “Tu predicción” sin etiqueta persistente de ilustración, no la duración.
- Las capturas antiguas en oscuro no sirven como prueba: 26 de 63 pares son byte-idénticos y la app aplica el tema al montar. Las nuevas capturas del harness sí parten del estado persistido.

### Documento de fase

- `docs/rediseno/00_LINEA_BASE.md` contiene la ficha completa, la cobertura, las compuertas, las mediciones, los hallazgos P0/P1/P2 y lo que no se pudo verificar.

### Próximo paso concreto

1. Fase 1: reparar la capa de tokens y alias en `tokens.css`, eliminar el bloque fuera de selector, corregir `#fbeyd9` y los 7 `rgba()` inválidos.
2. Resolver las 10 fuentes ausentes sin descargar nada: usar pilas locales o incorporar archivos locales autorizados; documentar la decisión.
3. Reparar `AppButton` aunque aún no se use, para que no quede una trampa en el sistema.
4. Corregir el desbordamiento de `.hero-code-card` en 360/320 y el solapamiento del topbar a 768.
5. Actualizar `scripts/audit-contrast.mjs` para que cubra la paleta DOBLE TRAZO y los pares de componentes reales.
6. Volver a ejecutar typecheck, Vitest, build, Playwright, contraste, capturas y revisión visual antes de cualquier commit local.
7. No hacer push.

---

## 2026-12-03 — Auditorías documentales recibidas

### Expediente 0.9 vs 0.9.1

- `docs/expediente_0_9/` (22 md) y `docs/expediente_0_9_1/` (28 md) son **near-duplicates**, no una secuencia histórica demostrable: los 22 archivos compartidos difieren, ambos sets entraron en el mismo commit `35d9652` y no hay tags `v0.6.0`/`v0.7.0`/`v0.8.0`.
- 0.9.1 es la base más completa (README, controles, matriz priorizada), pero **no está listo para presentarse como “consolidado verificado”**.
- Cifras obsoletas: el expediente repite **197 Vitest / 17 E2E / 20 archivos**; el repositorio actual tiene **22 archivos / 232 pruebas Vitest**, y la cuenta estática de Playwright es **18 specs / 37 `test()` top-level** (la ejecución real se registra aparte).
- Afirmaciones falsas o desactualizadas: “no hay código libre” (el Laboratorio libre existe desde 0.8.0), cronología 2025 con tags inexistentes, “42 referencias” cuando hay 35–36, y varios “VERIFICADO” sin artefacto.
- Métricas de ruido: `14_ANALISIS_RESULTADOS.md` y `09_PROPUESTA_VALOR.md` mezclan denominadores; 59.49% pertenece a selectores, no a ruido. `RESULTS.md` es la fuente canónica.
- Lo honesto que debe conservarse: no hay datos reales de estudiantes, no hay piloto autorizado y la simulación usa perfiles artificiales con semillas fijas.
- Decisión: usar 0.9.1 como fuente documental, con fe de erratas; conservar 0.9 como archivo histórico; no citar “verificado” sin comando/fecha/salida.

### Documentación raíz y auditorías internas

- `README.md` está vigente en lo esencial, pero dice **12 micropruebas**; son **26** (7 RANGE, 7 ACUMULADORES, 6 CONDICIONALES, 6 FUNCIONES).
- `docs/estado/ESTADO_DEL_PROYECTO.md` mezcla 0.8.0 con texto de 0.7.0 y dice 11 E2E; `docs/pedagogia/REVISION_DOCENTE.md` describe 0.7.0, dos patrones y ausencia de Laboratorio libre.
- `docs/arquitectura/ARQUITECTURA.md` conserva un riesgo obsoleto sobre funciones; `docs/pedagogia/PLAN_PATRONES_0_8.md` se presenta como propuesta no implementada aunque los patrones ya existen.
- `docs/diseno/DISENO_UI.md` afirma contraste AA verificado; el script solo medía 11 pares de tokens. Ahora mide también DOBLE TRAZO, pero sigue sin ser una auditoría de toda la UI.
- La auditoría externa `AUDITORIA_FORENSE_INTEGRAL_TRAZA_DESDE_CERO.md` **no es fuente de verdad**: secciones 2 y 3 vacías, conteo de 73 capturas cuando hay 351, versión/tema/progreso desactualizados y anclaje a `43c8520`.
- `docs/auditoria/AUDITORIA_INTEGRAL_TRAZA_INFORME.md` también se ancla a `43c8520` y mezcla hallazgos válidos con afirmaciones falsas; debe marcarse como histórica o reejecutarse.
- No hay ZIP de documentación dentro del repositorio; los 3 ZIP son `python_stdlib.zip` de Pyodide. El ZIP externo `MD TRAZA.zip` es una copia de 65 Markdown, sin imágenes.

### Decisión de Fase 1

Se aplicaron ya las reparaciones de tokens, alias, hex, `rgba()`, fuentes locales sin `@font-face`, `AppButton` (vía alias), overflow de la home, topbar de tableta, `details` de prácticas y limpieza de media queries legacy. Falta registrar las compuertas y actualizar la documentación de diseño en las fases siguientes.

---

## 2026-12-08 — Normalización documental G2-B

### Cambios de estado

- Se creó `docs/estado/ESTADO_ACTUAL.md` como fuente única del estado 0.8.0 del árbol local.
- `docs/estado/ESTADO_DEL_PROYECTO.md` queda como histórico 0.7.0, con sus cifras y evidencias intactas.
- `docs/pedagogia/REVISION_DOCENTE.md` queda como instrumento histórico 0.7.0; la revisión externa sigue pendiente.
- `docs/pedagogia/PLAN_PATRONES_0_8.md` queda como registro histórico de diseño; CONDICIONALES y FUNCIONES están implementados en 0.8.0.
- `docs/arquitectura/ARQUITECTURA.md` distingue funciones de nivel superior (implementadas) de recursión, generadores y bucles anidados (fuera de alcance).
- `README.md` y `docs/README.md` se actualizaron para enlazar el estado actual.

### Verificación y límites

- Inventario estático: 23 archivos Vitest y 246 declaraciones `it/test`; no son pruebas aprobadas.
- Descubrimiento Playwright: 39 pruebas en 17 archivos con tres configuraciones (29 + 4 + 6), según:
  `npx playwright test --config=playwright.config.ts --list`,
  `npx playwright test --config=playwright.engine.config.ts --list` y
  `npx playwright test --config=playwright.preview.config.ts --list`.
- `npm run test:e2e` ejecuta solo la configuración principal; no ejecuta motor ni preview.
- Resultados históricos reportados, sin logs independientes en el repositorio: 22 archivos/232 (Vitest, 2026-12-03), 24/29 y 26/29 (Playwright principal, procedencia no incorporada como log al repositorio) y 29/29 + 4/4 + 6/6 (2026-12-03; el motor requirió reintento). Se conservan como reportados, no como verificados en este lote, y se mantienen las discrepancias entre 24/29, 26/29 y 29/29.
- No se ejecutaron Vitest, Playwright ni builds en G2-B.
- Persistencia — distinción de claves:
  - Clave activa: `traza:pact-session`, definida en `src/domain/pact/session.ts:34` y usada por `loadPactSession`, `savePactSession` y `clearPactSession` (`:533`, `:559` y `:569`), invocadas desde `src/composables/usePact.ts:45`, `:58` y `:89`.
  - Esquema: `PACT_SCHEMA_VERSION = 1`, declarado en `src/domain/pact/types.ts:14` y validado en `deserializePactSession` (`session.ts:418`).
  - Módulo legado: `src/domain/pactStorage.ts:5` usa `traza:pact-session:v1`; no lo importa ningún archivo de `src/` y solo lo cubre `tests/pact-storage.test.ts`. No es la clave activa.
  - Clave de diagnóstico: `traza:diagnostic-session` solo se detecta como legado de solo lectura en `loadPactSession` (`session.ts:543`); no se migra ni se escribe.
- P-40 permanece abierto.

### Aclaraciones

- El ZIP `docs/claude/PAQUETE_MAESTRO_TRAZA_PARA_CLAUDE.zip` se incorporó el 2026-12-04 en `d2c4767`; la entrada del 2026-12-03 que decía que no había ZIP era correcta en su fecha y queda corregida por esta nota.
- El upstream correcto es `origin/redesign/doble-trazo`; no existe una referencia local `origin/rediseno/doble-trazo`.

---

## 2026-12-08 — G3: archivo histórico

- Se archivaron cuatro grupos con `git mv`: `docs/expediente_0_9/` → `archive/historical/99-archivo/expediente_0_9/`; ocho informes de `docs/auditoria/` → `archive/historical/99-archivo/auditorias/`; `docs/claude/` → `archive/historical/99-archivo/claude_package/`; `PLAN_TRAZA_2_0.md` → `archive/historical/99-archivo/planes/PLAN_TRAZA_2_0.md`.
- `docs/auditoria/INDEX.md` permanece activo y enlaza a las nuevas ubicaciones. Se creó `archive/historical/99-archivo/README.md` como índice del archivo.
- Sin eliminaciones. Los 11 documentos fuente, los 10 archivos de subida y el ZIP conservan sus hashes; solo se ajustaron rutas de enlaces en `ESTADO_HISTORICO.md`. Los movimientos quedan preparados en el índice de Git, sin commit.

---

## 2026-12-08 — G4: cierre técnico y validación aislada

### Hallazgo que invalidó la primera corrida

- La primera corrida de la suite principal de G4 usó `playwright.config.ts` con `baseURL` en 4173 y `reuseExistingServer: !process.env["CI"]`. El puerto estaba servido por otro worktree (`cline-laboratorio`), que sí contiene `data-testid="run-lab-button"`. Por tanto, el **30/30 inicial no era válido para el árbol raíz** y se retira como evidencia.
- Los selectores de `e2e/experiment-source.spec.ts` y `e2e/source-limits.spec.ts` se habían cambiado a `run-lab-button`, inexistente en `src/` del árbol raíz. El intento de corrección que mantenía ese testid tampoco era aplicable.

### Correcciones G4-P0

- Ambos specs volvieron a `getByRole("button", { name: /Ejecutar/ })`, selector único del botón real de `ExperimentView.vue`; `PythonEditor.vue` ya no tiene botón.
- `playwright.config.ts` incorporó `PW_PORT` con validación de entero entre 1 y 65535, 4173 por defecto y `baseURL`, `webServer.url` y `webServer.command` sincronizados; se mantiene `--strictPort` y `CI=1` desactiva la reutilización.
- Validación: `CI=1 PW_PORT=4181 npm run test:e2e:main` → **30/30 en 51.4 s**, exit 0 (observación de sesión). El listener de 4181 fue `node /Users/castrohernandez/Developer/traza/node_modules/.bin/vite` con cwd `/Users/castrohernandez/Developer/traza`; el servidor de 4173 (PID 69901) no se tocó.

### Validación integral restante

- `npm test`: **23 archivos / 246 aprobadas** (2.02 s).
- `npm run typecheck`: exit 0 (observación de sesión; el log solo conserva el encabezado del comando).
- `npm run build`: exit 0 (observación de sesión), `✓ built in 880 ms`; avisos no bloqueantes de externalización de `node:*` e import dinámico/estático.
- `CI=1 npm run test:e2e:engine`: **4/4** en 11.5 s; servidor propio en 4175 con cwd raíz.
- `CI=1 npm run test:e2e:preview`: primera corrida **5/6**. El test de `production.spec.ts:62` agotó el timeout esperando «Python listo» (estado «Cargando Python»). El test de 120 s tardó 35 min, una demora extraordinaria; durante la sesión se observó una carga media de 33.26 (**observación de sesión no incorporada a los logs**) y se planteó saturación o suspensión del entorno como **hipótesis**. La causa exacta **no quedó demostrada** y el fallo **no se reprodujo**: el test aislado pasó 1/1 (17.6 s), la suite completa 6/6 (27.9 s) y la corrida final con `--strictPort` 6/6 (29.9 s).
- **Endurecimiento Preview y prueba negativa:** se añadió `--strictPort` a `playwright.preview.config.ts`. Con 4174 ocupado por un listener temporal propio se probaron dos ejecuciones distintas:
  - **Playwright** rechazó la ejecución (exit 1, observación de sesión; el log contiene el error, no el código) durante el pre-check de disponibilidad de la URL, antes de iniciar Vite (`preview-strictport-negative.log`). La prueba requiere `CI` no vacío (por ejemplo, `CI=1`) para que `reuseExistingServer` sea `false`; el log muestra la reutilización desactivada, pero no registra el valor de `CI`. Reproducción: con 4174 ocupado, `CI=1 npx playwright test --config=playwright.preview.config.ts`.
  - **Vite** ejecutado directamente con el comando resuelto por npm desde el `webServer.command` (`npm run preview -- --host 127.0.0.1 --port 4174 --strictPort` → `vite preview --host 127.0.0.1 --port 4174 --strictPort`) falló con `Port 4174 is already in use` (`vite-strictport-negative.log`). La observación de que no se eligió otro puerto proviene de la sesión, no de un log de barrido archivado.
  Con 4174 libre: **6/6** en 29.9 s, servidor propio con cwd raíz.
- **Total G4: 286 casos aprobados** (246 Vitest + 30 principal + 4 motor + 6 preview).

### Evidencia

- `/tmp/traza-g4-p0-main-4181.log` — principal con `CI=1 PW_PORT=4181`.
- `/tmp/traza-g4-validation/npm-test.log`
- `/tmp/traza-g4-validation/typecheck.log`
- `/tmp/traza-g4-validation/build.log`
- `/tmp/traza-g4-validation/test-e2e-engine.log`
- `/tmp/traza-g4-validation/test-e2e-preview.log` — incidencia 5/6
- `/tmp/traza-g4-validation/test-e2e-preview-retest.log`
- `/tmp/traza-g4-validation/test-e2e-preview-rerun.log`
- `/tmp/traza-g4-validation/preview-strictport-negative.log`
- `/tmp/traza-g4-validation/vite-strictport-negative.log`
- `/tmp/traza-g4-validation/preview-strictport-final.log` — preview 6/6 final

Los logs viven en `/tmp` y no están versionados.

**Clasificación de la evidencia:** los logs conservan conteos, duraciones y mensajes. No registran códigos de salida, valores de `CI`/`PW_PORT`, PID ni `cwd`. El puerto 4174 sí aparece en el texto de `preview-strictport-negative.log` (URL del error) y de `vite-strictport-negative.log` (comando ejecutado y mensaje de error); el 4181 aparece solo en el nombre de `traza-g4-p0-main-4181.log`, no en su contenido. Los puertos 4173 y 4175 no aparecen en los logs. La asignación de 4181 y 4175 a sus suites, así como los datos de servidor, PID y `cwd`, son observaciones de sesión.

**P-40 (conservación y archivado de los logs de evidencia G4):** los 11 logs no tienen almacenamiento permanente. **P-40 sigue abierto.**

### Límites de este cierre

- **G5: no iniciado.** No se confunde con las fases históricas de interfaz («fase 5/6»).
- No hay ejecución en CI ni certificación externa.
- No se declara cumplimiento de la convocatoria CNPyPE 2027: la convocatoria y la rúbrica oficiales aplicables están pendientes de verificación (P01).
- Este cierre documental no modifica código; los cambios de G4-P0 y `--strictPort` ya estaban aplicados. Sin commit, push ni publicación.

---

## 2026-12-11 — Ajuste móvil, validación y auditoría de entrega

### Corrección del laboratorio móvil

- `src/views/ExperimentView.vue`: a `max-width: 560px` el laboratorio pasa a una columna y declara las áreas `sheet`, `rule` y `evidence`. El cambio corrige el grid móvil; no altera el flujo PACT.
- `e2e/responsive.spec.ts:75-169`: nueva regresión con flujo real de interfaz a 390×844. Mide `getBoundingClientRect()` y comprueba una sola columna y las tres áreas.
- Validación aislada: **1/1** (1.7 s de prueba; 3.2 s total).
- Suite principal: **32/32** (49.3 s), con servidor Vite iniciado y cerrado por Playwright; sin errores de consola ni de página.

### Estado de Git conservado

- Rama `redesign/doble-trazo`; HEAD `e888ae7f3d78a4735de362471fa031ada31b3293`; `origin/redesign/doble-trazo` en el mismo commit (0/0).
- 55 renombres `R100` staged, solo documentación y sin cambios de contenido.
- 29 archivos modificados y 123 untracked. El producto actual —logos, ajuste móvil, pruebas nuevas, documentación y evidencia— no está en `HEAD`.
- No se hizo staging, commit, push, reset, restore, clean, checkout ni stash durante la auditoría. El índice quedó intacto.

### Auditoría de preparación de entrega (solo lectura)

- `HEAD` es reproducible en clon limpio: `npm ci` y `npm run build` exit 0; `public/pyodide/` se regenera con 6 archivos idénticos y `dist/` con 12.
- La reproducibilidad de `HEAD` no equivale a entrega: el árbol actual tiene 29 modificaciones y 123 untracked.
- Inventario: 27 archivos Vitest / 269 declaraciones; 42 E2E activas (32 principal + 4 motor + 6 preview). No hay corrida única de 42/42. La última corrida Vitest conocida es G4 (246, 8 dic); motor y preview siguen en 4/4 y 6/6 de G4.
- Evidencia final: 94 PNG / 89 únicas, del 5–6 de diciembre, mapeadas por `final.json`; anterior al ajuste móvil y a la marca actual.
- `docs/evidencias/entrega-visual/`: 12 PNG, solo 4 únicas; 9 byte-idénticas. El ZIP incluye `__MACOSX`. No es un set válido para presentación.
- Documentación: `ESTADO_ACTUAL.md` decía `HEAD f4f37ab` y 23/246; el README presentaba G4 como verificación actual; el índice marcaba la línea base como `VIGENTE`. Se corrigen en esta fase sin tocar el expediente 0.9.1.
- Enlaces locales: 0 rotos en 90 Markdown antes de esta fase; se revalidan al cerrar.

### Riesgos y decisiones pendientes

- **P0:** publicar `HEAD` mostraría la interfaz anterior, sin logos ni ajuste móvil. Cualquier commit debe incluir `App.vue` y ambos logos juntos.
- **P0:** no hay compuerta final sobre el paquete exacto; la última validación integral es G4, anterior al 11 de diciembre.
- **P1:** decidir si la evidencia final va a Git o a un paquete externo; excluir `entrega-visual`; regenerar una captura móvil posterior al ajuste si el jurado la requiere.
- **P1:** no afirmar 42/42, WCAG 2.2 AA, sandbox de seguridad, revisión pedagógica ni cumplimiento oficial CNPyPE 2027.
- **P2:** `e2e/mobile-test.spec.ts`, `extract_capture.mjs` y `screenshot.sh` no deben entrar a la suite ni al paquete; los logs G4 en `/tmp` ya no existen (P-40).
- Decisión pendiente del owner: estrategia de commit, alcance de la evidencia y autorización de publicación.

### Próximo paso

1. Aprobar el cierre documental y congelar el manifiesto.
2. Actualizar el índice staged y ejecutar la compuerta final (`npm run build`, `CI=1 PW_PORT=4181 npm run test:e2e:main`; Vitest si se autoriza).
3. Guardar logs en una ruta persistente, hacer commit/push solo con autorización y verificar un clon limpio.
4. Empaquetar la evidencia sin duplicados y ensayar la presentación.

---

## Fase 2 — seguridad, claridad y verificación (2026-12-13)

- **G1 parcial:** el Worker no es un sandbox. Se añadieron hook de auditoría, builtins reducidos,
  bloqueo de importaciones, helper de condiciones sin `sys` y CSP de producción. El propietario
  eligió la opción B (consentimiento informado) para el Laboratorio libre; la publicación a
  usuarios desconocidos sigue condicionada a aislamiento real (D) o desactivación (C).
- **G2 y G3 cerrados:** paridad de límites TS/Python; carga diferida de Pyodide; portada sin
  `/pyodide/`; `LessonPlayer` usa `getLesson`; se corrigió una carrera entre precarga y ejecución.
- **G4 y G5 cerrados:** `ESTADO_ACTUAL.md`, `README.md`, índice documental y nota de vigencia
  actualizados; banners de vigencia en el expediente 0.9.1 y enlaces del archivo corregidos.
- **G6 parcial:** `aria-current` en la traza, pausa y `aria-live` en la introducción, diálogo modal
  de consentimiento, movimiento reducido y contraste de tokens (27 pares OK en tres temas). No hay
  axe ni revisión manual con lector de pantalla; no se declara WCAG 2.2 AA.
- **G7 cerrado:** 34/34 E2E principales, 4/4 de motor y 7/7 de preview, con logs en
  `docs/evidencias/fase2/`. La suite de persistencia encontró una regresión real al recargar en
  transferencia; se corrigió y se volvió a ejecutar.
- **G8 cerrado:** ESLint 10 con configuración gradual; 18 errores existentes corregidos; `npm run
  lint` limpio.
- **G9 parcial:** bundle final 387.35 kB JS (115.79 kB gzip), CSS 206.36 kB (31.86 kB gzip),
  Worker 82.64 kB; sin medición de campo ni Lighthouse.
- **G10 cerrado:** inventario en `docs/arquitectura/MODULOS_SIN_IMPORTADORES.md`; no se eliminó ningún módulo.
  `PatternGlyph.vue` se conserva y su animación respeta `prefers-reduced-motion`.
- **G11 cerrado con límites:** typecheck, lint, Vitest, build, las tres suites E2E y `npm audit`
  ejecutados. `SHA256SUMS.txt` es anterior al cierre: 789 OK y 53 fallos que coinciden con los 53
  archivos modificados; no hay fallos inesperados. El informe completo está en
  `docs/evidencias/fase2/INFORME_FASE2.md`.

No se hizo commit, push, staging, reset, restore, checkout, stash ni `git clean`. El árbol sigue
sin consolidar y no se declara listo para publicación pública.

---

## Fase 0 TRAZA 2.0 — ejecución técnica sobre árbol real (2026-12-18)

- **Punto de partida:** rama `redesign/doble-trazo`, HEAD
  `8d9c719a7af4076480bcaf4eaf333d19c80f3ede`, `origin` en el mismo commit, Node
  `v26.8.1`, npm `11.19.0`; línea base Vitest 27 archivos / 274 pruebas.
- **Contratos v2 aditivos (sin integrar):** `src/domain/trace/v2/` (tipos, parser
  estricto, proyección conservadora a v1), `src/engine/contracts/` (protocolo Worker
  v2 y contrato de adaptadores con capacidades reales), y
  `src/domain/pact/sessionV2Storage.ts` (clave separada `traza:pact-session:v2`,
  migración explícita, conflicto y descarte). No se modificaron `src/domain/types.ts`,
  `src/domain/parseTrace.ts`, `src/engine/messages.ts`, el Worker ni la máquina de
  estados PACT v1.
- **Prototipo de asistencia (sin integrar):** `src/ai/` con capas A/B/C, apagado por
  defecto, rechazo de proveedor externo, lista blanca congelada de evidencia
  (excluye código, textos libres, respuestas, salidas crudas, historial y
  `sessionId`), validación estricta de salida y fallback determinista a reglas
  locales. Sin SDK ni red.
- **Fixtures reales 0.8.0:** capturados desde la UI con Playwright/Chromium y Pyodide
  real en `tests/fixtures/exports/` (10 archivos: exportes completos de los cuatro
  patrones y de una variante `RANGE` con evidencia insuficiente y transferencia
  divergente, más exportes de progreso de las cinco etapas) y cubiertos por
  `tests/unit/pact/realExports.test.ts` (14 pruebas).
- **Privacidad y seguridad:** inventario de claves locales, minimización para IA,
  límites de retención y hallazgos del spike de aislamiento documentados en
  `docs/rediseno/fase-0/`. El spike con Chromium `159.0.8154.6` encontró que
  `importScripts` no quedó bloqueado aun con CSP/iframe sandbox, que el Worker normal
  conserva IndexedDB/Cache Storage y que no hay cuota determinista de memoria; por
  ello **M3 permanece desactivada** (`ADR-01-AISLAMIENTO.md`).
- **Verificación local:** typecheck, lint, build, Vitest (**36 archivos / 344
  pruebas**), E2E principal (46/46), motor (4/4) y preview (7/7) aprobadas; `npm
  audit` con 0 vulnerabilidades al 2026-12-18. Evidencias en
  `docs/rediseno/fase-0/evidencia/`. No se ejecutaron cobertura, pentest externo ni
  auditoría WCAG 2.2 AA.
- **Estado Git:** sin commit, push, staging, reset ni stash. Todos los artefactos
  nuevos están sin seguimiento; el único archivo con seguimiento modificado es este
  `BITACORA.md`. No se declara la Fase 0 integrada ni autorizada para publicación;
  la integración UI/Worker, adaptadores concretos, proveedor externo y reactivación
  de M3 quedan pendientes.
