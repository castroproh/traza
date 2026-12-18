# 00 · Línea base de TRAZA

> **Fase 0 · auditoría y congelación del estado real**
> Fecha de corte: 2026-12-03 (hora local, México).
> Rama: `redesign/doble-trazo`. HEAD: `16c2db1`.
> Este documento describe lo que existe hoy, no lo que se pretende construir.
> No se editó `src/` durante esta fase. Los cambios sin confirmar que aparecen
> abajo ya estaban en el árbol al iniciar el trabajo.

---

## 1. Para qué sirve esta línea base

La línea base fija el punto de partida verificable antes de tocar la interfaz.
Sirve para tres cosas:

1. Distinguir defectos reales de afirmaciones de auditorías anteriores.
2. Evitar que una fase posterior “arregle” algo que nunca estuvo roto, o que
   declare terminado algo que solo existe en un archivo sin usar.
3. Dejar evidencia reproducible para la defensa del proyecto ante el jurado.

**Regla de esta fase:** ningún hallazgo se da por cierto sin una ruta de
evidencia. Cuando algo no se pudo comprobar, se dice explícitamente.

---

## 2. Estado del repositorio

| Dato | Valor observado |
|---|---|
| Raíz | `/Users/castrohernandez/Developer/traza` |
| Rama actual | `redesign/doble-trazo` |
| HEAD | `16c2db1 fix(fase 4): transparencia y seguridad del laboratorio` |
| Rama `mejoras-cnpype` | Apunta al mismo commit; 17 commits por delante de `origin/mejoras-cnpype` |
| Versión en `package.json` | `0.8.0` |
| Archivos modificados | 17 |
| Archivos nuevos sin seguimiento | 5 informes en `docs/auditoria/`, `docs/rediseno/` y `scripts/audit-baseline.mjs` |
| Commits creados en esta sesión | Ninguno |
| Push | Ninguno |

### 2.1 Nombre de rama

El encargo pide `rediseno/doble-trazo`; la rama existente se llama
`redesign/doble-trazo`. No se renombró porque el árbol tiene cambios sin
confirmar y un cambio de rama en ese estado puede mezclar o perder trabajo.
Se conserva la rama actual y se documenta la diferencia.

### 2.2 Cambios preexistentes que no deben confundirse con la Fase 0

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
```

Los informes nuevos de `docs/auditoria/` y `docs/rediseno/` son material de
trabajo; no forman parte de la aplicación.

---

## 3. Método y evidencia

### 3.1 Herramientas usadas

- macOS, Node `v26.8.1`, npm `11.19.0`.
- Vite + Vue 3 + TypeScript.
- Vitest para pruebas unitarias.
- Playwright para recorridos de interfaz.
- `scripts/audit-baseline.mjs` (nuevo, sin dependencias) para capturas y
  mediciones en navegador real.
- `scripts/audit-contrast.mjs` (existente) para los pares de tokens que ese
  script conoce.
- `npm audit --omit=dev` para dependencias de producción.

### 3.2 Evidencia generada

| Evidencia | Ruta |
|---|---|
| Datos de la línea base | `docs/rediseno/evidencia/linea-base/datos/linea-base.json` |
| Capturas nuevas | `docs/rediseno/evidencia/linea-base/capturas/` (94 PNG) |
| Inventario Markdown | `docs/rediseno/evidencia/linea-base/datos/markdown-inventory.tsv` |
| Este documento | `docs/rediseno/00_LINEA_BASE.md` |
| Bitácora | `docs/rediseno/BITACORA.md` |

### 3.3 Cobertura de la captura nueva

Nueve viewports:

| Viewport | Tipo | Pantallas capturadas |
|---|---|---|
| 360×740 | móvil estrecho | carga, inicio, recorrido (escenas 1 y 6), aprender, experimentar, progreso |
| 390×844 | móvil de referencia | las anteriores + flujo PACT completo (predicción, análisis, traza, contraste, transferencia, resumen) + onboarding |
| 768×1024 | tableta vertical | carga, inicio, recorrido, aprender, experimentar, progreso |
| 1024×768 | tableta horizontal | las seis pantallas base |
| 1280×720 | portátil | las seis pantallas base |
| 1366×768 | portátil | las seis pantallas base |
| 1440×900 | escritorio | las seis pantallas base + flujo PACT completo + onboarding + modal de sesión + error de carga + error de ejecución |
| 1920×1080 | escritorio grande | las seis pantallas base |
| 844×390 | móvil horizontal | las seis pantallas base |

Estados adicionales:

- Tema oscuro: `1440x900_dark_inicio.png`, `1440x900_dark_experimentar.png`.
- Modo proyector: `1440x900_proyector_inicio.png`,
  `1440x900_proyector_experimentar.png`.
- Onboarding: `1440x900_07_onboarding.png`, `390x844_07_onboarding.png`.
- Modal de sesión: `1440x900_08_modal_sesion.png`.
- Error de carga del motor: `1440x900_09_error_carga.png`.
- Error de ejecución: `1440x900_10_error_ejecucion.png`.
- Reflow 320 px: `320x800_reflow_inicio.png`,
  `320x800_reflow_experimentar.png`.
- Proxy de zoom 200 %: `683x384_zoom200_*.png`.
- Proxy de zoom 400 %: `342x192_zoom400_*.png`.

**Limitación importante:** el zoom se simuló reduciendo el viewport, no
cambiando el zoom real del navegador. Sirve para detectar reflow, pero no
sustituye una prueba de zoom al 200 % y 400 % con el navegador real.

---

## 4. Inventario documental

### 4.1 Documentación del repositorio

| Conjunto | Archivos `.md` | Líneas | Bytes |
|---|---:|---:|---:|
| Repositorio completo (sin `node_modules`, `.git`, `dist`) | 71 | 12,187 | 796,888 |
| `docs/auditoria/` | 8 | 1,760 | 102,762 |
| `docs/expediente_0_9/` | 22 | 2,856 | 219,308 |
| `docs/expediente_0_9_1/` | 28 | 3,974 | 294,582 |
| `analysis/` | 2 | 591 | 28,835 |

No se encontraron dos Markdown del repositorio con el mismo hash. Es decir,
no hay duplicados byte a byte entre los documentos versionados.

### 4.2 ZIP de documentación

Archivo: `/Users/castrohernandez/Downloads/MD TRAZA.zip`.

| Dato | Valor |
|---|---|
| Tamaño | 302 KB |
| Markdown dentro del ZIP | 65 |
| Imágenes | 0 |
| Enlaces simbólicos | 0 |
| Path traversal | No detectado |
| Basura | `__MACOSX` |
| Relación con el repositorio | Los 65 Markdown son byte-idénticos a copias del repositorio |

Conclusión: el ZIP es una **foto documental**, no una fuente distinta ni una
entrega con activos visuales. No aporta capturas ni evidencia nueva.

### 4.3 Documentos de referencia leídos

- `README.md`, `docs/arquitectura/ARQUITECTURA.md`, `docs/estado/ESTADO_DEL_PROYECTO.md`.
- `docs/seguridad/SEGURIDAD.md`, `docs/diseno/DISENO_UI.md`, `docs/diseno/MOTION.md`.
- `docs/pedagogia/REVISION_DOCENTE.md`.
- Los cinco informes nuevos de `docs/auditoria/`.
- La auditoría externa
  `/Users/castrohernandez/Developer/AUDITORIA_FORENSE_INTEGRAL_TRAZA_DESDE_CERO.md`.
- Expedientes `docs/expediente_0_9/` y `docs/expediente_0_9_1/`.

### 4.4 Deriva documental detectada

| Documento | Dice | Realidad observada |
|---|---|---|
| `README.md` | 0.8.0 | `package.json` 0.8.0; expediente 0.9.1 |
| `docs/arquitectura/ARQUITECTURA.md` | 0.8.0 | Coherente con el código, no con el expediente |
| `docs/estado/ESTADO_DEL_PROYECTO.md` | Título 0.8.0, cuerpo describe 0.7.0 | Mezcla dos versiones |
| `docs/expediente_0_9/` | 0.9.0 | 22 archivos; versión anterior |
| `docs/expediente_0_9_1/` | 0.9.1 | 28 archivos; añade documentos y cambia la matriz de cumplimiento |
| `docs/pedagogia/PLAN_PATRONES_0_8.md` | “Propuesta, no implementada” | El código sí contiene PACT y patrones; el plan quedó desactualizado |
| Auditoría externa | “73 md”, “73 capturas”, “no hay ZIP” | 71 md, 351 PNG, ZIP de 302 KB con 65 md |

**No se encontró una convocatoria oficial de CNPyPE 2027 en el repositorio ni
en el ZIP.** La búsqueda web encontró la convocatoria CNPyPE 2026 de DGETi,
no una 2027. Los requisitos específicos de la competencia 2027 siguen
pendientes de que el autor los aporte. No se inventan criterios.

---

## 5. Inventario visual existente

| Ubicación | PNG | Observación |
|---|---:|---|
| Raíz del repositorio | 74 | Capturas sueltas de distintas etapas |
| `screenshots/before/light/` | 63 | Antes del rediseño |
| `screenshots/before/dark/` | 63 | Antes del rediseño |
| `screenshots/after/light/` | 63 | Después del rediseño |
| `screenshots/after/dark/` | 63 | Después del rediseño |
| `screenshots/audit/` | 25 | Auditoría visual |
| **Total** | **351** | 193 MB, más un `.DS_Store` |

Hallazgos sobre el material antiguo:

- 26 pares claro/oscuro son byte-idénticos; 37 difieren. Una parte importante
  de las capturas “oscuras” no demuestra el tema oscuro.
- La captura antigua no es confiable para dark mode porque `App.vue` aplica
  el tema al montar y puede sobrescribir el estado inyectado antes de la
  captura. La captura nueva sí parte del estado persistido de la aplicación.
- La auditoría externa afirma que hay 73 capturas. El conteo real es 351.
- El ZIP no contiene imágenes. Cualquier afirmación de “auditoría de imágenes
  del ZIP” es vacía.

---

## 6. Compuertas técnicas ejecutadas

| Compuerta | Comando | Resultado |
|---|---|---|
| Typecheck | `npm run typecheck` | Pasa, sin errores |
| Pruebas unitarias | `npm test -- --run` | 22 archivos, 232 pruebas aprobadas |
| Build | `npm run build` | Pasa con advertencias |
| E2E principal | `npx playwright test` (configuración principal) | 29/29 aprobadas, 50.1 s |
| E2E motor | configuración del motor | 4/4 aprobadas tras reintento, 7.3 s |
| Preview de producción | configuración de producción | 6/6 aprobadas, 24.7 s |
| Auditoría de contraste existente | `node scripts/audit-contrast.mjs` | Pasa para los pares que mide |
| Dependencias de producción | `npm audit --omit=dev` | 0 vulnerabilidades reportadas |

### 6.1 Build: advertencias reales

El build termina, pero emite:

- **10 advertencias de fuentes no resueltas.** `tokens.css` declara 10
  `@font-face` que apuntan a `/fonts/ibm-plex-*.woff2`; `public/fonts/` no
  existe.
- **2 advertencias de sintaxis CSS** producidas por el bloque “Doble Trazo”
  que está fuera de cualquier selector:
  - `Expected identifier but found whitespace [css-syntax-error]`
  - `Unexpected "#3a3fc4" [css-syntax-error]`
- El CSS final pesa 183.71 kB (28.54 kB gzip); el JS principal, 352.50 kB
  (107.24 kB gzip); el worker de Pyodide, 76.68 kB.
- `dist/` contiene un `.DS_Store`.
- El build externaliza módulos de Node usados por Pyodide (`node:fs`,
  `node:url`, etc.). Es una característica del paquete, no un error de la app.

### 6.2 Falso fallo de Playwright que no debe repetirse

Al ejecutar dos configuraciones de Playwright en paralelo, la configuración
del motor falló con `browserContext.close: ENOENT ... recording4.trace`.
No era un fallo del producto: ambas configuraciones comparten
`test-results/.playwright-artifacts-*`. Al repetir en serie, 4/4 pasaron.
**Regla operativa:** no ejecutar configuraciones de Playwright en paralelo.

### 6.3 Lo que estas compuertas no demuestran

- No demuestran contraste AA de todos los componentes.
- No demuestran accesibilidad con lector de pantalla.
- No demuestran funcionamiento sin conexión en frío.
- No demuestran que la interfaz DOBLE TRAZO esté activa.
- No demuestran que las capturas nuevas hayan sido revisadas una por una;
  la revisión visual de esta fase cubrió las pantallas clave y los estados
  críticos, no las 94 imágenes.

---

## 7. Medición en vivo del tema y los tokens

Medición hecha con `getComputedStyle` en la página de inicio a 1440×900.

| Token | Valor calculado | Estado |
|---|---|---|
| `--paper` | `#f4f1ea` | Activo |
| `--ink` | `#14161b` | Activo |
| `--ink-2` | `#4b505c` | Activo |
| `--actual` | `#0b6e5b` | Activo |
| `--discrepancia` | `#b4361a` | Activo |
| `--cabezal` | `#ffe066` | Activo; **no** es el `#14171f` del bloque Doble Trazo |
| `--prediccion` | vacío | **No definido** |
| `--prediccion-wash` | vacío | **No definido** |
| `--realidad` | vacío | **No definido** |
| `--realidad-wash` | vacío | **No definido** |
| `--divergencia` | vacío | **No definido** |
| `--divergencia-wash` | vacío | **No definido** |
| `--funde` | vacío | **No definido** |
| `--color-prediccion` | vacío | **No definido** |
| `--color-realidad` | vacío | **No definido** |
| `--color-divergencia` | vacío | **No definido** |
| `--color-funde` | vacío | **No definido** |
| `--color-prediccion-wash` | vacío | **No definido** |

### 7.1 Por qué están vacíos

El bloque “Doble Trazo” de `src/styles/tokens.css` (líneas 226–237,
aproximadamente) está **fuera de `:root` y de cualquier selector**. CSS lo
interpreta como declaraciones inválidas y las descarta. El build lo confirma
con dos advertencias de sintaxis.

Además:

- `--divergencia-wash: #fbeyd9` no es un hex válido (`y` no existe en hex).
- Hay **7 usos** de `rgba(var(--paper), …)` o `rgba(var(--ink), …)` en
  componentes. `--paper` e `--ink` son colores hex, no tripletas RGB; la
  sintaxis `rgba(#f4f1ea, 0.06)` no es válida en el navegador.
- `--color-prediccion`, `--color-realidad`, `--color-divergencia` y
  `--color-funde` se usan en componentes activos, no solo en componentes
  muertos. La tabla de la sección 7.2 lo detalla.

### 7.2 Dónde se usan los tokens vacíos

| Token | Usos detectados | Consecuencia |
|---|---:|---|
| `--color-prediccion` | 22 referencias en `PactThread`, `EvidenceChip`, `TraceValue`, `StageIndicator`, `AppButton`, `CodeWindow`, `ConsoleView`, `VariableMemoryView`, `ExecutionControls`, `PACTProgress`, `PythonEditor` | Bordes, fondos, focos y colores de acento que no se aplican |
| `--color-realidad` | 11 referencias | Fondos y bordes de evidencia/ejecución que no se aplican |
| `--color-divergencia` | 6 referencias | Acentos de divergencia que no se aplican |
| `--color-funde` | 2 referencias | Fondo de un estado que no se aplica |
| `--realidad-wash` | 4 referencias | Fondo de chips/controles que queda transparente |
| `--divergencia-wash` | 2 referencias | Fondo de evidencia que queda transparente |
| `--color-prediccion-wash` | 1 referencia | Fondo de un estado que no se aplica |

Esto no significa que toda la interfaz esté “rota”: el tema “Cinta de
registro” sigue funcionando con sus tokens propios. Significa que la capa
DOBLE TRAZO **no está activa** y que algunos componentes pierden estados
visuales que el código cree estar pintando.

### 7.3 La trampa de los componentes nuevos

`AppButton`, `StageIndicator`, `PactThread`, `EvidenceChip`, `TraceValue` y
`Tag` **no se usan en ninguna vista**. Solo `ControlStrip` tiene un uso real
(en `TraceTable`). La interfaz viva sigue apoyada en clases globales de
`src/styles.css` y en estilos scoped de los componentes existentes.

Esto importa para el jurado: enseñar estos archivos como “sistema de diseño
implementado” sería falso. Son primitivas preparadas, no interfaz en uso.
`AppButton` además tiene un defecto propio: su variante sólida usa
`background: var(--color-realidad)` (vacío) y `color: var(--paper)` (claro).
Si se usara hoy, el botón sólido quedaría sin fondo y con texto claro: casi
invisible. El botón primario que sí se ve en las capturas es `.btn-primary`
de `styles.css`, no `AppButton`.

---

## 8. Tipografía

`tokens.css` declara IBM Plex Sans y IBM Plex Mono en 10 caras. La medición
en navegador devuelve:

```
IBM Plex Sans: false
IBM Plex Mono: false
```

`public/fonts/` no existe. El sistema cae en las pilas de respaldo
(`Segoe UI`, `system-ui`, `Menlo`, etc.). Es decir:

- La identidad tipográfica declarada en documentación no se está viendo.
- La app no descarga fuentes de red; eso es correcto para la offlineidad.
- Pero las fuentes locales prometidas tampoco están.
- El build avisa 10 veces por recursos no resueltos.

---

## 9. Resultados de la captura nueva

### 9.1 Errores y red

| Métrica | Resultado |
|---|---|
| Solicitudes registradas | 919 |
| Orígenes | Solo `http://127.0.0.1:4176` |
| Orígenes externos | 0 |
| Errores de consola | 0 |
| Errores de página | 0 |
| Solicitudes fallidas | 1 (`pyodide.worker.ts?worker_file&type=module`, `net::ERR_ABORTED` durante la prueba offline) |

No se detectaron CDN, APIs externas, telemetría ni fuentes descargadas.

### 9.2 Desbordamiento horizontal

| Pantalla | Ancho del documento | Viewport | Resultado |
|---|---:|---:|---|
| 360×740 inicio | 382 px | 360 px | Desborda 22 px |
| 360×740 recorrido | 382 px | 360 px | Desborda 22 px |
| 320×800 reflow inicio | 382 px | 320 px | Desborda 62 px |
| 342×192 zoom 400 % inicio | 382 px | 342 px | Desborda 40 px |
| Resto de pantallas medidas | ≤ viewport | — | Sin desbordamiento |

El elemento responsable principal es `div.hero-code-card`, que llega a
`right: 382px` con `left: 16px`. La captura de 320 px muestra la tarjeta de
código cortada por la derecha. En 360 px ocurre lo mismo. El `nav.topnav`
aparece en `left: -260` porque es el panel lateral cerrado; no es la causa
principal del ancho de 382 px, pero el harness lo reporta.

### 9.3 Altura de la vista “Experimentar”

| Viewport | Alto del documento | Veces el viewport |
|---|---:|---:|
| 360×740 | 3,660 px | 4.95× |
| 390×844 | 3,609 px | 4.28× |
| 768×1024 | 3,052 px | 2.98× |
| 1024×768 | 2,680 px | 3.49× |
| 1280×720 | 2,093 px | 2.91× |
| 1366×768 | 2,141 px | 2.79× |
| 1440×900 | 2,229 px | 2.48× |
| 1920×1080 | 2,527 px | 2.34× |
| 844×390 | 2,374 px | 6.09× |

No es un desbordamiento horizontal, pero sí una pantalla muy larga. En
apaisado móvil (844×390) el contenido mide más de seis pantallas. Es una
decisión de diseño a revisar, no un error automático.

### 9.4 Accesibilidad automatizada básica

Se revisaron 68 pantallas/estados.

| Comprobación | Resultado |
|---|---|
| Botones sin nombre accesible | 0 |
| Enlaces sin nombre | 0 |
| Imágenes sin `alt` | 0 |
| Campos sin etiqueta | 0 |
| IDs duplicados | 0 |
| Pantallas sin exactamente un `h1` | 0 |
| Objetivos táctiles menores de 24×24 px | 190 en 38 pantallas |

Los 190 objetivos pequeños incluyen:

- Puntos del recorrido de 8×8 y 10×10 px.
- Radios de opción de 18×18 px.
- Sliders de 6–8 px de alto.
- Campos de texto de 21 px de alto.
- Botones de 18×18 px en micropruebas.

No todos son necesariamente incumplimientos: WCAG 2.2 permite excepciones por
espaciado, inline o equivalencia. Pero sí son un riesgo real para proyección,
tableta y uso con dedo. No se ejecutó axe ni una revisión con lector de
pantalla; esta tabla es solo la medición del harness.

### 9.5 Revisión visual de las capturas clave

Observaciones directas:

- **Inicio 1440:** jerarquía clara; botón primario visible; el bloque de
  código se lee bien. La identidad es editorial y coherente.
- **Inicio 768×1024:** la barra superior se comprime y el logotipo/subtítulo
  se solapa con la píldora “PYTHON LISTO”. Es un defecto visible de tableta.
- **Inicio 360 y 320:** el título y los botones se apilan bien, pero la
  tarjeta de código se corta por la derecha. En 320 la captura completa
  confirma el corte.
- **Inicio 1024/1280/1366/1920:** sin solapamientos evidentes; el ancho
  máximo y los márgenes cambian de forma razonable.
- **Experimentar 320/360:** la página es muy larga y el editor ocupa una
  altura forzada; la lectura en móvil exige mucho desplazamiento.
- **Oscuro 1440:** el shell y la home cambian a fondo oscuro; no se observó
  texto ilegible en la revisión visual. No hay medición de contraste de todos
  los componentes oscuros.
- **Proyector 1440:** el modo aumenta tamaños y mantiene el layout; no se
  observó desbordamiento en la home.
- **Onboarding 1440:** el panel del coach se superpone al contenido inferior
  derecho, como es esperable; no tapa la acción principal.
- **Modal de sesión:** el fondo se difumina y el diálogo tiene dos acciones
  claras. El botón de reemplazo es rojo y el de cancelar es neutro.
- **Error de carga:** el estado “MOTOR CON ERROR” es visible y hay un botón
  “Reintentar motor”. El botón “Ejecutar programa” del estado de error de
  ejecución se ve atenuado; el estado se comunica con texto, no solo color.
- **Contraste (flujo PACT):** los botones deshabilitados son grises con texto
  blanco. No se midió su ratio; es un candidato a revisión.
- **Resumen:** la lectura de evidencia y los límites se entienden; no se
  detectaron datos personales ni resultados inventados en esa pantalla.

---

## 10. Hallazgos priorizados

### P0 · Bloqueantes de la capa DOBLE TRAZO

| ID | Hallazgo | Evidencia | Fase |
|---|---|---|---|
| P0-1 | El bloque de tokens DOBLE TRAZO está fuera de selector y no se aplica | `tokens.css` 226–237; build CSS syntax; tokens vacíos en vivo | 1 |
| P0-2 | `--color-prediccion`, `--color-realidad`, `--color-divergencia`, `--color-funde` y sus wash no existen, pero se usan en componentes activos | 22 + 11 + 6 + 2 + 4 + 2 referencias | 1 |
| P0-3 | `#fbeyd9` es un hex inválido | `tokens.css:232` | 1 |
| P0-4 | `rgba(var(--paper), …)` y `rgba(var(--ink), …)` son sintaxis inválida | 7 usos en 6 archivos | 1 |
| P0-5 | Las 10 fuentes IBM Plex no existen en `public/fonts/` | build; `document.fonts.check` false | 1 |
| P0-6 | `AppButton` sólido quedaría casi invisible si se usara | `AppButton.vue:55–58`; token vacío | 1 |
| P0-7 | El solapamiento del topbar a 768 px oculta parte de la marca y choca con “PYTHON LISTO” | captura `768x1024_01_inicio.png` | 1 |
| P0-8 | La home desborda a 382 px en 360/320 y en zoom 400 % | `linea-base.json`; capturas 320/360 | 1 |

### P1 · Riesgos de producto y honestidad

| ID | Hallazgo | Evidencia | Fase |
|---|---|---|---|
| P1-1 | Los componentes nuevos están sin uso; la interfaz real es legacy | 0 usos de AppButton/StageIndicator/PactThread/EvidenceChip/TraceValue/Tag | 2 |
| P1-2 | El script de contraste no mide la paleta DOBLE TRAZO ni los componentes | `scripts/audit-contrast.mjs` solo conoce “Cinta de registro” | 1–2 |
| P1-3 | La afirmación “incluso sin conexión” no está demostrada | no hay service worker; el harness apagó toda la red y un Worker nuevo falló | 4 |
| P1-4 | La demo usa “Tu predicción” en una viñeta y solo una escena aclara “vignette ilustrativa” | `DemoTour.vue:313` y `:361` | 4 |
| P1-5 | 190 objetivos táctiles pequeños; puntos de 8×8 y sliders de 6 px | `linea-base.json` | 2 |
| P1-6 | Varias transiciones animan `width`, `background`, `box-shadow` o `all`, no solo `transform`/`opacity` | `styles.css`, `CodeWindow`, `TraceTable`, etc. | 2 |
| P1-7 | El botón de ejecución del estado de error no se ve claramente deshabilitado en la captura | `1440x900_10_error_ejecucion.png` | 1–2 |
| P1-8 | La captura oscura antigua no es evidencia fiable (26 pares idénticos) | inventario de screenshots | 0 |

### P2 · Deuda documental y de mantenimiento

| ID | Hallazgo | Evidencia | Fase |
|---|---|---|---|
| P2-1 | La auditoría externa tiene secciones vacías y cifras falsas | ZIP/imágenes vacíos; 73 vs 351 PNG; 73 vs 71 md; commit `43c8520` | 6 |
| P2-2 | Deriva de versiones 0.7.0/0.8.0/0.9.0/0.9.1 | README, ESTADO, expedientes, `package.json` | 6 |
| P2-3 | No hay convocatoria CNPyPE 2027 localizada | búsqueda en repo/ZIP y web | 6 |
| P2-4 | CSS muerto o redundante: `.margin-trace` sin plantilla, media queries sobre `.page`, `.masthead`, `.actions` legacy | `PythonEditor.vue`, `styles.css` | 1–2 |
| P2-5 | `ExperimentView.vue` tenía `<summary>` hijo directo de `<section>` | líneas 310–311; warning de Vite | 2 |
| P2-6 | El ZIP solo duplica documentación; no es una entrega visual | auditoría del ZIP | 6 |

---

## 11. Lo que no se pudo verificar

Estos puntos quedan abiertos y no deben presentarse como resueltos:

1. **CNPyPE 2027.** No hay convocatoria ni rúbrica oficial en el material
   revisado. Los criterios específicos de 2027 no se pueden citar.
2. **Offline real en frío.** No hay service worker. El harness apagó toda la
   red, incluido el servidor local, y un Worker nuevo no pudo cargar Pyodide.
   No se probó una recarga en frío con el servidor local aún disponible.
3. **Zoom real 200 %/400 %.** Se usó un proxy de viewport; falta la prueba con
   el control de zoom del navegador.
4. **Lector de pantalla.** No se ejecutó VoiceOver/NVDA ni axe.
5. **Contraste de todos los componentes.** El script existente mide pares de
   tokens, no cada texto sobre cada fondo real.
6. **Legibilidad en proyector físico.** Se capturó el modo proyector, pero no
   se probó en un proyector real ni a distancia de aula.
7. **Datos de estudiantes.** No hay pilotos, muestras ni resultados de
   aprendizaje. Cualquier cifra de ese tipo sería inventada y no se usará.
8. **Revisión una por una de las 94 capturas nuevas.** La inspección visual
   de esta fase cubrió las pantallas y estados críticos; el resto queda como
   evidencia para las fases siguientes.

---

## 12. Criterio de salida de la Fase 0

La Fase 0 se considera cerrada cuando:

- [x] El prompt maestro está persistido.
- [x] La bitácora existe y registra el estado encontrado.
- [x] El ZIP, los Markdown y las imágenes fueron inventariados.
- [x] La línea base técnica fue ejecutada y registrada.
- [x] Las capturas nuevas cubren los nueve viewports y los estados pedidos.
- [x] Los defectos están separados de las limitaciones no verificadas.
- [x] Este documento existe antes de tocar `src/`.

**Siguiente fase:** Fase 1 — reparar la capa de tokens, alias, hex inválidos,
`rgba()` inválidos, fuentes ausentes, botón sólido y desbordamiento de la
home; después volver a ejecutar todas las compuertas.

---

## 13. Frase para el jurado

> “La línea base no dice que TRAZA esté terminado. Dice exactamente qué
> funciona hoy, qué está roto y qué todavía no podemos demostrar. A partir de
> aquí, cada cambio se puede comparar contra este punto de partida.”
