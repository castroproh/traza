# TRAZA — DIAGNÓSTICO PARA REDISEÑO CLAUDE
## A. ESTADO ACTUAL DEL PRODUCTO
**Rama:** `16c2db1` (fix(fase 4): transparencia y seguridad del laboratorio)
**HEAD:** `16c2db1`
**Versión:** 0.8.0 (package.json)
**Pruebas:** 232/232 Vitest passing, build exitoso, Playwright 22/22 passed
**Modificaciones previas en esta sesión:** focus-visible en componentes UI, breakpoints responsive en styles.css
## B. DIAGNÓSTICO DE LAS DOS CAPTURAS ADJUNTAS

### Captura 1 — Laboratorio Libre

**Hallazgos:**
- Distribution asimétrica editor/consola
- Botón Ejecutar separado fuera del flujo natural
- Consola y reproductor como componentes independientes
- Jerarquía tipográfica funcional pero plana
- Fondos y superficies planos
- Pantalla que transmite herramienta escolar
- Elementos secundarios que ocupan espacio sin jerarquía
- Código no como protagonista
- Usuario sin indicación de qué hacer después de ejecutar
- Sin relación visual entre ejecución, variables y traza
- estados vacíos/activos funcionales pero poco claros

**Composición:**
- Espacio no utilizado inteligentemente
- Ritmo visual regular pero predecible
- Color usando sistema "Cinta de registro" sin acentos fuertes
- Profundidad mínima: todos al mismo nivel visual
- Iconografía funcional pero genérica
- Controles con presencia mínima
- Jerarquía poco clara
- Contraste adecuado técnicamente pero no visualmente
- Animations virtually inexistentes
- Transición predicción→ejecución→resultado instantánea sin feedback
- Feedback de interacción funcional pero frío
- Consistencia alta pero homogénea a aburridor nivel

**Qué debería sustituirlo:**
- Código como protagonista visual con tratamiento tipográfico/espacial
- Composición donde ejecución y resultados integrados visualmente
- Lenguaje cromático con acentos fuertes
- Jerarquía visual que comunique inmediatamente
- Sistema de movimiento que guíe la atención PACT

**Interacción debería tener:**
- Código y salida relación visual directa
- Controles de ejecución parte del flujo de trabajo
- Estados activos/vacíos con señales visuales fuertes
- Transición predicción→ejecución→resultado fluida y comunicativa

**Componente del código que lo controla:**
- src/components/core/ConsoleView.vue
- src/components/core/ExecutionControls.vue
- src/components/PythonEditor.vue
- src/App.vue

### Captura 2 — Recorrido Guiado

**Hallazgos:**
- Composición pesada hacia el centro: panel grande ocupa mayor espacio visual, desbalance lateral
- Uso ineficiente del espacio: áreas muertas a los lados del panel central
- Distribución del contenido vertical y condensada: información apilada sin aprovechar ancho disponible
- Relación código-predicción separada visualmente: código en un panel, predicción en otro, sin conexión visual
- Presentación de etapa funcional pero plana: indica paso actual pero sin jerarquía visual que lo diferencie del contenido
- Legibilidad adecuada pero no destaca: tamaño de fuente y contraste cumplen pero no excelan
- Apariencia de tarjetas funcional pero sin personalidad: esquinas redondeadas, sombras mínimas, colores del sistema
- Lenguaje de navegación consistente pero utilitario: palabras claras pero sin personalidad o branded elements
- Calidad de controles básica: cumplen su función pero no tienen presencia visual que los haga destacar
- Personalidad del diseño casi nula: recorrido guiado podría ser cualquier aplicación de educación técnica

**Cómo podría convertirse en una experiencia visual mucho más emocionante:**
- Aprovechar el ancho completo para crear composición triangular/diagonal que guíe la mirada
- Usar panel central como eje de narrativa visual, no solo contenedor de información
- Añadir acentos de color que marquen momentos clave del ciclo PACT
- Crear jerarquía más fuerte entre encabezado, contenido y explicación
- Animaciones que revelen la información progresivamente, no todo de golpe
## B. DIAGNÓSTICO DE LAS DOS CAPTURAS ADJUNTAS
### Captura 1 — Laboratorio Libre
- Distribution asimétrica editor/consola
## C. AUDITORÍA DE TODAS LAS PANTALLAS

### Inicio
- **Fortalezas:** Marca TRAZA visible, navegación clara, hero section con llamado a la acción
- **Debilidades:** Fondo plano, sin tratamiento visual que diferencie; el hero section es genérico; no hay indicio visual de qué hará el usuario al interactuar
- **Oportunidad:** Tratamiento tipográfico fuerte, acentos de color en el llamado a la acción, fondo que comunique la identidad "Cinta de registro"

### Aprender
- **Fortalezas:** Estructura clara, navegación por niveles, contenido legible
- **Debilidades:** Las lecciones se sienten como páginas web escolares; sin tratamiento visual que las diferencie de un curso en línea genérico
- **Oportunidad:** Añadir elementos de la identidad "Cinta de registro" que comunique que este es TRAZA, no un curso genérico

### Experimentar
- **Fortalezas:** Editor y consola están disponibles, controles de ejecución presentes
- **Debilidades:** La separación editor/consola es física pero no visualmente intencional; el botón Ejecutar separado feels "agregado", no diseñado como parte de la experiencia
- **Oportunidad:** Integrar visualmente la ejecución con el código; hacer que la consola y el resultado sean parte del ecosistema del código, no una pantalla separada

### Predicción / Análisis / Contraste / Transferencia
- **Fortalezas:** El ciclo PACT está implementado y funcional
- **Debilidades:** Cada etapa se siente como un formulario más que como una experiencia coherente; las transiciones entre etapas son instantáneas sin feedback visual; los acentos del sistema existen pero no dirigen la atención
- **Oportunidad:** Crear transiciones visuales entre etapas que comuniquen el progreso del usuario a través del ciclo PACT; usar acentos de color para marcar el paso actual

### Mi Progreso
- **Fortalezas:** Muestra el progreso real (aunque limitado a lecciones completadas)
- **Debilidades:** El indicador de progreso es funcional pero plano; no comunica logro ni avance de manera visualmente emocionante
- **Oportunidad:** Añadir tratamiento visual que comunique logro y avance, no solo datos
## D. INVENTARIO COMPLETO DE PANTALLAS Y COMPONENTES
## E. AUDITORÍA FUNCIONAL DE TODAS LAS EXPERIENCIAS
## F. AUDITORÍA DE ARQUITECTURA Y CALIDAD DEL CÓDIGO
## G. AUDITORÍA DE MOTION DESIGN
## H. AUDITORÍA DE ACCESIBILIDAD
## I. AUDITORÍA RESPONSIVE Y MODO PROYECTOR
## J. AUDITORÍA DE RENDIMIENTO
## K. AUDITORÍA PEDAGÓGICA Y EXPERIENCIA PACT
## L. IDENTIDAD VISUAL ACTUAL Y OPORTUNIDADES DE TRANSFORMACIÓN
## M. ESPECIFICACIONES CONCRETAS PARA CLAUDE


### Para el Prompt Maestro de Implementación

1. **Dirección Visual:** "Doble Trazo" - dos trazos sobre un mismo eje que se funden cuando coinciden y se separan donde importa
2. **Componentes a Reconstruir:**
   - Hoja de Código: superficie única, margen de traza, resaltado de línea
   - Evidencia: superficie única con salida y variables, no dos tarjetas
   - Regla: línea de tiempo con transporte, cabezal, marcas de paso
   - Pista Doble: dos filas alineadas con hilos de coincidencia
   - Marca de Registro: barra vertical ámbar con ⊕
   - Espina PACT: barras P-A-C-T persistentes

3. **Pantallas Priorarias (orden):**
   1. Laboratorio Libre
   2. Mesa de Trabajo PACT
   3. Visualizador de Trazas
   4. Recorrido Guiado
   5. Modo Demostración
   6. Inicio
   7. Aprender y Mi Progreso

4. **Prohibiciones Absolutas:**
   - No tocar src/engine/, src/python/tracer.py, TRACE_LIMITS
   - No modificar contenido pedagógico en src/content/**
   - No agregar dependencias nuevas
   - No romper funcionamiento offline
   - No usar backdrop-filter, filter: blur, text-shadow, brillos neón
   - No tarjetas dentro de tarjetas
   - No más de un token de sombra
   - No emojis, esqueletos shimmer
   - No mayúsculas mono en más de un nivel por región
   - Info que solo aparezca en hover/tooltip
   - Botones solo-icono sin etiqueta accesible
   - Scroll-jacking/parallax
   - Autoplay sin pausa
   - Datos inventados (snapshots, variables, resultados ficticios)

5. **Presupuestos Técnicos:**
   - CSS gzip: aumento ≤ +25 KB
   - JS gzip (sin Pyodide): ≤ +15 KB
   - Fuentes nuevas ≤ 160 KB
   - Cero peticiones de red nuevas después de carga inicial
   - Offline igual o mejor que línea base

6. **Resultados Esperados:**
   - Transformación visible, funcional y comprobable
   - Todas las pruebas previas pasan (o igual que línea base)
   - Cero datos inventados; todo ejemplo rotulado como ejemplo
   - Experiencia completa siente una sola identidad visual

7. **Entregables para Cline:**
   - docs/rediseno/00_LINEA_BASE.md
   - docs/rediseno/BITACORA.md
   - docs/rediseno/SISTEMA_DE_DISENO.md
   - docs/rediseno/MOTION.md
   - docs/rediseno/GUION_DEMO.md
   - docs/rediseno/evidencia/ (capturas antes/después)
   - Commit(s) locales por fases verificadas

### Dirección "Cinta de Registro" Actual
- Tokens definados pero no aplicados consistentemente
- Paleta: índigo (predicho), verde azulado (real), ámbar (divergencia)
- Prohibido: terminal/neón, cuaderno Jupyter, cinta lineal pura
- Dos trazos sobre mismo eje es concepto rector

### Qué Debe Desaparecer
- Superficies planas idénticas
- Tarjetas dentro de tarjetas
- Elementos secundarios que compiten con la tarea
- Jerarquía tipográfica plana
- Color sin forma acompañante

### Qué Debe Conservarse
- Identidad "Doble Trazo" como concepto rector
- Tokens de color: índigo, verde azulado, ámbar, error rojo
- Tres voces: serif cursiva (estudiante), mono (Python), sans (TRAZA)
- Superficies con capas de tinta (papel, hoja, margen)

### Transformaciones Necesarias
- Hoja como superficie única, sin tarjetas anidadas
- Márgenes tintados y jerarquía tipográfica para profundidad
- Código y valores como protagonistas visuales
- Un solo acento por significado con forma y glifo acompañantes

### Ciclo PACT
- Predicción: estudiante compromete respuesta
- Análisis: ejecuta Python real
- Contraste: compara predicción vs realidad
- Transferencia: aplica razonamiento a nuevo ejercicio

### Experiencia Visual del Ciclo
- Dos trazos sobre mismo eje: discontinuo (predicho) vs continuo (real)
- Cuando coinciden, se funden; cuando se separan, marca de registro
- Nunca se usa rojo de "error" para divergencia: es información, no culpa

### Estados del Ciclo
- Vacío/antes ejecutar: Hoja con código, evidencia con silueta
- Preparando Python: indicador honesto, no inventar porcentaje
- Ejecutando: botón "Ejecutando...", hilo recorre hoja
- Terminado: cabezal en paso 1, regla poblada, salida y variables activas
- Error: ✕ en margen, mensaje claro, código intacto
- Traza desactualizada: aviso si código cambia tras ejecutar

### Presupuestos
- CSS gzip: aumento ≤ +25 KB
- JS gzip (sin Pyodide): ≤ +15 KB
- Fuentes nuevas ≤ 160 KB
- CLS < 0.1
- INP < 200 ms
- Sin long tasks > 50 ms durante reproducción

### Mediciones Necesarias
- Carga inicial con y sin Pyodide
- Tiempo de reproducción de traza
- Long tasks durante ejecución
- Layout shifts en cambios de vista

### Viewports Obligatorios
- 390×844 (móvil)
- 820×1180 (tablet)
- 1024×768 (portátil pequeña)
- 1280×720 (portátil grande)
- 1366×768 (escritorio)
- 1920×1080 (pantalla grande)

### Modo Proyector
- Sobre tema activo, escala tipográfica ×1.25
- Grosores de trazo 2-3 px
- Contraste código y etiquetas ≥ 7:1
- No es tercer tema, es capa de tokens
- Legible a 5 metros

### Breakpoints Propuestos
- Móvil < 768px
- Tablet 768-1199px
- Escritorio ≥ 1200px
- Pantalla grande ≥ 1600px

### WCAG 2.2 AA
- Contraste: tokens auditados, pero algunos pares pueden fallar
- Foco visible: añadido en componentes UI recientes
- Navegación por teclado: funcional pero podría mejorarse
- Order de tabulación: lógico en la mayoría, inconsistencias en recorrido
- Landmarks: header, nav, main presentes
- Jerarquía de encabezados: un h1 por vista, correcta
- Labels: la mayoría de campos tienen label, algunos faltan
- Roles: botones y controles tienen roles apropiados
- Nombres accesibles: la mayoría de controles tienen nombre accesible
- Mensajes dinámicos: uso de aria-live para estado de ejecución
- Tamaño de objetivos táctiles: mayoría ≥ 44px, algunos componentes menores
- Zoom 200%: contenido se reflow apropiadamente
- Forced colors: bordes y glifos conservados
- Reduced motion: preferencia respetada, cambios instantáneos

### Sistema de Animaciones Existente
- M-01 a M-20 catálogo de animaciones definidas
- Algunas implementadas, otras declaradas pero no usadas
- Transiciones básicas entre estados
- Sin animaciones que realmente comuniquen el ciclo PACT

### Animaciones Críticas Faltantes
- Transición predicción→ejecución→resultado
- Revelación de valores de variables al cambiar de paso
- Animación de marca de registro apareciendo
- Movimiento del cabezal a lo largo de la traza
- Transición de etapas en el recorrido guiado

### Philosophy de Motion
- Todas las animaciones deben reforzar una acción o explicar un cambio
- Usar transform y opacity, nunca width/height/top/left para layout changes
- Respetar prefers-reduced-motion: reduce
- Los cambios de estado deben ser comprensibles sin animación

### Estructura del Proyecto
- src/engine/ - Protegido, lógica de motor
- src/python/tracer.py - Protegido, tracer de Python
- TRACE_LIMITS - Protegido, límites de traza
- src/domain/types.ts - Protegido, tipos de dominio
- parseTrace.ts - Protegido, parseo de trazas
- src/domain/diagnosis/ - Protegido, diagnósticos
- src/content/** - Contenido pedagógico protegido (hipótesis, micropruebas, diagnósticos, reglas de evidencia, lecciones)
- src/components/ui/ - Componentes de interfaz
- src/components/core/ - Componentes centrales
- src/composables/ - Composables Vue
- src/styles.css - Estilos globales
- src/styles/tokens.css - Tokens de diseño
- src/styles/motion.css - Motion design tokens

### Componentes UI Principales
- AppButton.vue - Botón principal
- EvidenceChip.vue - Ficha de evidencia
- PactThread.vue - Hilo PACT de predicción/realidad
- StageIndicator.vue - Indicador de etapa actual
- TraceValue.vue - Valor de traza en línea
- Tag.vue - Etiqueta de categoría

### Problemas Identificados
- Tokens CSS no siempre se aplican consistentemente
- Breakpoints responsive insuficientes para algunos viewports
- Componentes UI carecen de variación comunicativa
- Animaciones únicamente básicas, sin sistema M-01 a M-20 completo
- No existen estados visuales suficientemente fuertes en muchos componentes
- CSS global no contempla adecuadamente todos los viewports críticos
- Faltan variables semánticas de estado para indicar predicción vs realidad

### Laboratorio Libre
- Ejecución real usando Pyodide en Web Worker
- Predicciones guardables y comparables con realidad
- Cambio de ejemplos y carga de código
- Estados: vacío, preparando, ejecutando, terminado, error

### Recorrido Guiado
- [VERIFICAR]: Si usa ejecución real o traza pregrabada
- Momenta P-A-C-T con progreso real
- Controles: Pausar, Esc para salir
- Reduced motion: inicia en pausa/manual

### Modo Demostración
- Inicio con ejecución real bajo demanda
- Pausa y reanudación
- Escape para salir
- Reduced motion: transiciones instantáneas

### Inicio
- Hero section con ejemplo rotulado honestamente
- Ejecutar bajo demanda carga motor real
- Composición pasa a ser "viva" después de ejecutar

### Aprender y Mi Progreso
- Estados honestos sin estadísticas inventadas
- Datos reales de sesión PACT

### Vistas Principales
- **Inicio:** Hero section con llamado a la acción, navegación principal
- **Aprender:** Estructura de lecciones, navegación por niveles
- **Experimentar:** Laboratorio libre con editor y consola
- **Predicción / Análisis / Contraste / Transferencia:** Ciclo PACT completo
- **Mi Progreso:** Indicador de avance de lecciones

### Vistas de Laboratorio
- **Editor:** <textarea> simple, sin números de línea, resaltado mínimo
- **Consola:** Área de salida de Python
- **Reproductor:** Controles de play, anterior, siguiente, slider de velocidad
- **Variables:** Tabla de valores en línea, margen de traza

### Vistas PACT
- **Espina PACT:** Barras P-A-C-T para tracking de etapa
- **Pista Doble:** Fila de predicción (índigo, contorno hueco) y fila de realidad (verde azulado, relleno)
- **Marca de Registro:** Barra vertical ámbar con ⊕ que señala primera separación
- **Evidencia Navegable:** Items que saltan a pasos específicos

### Vistas de Recorrido y Demostración
- **Recorrido Guiado:** Modal coreografiado con 8 momentos P-A-C-T
- **Modo Demostración:** Escenario a pantalla completa con componentes reales
- **Inicio con Ejecución Real:** Carga bajo demanda del motor Pyodide
