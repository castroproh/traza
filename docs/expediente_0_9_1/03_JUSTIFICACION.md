# 3. Justificación — TRAZA 0.9.1

> **Vigencia:** las cifras técnicas y de dependencias de este documento son del 2026-11-20.
> Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

## Dimensión educativa

**El diagnóstico formativo oportuno reduce la brecha entre ejecutar código y comprenderlo.** En bachillerato tecnológico, la programación es materia troncal y requisito para especialidades (Programación, Desarrollo de Software, Análisis de Datos). Los estudiantes que no consolidan el razonamiento algorítmico básico (bucles, condicionales, funciones) arrastran deficiencias a semestres posteriores, incrementando reprobación y deserción.

TRAZA no sustituye la enseñanza ni el docente; **proporciona evidencia observable** para que el docente tome decisiones pedagógicas informadas: reenseñar un concepto, diseñar una actividad focalizada, agrupar estudiantes por dificultad compartida, o detectar quién necesita apoyo individual.

---

## Dimensión tecnológica

**Ejecución real de Python en el navegador sin servidor** (Pyodide 0.27.2, WebAssembly) elimina barreras de infraestructura:

- No requiere backend, base de datos, contenedores, ni administración de servidores.
- Funciona en equipos escolares existentes (Chrome/Edge/Firefox ≥ 2020).
- Carga inicial única (~15 MB Pyodide); después funciona *offline* total.
- Trazador basado en `sys.settrace()` del CPython real: fidelidad completa a la semántica del lenguaje.

Esta arquitectura *client-only* es una decisión de **soberanía tecnológica educativa**: el plantel controla la herramienta, no depende de servicios externos, y no expone datos de menores.

---

## Dimensión pedagógica

**Diagnóstico contrastivo frente a calificación binaria.** Los enfoques tradicionales convierten una respuesta en "correcta/incorrecta". TRAZA:

1. **Externaliza el razonamiento** (predicción obligatoria con explicación y confianza).
2. **Confronta con la realidad** (ejecución real, divergencia determinable).
3. **Contrasta explicaciones rivales** (hipótesis diagnósticas explícitas: "incluye límite superior" vs. "excluye límite superior").
4. **Genera evidencias en tres estados**: `supports` (apoya), `contradicts` (contradice), `insufficient` (no permite decidir).
5. **No etiqueta al estudiante**: la salida es "la evidencia disponible apoya H-ACC-02", no "el estudiante tiene la concepción errónea X".
6. **Transferencia como observación puntual**: un acierto en contexto nuevo no se vende como dominio consolidado.

Este diseño responde a la crítica documentada (ver Marco Teórico) de que los sistemas tutores basados en *bug libraries* tienden a sobrediagnosticar concepciones erróneas a partir de errores puntuales.

---

## Dimensión social

- **Accesibilidad**: Funciona en equipos modestos (4 GB RAM, doble núcleo), sin internet tras carga, sin registro, sin datos personales.
- **Equidad**: No requiere licencias comerciales, suscripciones, ni hardware especializado. El CBTIS 224 puede instalarlo en su red local o en cada equipo.
- **Lenguaje**: Interfaz en español, terminología alineada al currículo DGETI (módulos de "Programación", "Estructuras de Control", "Funciones").

---

## Dimensión económica

- **Costo de desarrollo**: Horas de estudiante/asesor (ya invertidas en 0.6.0–0.8.0).
- **Costo de implementación**: Cero licencias. Posibles costos: impresión de guías, traslados a concurso, alojamiento web opcional para versión de demostración.
- **Mantenimiento**: Código abierto (TypeScript/Vue), dependencias estables, sin deuda técnica crítica (0 vulnerabilidades `npm audit`).
- **Escalabilidad marginal**: Costo cercano a cero por estudiante adicional (archivos estáticos).

---

## Dimensión de accesibilidad

| Criterio | Estado en 0.8.0 | Acción para 0.9.0+ |
|----------|-----------------|-------------------|
| Contraste de colores | CSS propio, variables CSS | Verificar WCAG AA |
| Navegación por teclado | Stepper PACT navegable | Auditar foco visible, orden lógico |
| Lectores de pantalla | Semántica HTML básica | Añadir ARIA labels, roles |
| Tamaño de fuente | `rem` relativo | Permitir zoom 200% sin pérdida |
| Idioma | Español | Considerar versión en lenguas originarias si el plantel lo requiere |

> **Compromiso**: La versión 0.9.0 no incluye auditoría formal de accesibilidad; se registra como mejora pendiente para fase de implementación institucional.

---

## Por qué evidencias observables en lugar de calificar respuestas finales

| Enfoque "calificar resultado" | Enfoque "evidencias observables" (TRAZA) |
|------------------------------|------------------------------------------|
| "El ejercicio está bien/mal" | "La respuesta apoya H-RANGE-01 (límite inclusivo)" |
| No distingue suerte de comprensión | `insufficient` registra ambigüedad honesta |
| No informa *qué* reenseñar | Hipótesis sin resolver → foco docente |
| Presión por "acertar" | Confianza declarada (0–100) sin consecuencia |
| Caja negra | Caja de cristal: trazador, variables, iteraciones |

---

## Por qué diagnóstico contrastivo como propuesta de diseño (no como mejora demostrada)

> **Declaración honesta**: TRAZA **no ha demostrado** mejorar el aprendizaje, ni reducir la reprobación, ni ser más efectivo que otros métodos. Es una **propuesta de diseño fundamentada** en:
>
> 1. Literatura sobre *code tracing*, *program visualization*, *misconceptions* en principiantes.
> 2. Principios de evaluación diagnóstica y formativa (Black & Wiliam, 1998; Shute, 2008).
> 3. Crítica a *bug libraries* que sobrediagnostican (ver Marco Teórico, sección D).
> 4. Arquitectura técnica que hace viable el enfoque (Pyodide real, trazador fiel, determinismo).
>
> La **validación pedagógica** (revisión docente + piloto exploratorio) es el siguiente paso necesario y planificado. Este expediente documenta la propuesta *para* que pueda ser evaluada, no *porque* ya esté validada.