# TRAZA — Sistema de movimiento

La fuente de verdad es [`src/styles/motion.css`](../../src/styles/motion.css). El
movimiento acompaña la lectura de Doble Trazo y PACT: presenta cambios de paso,
ayuda a localizar valores actualizados y da respuesta inmediata a los controles.
No cambia los resultados que registra Python ni condiciona el avance del alumno.

## Tokens compartidos

| Token | Valor | Uso |
|---|---:|---|
| `--dur-instant` | 90 ms | Cambios casi instantáneos |
| `--dur-fast` | 160 ms | Respuesta de controles y microinteracciones |
| `--dur-base` | 240 ms | Cambios de interfaz breves |
| `--dur-slow` | 400 ms | Progreso o transición de contenido |
| `--dur-emph` | 700 ms | Énfasis puntual |
| `--dur-spin` | 800 ms | Indicadores de ejecución |
| `--dur-sweep` | 1500 ms | Barrido indeterminado de la consola |
| `--dur-ambient` | 6 s | Diagrama opcional solicitado expresamente |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Movimiento general |
| `--ease-enter` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | Entrada |
| `--ease-exit` | `cubic-bezier(0.3, 0, 0.8, 0.15)` | Salida |

`--ease-out`, `--transition-fast`, `--transition-base` y `--transition-slow`
son alias temporales para las vistas que siguen usando los nombres anteriores.
Las reglas declaradas por cada componente deciden qué propiedades cambian; una
regla global no las sobrescribe. Para elementos móviles grandes se prefieren
`transform` y `opacity`; colores y bordes pueden transicionar en controles
pequeños cuando aclaran su estado.

## Comportamiento disponible

- La reproducción de la traza pausa su indicador al terminar; los controles
  permiten reproducir, pausar, avanzar, retroceder y elegir velocidad.
- El LED de reproducción cambia a verde sin parpadear; el estado activo también
  queda expresado en los controles y el texto accesible.
- El paso actual presenta su evento e instrucción, y las variables modificadas
  reciben un énfasis breve. Las filas futuras pueden ocultarse progresivamente.
- El progreso de PACT crece con `transform: scaleX`, sin animar el ancho ni
  provocar relayout en cada actualización.
- El barrido indeterminado de la consola usa `transform` y solo aparece mientras
  el motor está cargando o ejecutando; no anima posiciones de fondo.
- Los glifos de patrones no se animan por defecto y el marcador de las lecciones
  señala el paso actual con estilo estático, sin pulsos repetidos.
- Los estados de carga, error y finalización también se comunican mediante
  texto accesible. Las filas de la traza se pueden activar con Enter o Espacio,
  y un lector de pantalla anuncia el paso seleccionado sin saturarse durante
  la reproducción. Ningún estado depende exclusivamente de la animación.
- Los indicadores de carga de consola y reproducción tienen movimiento acotado.
  No se animan ciclos decorativos permanentes.

## Movimiento reducido

Con `prefers-reduced-motion: reduce`, las animaciones y transiciones se
desactivan de forma global, así como el desplazamiento suave. El texto, el foco,
el paso seleccionado, los estados y los controles siguen disponibles; las filas
no dependen de una entrada animada para aparecer. Reproduce la suite de
accesibilidad y movimiento para comprobar esta preferencia en el navegador.

Al introducir una transición nueva, limita su duración con estos tokens,
comprueba ambos valores de `prefers-reduced-motion` y no uses movimiento para
ocultar errores o retrasar interacciones.
