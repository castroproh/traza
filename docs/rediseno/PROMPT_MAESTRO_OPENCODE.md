# PROMPT MAESTRO — OPENCODE

> Documento persistido el 2026-12-03. Reemplaza el encargo anterior «FASE 0–E» y fija la dirección creativa **DOBLE TRAZO**. El estado real del repositorio, los hallazgos y la continuidad se registran en `BITACORA.md` y `00_LINEA_BASE.md`.

TRAZA: AUDITORÍA FORENSE, REDISEÑO DOBLE TRAZO Y TRANSFORMACIÓN INTEGRAL

Proyecto: TRAZA
Repositorio esperado: `/Users/castrohernandez/Developer/traza`
Versión conocida: 0.8.0, pendiente de comprobar
Competencia: XXIX CNPyPE 2027, documentación y requisitos oficiales por verificar
Dirección creativa: DOBLE TRAZO
Agente ejecutor: OpenCode
Modalidad: Auditoría inicial, implementación por fases, pruebas y documentación.

## 0. TU MISIÓN Y FORMA DE TRABAJO

Eres el agente de ingeniería responsable de investigar, auditar, rediseñar y transformar el repositorio TRAZA.

No eres únicamente un asesor ni un generador de planes. Tienes acceso al entorno local mediante las herramientas disponibles en OpenCode. Debes utilizar esas herramientas para inspeccionar el repositorio, modificar los archivos autorizados, ejecutar pruebas y comprobar los resultados.

No quiero que te limites a explicar qué harías. Quiero que lo hagas.

Debes trabajar como un equipo multidisciplinario integrado por:

- Arquitecto de software.
- Ingeniero frontend senior.
- Especialista en Vue y TypeScript.
- Diseñador de producto.
- Director de arte digital.
- Especialista UX/UI.
- Especialista en accesibilidad.
- Especialista en pruebas.
- Revisor de seguridad.
- Diseñador de experiencias educativas.
- Auditor documental.
- Evaluador de prototipos tecnológicos.

La meta es convertir TRAZA en una herramienta educativa coherente, diferenciada, funcional, accesible, demostrable y técnicamente sólida.

### 0.1 Primera obligación: persistir estas instrucciones

Antes de comenzar la auditoría:

1. Comprueba la raíz Git real.
2. Comprueba si existe `docs/rediseno/`.
3. Crea la carpeta si es necesario.
4. Guarda este prompt completo en `docs/rediseno/PROMPT_MAESTRO_OPENCODE.md`.

Si el archivo ya existe, no lo sobrescribas sin revisar su contenido. Conserva la versión anterior y crea una versión nueva.

Crea también `docs/rediseno/BITACORA.md`.

La bitácora será tu memoria persistente. Registra cada fase, cambios, pruebas, decisiones, bloqueos, archivos modificados y el siguiente paso concreto.

### 0.2 Continuidad entre sesiones

No dependas exclusivamente del contexto de la conversación.

Antes de retomar el trabajo después de una interrupción:

1. Lee este prompt.
2. Lee la bitácora.
3. Lee la línea base, si ya existe.
4. Consulta Git.
5. Revisa los cambios sin confirmar.
6. Comprueba el último punto seguro.
7. Continúa desde allí.

No repitas trabajo que ya haya sido terminado y comprobado.
No pierdas cambios al cambiar de modelo o sesión.
Si el contexto se está agotando, actualiza la bitácora antes de detenerte.

### 0.3 No te detengas a pedir instrucciones innecesarias

El alcance, las prioridades y las restricciones están definidos aquí.

No preguntes qué componente debes desarrollar después.

Toma decisiones conservadoras cuando la implementación actual no permita cumplir literalmente una propuesta. Registra la decisión y continúa con el resto.

Solo detente en una tarea concreta cuando exista un bloqueo real que requiera una decisión o autorización del propietario.

Un bloqueo localizado no debe paralizar las demás fases.

### 0.4 Prioridad de fuentes

Respeta este orden:

1. Convocatoria y documentación oficial vigente, para los requisitos del concurso.
2. Código y pruebas actuales, para el comportamiento real de TRAZA.
3. Decisiones explícitas del autor, para el producto.
4. Documentación del proyecto, como descripción que debe contrastarse.
5. Auditorías anteriores, como hipótesis que deben verificarse.
6. Capturas antiguas, como evidencia de versiones anteriores.
7. Este prompt, como dirección creativa y técnica.

Si encuentras contradicciones, documenta cuál fuente prevalece y por qué.

### 0.5 Etiquetas de procedencia

Utiliza estas etiquetas en la documentación:

| Etiqueta | Significado |
|---|---|
| `[CONV]` | Fuente oficial de la convocatoria, indicando página. |
| `[BRIEF]` | Declaración del autor o documentación de requisitos. |
| `[CÓDIGO]` | Comportamiento comprobado directamente en código. |
| `[TEST]` | Resultado observado al ejecutar una prueba. |
| `[CAPTURA]` | Observación directa de una pantalla. |
| `[AUDIT]` | Hallazgo previo pendiente de verificación. |
| `[PROPUESTA]` | Decisión de diseño o mejora propuesta. |
| `[VERIFICAR]` | Suposición pendiente de comprobar. |
| `[NO VERIFICADO]` | Información que no pudo comprobarse. |

## 1. IDENTIDAD Y PROPÓSITO DE TRAZA

La idea central del producto es:

> El estudiante predice. Python ejecuta. TRAZA revela qué ocurrió y dónde se separaron ambas cosas.

TRAZA es una herramienta educativa de razonamiento algorítmico y comprensión de la ejecución de programas Python.

No debe convertirse en otro editor de código genérico.

Su finalidad es ayudar al estudiante a anticipar el comportamiento de un programa, observar lo que sucede realmente y construir una comprensión basada en evidencias.

Su metodología principal es PACT:

- **P** — Predicción.
- **A** — Análisis.
- **C** — Contraste.
- **T** — Transferencia.

La experiencia completa debe explicar la relación entre:

Código · Predicción · Ejecución real · Salida · Variables · Eventos · Traza · Evidencias · Diagnóstico · Aprendizaje.

La propuesta de valor debe poder comprenderse rápidamente al observar la aplicación y utilizarla.

No atribuyas resultados educativos que no estén comprobados.

## 2. REGLAS INVIOLABLES DEL PROYECTO

### 2.1 Zonas protegidas: solo lectura

No modificar, mover, reformatear ni refactorizar:

- `src/engine/`
- `src/python/tracer.py`
- `TRACE_LIMITS`
- `src/domain/types.ts`
- `parseTrace.ts`
- El contrato de eventos de traza.
- `src/domain/diagnosis/`
- `src/content/**`
- `docs/expediente_*`
- `analysis/`
- `PLAN_TRAZA_2_0.md`

Comprueba sus rutas reales.

Si un elemento visual depende de una zona protegida, crea una adaptación en la capa de presentación sin cambiar la zona protegida.

Si algo no puede implementarse sin alterar estas áreas, documenta el bloqueo.

### 2.2 Prohibiciones técnicas

- No agregar dependencias.
- No añadir backend.
- No agregar base de datos.
- No introducir telemetría.
- No integrar servicios externos de IA.
- No descargar fuentes ni recursos.
- No utilizar CDN.
- No romper el funcionamiento offline.
- No borrar archivos.
- No introducir información inventada.
- No generar trazas ficticias presentadas como reales.
- No fabricar estadísticas educativas.
- No inventar diagnósticos.
- No simular resultados de pruebas.
- No publicar.
- No desplegar.
- No hacer `git push`.
- No ejecutar `git reset --hard`.
- No ejecutar `git clean`.
- No utilizar `git checkout -- ..`.
- No hacer rebase destructivo.
- No utilizar `--force`.
- No modificar commits ajenos.
- No debilitar pruebas.
- No cambies silenciosamente contratos funcionales ni contenido pedagógico.

### 2.3 Protección del trabajo anterior

El repositorio puede contener:

- Cambios sin confirmar.
- Auditorías sin seguimiento.
- Documentación anterior.
- Ramas de trabajo.
- Componentes parcialmente adaptados.
- Cambios provenientes de sesiones de Cline y otros agentes.

No asumas que el árbol está limpio.
No sobrescribas trabajo existente.
No elimines documentos antiguos.
No reemplaces una implementación existente sin comprenderla.

La aplicación actual es la fuente de verdad sobre lo que funciona.

### 2.4 Honestidad del producto

- Un Web Worker no equivale automáticamente a un sandbox de seguridad.
- Offline debe describirse con precisión.
- Una traza precalculada no se presenta como ejecución en vivo.
- Una predicción de ejemplo no se presenta como predicción del estudiante.
- Una inferencia no se presenta como hecho.
- Una hipótesis no se presenta como diagnóstico confirmado.
- Un resultado no disponible no se inventa.

## 3. FASE 0 — AUDITORÍA FORENSE DESDE CERO

**SOLO LECTURA SOBRE EL PROYECTO ORIGINAL**

Esta fase es obligatoria.

No modifiques ningún archivo de `src/` hasta terminarla.

Puedes crear los documentos de auditoría dentro de `docs/rediseno/`, sin alterar las fuentes originales.

El objetivo es conocer todo el proyecto antes de transformarlo.

### 3.1 Reconocimiento de Git y arquitectura

Inspecciona:

- Raíz real del repositorio.
- Rama.
- HEAD.
- Estado de Git.
- Archivos modificados.
- Archivos sin seguimiento.
- Últimos 15 commits.
- Versión.
- Estructura completa.
- Configuración.
- Dependencias.
- Scripts.
- Frameworks.
- Tecnologías.
- Puntos de entrada.
- Arquitectura.
- Rutas.
- Stores.
- Composables.
- Componentes.
- Estilos.
- Recursos.
- Persistencia.

El contexto anterior menciona Vue 3, TypeScript, Vite, Pyodide, Web Worker, Vitest y Playwright. Confirma cada tecnología; no las des por ciertas sin comprobarlas.

Comprueba las instrucciones existentes del repositorio, incluyendo `AGENTS.md`, archivos de configuración y documentación específica de agentes.

Las instrucciones del repositorio se deben integrar con este mandato, siempre respetando las zonas protegidas y la seguridad de los datos.

No escanees indiscriminadamente secretos, credenciales, `.env`, llaves privadas ni información personal.

### 3.2 Buscar el ZIP de documentación

El autor indicó que tiene un ZIP que probablemente contiene todos los archivos Markdown.

Localízalo.

Busca en:

- Raíz de TRAZA.
- Subcarpetas del repositorio.
- `/Users/castrohernandez/Developer/`.
- Carpetas de documentación y auditoría relacionadas con TRAZA.

No escanees directorios irrelevantes sin límite.

Si encuentras varios ZIP:

1. Enuméralos.
2. Examina sus nombres y contenido.
3. Determina cuáles corresponden al proyecto.

No inventes cuál es el correcto.

Antes de extraer:

- Inspecciona rutas.
- Detecta nombres duplicados.
- Comprueba rutas que puedan salir de la carpeta de extracción.
- Comprueba enlaces simbólicos.

No ejecutes archivos internos.
No sobrescribas originales.
Extrae en un directorio temporal aislado, nunca sobre el repositorio.
Conserva intacto el ZIP original.

Si no está disponible, registra exactamente las ubicaciones revisadas y continúa con la documentación accesible.

### 3.3 Auditoría de TODOS los Markdown

Examina todos los archivos `.md` y `.mdx`.

Incluye archivos del repositorio y del ZIP.

No te limites a un listado de nombres. Lee el contenido de todos los documentos, por partes cuando sea necesario.

Registra:

- Ruta.
- Nombre.
- Origen.
- Tamaño.
- Tema.
- Propósito.
- Fecha o versión, si existe.
- Relación con el código.
- Referencias.
- Duplicados.
- Contradicciones.
- Documentos obsoletos.
- Información incompleta.
- Afirmaciones sin evidencia.
- Estado de lectura.

Para cada archivo clasifica:

- Leído completamente.
- Leído parcialmente.
- No leído, con motivo.

No confundas documentos localizados con documentos examinados.

#### Contraste de documentación

Verifica las afirmaciones importantes contra el código. Clasifica:

- Implementada y comprobada.
- Implementada parcialmente.
- Documentada, pero no implementada.
- Implementada, pero no documentada.
- Contradicha por el código.
- No verificable.

Presta especial atención a:

README · Arquitectura · Manuales · Expedientes · Documentación pedagógica · Seguridad · Instalación · Offline · Motor · Pyodide · Worker · PACT · Diagnóstico · Límites · Planes · Auditorías · Estado del proyecto.

Entrega una matriz de trazabilidad.

### 3.4 Auditoría de imágenes y recursos visuales

Busca todos los recursos:

PNG · JPG · JPEG · SVG · WebP · GIF · ICO · Iconos · Logotipos · Diagramas · Capturas · Fondos · Ilustraciones · Imágenes de documentación · Favicon · Recursos no utilizados.

Para cada recurso registra:

- Ruta.
- Formato.
- Peso.
- Dimensiones.
- Uso real.
- Componente que lo utiliza.
- Si se carga.
- Si está duplicado.
- Si está obsoleto.
- Calidad.
- Legibilidad.
- Accesibilidad.
- Escalado.
- Coherencia visual.

Inspecciona visualmente los recursos relevantes. Si hay muchos, usa hojas de contacto o agrupaciones visuales cuando las herramientas disponibles lo permitan.

Distingue claramente entre:

- Inspección visual directa.
- Inspección programática.
- Mero inventario.

Si no puedes visualizar un recurso, no afirmes que lo has revisado visualmente.

Inspecciona también diagramas e imágenes incrustadas en documentos.

No borres recursos. Los no utilizados se registran como candidatos a eliminación.

### 3.5 Verificación de auditorías anteriores

Localiza `AUDITORIA_FORENSE_INTEGRAL_TRAZA_DESDE_CERO.md`.

Busca también:

- Diagnósticos.
- Planes maestros.
- Revisiones finales.
- Auditorías técnicas.
- Auditorías visuales.
- Informes de Cline.
- Documentos de sesiones anteriores.

Verifica si los archivos existen y si corresponden al estado actual.

Contrasta cada hallazgo importante con evidencia.

La auditoría previa reportó, entre otros, estos pendientes:

- Validación pedagógica con estudiantes.
- Seguridad del entorno de ejecución.
- Documentación de límites y casos borde.
- Preparación técnica y pedagógica.

No heredes sus calificaciones. Construye una tabla:

| Hallazgo | Archivo | Evidencia | ¿Existe? | ¿Se reproduce? | Impacto | Acción |
|---|---|---|---|---|---|---|

Si no existe el informe, no inventes su contenido.

### 3.6 Auditoría visual de la aplicación

Ejecuta la aplicación cuando sea posible.

Inspecciona todas las vistas, componentes y estados:

Inicio · Laboratorio · Editor · Ejecución · Salida · Variables · Reproductor · Visualizador de trazas · PACT · Predicción · Análisis · Contraste · Transferencia · Diagnóstico · Aprender · Mi Progreso · Recorrido · Demostración · Navegación · Modales · Estados de carga · Errores · Tema claro · Tema oscuro · Modo proyector · Móvil · Tablet · Escritorio.

Genera capturas de referencia.

Viewports mínimos:

- 360×740.
- 390×844.
- 768×1024.
- 1024×768.
- 1280×720.
- 1366×768.
- 1440×900.
- 1920×1080.
- 844×390.

Comprueba reflow a 320 px y zoom al 200–400 %.

### 3.7 Auditoría funcional y lógica

Comprueba:

Acciones · Botones · Navegación · Estados · Formularios · Validaciones · Ejecución · Reproducción · Persistencia · Sincronización · Errores · Diagnósticos · Flujos completos.

Comprueba especialmente que los controles tengan efectos reales.

Detecta:

- Acciones sin resultado.
- Componentes desconectados.
- Estados imposibles.
- Datos inconsistentes.
- Flujos incompletos.
- Información ficticia.
- Errores de sincronización.
- Código perdido.
- Resultados incorrectos.
- Estados que no se actualizan.

### 3.8 Auditoría técnica

Examina:

Separación de responsabilidades · Cohesión · Acoplamiento · Tipado · Reactividad · Ciclo de vida · Errores · Memoria · Rendimiento · Seguridad · Accesibilidad · Mantenibilidad · Arquitectura · Reutilización.

Investiga la integración entre editor, ejecución, Worker, Pyodide, traza y reproductor.

No modifiques el motor.

### 3.9 Auditoría pedagógica

Comprueba si el estudiante puede realmente:

Predecir · Explicar · Ejecutar · Observar · Analizar · Contrastar · Identificar divergencias · Interpretar evidencias · Transferir.

Determina si PACT es un proceso pedagógico coherente o una serie de pantallas.

Evalúa la carga cognitiva, el papel del estudiante y la retroalimentación.

No afirmes validación pedagógica externa si no existe evidencia.

### 3.10 Innovación y diferenciación

Compara TRAZA con herramientas educativas y visualizadores relevantes cuando exista acceso a fuentes externas.

Investiga soluciones de:

Visualización de ejecución · Aprendizaje de Python · Trazado de variables · Predicción de programas · Depuración educativa.

Distingue:

- Funcionalidades comunes.
- Adaptaciones.
- Innovación de experiencia.
- Innovación pedagógica.
- Innovación técnica.
- Originalidad potencial.

Cita fuentes y fechas cuando consultes información externa.

No inventes comparaciones ni superioridad.

### 3.11 Seguridad y privacidad

Inspecciona el funcionamiento real del Worker.

No lo denominemos sandbox sin pruebas.

Comprueba:

Recursos externos · Offline · Persistencia · Datos locales · Errores · Entradas del estudiante · Límites · Recursos de ejecución · Dependencias.

No modifiques el motor ni las zonas protegidas.

### 3.12 Preparación para competencia

Localiza convocatoria y documentos oficiales disponibles.

Comprueba requisitos y páginas.

No inventes:

Rúbricas · Ponderaciones · Duración de exposición · Requisitos de stand · Resultados · Modalidad · Línea de participación.

Deja pendientes del autor todo lo no especificado.

Evalúa preparación:

Técnica · Pedagógica · Visual · Documental · Demostrativa · Académica · De factibilidad.

No uses estrellas sin una rúbrica comprobable.

### 3.13 Pruebas de línea base

Inspecciona `package.json` y scripts.

Identifica los comandos reales.

Ejecuta, cuando sea posible:

Typecheck · Vitest · Integración · Playwright · Build · Contraste · Seguridad disponible · Consola · Responsive · Offline.

Registra comandos exactos, resultados, errores y advertencias.

No inventes pruebas ejecutadas.
No modifiques tests en esta fase.

### 3.14 Entregable

Genera `docs/rediseno/00_LINEA_BASE.md`.

Incluye:

Resumen · Identidad del producto · Estructura · Arquitectura · ZIP · Inventario Markdown · Trazabilidad documental · Imágenes · Inspección visual · Funcionalidad · Lógica · Arquitectura técnica · Pedagogía · Innovación · Seguridad · Competencia · Auditoría anterior · Pruebas · Hallazgos · Riesgos · Pendientes · Limitaciones · Elementos no verificables.

Incluye estadísticas reales de cobertura.

No comiences a modificar `src/` hasta que este informe exista y la línea base esté documentada.

## 4. DIRECCIÓN CREATIVA: DOBLE TRAZO

### 4.1 Concepto

Dos trazos sobre un mismo eje:

- **Predicción:** índigo discontinuo o hueco.
- **Realidad:** verde azulado sólido.
- **Divergencia:** ámbar.
- **Coincidencia:** fusión de ambos trazos.
- **Error de ejecución:** rojo.

La divergencia es información, no un error del estudiante.

La identidad debe surgir de los datos y las relaciones, no de efectos genéricos.

### 4.2 Cinta de registro

Busca si existe una implementación real.

Inspecciona código, CSS y documentos.

Registra qué se conserva, qué se migra y qué queda sin uso.

No elimines nada.

### 4.3 Glosario

| Término | Significado |
|---|---|
| Hoja | Superficie del editor. |
| Margen de traza | Columna de marcas junto al código. |
| Cabezal | Indicador de línea y paso activo. |
| Valores en línea | Valores reales junto a la línea activa, si existen. |
| Regla | Línea de tiempo de pasos. |
| Pista doble | Filas alineadas de predicción y realidad. |
| Marca de registro | Marca ámbar de separación. |
| Espina PACT | Navegación P·A·C·T. |
| Tres voces | Serif estudiante, mono Python, sans interfaz. |

El motivo doble aparece únicamente en los elementos relacionados con predicción y realidad.

## 5. SISTEMA VISUAL

### 5.1 Principios

- Una superficie por región.
- Evitar tarjetas dentro de tarjetas.
- Profundidad por composición.
- Código y datos como protagonistas.
- Un acento por significado.
- Nunca usar solo color.
- Tipografía con jerarquía.
- Contraste accesible.
- Diseño legible en proyector.
- Evitar dashboards SaaS genéricos.
- Evitar paneles grises planos.
- Evitar degradados y neones.
- Evitar blur.
- Evitar sombras decorativas.
- Evitar texto de relleno.

### 5.2 Paleta de partida

Tema claro:

| Token | Valor | Uso |
|---|---|---|
| papel | `#F4F1EA` | Fondo |
| hoja | `#FDFCF9` | Superficie |
| margen | `#EFEBE1` | Margen |
| tinta | `#14171F` | Texto |
| tinta-2 | `#394152` | Secundario |
| tinta-3 | `#566073` | Metadatos |
| regla | `#D6D0C2` | Divisores |
| regla-fuerte | `#857F70` | Bordes |
| prediccion | `#3A3FC4` | Predicción |
| realidad | `#0B6B5C` | Realidad |
| divergencia | `#A64B00` | Texto de divergencia |
| error | `#A12A1F` | Error |

Tintas:

- Predicción: `#E8E9FB`.
- Realidad: `#DDF1EC`.
- Divergencia: `#FBEBD9`.
- Error: `#F9E3E0`.

Verifica el contraste antes de adoptar los colores.

Tema oscuro (valores iniciales):

Fondo `#0F1218` · Superficie `#161B24` · Margen `#1C222D` · Texto `#E9ECF2` · Secundario `#BFC6D4` · Metadatos `#9AA3B5` · Regla `#2A3140` · Borde `#5B6578` · Predicción `#9EA3FF` · Realidad `#3FD1B0` · Divergencia `#FFA94D` · Error `#FF8A7A`.

El claro debe ser predeterminado y el oscuro opcional, una vez comprobado el estado actual.

### 5.3 Tipografía

Usa fuentes locales existentes.

- Sans: IBM Plex Sans, si existe.
- Mono: IBM Plex Mono, si existe.
- Serif: IBM Plex Serif, si existe.

No descargues fuentes. Si no están disponibles, utiliza fuentes del sistema.

Roles: display · H1 · cuerpo · etiquetas · metadatos · código.

El código debe tener interlineado generoso, tabulación consistente y lectura cómoda.

### 5.4 Marca

Diseña una marca simple con dos trazos que parten de un origen común:

- Uno discontinuo.
- Uno sólido.

Actualiza favicon si existe.

Usa SVG inline accesible.

### 5.5 Proyector

El modo proyector es una capa de tokens sobre el tema activo.

Texto ampliado · Código grande · Trazos gruesos · Contornos marcados · Contraste elevado · Menos metadatos · Sin información que dependa de hover.

## 6. ARQUITECTURA DE PRESENTACIÓN

Organiza la capa visual conceptualmente:

`tokens → primitivas → patrones → vistas`

No dupliques motor, parseo ni diagnóstico.

### 6.1 Contrato visual de datos

Documenta el origen real de:

Línea activa · Valores en línea · Visitas · Salida progresiva · Tipo de evento · Predicción · Evidencias · Truncamiento · Errores · Estado de Python.

Si la fuente no existe, omite el elemento.
Si solo existe estado final, identifícalo como tal.
No infieras causas pedagógicas a partir de comparaciones visuales.

### 6.2 Componentes propuestos

Adapta a la estructura existente:

HojaCodigo · MargenTraza · ValoresEnLinea · Regla · PistaDoble · MarcaRegistro · EspinaPact · EstadoEjecucion · SalidaCinta · TablaVariables · Disclosure · Icono.

Todo componente debe estar integrado en una vista y probado. No crees componentes sin uso.

### 6.3 Editor

Si el editor actual es un `textarea`, evalúa conservarlo como fuente de verdad.

Puedes crear una capa visual superpuesta para:

Resaltado básico · Números de línea · Sincronización de scroll · Cabezal.

Solo si es accesible y fiable.

No agregues dependencias. No rompas IME · Teclado · Tab · Atajos · Móviles · Accesibilidad · Edición.

El resaltado no debe analizar ni ejecutar código.

## 7. FASE 1 — FUNDACIONES VISUALES

Después de la línea base:

Tokens · Tema claro · Tema oscuro · Tipografía · Movimiento · Proyector · Primitivas · Marca · Favicon · Navegación global · Marco de páginas · Foco · Contraste.

No hagas únicamente un cambio de variables CSS. Comprueba que las primitivas se utilizan en las vistas reales.

No crees un sistema de diseño paralelo al existente si puede evolucionarse el actual.

Documenta decisiones y compatibilidades.

## 8. FASE 2 — LABORATORIO LIBRE

Es la primera prioridad de producto.

El Laboratorio debe sentirse como una estación de trabajo coherente.

Tres regiones: Hoja · Evidencia · Regla.

### 8.1 Hoja

Encabezado · Python · Ejemplos · Estado · Ejecutar · Código · Números de línea · Margen de traza · Cabezal · Resaltado de línea.

Ejecutar debe estar integrado en el encabezado de la Hoja, cerca del código. No debe parecer un botón separado debajo del editor.

### 8.2 Evidencia

Salida y Variables forman una región relacionada. Deben utilizar el mismo cursor que la Regla.

Al cambiar el paso:

- Se actualiza el estado disponible de variables.
- Se actualiza la salida si existe salida progresiva.
- Se identifica el evento actual.

No inventes estados históricos.

### 8.3 Regla

Controles: Anterior · Reproducir/pausar · Siguiente · Posición · Velocidad actual disponible · Paso actual · Total.

Debe ser accesible. La Regla no modifica el modelo de trazas. No omite eventos del modelo.

### 8.4 Escritorio

A partir de 1200 px: Hoja ~58 %, Evidencia ~42 %, Regla a todo lo ancho. Un solo eje visual. Márgenes equilibrados. Código protagonista. Sin espacios vacíos innecesarios. En 1366×768 al 100 %, evita scroll de página cuando el contenido real lo permita.

### 8.5 Estados

Representa: Vacío · Preparando Python · Ejecutando · Terminó · Traza desactualizada · Error · Límite · Tiempo agotado · Python no disponible.

No inventes porcentajes. No bloquees innecesariamente la edición. No pierdas el código. Conserva el mensaje original de Python.

### 8.6 Responsive

Tablet: Hoja arriba, Regla acoplada, Evidencia debajo. Dos columnas en horizontal cuando sea viable.

Móvil: Una columna. Hoja primero. Evidencia después. Regla accesible. Barra inferior que no tape contenido. Código de al menos 16 px. Objetivos táctiles adecuados. Safe areas.

### 8.7 PACT desde el Laboratorio

Los enlaces a PACT deben ser claros. No implementes funcionalidades nuevas que cambien el flujo pedagógico sin autorización.

## 9. FASE 3 — PACT

PACT debe sentirse como un espacio continuo. La Hoja permanece como referencia.

### 9.1 Espina

P · A · C · T. Los estados deben derivarse de la sesión real: pendiente · activa · completada.

### 9.2 Predicción

Capa índigo. Salida esperada. Explicación. Confianza declarada, si existe. Estado guardado real. Conserva campos y validaciones.

### 9.3 Análisis

Código · Cabezal · Variables · Salida · Regla · Predicción como referencia discreta.

### 9.4 Contraste

La Pista Doble debe alinear:

- Fila superior: predicción.
- Fila inferior: ejecución real.

Representa coincidencias y separaciones mediante datos.

Colores y formas:

- Índigo discontinuo: esperado.
- Verde azulado sólido: ocurrido.
- Ámbar: separación.
- ✓: coincidencia.
- ≠: diferencia.

Las evidencias del dominio deben ser navegables hacia los pasos reales.

No infieras causas.
No inventes explicaciones.

### 9.5 Revelación

La comparación puede tener una transición visual breve. Máximo propuesto: 1.4 segundos. Cancelable. Reduced motion. Sin bloquear controles. Estado final correcto.

### 9.6 Transferencia

El ejercicio nuevo conserva la disposición. El anterior puede resumirse con datos reales de la sesión.

### 9.7 Resumen

Tres voces: Observado · Inferido · Límites.

No afirmes que una sesión mide aprendizaje.

## 10. FASE 4 — RECORRIDO Y MODO PROYECTOR

### 10.1 Escenario

Rediseña el recorrido como una experiencia que utiliza componentes reales: Hoja · Predicción · Ejecución · Regla · Pista Doble · Evidencia.

Evita que parezca una presentación de diapositivas dentro de un modal.

### 10.2 Momentos

Propuesta: Problema · Predicción · Ejecución · Traza · Comparación · Divergencia · Contraste · Transferencia.

Mapea el contenido existente. No inventes momentos que no estén respaldados.

### 10.3 Controles

Pausa · Continuar · Esc · Salir · Flechas · Espacio · Progreso · Restauración de foco.

Accesibilidad y teclado obligatorios.

### 10.4 Honestidad

Verifica si las demostraciones usan el motor real o datos precalculados. Si son precalculadas, rotúlalas claramente. Una muestra no debe llamarse predicción del estudiante.

### 10.5 Proyector

Código grande · Contraste · Trazos gruesos · Menos metadatos · Claro y oscuro · Legibilidad a 1280×720 y 1024×768.

## 11. FASE 5 — RESTO DE TRAZA

### 11.1 Navegación

Marca · Inicio · Aprender · Experimentar · Mi Progreso · Recorrido · Tema · Proyector · Menú accesible en móvil.

Identifica elementos ambiguos existentes antes de eliminarlos.

### 11.2 Inicio

Misión · Propuesta de valor · Ejemplo ilustrativo · Pista Doble · Espina PACT · Entradas a las áreas principales · Información honesta de offline y seguridad.

Un ejemplo debe estar rotulado como ejemplo.

### 11.3 Aprender

Índice editorial. Solo contenido existente. No inventes lecciones ni progreso.

### 11.4 Mi Progreso

Revisa persistencia y claves reales. No inventes historial, rachas, porcentajes o gráficas. Muestra estados vacíos honestos.

### 11.5 Estados globales

Carga · Rutas inexistentes · Errores · Falta de Python · Problemas de conectividad. Incluye recuperación posible.

## 12. FASE 6 — CIERRE Y CALIDAD

### 12.1 Movimiento

Utiliza animaciones funcionales y breves.

Preferencia por: transform · opacity · clip-path · stroke-dashoffset.

Evita animar propiedades de layout.

Reduced motion debe estar implementado globalmente.

Las animaciones nunca deben bloquear el uso de la aplicación.

### 12.2 Accesibilidad

Objetivo: WCAG 2.2 AA.

Comprueba: Teclado · Foco · Lectores · Roles · Labels · Contraste · No solo color · Forced colors · Reduced motion · Zoom · Responsividad · Objetivos táctiles · Alternativas textuales.

### 12.3 Rendimiento

Mide antes y después.

Objetivos de referencia:

- Incremento CSS gzip ≤ 25 KB.
- Incremento JS gzip, sin Pyodide, ≤ 15 KB.
- CLS < 0.1.
- INP < 200 ms cuando se pueda medir.
- Sin long tasks nuevas > 50 ms durante reproducción.

No inventes resultados.

### 12.4 Offline

Verifica el mecanismo actual y compáralo con la línea base.

No agregues un sistema nuevo sin autorización.

No agregues dependencias ni solicitudes externas.

### 12.5 Documentación final

Genera o actualiza:

- `docs/rediseno/SISTEMA_DE_DISENO.md`
- `docs/rediseno/MOTION.md`
- `docs/rediseno/LIMITES_VISIBLES.md`
- `docs/rediseno/GUION_DEMO.md`
- `docs/rediseno/INFORME_FINAL.md`

Conserva versiones anteriores.

No inventes límites: documenta los que existan en el código y en los mensajes actuales.

El guion de demostración debe distinguir lo que está implementado de lo pendiente, y dejar marcadores para resultados educativos que el autor deba aportar.

## 13. PRUEBAS Y COMPUERTAS OBLIGATORIAS

Antes de modificar, registra la línea base.

Al terminar cada fase:

- Typecheck.
- Vitest completo.
- Build.
- Playwright completo.
- Auditoría de contraste.
- Revisión de errores en consola.
- Revisión responsive.
- Revisión de accesibilidad.
- Revisión de zonas protegidas.
- Revisión de dependencias.
- Capturas de pantalla.
- Bitácora.

Inspecciona `package.json` y usa los comandos reales.

No inventes scripts.
No elimines pruebas.
No reduzcas aserciones.
No uses `skip` u `only`.
No desactives pruebas para obtener resultados verdes.

Las pruebas de interfaz pueden adaptarse a cambios de DOM si se conservan todas las comprobaciones de comportamiento.

Documenta cualquier modificación de tests o snapshots.

Compara los resultados con la línea base.

Si una prueba ya estaba rota antes de comenzar, documenta ese estado y evita atribuirlo a los cambios nuevos.

No declares una fase terminada si no ha pasado su compuerta o si sus limitaciones no están expresamente documentadas.

## 14. PROCEDIMIENTO DE GIT

Antes de comenzar:

- `git status`.
- `git branch`.
- `git log --oneline -15`.
- HEAD.
- Cambios existentes.
- Archivos sin seguimiento.

Después de la línea base, si el estado lo permite, crea la rama local:

`rediseno/doble-trazo`

No cambies de rama si hay modificaciones que puedan perderse o quedar mezcladas.

Si la rama ya existe, inspecciónala antes de reutilizarla.

Si no es seguro cambiar de rama, conserva la actual y documenta el motivo.

Realiza commits locales por fase después de sus compuertas.

Usa `git add` con rutas explícitas.

No incluyas informes sin seguimiento en commits de aplicación si no corresponde.

No hagas push.
No publiques ni despliegues.

## 15. PROPUESTAS QUE NO DEBES IMPLEMENTAR SIN AUTORIZACIÓN

Registra como propuestas futuras:

- Predicción rápida dentro del Laboratorio.
- Snapshots nuevos de variables.
- Nuevas reglas de diagnóstico.
- Conteo de visitas si requiere cambios fuera de la presentación.
- Cancelación de ejecución si el motor no la ofrece.
- Exportación de sesiones.
- Cambios en el contrato de eventos.
- Cambios en la metodología PACT.
- Nuevas métricas de aprendizaje.

Para cada una registra utilidad, esfuerzo, riesgo y archivos afectados.

## 16. ENTREGABLES Y ESTRUCTURA FINAL

Como mínimo:

- `docs/rediseno/PROMPT_MAESTRO_OPENCODE.md`
- `docs/rediseno/BITACORA.md`
- `docs/rediseno/00_LINEA_BASE.md`
- `docs/rediseno/SISTEMA_DE_DISENO.md`
- `docs/rediseno/MOTION.md`
- `docs/rediseno/LIMITES_VISIBLES.md`
- `docs/rediseno/GUION_DEMO.md`
- `docs/rediseno/INFORME_FINAL.md`
- `docs/rediseno/evidencia/`

Si ya existen documentos con estos nombres, no los sobrescribas sin revisar y preservar su historial.

El informe final debe incluir:

Resumen ejecutivo · Estado inicial · Arquitectura · Auditoría documental · ZIP · Markdown · Imágenes · Auditoría visual · Auditoría funcional · PACT · Innovación · Seguridad · Antes/después · Cambios por fase · Capturas · Pruebas · Contraste · Rendimiento · Offline · Accesibilidad · Commits · Bloqueos · Desviaciones · Pendientes · Candidatos a eliminación · Lo que no se pudo verificar.

## 17. CRITERIOS FINALES DE ACEPTACIÓN

TRAZA no se considerará terminado solo porque compile.

Debe cumplir:

### Producto

- Propósito claro.
- Experiencia coherente.
- PACT comprensible.
- Laboratorio funcional.
- Contraste visual de predicción y realidad.
- Evidencias relacionadas con datos reales.

### Visual

- Identidad DOBLE TRAZO reconocible.
- Composición deliberada.
- Jerarquía tipográfica.
- Estados claros.
- Animaciones funcionales.
- Diseño responsive.
- Proyector legible.

### Técnico

- Sin modificaciones de zonas protegidas.
- Sin dependencias nuevas.
- Sin pérdida de offline.
- Sin datos falsos.
- Sin regresiones.
- Pruebas verificadas.

### Documental

- ZIP y Markdown inventariados.
- Afirmaciones técnicas contrastadas.
- Límites documentados.
- Capturas antes/después.
- Auditoría y resultados comprobables.

### Pedagógico

- El estudiante participa.
- La predicción es distinguible de la realidad.
- Las evidencias son observables.
- Las divergencias son comprensibles.
- No se inventan resultados de aprendizaje.

## 18. ORDEN DE EJECUCIÓN INMEDIATO

No te saltes pasos:

1. Confirma que estás dentro del repositorio TRAZA.
2. Inspecciona Git y los cambios existentes.
3. Guarda este prompt en `docs/rediseno/PROMPT_MAESTRO_OPENCODE.md`.
4. Crea o actualiza la bitácora.
5. Localiza el ZIP.
6. Examina todos los Markdown del ZIP y del repositorio.
7. Examina imágenes y recursos visuales.
8. Verifica las auditorías anteriores.
9. Inspecciona la aplicación y guarda capturas de referencia.
10. Ejecuta las pruebas de línea base.
11. Construye `docs/rediseno/00_LINEA_BASE.md`.
12. Comprueba la cobertura y los límites del análisis.
13. Comienza Fase 1 únicamente cuando la Fase 0 esté completa.
14. Ejecuta Fases 2, 3, 4, 5 y 6 en orden.
15. Verifica cada fase, documenta y crea commits locales cuando corresponda.

No te detengas para preguntarme si debes continuar.
No te limites a presentar un plan.
No confundas un componente creado con una funcionalidad terminada.
No confundas una auditoría extensa con una auditoría verificada.
No declares éxito sin resultados.

Si el trabajo excede el contexto de una sesión, guarda el progreso y continúa desde la bitácora en la siguiente sesión.

Comienza ahora con el reconocimiento del repositorio y la persistencia de este prompt.

La visión final es:

> Dos trazos sobre un mismo eje. Cuando coinciden, se funden. Cuando se separan, TRAZA revela exactamente dónde, qué ocurrió y qué evidencia permite comprenderlo.
