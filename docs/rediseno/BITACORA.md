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
- `docs/DISENO_UI.md`, `docs/MOTION.md`, `docs/SEGURIDAD.md`, `docs/ESTADO_DEL_PROYECTO.md`.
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
- `docs/ESTADO_DEL_PROYECTO.md` mezcla 0.8.0 con texto de 0.7.0 y dice 11 E2E; `docs/REVISION_DOCENTE.md` describe 0.7.0, dos patrones y ausencia de Laboratorio libre.
- `docs/ARQUITECTURA.md` conserva un riesgo obsoleto sobre funciones; `docs/PLAN_PATRONES_0_8.md` se presenta como propuesta no implementada aunque los patrones ya existen.
- `docs/DISENO_UI.md` afirma contraste AA verificado; el script solo medía 11 pares de tokens. Ahora mide también DOBLE TRAZO, pero sigue sin ser una auditoría de toda la UI.
- La auditoría externa `AUDITORIA_FORENSE_INTEGRAL_TRAZA_DESDE_CERO.md` **no es fuente de verdad**: secciones 2 y 3 vacías, conteo de 73 capturas cuando hay 351, versión/tema/progreso desactualizados y anclaje a `43c8520`.
- `docs/auditoria/AUDITORIA_INTEGRAL_TRAZA_INFORME.md` también se ancla a `43c8520` y mezcla hallazgos válidos con afirmaciones falsas; debe marcarse como histórica o reejecutarse.
- No hay ZIP de documentación dentro del repositorio; los 3 ZIP son `python_stdlib.zip` de Pyodide. El ZIP externo `MD TRAZA.zip` es una copia de 65 Markdown, sin imágenes.

### Decisión de Fase 1

Se aplicaron ya las reparaciones de tokens, alias, hex, `rgba()`, fuentes locales sin `@font-face`, `AppButton` (vía alias), overflow de la home, topbar de tableta, `details` de prácticas y limpieza de media queries legacy. Falta registrar las compuertas y actualizar la documentación de diseño en las fases siguientes.
