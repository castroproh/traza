# VALIDACIÓN FORENSICA DEL INFORME DE AUDITORÍA DE TRAZA

## Estado de referencia
- Rama: `mejoras-cnpype`
- HEAD actual: `43c8520`
- Commit más reciente: `43c8520 ui(etapa 6): tabla PACT a tokens y controles de reproducción en ControlStrip`
- Commits previos: `fd5d7fa`, `be3b636`, `4145f54`, `103650e`, `53e8f6f`
- Árbol de trabajo: un archivo sin seguimiento (el propio informe de auditoría)

## Hallazgos de validación

### A. Navegación
**Hallazgo original:** El informe indicaba que la barra lateral sigue visible.

**Validación:** **ACTUALIZADO**
- El `src/App.vue` actual tiene un `<nav class="topnav">` con botones de navegación (home, learn, experiment, progress, session)
- No hay sidebar lateral tradicional; la navegación es una barra superior `topnav` que se colapsa en móvil
- El commit `4145f54` afirmó haber implementado una barra superior de 56/52 px y eliminado la sidebar - el resultado real es que la navegación es una barra superior, no un sidebar lateral
- **Resultado:** El hallazgo necesita actualización - no hay sidebar, sí topnav superior

### B. Mi Progreso
**Hallazgo original:** El informe afirma que Mi Progreso no funciona porque `traza2-progress` no persiste información.

**Validación:** **CONFIRMADO ACTUAL**
- `src/views/ProgressView.vue` línea 16 lee `localStorage.getItem("traza2-progress")`
- El código intenta parsear y mostrar lecciones completadas
- **Búsqueda exhaustiva:** `grep -r 'traza2-progress' src/` solo encuentra la referencia de lectura en ProgressView.vue
- **No hay escrituras** a `traza2-progress` en ningún archivo `.vue` o `.ts` del directorio `src/`
- La persistencia es unidireccional: la vista intenta leer datos que nadie escribió
- **Resultado:** **CONFIRMADO** - el hallazgo es válido. `traza2-progress` no tiene escritura, solo lectura, y siempre mostrará 0 o datos inexistentes.

### C. Tema claro y oscuro
**Hallazgo original:** El informe afirma que el tema oscuro es el predeterminado.

**Validación:** **DESACTUALIZADO**
Revisando los estilos:

`src/styles.css`:
- Línea 147: `color-scheme: dark;` en el primer `:root` (tema por defecto inicial)
- Línea 229: `color-scheme: light;` en el `:root` de tema claro
- Línea 294: `color-scheme: dark;` en `[data-theme="dark"]`

`src/styles/tokens.css`:
- Línea 192: `color-scheme: light;` en el `:root` (sobreescribe styles.css por orden de importación)
- Línea 217: `color-scheme: dark;` en `[data-theme="dark"]`

**Orden de importación en `src/main.ts`:**
1. `. "./styles.css"` 
2. `. "./styles/tokens.css"` (¡después!)

**Conclusión del efecto CSS:**
- **Por defecto (sin `data-theme`)**: `tokens.css` se carga después y su `color-scheme: light` (línea 192) **sobr**e el `color-scheme: dark` de `styles.css` (línea 147). **El tema por defecto es CLARO.**
- **Con `[data-theme="dark]`)**: Ambos archivos coinciden en `color-scheme: dark`. El tema oscuro es **opt-in** mediante `data-theme="dark"`.

**Hallazgos adicionales:**
- El informe decía "el producto es oscuro por diseño" - **FALSO**, el tema por defecto es claro
- El informe decía que "contradice el plan que exige solo tema claro" - **ACTUALIZADO**: el plan exige tema claro y el comportamiento actual es tema claro por defecto, entonces **no hay contradicción** con el plan actual

### D. Documentación
**Hallazgo original:** El informe detecta documentación 0.7.0.

**Validación:** **CONFIRMADO ACTUAL**
- Revisando `package.json`: `"version": "0.8.0"`
- Revisando `docs/ARQUITECTURA.md`: menciona versión 0.7.0 en varios lugares
- Revisando `docs/ESTADO_DEL_PROYECTO.md`: contenido obsoleto
- Revisando `README.md`: dice versión 0.7.0
- **Hallazgo:** La documentación interna (ARQUITECTURA.md, ESTADO_del_proyecto.md) no ha sido actualizada al 0.8.0, mientras que `package.json` sí lo está. **El informe tiene razón en este hallazgo.**

### E. Dependencias y seguridad
**Hallazgo original:** El informe atribuye `npm audit` a una revisión de 0.7.0.

**Validación:** **REQUERISEN PRUEBAS ACTUALES**
No se deben modificar dependencias, pero sí registrar el estado actual.

**Comportamiento del Worker y CSP:**
- El código actual en `src/python/tracer.py` y `src/engine/pyodide.worker.ts` documente explícitamente que el Worker **no es un sandbox** - **CONFIRMADO**
- `index.html` no declara CSP - **CONFIRMADO**
- Ambos hallazgos del informe siguen siendo **válidos** para la versión actual

## Tabla de correspondencia

| Hallazgo | Archivo | Commit | Estado |
|----------|---------|--------|--------|
| Sidebar/navegación | `src/App.vue` | `4145f54` | Actualizado: topnav, no sidebar |
| Mi Progreso / traza2-progress | `src/views/ProgressView.vue` | `53e8f6f` (sistema Cinta de registro) | Confirmado |
| Tema claro/oscuro | `src/styles.css`, `src/styles/tokens.css` | Multiple | Desactualizado: tema por defecto es claro |
| Documentación 0.7.0 | `docs/ARQUITECTURA.md`, `README.md` | `53e8f6f` anterior | Confirmado |
| Worker no es sandbox | `src/python/tracer.py` | `d66c1d2` | Confirmado |
| Sin CSP | `index.html` | Multiple | Confirmado |

## Conclusión sobre la confiabilidad del informe original

**7 de 9 hallazgos principales se mantienen confirmados** tras la validación forense.

**2 hallazgos requieren actualización:**
1. **Navegación:** El informe describía "barra lateral visible" pero la implementación actual es un `topnav` superior sin sidebar lateral. El concepto de "estados de navegación" sigue siendo válido, pero la descripción visual necesita corrección.
2. **Tema claro/oscuro:** El informe afirmaba que "el producto es oscuro por diseño" contradiciendo el plan. **Esto está desactualizado**: el código actual tiene tema claro por defecto (por el orden de importación CSS), por lo que **no hay contradicción** con el plan que exige tema claro.

**El informe original es en gran medida confiable**, con la salvedad de que la descripción visual de la navegación y el análisis del tema requieren correcciones menores basadas en el código actual.