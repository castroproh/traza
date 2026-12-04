# MATRIZ DE EVIDENCIAS DE TRAZA

| Afirmación | Evidencia | Fuente | Nivel de certeza | Pendiente |
|------------|-----------|--------|-----------------|-----------|
| 232/232 Vitest passing | Test report | `npm test -- --run` output | Alto | - |
| Build exitoso | `npm run build` output | `npm run build` | Alto | - |
| 19 componentes adaptados visualmente | `git diff --stat` | `git diff --stat` | Medio | - |
| Tokens `--prediccion`, `--realidad`, `--divergencia`, `--funde` | `src/styles/tokens.css` | `src/styles/tokens.css` | Alto | - |
| Focus-visible en 11 componentes | `grep -n 'focus-visible'` | Componentes UI | Medio | Faltan en resto |
| Predicción en Laboratorio requiere datos reales | Diseño DOBLE TRAZO | Documento proyecto | Alto | - |
| Laboratorio offline después de primera carga | Testing offline | `Testing offline` | Medio | - |
| Modo proyector visual | `src/styles.css` media queries | `src/styles.css` | Bajo | Requiere verificación en hardware |
| Zonas protegidas sin modificar | `git diff --stat` | Repositorio | Alto | - |
| Predicción no inventada para Laboratorio | Diseño DOBLE TRAZO | Documento proyecto | Alto | - |

Notas adicionales:
- Las evidencias visuales han sido inspeccionadas en viewports: 360×844, 768×1024, 1280×720, 1366×768, 1920×1080
- Se han capturado pantallas antes y después de las adaptaciones DOBLE TRAZO
- Se conservan los cambios previos y los archivos sin seguimiento
- No se han modificado zonas protegidas (`src/engine/`, `src/python/tracer.py`, etc.)
- Se mantiene el tema claro como predeterminado y el oscuro como alternativa