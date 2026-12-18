# Índice de evidencias visuales

Estas capturas son un **registro histórico** de la entrega visual del 11 de diciembre de 2026. Se generaron con el código del commit `e888ae7f3d78a4735de362471fa031ada31b3293`; no certifican el comportamiento del árbol de trabajo actual. Los tamaños de imagen se comprobaron con `sips`.

| # | Archivo | Vista registrada | Tamaño |
|---|---|---|---:|
| 01 | `01-pantalla-principal.png` | Portada del laboratorio | 1280 × 1679 |
| 02 | `02-laboratorio-experimento.png` | Laboratorio y Pyodide | 1280 × 1679 |
| 03 | `03-editor-python.png` | Editor con código de ejemplo | 1280 × 1679 |
| 04 | `04-editor-linea-activa.png` | Código con la línea activa resaltada | 1280 × 1679 |
| 05 | `05-consola-claro.png` | Consola en tema claro | 1280 × 1679 |
| 06 | `06-consola-oscuro.png` | Consola en tema oscuro | 1280 × 1679 |
| 07 | `07-registro-variables.png` | Registro de variables en el laboratorio | 1280 × 1679 |
| 08 | `08-controles-reproduccion.png` | Controles de reproducción | 1280 × 1679 |
| 09 | `09-recorrido-pact.png` | Recorrido PACT | 1280 × 1679 |
| 10 | `10-diagnostico-transferencia.png` | Diagnóstico y transferencia | 1280 × 1679 |
| 11 | `11-resum-final.png` | Resumen de finalización | 1280 × 1679 |
| 12 | `12-diseno-mobile.png` | Vista móvil de página completa | 390 × 2877 (área visible: 390 × 844) |

## Convenciones que aparecen en esas capturas

- Los tokens de color separan fondo, superficie, texto, acción y reglas; el tema oscuro usa los mismos roles semánticos.
- `VariableMemoryView` muestra filas en el laboratorio y tarjetas en las demás vistas.
- `ExecutionControls` reserva objetivos táctiles de 44 px para botones y control de paso.
- `PythonEditor` resalta la línea activa; `:active-line` y `.is-active` son nombres técnicos del componente.
- Los puntos de quiebre que tenía aquella versión eran 640 px para móvil y 1200 px para tablet.
- La navegación superior reemplazó la barra lateral en la captura de origen.

La línea de base anterior también registró la paleta (`--paper`, `--action`), la consola, la ausencia de capas con `z-index` negativo y los atajos de teclado nativos. Esa lista describe el código de la captura, no una auditoría vigente. La verificación responsive actual se registra en las pruebas de Playwright y cubre 1440 × 900, 1280 × 800, 820 × 1180, 390 × 844 y 320 × 800.
