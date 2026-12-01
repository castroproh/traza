# TRAZA — Sistema de motion

Fuente de verdad: `src/styles/motion.css`. Regla base: **solo `transform` y `opacity`**
(animar `width/height/top/left` queda prohibido por coste de layout).

## Tokens
| Token | Valor | Uso |
|---|---|---|
| `--dur-instant` | 90ms | Cambio casi inmediato |
| `--dur-fast` | 160ms | Hover, press, chips |
| `--dur-base` | 240ms | Paneles, acordeones |
| `--dur-slow` | 400ms | Entradas de sección |
| `--dur-emph` | 700ms | Énfasis puntual (resultado) |

Easings:
| Token | Curva | Uso |
|---|---|---|
| `--ease-standard` | `cubic-bezier(.2,0,0,1)` | Transiciones generales |
| `--ease-enter` | `cubic-bezier(.05,.7,.1,1)` | Entradas |
| `--ease-exit` | `cubic-bezier(.3,0,.8,.15)` | Salidas |

## Reglas
1. Prohibido animar propiedades que disparen layout; usa `transform`/`opacity`.
2. Duraciones y curvas **siempre** vía tokens; no valores sueltos en componentes.
3. `prefers-reduced-motion: reduce` (ya global en `motion.css`) anula animaciones y
   transiciones a ~0ms y desactiva `scroll-behavior: smooth`. El movimiento se degrada a
   fundidos ≤90ms o cambio instantáneo, nunca a desplazamientos.
4. El hook `useMotion` (Etapa 9) consumirá estos tokens para coreografía y
   `data-presentation`; no redefine duraciones.

## Coreografía prevista (Etapa 9, M-05…M-20)
- Entrada escalonada de filas de la cinta (stagger vía `--dur-fast` + delay incremental).
- Transiciones de panel con `enter/exit` y blur mínimo (solo opacity).
- Énfasis del resultado con `--dur-emph` y `transform: scale` suave.
- Todo respeta `prefers-reduced-motion` y no bloquea el hilo (Web Worker intacto).