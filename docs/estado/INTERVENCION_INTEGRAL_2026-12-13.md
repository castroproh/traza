# Intervención integral y consolidación final de TRAZA — 2026-12-13

Este registro documenta la implementación y las verificaciones realizadas sobre el árbol local de TRAZA 0.8.0, incluida la consolidación posterior. No representa un release ni un cierre administrativo de todas las fases G1–G11. La referencia histórica de Fase 2 y sus cifras se conserva en [Estado actual](./ESTADO_ACTUAL.md); la sección de consolidación agrega evidencia actual sin borrar el corte anterior.

## Estado del repositorio

- Rama `redesign/doble-trazo`; HEAD `acee08d5f3ba166bc7125f3ee4c86b833c02af20`.
- En la comprobación final: 57 renombrados documentales staged, 77 archivos tracked modificados sin stage, 17 eliminaciones preexistentes y 23 rutas untracked. El inventario inicial de esta continuación reportó 19 untracked; se añadieron cuatro rutas durante su trabajo: `docs/estado/CHECKSUMS.md`, `scripts/checksums.mjs`, `SHA256SUMS.current.txt` y `e2e/language.spec.ts`. Se conservaron los cambios existentes. No se usaron comandos destructivos de Git ni se modificó `SHA256SUMS.txt`.
- No se creó commit, no se hizo push ni se publicó TRAZA.
- Se comprobaron los cuatro respaldos indicados antes de trabajar; no se sobrescribieron ni se restauraron copias encima del árbol.
- El árbol continúa sin reconciliar para una entrega: el trabajo de producto permanece repartido entre cambios tracked, staged y untracked. No se incorporaron cambios al stage.

## Implementación

- Documento HTML con `lang="es-MX"`; se localizaron mensajes de errores Python usados por el estudiante, errores del motor, cancelación y marcas de tiempo. Los nombres técnicos de excepciones y APIs se conservan cuando aportan precisión.
- El estado del motor ahora descarta respuestas de operaciones anteriores después de cancelar, reiniciar o desmontar una vista. Laboratorio y lecciones cancelan el trabajo vigente al salir; cancelar se presenta como un estado propio y permite volver a ejecutar.
- Se ampliaron pruebas de paridad entre límites TypeScript/Python y fronteras del laboratorio. Se mantuvieron el Worker, el motor, los módulos de PACT y `PatternGlyph.vue`.
- Se añadieron verificaciones E2E de cancelación al abandonar el laboratorio, movimiento reducido, contraste automático con axe, idioma del documento, teclado y los cinco tamaños de viewport requeridos.
- Se amplió la configuración de CI y se agregó una guía reproducible de pruebas. `@vitest/coverage-v8@5.1.1` y `@axe-core/playwright@4.14.1` están instalados y conectados a pruebas reales.
- Se revisaron estilos y documentación de movimiento; se quitaron transiciones globales implícitas de `all` y el pulso permanente del indicador de reproducción. El paso activo permanece legible con movimiento reducido.
- `docs/seguridad/SEGURIDAD.md` conserva explícito que un Worker no es un sandbox y que no hay límite determinista de RAM. El consentimiento del laboratorio no convierte código hostil en seguro.

## Resultados ejecutados

Resultados locales del árbol de esta intervención:

| Comando o verificación | Resultado |
|---|---|
| `npm run typecheck` | Aprobado, exit 0 |
| `npm run lint` | Aprobado, exit 0 |
| `npm run test:coverage` | 27 archivos, 284 pruebas aprobadas; 75.79% sentencias, 67.55% ramas, 76.90% funciones y 78.89% líneas |
| `npm run test:e2e:all` — aplicación | 44/44 aprobadas |
| `npm run test:e2e:all` — motor real | 4/4 aprobadas |
| `npm run test:e2e:all` — build `preview` | 7/7 aprobadas; 55/55 E2E en las tres configuraciones |
| Axe | Sin violaciones en las rutas Inicio, Aprender, Experimentar y Progreso; también pasan los diálogos de consentimiento y recorrido y la tabla de traza en su prueba específica |
| Movimiento reducido y teclado | Prueba E2E aprobada: controles operables y transiciones de duración cero |
| Responsive | Aprobados 1440×900, 1280×800, 820×1180, 390×844 y 320×800; se comprobaron además paneles y ancho útil del laboratorio en los dos tamaños móviles |
| `node scripts/audit-contrast.mjs` | 27 pares de tokens aprobados en tema claro, oscuro y proyección. Es una comprobación de tokens, no una certificación WCAG |
| `npm audit --audit-level=moderate` | 0 vulnerabilidades reportadas |
| `npm run build` vía E2E `preview` | Exit 0; 872 ms de Vite. JS 389.92 kB (116.24 kB gzip), CSS 208.65 kB (32.03 kB gzip), Worker 83.59 kB |

El build muestra avisos de Vite porque Pyodide importa módulos `node:*` que se externalizan para compatibilidad con navegador; el Worker de producción y sus pruebas E2E pasaron. Frente a las cifras registradas en Fase 2 (JS 387.35 kB, CSS 206.36 kB, Worker 82.64 kB), este build es 2.57 kB, 2.29 kB y 0.95 kB mayor, respectivamente. Son mediciones de dos árboles locales, no una comparación aislada de rendimiento atribuible a un único cambio. No se ejecutó Lighthouse ni una medición de rendimiento real en dispositivos.

## Lectura por grupos G1–G11

| Grupo | Estado de esta intervención |
|---|---|
| G1 — seguridad de ejecución | **Parcial.** Se conserva el consentimiento, los límites defensivos, la validación de mensajes y la documentación de amenazas. No existe aislamiento de seguridad del código Python frente al navegador; el laboratorio no debe ofrecerse para código hostil. No hay auditoría externa. |
| G2 — límites TS/Python | **Implementado y probado en el alcance verificado.** La suite comprueba constantes emparejadas, timeout y límites observables. No se declara cierre formal de una fase administrativa. |
| G3 — ciclo de vida | **Implementado y cubierto.** Guardas de generación y cancelación al desmontar; pruebas unitarias y E2E verifican salida, recuperación y ejecución posterior. La carga diferida de producción también tiene prueba E2E. |
| G4 — estado y documentación | **Actualizado parcialmente.** Esta intervención registra cifras actuales sin borrar el histórico de Fase 2. El estado local sigue sin reconciliar ni constituir una entrega Git. |
| G5 — expediente académico | **Pendiente de reconciliación documental completa.** Se preservaron los materiales oficiales y el expediente existente; las matrices contradictorias requieren resolución con evidencia y autoridad documental. No se cambiaron objetivos ni criterios pedagógicos. |
| G6 — calidad y accesibilidad | **Mejorado y probado parcialmente.** Axe cubre cuatro rutas, dos diálogos y la tabla; teclado y movimiento reducido tienen E2E. No hubo revisión manual completa con lector de pantalla ni certificación WCAG. |
| G7 — responsive y E2E | **Verificado en los viewports listados.** 55 pruebas E2E aprobadas en tres configuraciones. No equivale a comprobar todos los navegadores, dispositivos físicos o estados posibles. |
| G8 — calidad y CI | **Implementado localmente.** CI declara typecheck, lint, cobertura, build, auditoría y Playwright. No se verificó una ejecución del workflow en GitHub. |
| G9 — rendimiento | **Medido, sin afirmar mejora.** Los tamaños y tiempo del build constan arriba; no hay medición de usuario real ni comparación controlada de rendimiento. |
| G10 — arquitectura | **Parcial.** Se mejoró el ciclo de vida del motor y se conservaron contratos PACT, diagnóstico, exportación y `PatternGlyph.vue`. No se pretende una reorganización total ni se declara un análisis completo de ciclos de dependencias. |
| G11 — artefactos | **Pendiente.** `SHA256SUMS.txt` se dejó intacto. Sus 17 referencias huérfanas necesitan verificación y reconciliación separada; no se borró evidencia histórica. |

## Límites y pendientes conocidos

- La cobertura informa la proporción ejecutada; no se fijó un umbral arbitrario y no implica cobertura completa de componentes.
- La prueba axe con diálogos usa movimiento reducido para medir el contraste estable, fuera del desvanecimiento de entrada.
- La auditoría de contraste automatizada revisa pares de tokens. No recorre todas las combinaciones de texto y fondo ni sustituye una evaluación de accesibilidad.
- El árbol no quedó reconciliado con sus renombrados staged, eliminaciones y archivos untracked. No se hizo staging ni se cambió la historia de Git.
- No se utilizó lector de pantalla real. El teclado se revisó con Playwright; no equivale a pruebas con tecnología de asistencia.

## Consolidación posterior: verificación actual

La siguiente verificación se ejecutó después de añadir el detector E2E de idioma y los casos fronterizos adicionales de G2. Reemplaza las cifras anteriores únicamente como evidencia actual del árbol, no como resultado de Fase 2.

| Comando o verificación | Resultado actual |
|---|---|
| `npm run typecheck` | Aprobado, exit 0 |
| `npm run lint` | Aprobado, exit 0 |
| `npm run test:coverage` | 27 archivos, 286 pruebas aprobadas; 75.79% sentencias, 67.55% ramas, 77.05% funciones y 78.89% líneas |
| `npm run test:e2e:all` — aplicación | 46/46 aprobadas |
| `npm run test:e2e:all` — motor real | 4/4 aprobadas |
| `npm run test:e2e:all` — build de producción | 7/7 aprobadas; 57/57 E2E totales |
| `npm run build` | Exit 0; Vite 802 ms. JS 389.90 kB (116.26 kB gzip), CSS 208.65 kB (32.03 kB gzip), Worker 83.59 kB |
| `npm audit --audit-level=moderate` | 0 vulnerabilidades reportadas |
| `node scripts/audit-contrast.mjs` | 27 pares por tema aprobados en claro, oscuro y proyección; el script termina con `TODO AA`, no es una certificación |
| `git diff --check`, `git diff --cached --check` | Sin errores de whitespace |

La suite E2E recorrió Inicio, Aprender, Experimentar y Progreso; verificó el idioma visible y atributos accesibles, el error real `ZeroDivisionError` de Python traducido al español, axe en rutas y diálogos, teclado, movimiento reducido, PACT, carga local de Pyodide y viewport. Los cinco tamaños 1440×900, 1280×800, 820×1180, 390×844 y 320×800 pasaron en la aplicación; el build de producción cubrió los primeros cuatro. No hubo medición Lighthouse ni dispositivos físicos. No se afirma una mejora de rendimiento: el build actual tarda 802 ms en esta máquina y los tamaños son casi iguales a la medición de la intervención previa, sin comparación controlada.

Vite sigue avisando que Pyodide importa `node:url`, `node:fs`, `node:fs/promises`, `node:vm`, `node:path`, `node:crypto` y `node:child_process`. La dependencia incluye esas referencias dentro de su rama de ejecución para Node; el navegador usa su ruta de `fetch`. No se ocultaron los avisos. La prueba del bundle de producción comprueba que la rama del navegador ejecuta Pyodide local correctamente.

### Matriz reconciliada G1–G11

| Grupo | Estado actual y evidencia | Limitación y condición de cierre |
|---|---|---|
| G1 — seguridad | **Parcial.** `docs/seguridad/SEGURIDAD.md` y las pruebas documentan reducción de builtins, audit hook, validación de mensajes, consentimiento y terminación del Worker. | Es mitigación, no aislamiento: el código comparte origen/intérprete y no tiene cuota determinista de RAM. Mantener el laboratorio fuera de escenarios de código hostil; para cerrar se requiere aislamiento verificable en origen/entorno separado y revisión de amenazas. |
| G2 — límites TS/Python | **Cerrado técnicamente para los límites implementados.** `tests/integration/limits-parity.test.ts` compara constantes y timeout; `tests/integration/pyodide.integration.test.ts` prueba límites exactos y superados de UTF-8, salida, snapshots, llamadas, recursión y normalización. Integración actual: 53 pruebas enfocadas aprobadas; suite general: 286/286. | `limits.ts` y `client.ts` no tienen cambios en este árbol porque sus contratos ya estaban alineados. Cierre administrativo depende del proceso del proyecto, no de esta evidencia técnica. |
| G3 — ciclo de vida | **Implementado y probado.** Generaciones descartan respuestas obsoletas; se cancela al salir/desmontar; recuperación y carga diferida comprobadas en E2E, incluso en producción. | La suite no demuestra recuperación ante todos los navegadores y fallos del sistema operativo. |
| G4 — estado y documentación | **Parcial, estado local documentado.** README, arquitectura, seguridad, pruebas y este informe distinguen funcionalidades, evidencia histórica y límites. | El árbol sigue con cambios staged/unstaged/untracked y sin commit de entrega; no hay workflow CI ejecutado en remoto. |
| G5 — expediente | **Reconciliación documental interna completada.** La nota de vigencia distingue la matriz priorizada 0.9.1 de la matriz heredada complementaria; ambas se conservan, la matriz DGETI local se identifica como interna y los datos sintéticos/históricos no se presentan como resultados actuales. | No están disponibles la rúbrica oficial, validación docente externa ni piloto. No se pueden cerrar afirmaciones de cumplimiento o efectividad que requieren esa evidencia. |
| G6 — accesibilidad | **Pruebas automáticas y manuales de teclado parciales aprobadas.** Axe cubre cuatro rutas y diálogos; teclado verifica enlace de salto y selección de filas; movimiento reducido y contraste de tokens pasan. | Sin lector de pantalla real ni revisión manual completa de todas las combinaciones/estados. No se afirma cumplimiento WCAG. |
| G7 — responsive/E2E | **Verificado en los tamaños definidos.** 57 E2E pasan; vista principal comprueba cinco tamaños y bundle de producción cuatro, además del laboratorio móvil de 390 y 320 px. | No hay dispositivos físicos ni cobertura de todos los navegadores. |
| G8 — calidad/CI | **Verificación local aprobada.** Typecheck, ESLint, 286 Vitest, cobertura, build y auditoría de dependencias pasan; dependencias aprobadas están integradas en pruebas. | No se ejecutó GitHub Actions; los avisos de `NO_COLOR`/`FORCE_COLOR` son del entorno y no fallos. |
| G9 — rendimiento | **Medición local registrada.** Build Vite 802 ms, JS 389.90 kB, CSS 208.65 kB, Worker 83.59 kB. | No hay medición comparable de carga/uso real; no se afirma mejora. |
| G10 — arquitectura | **Parcial.** Se documentaron responsabilidades y discrepancias de módulos en `docs/arquitectura/MODULOS_SIN_IMPORTADORES.md`; se preservan `PatternGlyph.vue`, `domain/pact/*`, `diagnosis/export.ts` y `diagnosis/validation.ts`. | 17 rutas de fuente/pruebas faltan en el árbol actual frente a HEAD; se confirmó su presencia histórica y en respaldo, pero no se restauraron porque son eliminaciones preexistentes cuya intención no puede decidirse sin referencia funcional. No se hizo un análisis exhaustivo de ciclos. |
| G11 — integridad de artefactos | **Política y verificación implementadas.** Se conserva `SHA256SUMS.txt` histórico; las 17 entradas ausentes del árbol coinciden con `HEAD` y respaldo. `scripts/checksums.mjs` genera/verifica el manifiesto separado del árbol actual. | El manifiesto vigente debe regenerarse al cambiar archivos; artefactos ignorados y logs locales están excluidos intencionalmente. La política y alcance están en [CHECKSUMS](./CHECKSUMS.md). |

### Localización y comentarios

Se agregó `e2e/language.spec.ts`, que inspecciona texto visible, `aria-label`, `title`, placeholders y texto alternativo en las rutas, diálogo de consentimiento y seis escenas del recorrido; excluye ejemplos de código y permite explícitamente `Enter` solo en atajos de teclado. También ejecuta Pyodide con división entre cero y verifica el mensaje traducido, sin exponer el texto crudo `division by zero`. El test aprobó en la suite actual. Se corrigieron comentarios propios detectados en el editor, las pruebas y helpers; una búsqueda posterior no encontró prosa de comentario en inglés en el código revisado. Se quitó un manejador de selección vacío en `LessonStep.vue` junto con su listener sin efecto. No se tradujeron APIs ni nombres técnicos.

### Manifiestos de integridad

`SHA256SUMS.txt` mantiene sus **839 entradas** como manifiesto del árbol histórico. Al contrastarlo: 745 sumas siguen coincidiendo con archivos presentes; 77 archivos presentes cambiaron respecto al corte; 17 rutas ya no están presentes en el árbol actual, pero cada hash coincide con `HEAD` y todas figuran en el respaldo de Fase 2. Ningún archivo histórico se borró en esta consolidación.

El manifiesto actual separado, [`../SHA256SUMS.current.txt`](../../SHA256SUMS.current.txt), cubre los archivos Git y nuevos no ignorados. Se generó con `npm run checksums:write` y se verificó con `npm run checksums:verify`; ambos comandos deben repetirse después de cualquier edición. La cantidad se registra en la salida final del comando y puede variar conforme al inventario.

### Estado Git al cierre de esta consolidación

El stage conserva los 57 renombrados históricos de G12 sin modificación intencional. Las 17 eliminaciones preexistentes se mantienen; no se ejecutó operación destructiva, commit, push ni publicación. La comprobación final reportó 77 archivos tracked modificados sin stage y 23 rutas untracked. `git diff --stat` informa 94 archivos, 3330 inserciones y 3291 eliminaciones; `git diff --cached --stat` informa solo los 57 renombrados sin cambios de contenido. Pasaron `git diff --check` y `git diff --cached --check`; `git rev-parse HEAD` conserva `acee08d5f3ba166bc7125f3ee4c86b833c02af20`. `SHA256SUMS.txt` no se actualizó.

