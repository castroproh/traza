# PLAN MAESTRO — TRAZA 2.0

**Redefinición de la experiencia educativa para enseñar Python a principiantes absolutos**

---

## 1. DIAGNÓSTICO DEL PRODUCTO ACTUAL

### 1.1 Qué ofrece TRAZA hoy

TRAZA 0.8.x es un **laboratorio de razonamiento algorítmico** que guía al estudiante a través del método PACT (Predicción → Análisis → Contraste → Transferencia) aplicado a cuatro patrones fundamentales:

| Patrón | Concepto central | Ejercicio principal | Ejercicio de transferencia |
|--------|------------------|---------------------|----------------------------|
| **RANGE** | Límite superior exclusivo de `range()` | `range(2, 6)` → imprime 2,3,4,5 | Numerar páginas 5–8 con `range(5, 9)` |
| **ACUMULADORES** | Estado que se conserva y actualiza | `total = 0; for n in range(1,4): total += n` | Ahorro mensual creciente |
| **CONDICIONALES** | Semántica de `and` / `or` | `permiso and edad >= 18` | Temperatura o lluvia cancelan actividad |
| **FUNCIONES** | `return` vs `print`, parámetros, ámbito | `calcular_total(5, 4)` → 20 | `crear_saludo("Ana")` → "Hola, Ana" |

**Arquitectura técnica:**
- **Frontend**: Vue 3.5 + TypeScript 5.6 + Vite 6 + CSS custom properties
- **Ejecución**: Pyodide 0.27.2 en Web Worker (local, sin servidor)
- **Trazado**: `sys.settrace()` captura evento a evento (call, line, return, exception)
- **Datos ricos**: variable states (before/after), iteraciones, condiciones evaluadas, llamadas a funciones, valores de retorno, globales

### 1.2 Qué confunde a un principiante absoluto

| Problema | Evidencia en el código actual |
|----------|------------------------------|
| **Terminología técnica desde el inicio** | "Patrones", "Predicción", "Análisis", "Contraste", "Transferencia", "Micropruebas", "Hipótesis diagnósticas" |
| **Cuatro patrones presentados como opciones equivalentes** | `pattern-grid` en Home muestra RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES como si el estudiante supiera elegir |
| **Código expuesto sin andamiaje conceptual** | `CodeWindow` muestra `for numero in range(2, 6): print(numero)` sin explicar qué es `for`, `in`, `range`, `print` |
| **PACT como estructura rígida, no como guía** | Cuatro etapas obligatorias antes de ver cualquier resultado visual |
| **Visualizaciones como complemento, no como núcleo** | `TraceTable`, `PatternIllustration` aparecen *después* de la predicción |
| **Ausencia de "primeros 5 minutos" significativos** | Home es marketing, no aprendizaje; primera lección exige predicción sobre código que no se entiende |
| **Paneles múltiples simultáneos** | `AnalysisSummary` muestra: código, predicción congelada, consola, comparación, divergencia, traza completa — todo a la vez |

### 1.3 Qué componentes ya son útiles y deben conservarse

| Componente | Valor para TRAZA 2.0 | Acción |
|------------|---------------------|--------|
| **Motor de ejecución (Pyodide + tracer.py)** | Datos reales de ejecución paso a paso | **Conservar intacto** (zona protegida) |
| **TraceTable.vue** | Tabla completa de eventos con variables, iteraciones, condiciones | **Ampliar** como base para visualizaciones |
| **CodeWindow.vue** | Editor de código con syntax highlighting, selección de línea | **Conservar** + modo "guided" |
| **PatternIllustration.vue** | SVG explicativos por patrón (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES) | **Evolucionar** a sistema de visualizaciones interactivas |
| **AnalysisSummary.vue** | Comparación predicción vs ejecución, verdicto, traza | **Simplificar** y dividir en componentes atómicos |
| **VariableInspector.vue** | (Existe pero no se usa en flujo principal) | **Integrar** como visualización de memoria |
| **MethodDiagram.vue** | Diagrama PACT visual | **Adaptar** a lenguaje natural |
| **CSS / Design System** | Identidad "laboratorio nocturno", tipografía, colores, responsive | **Conservar y evolucionar** |
| **PACT engine (domain/pact/*)** | Lógica de sesiones, predicciones, contraste, transferencia | **Conservar motor**, **revisar presentación** |

### 1.4 Problemas pedagógicos vs técnicos

| Categoría | Problemas |
|-----------|-----------|
| **Pedagógicos** | Orden de conceptos inválido para novatos; terminología prematura; ausencia de andamiaje; carga cognitiva excesiva; PACT como barrera |
| **Técnicos** | Datos de ejecución ricos pero subutilizados; visualizaciones estáticas (SVG) no conectadas a datos reales; arquitectura de componentes no preparada para "lecciones progresivas" |

---

## 2. NUEVA ARQUITECTURA EDUCATIVA

### 2.1 Navegación principal — Tres espacios

```
┌─────────────────────────────────────────────────────────────┐
│  TRAZA                                                        │
├──────────┬────────────────────┬──────────────────────────────┤
│ APRENDER │  EXPERIMENTAR      │  MI PROGRESO                 │
│          │                    │                              │
│ Recorrido│  Laboratorio       │  Evidencia real de avance    │
│ guiado   │  abierto           │  (sin gamificación)          │
└──────────┴────────────────────┴──────────────────────────────┘
```

#### APRENDER (pantalla de entrada por defecto)
- **Primera visita**: Experiencia "Primeros 5 minutos" → Lección 0: `print("Hola mundo")`
- **Visitas posteriores**: Mapa de ruta visual con lecciones desbloqueadas progresivamente
- Estructura: **Niveles 0–8** (ver §2.2), cada uno con lecciones y ejercicios
- PACT integrado *invisiblemente* en cada lección (no como etapas separadas)

#### EXPERIMENTAR
- Editor de código + visualizaciones sincronizadas
- Sin prerrequisitos: accesible desde el primer minuto
- Modos: "Guiado" (lección actual) / "Libre" (exploración)
- Visualizaciones adaptadas al concepto que se está explorando

#### MI PROGRESO
- Solo datos reales: lecciones completadas, ejercicios resueltos, tiempo total
- Sin rachas, insignias, comparaciones sociales
- Exportación de sesión (JSON) para portafolio/docente

### 2.2 Niveles y secuencia pedagógica

```
NIVEL 0 — Primer contacto (1 lección)
├── 0.1  Qué es un programa · Python · Primera instrucción: print()

NIVEL 1 — Variables y datos (2 lecciones)
├── 1.1  Qué es una variable · Cajas de memoria · Números y texto
├── 1.2  Tipos de datos · Modificar valores · Nombres válidos

NIVEL 2 — Operaciones (2 lecciones)
├── 2.1  Aritmética básica con variables · Resultados
├── 2.2  Precedencia · Paréntesis · Operaciones compuestas

NIVEL 3 — Interacción (1 lección)
├── 3.1  input() · Recibir datos · Conversión (int, str) · Mostrar resultado

NIVEL 4 — Decisiones (2 lecciones)
├── 4.1  Comparaciones (==, !=, <, >, <=, >=) · True/False
├── 4.2  if / else / elif · Diagramas de decisión · and / or / not

NIVEL 5 — Repeticiones (3 lecciones)
├── 5.1  Qué es un ciclo · for + range() · Iteraciones visibles
├── 5.2  range(inicio, fin, paso) · while · Condición de parada
├── 5.3  Ciclos anidados · break / continue (opcional)

NIVEL 6 — Acumuladores y listas (3 lecciones)
├── 6.1  Patrón acumulador · total = total + valor · Gráfica de evolución
├── 6.2  Listas · Índices · Recorrido con for · Modificación
├── 6.3  Acumulador sobre lista · Operaciones comunes (sum, max, len)

NIVEL 7 — Funciones (2 lecciones)
├── 7.1  Qué es una función · Parámetros · Argumentos · return
├── 7.2  Ámbito local · Reutilización · Composición de funciones

NIVEL 8 — Integración (2 lecciones + proyectos)
├── 8.1  Resolver problemas combinando conceptos
├── 8.2  Mini-proyecto guiado · Experimentación libre
```

**Principios de secuenciación:**
- Un concepto principal por lección
- Prerrequisitos explícitos (ej. Nivel 4 requiere Nivel 1–3)
- Los 4 patrones PACT originales se distribuyen: RANGE→N5, ACUMULADORES→N6, CONDICIONALES→N4, FUNCIONES→N7
- Ejercicios PACT existentes se mapean a lecciones correspondientes

### 2.3 Estructura de una lección (plantilla universal)

```
┌────────────────────────────────────────────────────────────────┐
│ LECCIÓN N.M — Título descriptivo                               │
├────────────────────────────────────────────────────────────────┤
│ 1. DESCUBRE (30–60 seg)                                        │
│    • Idea central en lenguaje natural                          │
│    • Analogía cotidiana                                        │
│    • "Vamos a ver qué ocurre cuando..."                        │
├────────────────────────────────────────────────────────────────┤
│ 2. OBSERVA (código + visualización)                            │
│    • Código resaltado línea a línea                            │
│    • Visualización del concepto (memoria, flujo, gráfico)      │
│    • Señalamiento visual: "Esta línea hace X"                  │
├────────────────────────────────────────────────────────────────┤
│ 3. PREDECE (predicción guiada)                                 │
│    • Pregunta concreta: "¿Qué crees que aparecerá?"           │
│    • Opciones: valor(es) / "Todavía no lo sé" (válida)        │
│    • Sin penalizar la incertidumbre                            │
├────────────────────────────────────────────────────────────────┤
│ 4. EJECUTA (animación paso a paso)                             │
│    • Ejecución real en Pyodide                                 │
│    • Visualización sincronizada: variables, flujo, salida      │
│    • Control: ▶️ Continuar ⏸️ Pausa ⏮️ Paso atrás ⏭️ Paso adelante│
├────────────────────────────────────────────────────────────────┤
│ 5. COMPRENDE (explicación conectada a lo observado)           │
│    • "Python hizo esto porque..."                              │
│    • Relación código ↔ visualización ↔ resultado               │
│    • Nombre técnico introducido *después* de la experiencia   │
├────────────────────────────────────────────────────────────────┤
│ 6. EXPERIMENTA (modificación guiada)                           │
│    • Cambia un valor → Ejecuta → Observa                       │
│    • Sugerencias: "Prueba cambiar X a Y"                      │
│    • Sin romper: validación suave                              │
├────────────────────────────────────────────────────────────────┤
│ 7. COMPRUEBA (ejercicio de verificación)                       │
│    • Una tarea concreta usando lo aprendido                    │
│    • Retroalimentación inmediata (visual, no solo texto)       │
│    • Desbloquea siguiente lección                              │
└────────────────────────────────────────────────────────────────┘
```

### 2.4 Integración de PACT (invisible para el principiante)

| Etapa PACT | Nombre visible en lección | Momento |
|------------|---------------------------|---------|
| **Predicción** | "¿Qué crees que pasará?" | Paso 3 |
| **Análisis** | "Mira cómo funciona" | Paso 4–5 |
| **Contraste** | "Compara tu idea con el resultado" | Paso 5 |
| **Transferencia** | "Ahora inténtalo tú" | Paso 6–7 |

- El estudiante **nunca ve** los términos "Predicción", "Análisis", "Contraste", "Transferencia" en las primeras lecciones
- Se introducen progresivamente como "etiquetas opcionales" en Nivel 4+
- El motor PACT existente gestiona el estado de sesión internamente

---

## 3. MAPA DE VISUALIZACIONES

### 3.1 Tabla maestra de visualizaciones por concepto

| Concepto | Ejemplo de código | Representación visual | Interacción | Datos requeridos (disponibles ✓ / faltantes ✗) |
|----------|-------------------|----------------------|-------------|------------------------------------------------|
| **print** | `print("Hola")` `print(x)` | **Consola animada**: burbuja de salida aparece junto a la línea ejecutada; flecha código→salida | Click en línea → resalta salida correspondiente | ✓ `output`, ✓ `line`, ✓ `snapshots` |
| **Variables** | `edad = 16`<br>`nombre = "Mateo"`<br>`edad = 17` | **Mapa de memoria**: cajas con nombre + valor; cambio = animación (valor anterior tachado → nuevo); tipo indicado por color/icono | Hover → detalle; slider temporal → ver historia | ✓ `before/after` por variable, ✓ `line`, ✗ historial completo por variable (calculable) |
| **Operaciones** | `total = 5 + 3`<br>`x = y * 2` | **Calculadora visual**: operandos → operador → resultado; árbol de expresión opcional | Click operador → explica precedencia; cambia operandos → recalcula | ✓ `before/after`, ✗ árbol AST (requiere parsing) |
| **Condiciones** | `if edad >= 18:`<br>`  print("Mayor")`<br>`else:`<br>`  print("Menor")` | **Diagrama de decisión animado**: diamante con condición → rama T/F iluminada → código de la rama | Click condición → evalúa paso a paso; "¿Qué pasaría si...?" → simula | ✓ `condition` (expression, result, branch, branchLine), ✓ `line` |
| **Ciclos (for/range)** | `for n in range(1,4):`<br>`  print(n)` | **Línea de tiempo de iteraciones**: tarjetas 1,2,3 con variable de ciclo + cuerpo; indicador "vuelta actual"; progreso circular | ▶️ Animación auto; ⏮️/⏭️ paso a paso; click iteración → salta | ✓ `iteration` por snapshot, ✓ `line`, ✓ `before/after` |
| **Acumuladores** | `total = 0`<br>`for n in 1..3:`<br>`  total += n` | **Gráfica de evolución** (línea/barra): eje X = iteración, Y = valor acumulador; puntos animados; tabla lateral | Hover punto → detalle iteración; slider → compara valores; "Predice siguiente" | ✓ `iteration`, ✓ variable `total` en `before/after`, ✗ serie temporal precalculada (construible) |
| **Listas** | `nums = [10,20,30]`<br>`nums[1] = 99` | **Estructura visual**: casillas indexadas [0][1][2] con valores; flechas para `append`, `pop`, asignación por índice | Click índice → valor; drag-drop para reordenar (futuro); animación mutación | ✓ `before/after` (listas como arrays), ✗ distinción mutación vs reasignación (requiere análisis AST) |
| **Funciones** | `def doble(x):`<br>`  return x*2`<br>`r = doble(5)` | **Flujo ENTRADA→PROCESO→SALIDA**: caja "llamada" → flecha → caja "función" (parámetros, cuerpo, return) → flecha → variable receptora | Step into/over; hover parámetro → valor; "¿Qué pasa si cambio argumento?" | ✓ `call` (depth, callId, function), ✓ `returnValue`, ✓ `globals`, ✓ `before/after` en marco función |

### 3.2 Sistema de visualizaciones sincronizadas (ExecutionVisualizer)

Durante la ejecución, la interfaz adapta qué visualizaciones muestra según el **concepto principal de la lección**:

```
┌─────────────────────────────────────────────────────────────────┐
│  LECCIÓN: Variables (Nivel 1.1)                                 │
├──────────────────────┬──────────────────────────────────────────┤
│  CÓDIGO (CodeWindow) │  MAPA DE MEMORIA (VariableMemoryView)    │
│  1  edad = 16        │  ┌─────────┐  ┌─────────┐               │
│  2  nombre = "Ana"   │  │ edad    │  │ nombre  │  ← destaca    │
│  3  edad = 17  ◄──   │  │  16     │  │ "Ana"   │    línea 3   │
│                      │  └─────────┘  └─────────┘               │
│  [▶️ Ejecutar]       │  [▶️][⏸️][⏮️][⏭️] Slider temporal        │
└──────────────────────┴──────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  LECCIÓN: Ciclos for (Nivel 5.1)                                │
├──────────────────────┬──────────────────────────────────────────┤
│  CÓDIGO              │  LÍNEA DE TIEMPO (LoopTimelineView)      │
│  1 for n in range(3):│  ┌───┐ ┌───┐ ┌───┐                      │
│  2   print(n)   ◄──  │  │ 1 │ │ 2 │ │ 3 │  ← iteración actual  │
│                      │  │ n=0│ │n=1│ │n=2│                      │
│                      │  └───┘ └───┘ └───┘                      │
│  [▶️ Auto][⏮️][⏭️]   │  [▶️ Animación][Slider iteraciones]      │
└──────────────────────┴──────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────┐
│  LECCIÓN: Acumuladores (Nivel 6.1)                              │
├──────────────────────┬──────────────────────────────────────────┤
│  CÓDIGO              │  GRÁFICA EVOLUCIÓN (AccumulatorChart)    │
│  1 total = 0         │  6 ┤           ●                         │
│  2 for n in 1..3:    │  5 ┤         ●                           │
│  3   total += n  ◄── │  4 ┤       ●                             │
│  4 print(total)      │  3 ┤     ●                               │
│                      │  2 ┤   ●                                 │
│                      │  1 ┤ ●                                   │
│                      │  0 └─────────────────                     │
│                      │     1   2   3  (iteración)               │
│                      │  [Tabla iteraciones] [Slider]            │
└──────────────────────┴──────────────────────────────────────────┘
```

### 3.3 Limitaciones de datos reales y alternativas seguras

| Visualización | Datos requeridos | Estado | Alternativa si no disponible |
|---------------|------------------|--------|------------------------------|
| Mapa de memoria histórico | Historial completo por variable | ✗ Parcial (solo before/after por paso) | **Calcular en cliente**: agrupar snapshots por variable → serie temporal |
| Gráfica acumulador | Serie (iteración, valor) | ✗ No precalculada | **Construir en cliente** desde snapshots con `iteration` + variable objetivo |
| Árbol de expresión | AST de la línea actual | ✗ No expuesto por tracer | **Simplificación**: mostrar operando/operador/resultado sin árbol |
| Mutación vs reasignación lista | Diferenciar `lst[0]=x` vs `lst=nueva` | ✗ No distinguible en tracer | **Heurística**: si `id(lista)` cambia → reasignación; si no → mutación (requiere tracer) |
| Step into función | Pausa en primera línea de función | ✓ Disponible (`call` event, `depth`) | Ya implementable con controles actuales |

**Decisión clave**: Nunca simular datos. Si una visualización no puede construirse con datos reales del motor, se documenta la limitación y se usa una **representación conceptual ilustrativa** (etiquetada como "ilustración", no "ejecución real").

---

## 4. DISEÑO DETALLADO — LECCIÓN 0.1: "Tu primer programa"

### 4.1 Objetivo
Enseñar que Python puede mostrar mensajes en pantalla, sin asumir conocimiento de: función, argumento, string, sintaxis, consola.

### 4.2 Pantalla completa (Desktop ≥ 1024px)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ TRAZA                    APRENDER  EXPERIMENTAR  MI PROGRESO    [≡]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  LECCIÓN 0.1 — Tu primer programa                                   │   │
│   │  ─────────────────────────────────────────────────────────────────  │   │
│   │                                                                     │   │
│   │  ┌─ DESCUBRE ──────────────────────────────────────────────────┐   │   │
│   │  │  Python puede mostrar mensajes en pantalla.                 │   │   │
│   │  │  Vamos a pedirle que diga hola.                             │   │   │
│   │  │                                                             │   │   │
│   │  │  [Ilustración: persona hablando con computadora]            │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ OBSERVA ──────────────────────────────────────────────────┐   │   │
│   │  │  Código:                                                    │   │   │
│   │  │  ┌─────────────────────────────────────────────────────┐  │   │   │
│   │  │  │ programa.py                    ● 1  print("Hola")   │  │   │
│   │  │  │ ─────────────────────────────────────────────────────│  │   │
│   │  │  │  1  print("Hola mundo")        ◄── Esta línea       │  │   │
│   │  │  └─────────────────────────────────────────────────────┘  │   │   │
│   │  │                                                             │   │   │
│   │  │  💡 print() es una instrucción que muestra texto.         │   │   │
│   │  │     El texto va entre comillas.                            │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ PREDECE ──────────────────────────────────────────────────┐   │   │
│   │  │  ¿Qué crees que aparecerá en pantalla?                     │   │   │
│   │  │                                                             │   │   │
│   │  │  ○  Hola mundo                                             │   │   │
│   │  │  ○  print("Hola mundo")                                    │   │   │
│   │  │  ○  (nada)                                                 │   │   │
│   │  │  ◉  Todavía no lo sé      ← opción válida, sin penalizar   │   │   │
│   │  │                                                             │   │   │
│   │  │  [Guardar mi predicción]                                   │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ EJECUTA ──────────────────────────────────────────────────┐   │   │
│   │  │  [▶️ Ejecutar programa]          Estado: Listo             │   │   │
│   │  │                                                             │   │   │
│   │  │  ┌─ CONSOLA ─────────────────────────────────────────┐    │   │   │
│   │  │  │  ▸ Hola mundo                                      │    │   │   │
│   │  │  └────────────────────────────────────────────────────┘    │   │   │
│   │  │                                                             │   │   │
│   │  │  🎬 Animación: línea 1 se ilumina → burbuja "Hola mundo"  │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ COMPRENDE ────────────────────────────────────────────────┐   │   │
│   │  │  Python leyó la instrucción print("Hola mundo"):           │   │   │
│   │  │                                                             │   │   │
│   │  │  1. Vio print → sabe que debe mostrar algo                 │   │   │
│   │  │  2. Vio "Hola mundo" entre comillas → ese es el mensaje    │   │   │
│   │  │  3. Mostró el mensaje en la consola (sin comillas)         │   │   │
│   │  │                                                             │   │   │
│   │  │  💡 Las comillas le dicen a Python: "esto es texto,        │   │   │
│   │  │     no una orden". Se llaman **cadenas de texto**.         │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ EXPERIMENTA ──────────────────────────────────────────────┐   │   │
│   │  │  Cambia el mensaje y ejecuta de nuevo:                     │   │   │
│   │  │                                                             │   │   │
│   │  │  ┌─────────────────────────────────────────────────────┐  │   │   │
│   │  │  │  1  print("¡Hola, soy [TU NOMBRE]!")   [▶️ Ejecutar] │  │   │   │
│   │  │  └─────────────────────────────────────────────────────┘  │   │   │
│   │  │                                                             │   │   │
│   │  │  💡 Prueba: print(123) · print() · print("Hola" "mundo")  │   │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  ┌─ COMPRUEBA ────────────────────────────────────────────────┐   │   │
│   │  │  Escribe un programa que muestre tu nombre y tu edad:      │   │   │
│   │  │                                                             │   │   │
│   │  │  ┌─────────────────────────────────────────────────────┐  │   │   │
│   │  │  │  1  print("Mi nombre es ___")                       │  │   │   │
│   │  │  │  2  print("Mi edad es ___")                         │  │   │   │
│   │  │  └─────────────────────────────────────────────────────┘  │   │   │
│   │  │                                                             │   │   │
│   │  │  [Verificar mi respuesta]  →  ✓ ¡Correcto! / Intenta de nuevo │   │
│   │  └─────────────────────────────────────────────────────────────┘   │   │
│   │                                                                     │   │
│   │  [Siguiente lección: Variables — Guardar información]  →           │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Comportamiento responsive (Móvil ≤ 760px)

- **Apilado vertical**: Código arriba, visualización abajo
- **CodeWindow**: ancho completo, fuente 0.85rem, scroll horizontal si needed
- **Controles**: botones apilados, ancho completo
- **Consola**: altura fija 80px, scroll interno
- **Navegación lección**: pestañas colapsables (Descubre / Observa / Predece / Ejecuta / Comprende / Experimenta / Comprueba) — solo una visible a la vez

### 4.4 Estados y transiciones

| Estado | Qué muestra | Transición |
|--------|-------------|------------|
| **Inicial** | Descubre + Observa | Usuario lee → click "Continuar" o scroll |
| **Predicción** | Formulario de predicción | Envía → guarda inmutable → muestra Ejecuta |
| **Ejecutando** | Spinner + "Ejecutando en Python…" | Resultado → muestra Consola + Comprende |
| **Ejecutado** | Consola + Comprende + Experimenta | Usuario modifica código → vuelve a Ejecutando |
| **Comprobado** | Ejercicio + feedback | Éxito → desbloquea siguiente lección |

---

## 5. ARQUITECTURA DE COMPONENTES REUTILIZABLES

### 5.1 Jerarquía de componentes (nueva)

```
src/
├── components/
│   ├── core/                    # Componentes base reutilizables
│   │   ├── CodeWindow.vue       # Existente → añadir modo "guided"
│   │   ├── VariableMemoryView.vue    # NUEVO: mapa de memoria visual
│   │   ├── LoopTimelineView.vue      # NUEVO: línea de tiempo iteraciones
│   │   ├── DecisionDiagram.vue       # NUEVO: diagrama if/else animado
│   │   ├── AccumulatorChart.vue      # NUEVO: gráfica evolución acumulador
│   │   ├── FunctionFlowView.vue      # NUEVO: entrada→proceso→salida
│   │   ├── ListStructureView.vue     # NUEVO: casillas indexadas
│   │   ├── ConsoleView.vue           # NUEVO: consola animada
│   │   ├── ExecutionControls.vue     # NUEVO: ▶️ ⏸️ ⏮️ ⏭️ slider
│   │   ├── PredictionForm.vue        # Existente → simplificar
│   │   ├── LessonStep.vue            # NUEVO: contenedor paso (Descubre/Observa/...)
│   │   ├── ConceptBadge.vue          # NUEVO: etiqueta "Cadena de texto", "Variable", etc.
│   │   └── GuidedHint.vue            # NUEVO: burbuja explicativa contextual
│   │
│   ├── lesson/                  # Componentes de lección completa
│   │   ├── LessonPlayer.vue          # NUEVO: orquesta pasos 1–7
│   │   ├── LessonNavigator.vue       # NUEVO: progreso lección, navegación
│   │   └── LessonExercise.vue        # NUEVO: ejercicio de comprobación
│   │
│   ├── layout/                  # Layouts de pantalla
│   │   ├── LearnLayout.vue           # NUEVO: APRENDER (mapa ruta + lección)
│   │   ├── ExperimentLayout.vue      # NUEVO: EXPERIMENTAR (editor + viz)
│   │   └── ProgressLayout.vue        # Existente → simplificar
│   │
│   ├── shared/                  # Componentes transversales
│   │   ├── PatternIllustration.vue   # Existente → evolucionar a interactivo
│   │   ├── PACTProgress.vue          # Existente → versión "natural language"
│   │   ├── MethodDiagram.vue         # Existente
│   │   └── CompletionSummary.vue     # Existente
│   │
│   └── legacy/                  # Componentes PACT 0.8 (mantener para compat)
│       ├── AnalysisSummary.vue
│       ├── DiagnosticPanel.vue
│       ├── TransferStage.vue
│       └── TraceTable.vue
```

### 5.2 Componentes clave — Especificación

#### VariableMemoryView.vue
```typescript
// Props
interface VariableMemoryViewProps {
  snapshots: TraceSnapshot[];        // Datos de ejecución
  currentStep: number;               // Paso actual (0-based)
  targetVariables?: string[];        // Variables a destacar (opcional)
  mode: 'auto' | 'guided' | 'free';  // Auto: muestra vars del paso actual
}

// Emits
interface VariableMemoryViewEmits {
  'variable-change': [name: string, before: TraceValue, after: TraceValue];
  'step-change': [step: number];
}

// Comportamiento
// - Renderiza cajas: [nombre] [valor] [tipo-icono]
// - Animación: valor anterior tachado → nuevo valor (300ms)
// - Highlight: variable que cambia en paso actual
// - Tooltip: historial completo de la variable (calculado en cliente)
// - Modo guided: solo variables relevantes a la lección
```

#### LoopTimelineView.vue
```typescript
interface LoopTimelineViewProps {
  snapshots: TraceSnapshot[];
  currentStep: number;
  loopVariable: string;              // ej. "numero", "pagina"
  iterations: number[];              // [1, 2, 3, 4]
  mode: 'auto' | 'guided' | 'free';
}

// Emits: 'iteration-select', 'play-pause', 'step-back', 'step-forward'

// Comportamiento
// - Tarjetas horizontales: una por iteración
// - Cada tarjeta: número iteración + valor variable ciclo + mini-código cuerpo
// - Indicador visual "vuelta actual" (pulsante)
// - Controles: ▶️ Auto (500ms/iteración) ⏸️ ⏮️ ⏭️
// - Click tarjeta → salta a esa iteración en CodeWindow + TraceTable
```

#### AccumulatorChart.vue
```typescript
interface AccumulatorChartProps {
  snapshots: TraceSnapshot[];
  accumulatorVar: string;            // ej. "total", "ahorro"
  currentStep: number;
  showTable: boolean;
  mode: 'line' | 'bar';
}

// Comportamiento
// - Extrae serie temporal: para cada snapshot con iteration > 0, toma accumulatorVar
// - Gráfica SVG/Canvas simple (sin librerías externas)
// - Puntos animados al aparecer
// - Tabla lateral: Iteración | Valor antes | Cambio | Valor después
// - Hover punto → tooltip con detalle
// - Slider temporal sincronizado con ExecutionControls
```

#### DecisionDiagram.vue
```typescript
interface DecisionDiagramProps {
  condition: TraceCondition | null;  // Del snapshot actual
  codeLines: { then: number[]; else: number[] }; // Rangos de líneas
  currentLine: number;
  mode: 'auto' | 'guided';
}

// Comportamiento
// - Diamante con condición (expresión)
// - Dos ramas: TRUE (verde) / FALSE (rojo)
// - Rama tomada: iluminada + flecha animada
// - Código de la rama ejecutada: highlight en CodeWindow
// - "¿Qué pasaría si...?" → toggle simula rama opuesta (solo visual)
```

#### ExecutionControls.vue
```typescript
interface ExecutionControlsProps {
  totalSteps: number;
  currentStep: number;
  isPlaying: boolean;
  speed: number;              // ms por paso (default 500)
  canStepBack: boolean;
  canStepForward: boolean;
}

// Emits: 'play', 'pause', 'step-back', 'step-forward', 'jump-to', 'speed-change'

// Comportamiento
// - Botones: ⏮️ ⏸️/▶️ ⏭️ + slider + selector velocidad (0.5x, 1x, 2x)
// - Auto-play avanza pasos con requestAnimationFrame
// - Keyboard: ← → para step, espacio para play/pause
// - Accesible: ARIA labels, focus visible
```

#### LessonPlayer.vue (Orquestador principal)
```typescript
interface LessonPlayerProps {
  lessonId: string;              // ej. "0.1", "1.1", "4.2"
  lessonData: LessonDefinition;  // Definición completa (ver abajo)
}

// Estado interno
// - currentPhase: 'discover' | 'observe' | 'predict' | 'execute' | 'understand' | 'experiment' | 'check'
// - predictionSubmitted: boolean
// - executionResult: ExecutionResult | null
// - experimentCode: string (código editable en fase experiment)
// - checkPassed: boolean

// Comportamiento
// - Renderiza fase actual + navegación lateral (pasos 1–7)
// - Persiste predicción inmutable (localStorage + motor PACT)
// - Coordina CodeWindow + Visualización + ExecutionControls + ConsoleView
// - Valida ejercicio de comprobación (puede usar motor PACT para microtest)
// - Emite 'lesson-complete' al pasar comprobación
```

### 5.3 Definición de lección (data-driven)

```typescript
// src/content/lessons/index.ts
export interface LessonDefinition {
  id: string;                    // "0.1", "1.1", "4.2"
  level: number;                 // 0-8
  order: number;                 // Orden dentro del nivel
  title: string;                 // "Tu primer programa"
  concept: string;               // "print — Mostrar mensajes"
  prerequisites: string[];       // ["0.1"] (IDs de lecciones requeridas)
  
  // Contenido por fase
  discover: {
    idea: string;                // "Python puede mostrar mensajes en pantalla"
    analogy: string;             // "Como cuando le dices a alguien que diga algo"
    illustration?: string;       // Componente ilustración opcional
  };
  observe: {
    code: string;                // Código completo
    focusLines: number[];        // Líneas a destacar initially
    annotations: CodeAnnotation[]; // Explicaciones por línea
  };
  predict: {
    question: string;            // "¿Qué crees que aparecerá?"
    options: PredictionOption[]; // Incluye "Todavía no lo sé"
    allowCustom: boolean;
  };
  execute: {
    visualization: 'console' | 'memory' | 'timeline' | 'chart' | 'decision' | 'function';
    visualizationConfig: Record<string, any>;
    autoPlay: boolean;
  };
  understand: {
    explanation: string;         // Conectada a lo observado
    technicalTerms: TermIntro[]; // Términos introducidos AHORA
  };
  experiment: {
    suggestions: ExperimentSuggestion[]; // "Cambia X a Y"
    editableLines: number[];     // Qué líneas puede modificar
    constraints?: CodeConstraints; // Validación suave
  };
  check: {
    task: string;                // "Escribe un programa que muestre tu nombre y edad"
    starterCode: string;         // Código base con huecos
    validation: 'output-contains' | 'output-exact' | 'pattern' | 'custom';
    validationConfig: Record<string, any>;
    successMessage: string;
    hint?: string;
  };
}

interface CodeAnnotation {
  line: number;
  text: string;
  type: 'info' | 'key-concept' | 'warning';
}

interface PredictionOption {
  label: string;
  value: string;
  isUncertain: boolean;  // true para "Todavía no lo sé"
}

interface TermIntro {
  term: string;            // "cadena de texto", "variable", "función"
  definition: string;      // Explicación sencilla
  example: string;         // Ejemplo visual
}

interface ExperimentSuggestion {
  description: string;
  codeChange: { line: number; newText: string };
  expectedObservation: string;
}
```

---

## 6. ROADMAP DE IMPLEMENTACIÓN

### Fase 1 — Simplificación de la experiencia de entrada (Semanas 1–2)

**Objetivo**: Nueva pantalla de entrada que lleve a Lección 0.1 en < 10 segundos.

| Archivos implicados | Cambios |
|---------------------|---------|
| `App.vue` | Nueva navegación: `screen = 'learn' | 'experiment' | 'progress'`; eliminar `home`, `learning`, `method` como pantallas principales |
| `src/views/LearnView.vue` (NUEVO) | Mapa de ruta + player de lección |
| `src/components/layout/LearnLayout.vue` (NUEVO) | Layout APRENDER |
| `src/components/lesson/LessonPlayer.vue` (NUEVO) | Orquestador fases 1–7 |
| `src/content/lessons/0.1.ts` (NUEVO) | Definición lección 0.1 |
| `src/styles.css` | Estilos para nuevo layout, componentes lección |
| `src/main.ts` | Registro de componentes globales si needed |

**Componentes reutilizables**: `CodeWindow` (existente), `ConsoleView` (nuevo simple), `PredictionForm` (simplificado)

**Criterios de aceptación**:
- Usuario nuevo abre TRAZA → ve "Aprende Python desde cero" → click → Lección 0.1
- Completa lección 0.1 en < 5 min sin ayuda
- Entiende: `print` muestra texto, comillas = texto, consola = resultado

**Riesgos**: Romper navegación existente → mantener rutas legacy accesibles via query param `?legacy=1`

---

### Fase 2 — Sistema reutilizable de visualizaciones (Semanas 3–5)

**Objetivo**: Componentes visuales conectados a datos reales de ejecución, configurables por lección.

| Componente | Archivos | Datos motor |
|------------|----------|-------------|
| `VariableMemoryView.vue` | `src/components/core/VariableMemoryView.vue` + estilos | `snapshots[n].before/after` |
| `LoopTimelineView.vue` | `src/components/core/LoopTimelineView.vue` | `snapshots[n].iteration` + variable ciclo |
| `AccumulatorChart.vue` | `src/components/core/AccumulatorChart.vue` | Serie construida en cliente |
| `DecisionDiagram.vue` | `src/components/core/DecisionDiagram.vue` | `snapshot.condition` |
| `FunctionFlowView.vue` | `src/components/core/FunctionFlowView.vue` | `call` + `return` events |
| `ExecutionControls.vue` | `src/components/core/ExecutionControls.vue` | `snapshots.length` |
| `ConsoleView.vue` | `src/components/core/ConsoleView.vue` | `output` + `snapshots` |

**Integración**: `LessonPlayer` recibe `visualization` config y monta componente correspondiente.

**Pruebas**: Unitarias por componente (props → render), E2E: lección 1.1 (variables) + 5.1 (ciclos) + 6.1 (acumuladores)

**Criterios de aceptación**:
- Cada visualización se construye **solo** con datos de `ExecutionResult`
- Animaciones suaves (60fps) en desktop y móvil
- Sin librerías de gráficas externas (SVG/Canvas nativo)

**Riesgos**: Rendimiento en móviles con muchos snapshots → paginación/virtualización en `TraceTable`, limitar visualizaciones a últimos 50 pasos

---

### Fase 3 — Lecciones Nivel 1: Variables y operaciones (Semanas 6–8)

| Lección | Concepto | Visualización principal | Ejercicio PACT mapeado |
|---------|----------|------------------------|------------------------|
| 1.1 | Variable = caja memoria | `VariableMemoryView` | — (nueva) |
| 1.2 | Tipos: número, texto, boolean | `VariableMemoryView` + badges tipo | — |
| 2.1 | Operaciones aritméticas | `VariableMemoryView` + calculadora visual | — |
| 2.2 | Precedencia, paréntesis | Árbol expresión simplificado | — |

**Archivos nuevos**: `src/content/lessons/1.1.ts` a `2.2.ts`, componentes `TypeBadge.vue`, `ExpressionTree.vue` (simple)

**Criterios**: Estudiante puede predecir resultado de `x = 5 + 3 * 2` y explicar por qué es 11

---

### Fase 4 — Lecciones Nivel 3–4: Interacción y Decisiones (Semanas 9–11)

| Lección | Concepto | Visualización | Ejercicio PACT |
|---------|----------|---------------|----------------|
| 3.1 | `input()` → conversión | `VariableMemoryView` (entrada → variable) | — |
| 4.1 | Comparaciones → True/False | `DecisionDiagram` (sin rama, solo evaluación) | — |
| 4.2 | `if/else/elif` + `and/or/not` | `DecisionDiagram` completo | `condicionales-principal` |

**Adaptación PACT**: `condicionales-principal` y `transferencia` se convierten en ejercicios de comprobación (check) de lecciones 4.1 y 4.2

---

### Fase 5 — Lecciones Nivel 5: Repeticiones (Semanas 12–14)

| Lección | Concepto | Visualización | Ejercicio PACT |
|---------|----------|---------------|----------------|
| 5.1 | `for` + `range` básico | `LoopTimelineView` | `range-principal` |
| 5.2 | `range(inicio, fin, paso)` + `while` | `LoopTimelineView` + controles while | `range-transferencia` |
| 5.3 | Ciclos anidados (opcional) | `LoopTimelineView` doble | — |

**Clave**: `LoopTimelineView` debe mostrar variable de ciclo + cuerpo por iteración

---

### Fase 6 — Lecciones Nivel 6: Acumuladores y Listas (Semanas 15–17)

| Lección | Concepto | Visualización | Ejercicio PACT |
|---------|----------|---------------|----------------|
| 6.1 | Patrón acumulador | `AccumulatorChart` + `VariableMemoryView` | `suma-1-3` (main ACUMULADORES) |
| 6.2 | Listas + índices + recorrido | `ListStructureView` + `LoopTimelineView` | — |
| 6.3 | Acumulador sobre lista | `AccumulatorChart` (datos de lista) | `acumuladores-transferencia` |

---

### Fase 7 — Lecciones Nivel 7: Funciones (Semanas 18–19)

| Lección | Concepto | Visualización | Ejercicio PACT |
|---------|----------|---------------|----------------|
| 7.1 | `def`, parámetros, `return` | `FunctionFlowView` | `funciones-principal` |
| 7.2 | Ámbito local, composición | `FunctionFlowView` + `VariableMemoryView` (globales vs locales) | `funciones-transferencia` |

---

### Fase 8 — Integración progresiva del laboratorio EXPERIMENTAR (Semanas 20–21)

**Objetivo**: Espacio "Experimentar" usable desde lección 0.1, evoluciona con el estudiante.

| Característica | Implementación |
|----------------|----------------|
| Editor libre + visualizaciones | `ExperimentLayout.vue` con `CodeWindow` + selector visualización |
| Visualización auto-seleccionada | Detecta constructs en código (AST simple) → sugiere vista |
| Historial de experimentos | localStorage: últimos 20 códigos + capturas visualización |
| Compartir / Exportar | Copiar enlace con código + estado visualización (URL hash) |

---

### Fase 9 — Integración de PACT con lenguaje natural (Semanas 22–23)

| Cambio | Detalle |
|--------|---------|
| Nombres de etapas | "Predicción" → "¿Qué crees que pasará?" / "Análisis" → "Mira cómo funciona" / "Contraste" → "Compara tu idea" / "Transferencia" → "Ahora inténtalo tú" |
| `PACTProgress.vue` | Nueva versión `PACTProgressNatural.vue` con labels naturales |
| `MethodDiagram.vue` | Tooltips con ambos nombres (técnico + natural) |
| Motor PACT | Sin cambios — solo capa de presentación |

---

### Fase 10 — Progreso, Accesibilidad, Responsive, Validación (Semanas 24–25)

| Área | Acciones |
|------|----------|
| **Progreso** | `ProgressLayout` simplificado: solo lecciones completadas + ejercicios resueltos + tiempo |
| **Accesibilidad** | Audit WCAG 2.1 AA: contraste, foco, ARIA, keyboard, screen reader (leer visualizaciones) |
| **Responsive** | Test en 320px, 768px, 1024px, 1440px; touch targets ≥ 44px; no horizontal scroll |
| **Validación pedagógica** | Test con 5 usuarios novatos: completan lección 0.1–1.1 sin ayuda; comprenden variable/ciclo |
| **Performance** | Lighthouse ≥ 90; bundle < 200KB gzipped; Pyodide load < 3s en 4G |

---

## 7. MATRIZ DE PRESERVACIÓN

| Componente / Archivo | Acción | Justificación |
|----------------------|--------|---------------|
| **Motor ejecución** (`src/engine/**`, `src/python/**`, `public/pyodide/**`) | **CONSERVAR INTACTO** | Zona protegida; datos ricos y fiables |
| **Dominio PACT** (`src/domain/pact/**`, `src/domain/diagnosis/**`) | **CONSERVAR MOTOR** / **ADAPTAR PRESENTACIÓN** | Lógica de sesiones válida; solo UI cambia |
| **TraceTable.vue** | **CONSERVAR** como vista técnica avanzada | Útil para "Experimentar" modo libre y depuración |
| **CodeWindow.vue** | **AMPLIAR** con modo `guided` | Base sólida; añadir annotations, focusLines |
| **PatternIllustration.vue** | **EVOLUCIONAR** a interactivo + datos reales | SVGs estáticos → componentes reactivos a snapshots |
| **AnalysisSummary.vue** | **SIMPLIFICAR** → dividir en componentes atómicos | Demasiado denso para novato; útil en "Experimentar" |
| **DiagnosticPanel.vue** | **MANTENER** para modo legacy / contraste avanzado | Parte de PACT original; no eliminar |
| **TransferStage.vue** | **MANTENER** para modo legacy | Lo mismo |
| **PACTProgress.vue** | **CREAR VERSION NATURAL** (`PACTProgressNatural.vue`) | Coexistir: legacy usa técnico, nuevo usa natural |
| **MethodDiagram.vue** | **CONSERVAR** + tooltips duales | Valor educativo para docentes/avanzados |
| **VariableInspector.vue** | **INTEGRAR** en `VariableMemoryView` | Funcionalidad duplicada |
| **PatternGlyph.vue** | **CONSERVAR** | Identidad visual de patrones |
| **CompletionSummary.vue** | **CONSERVAR** | Resumen de sesión válido |
| **PythonConsole.vue** | **REEMPLAZAR** por `ConsoleView.vue` (animado) | Actual es estático; nuevo anima salida |
| **App.vue** | **REESCRIBIR NAVEGACIÓN** (3 espacios) | Estructura antigua no sirve para novato |
| **styles.css** | **EVOLUCIONAR** (añadir variables, componentes) | Design system sólido; extender, no reemplazar |

---

## 8. RIESGOS Y LIMITACIONES

### 8.1 Riesgos pedagógicos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Sobrecarga cognitiva en lecciones tempranas | Alta | Alto | Testing temprano con novatos; métrica: tiempo para completar lección 0.1 |
| Terminología técnica filtra prematuramente | Media | Medio | Revisión de todo copy por no-programador; lista de términos prohibidos por nivel |
| Analogías confunden más que aclaran | Media | Medio | Validar analogías con usuarios; ofrecer "Saltaré la analogía" |
| Estudiante salta fases (Descubre→Ejecuta directo) | Alta | Bajo | Diseño permite saltar; fase "Comprende" siempre accesible después |

### 8.2 Riesgos técnicos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Pyodide load time en móviles lentos | Alta | Alto | Splash screen progresivo; cache Service Worker; fallback a ilustración estática |
| Memoria con trazas largas (>2000 snapshots) | Media | Medio | Límite ya existe en tracer (MAX_SNAPSHOTS=2000); visualizaciones usan ventana deslizante |
| Sincronización CodeWindow ↔ Visualización | Media | Alto | `ExecutionControls` como fuente única de verdad; eventos Vue tipados |
| Bundle size por nuevos componentes | Baja | Medio | Code-splitting por nivel; lazy-load visualizaciones pesadas (Chart, Timeline) |
| TypeScript strictness en nuevos componentes | Baja | Bajo | Config existente estricta; seguir patrones actuales |

### 8.3 Limitaciones de datos reales (no modificables en motor)

| Limitación | Consecuencia | Workaround |
|------------|--------------|------------|
| No hay AST de la línea actual en snapshots | No se puede mostrar árbol de expresión exacto | Parsing ligero en cliente (regex/tokenizer simple) para operadores básicos |
| No se distingue mutación vs reasignación de lista | `ListStructureView` no sabe si `lst[0]=x` o `lst=nueva` | Heurística: comparar `id` en tracer requeriría cambio en zona protegida → no hacer; mostrar ambas como "cambio" |
| No hay timestamps relativos entre snapshots | Animación velocidad fija, no real | `ExecutionControls.speed` configurable; default 500ms |
| Variables globales solo en marcos de función | Mapa memoria incompleto en módulo | Mostrar "Globales: (no disponible en módulo)" + enlace a docs |

---

## 9. VALIDACIÓN — CRITERIOS DE ACEPTACIÓN REALES

> **La comprensión del estudiante es criterio de aceptación, no solo que pasen los tests.**

### 9.1 Test de usabilidad con 5 principiantes (por fase)

| Fase | Tarea | Éxito = |
|------|-------|---------|
| 1 (Lección 0.1) | Abrir TRAZA → completar lección 0.1 | 5/5 completan en < 5 min; 4/5 explican qué hace `print` y por qué comillas |
| 2 (Variables 1.1) | Completar lección 1.1 | 5/5 predicen `edad = 16; edad = 17` → valor final 17; 4/5 dibujan caja memoria |
| 3 (Ciclos 5.1) | Completar lección 5.1 | 5/5 explican qué hace `range(1,4)`; 4/5 predicen 3 iteraciones |
| 4 (Acumuladores 6.1) | Completar lección 6.1 | 5/5 explican "total guarda lo anterior y suma"; 4/5 leen gráfica evolución |
| 5 (Funciones 7.1) | Completar lección 7.1 | 4/5 distinguen `return` vs `print`; 3/5 explican parámetro vs argumento |

### 9.2 Métricas cuantitativas (automatizadas)

| Métrica | Target | Herramienta |
|---------|--------|-------------|
| Time to Interactive (TTI) | < 3s en 4G | Lighthouse CI |
| Pyodide init + first run | < 4s | Performance API |
| Bundle size (gzipped) | < 200 KB | `vite build --report` |
| Test coverage (unit + E2E) | ≥ 80% | `vitest run --coverage` + Playwright |
| Accesibilidad (axe-core) | 0 violations AA | `playwright test --grep a11y` |
| Responsive (320/768/1024/1440) | Sin scroll horizontal | Visual regression (Chromatic o similar) |

### 9.3 Validación de datos reales vs visualizaciones

Para cada visualización nueva, test E2E que verifica:

```typescript
// Ejemplo: VariableMemoryView
test('muestra valor real de variable en paso actual', async () => {
  const result = await engine.run('suma-1-3'); // total=0; for n in 1..3: total+=n
  const view = mount(VariableMemoryView, { 
    props: { snapshots: result.snapshots, currentStep: 5 } 
  });
  // Paso 5 = después de iteración 2, total = 3
  expect(view.find('[data-var="total"]').text()).toContain('3');
  expect(view.find('[data-var="total"]').classes()).toContain('changed');
});
```

---

## 10. PRÓXIMOS PASOS INMEDIATOS

1. **Crear rama `traza-2.0-plan`** y commitear este plan como `PLAN_TRAZA_2_0.md`
2. **Configurar estructura de carpetas** para nuevos componentes (`core/`, `lesson/`, `layout/`, `content/lessons/`)
3. **Implementar Fase 1** (LearnLayout + LessonPlayer + Lección 0.1) — objetivo: demo jugable en 2 semanas
4. **Sesión de testing con 2–3 novatos** tras Fase 1 — ajustar antes de Fase 2
5. **Documentar decisiones** en `docs/ARQUITECTURA_2_0.md` conforme se implementa

---

## APÉNDICE: MAPEO DE EJERCICIOS PACT 0.8 → LECCIONES 2.0

| Ejercicio PACT | Patrón | Lección 2.0 objetivo | Uso en 2.0 |
|----------------|--------|----------------------|------------|
| `range-principal` | RANGE | 5.1 | Ejercicio check |
| `range-transferencia` | RANGE | 5.2 | Ejercicio check |
| `suma-1-3` | ACUMULADORES | 6.1 | Ejercicio check |
| `acumuladores-transferencia` | ACUMULADORES | 6.3 | Ejercicio check |
| `condicionales-principal` | CONDICIONALES | 4.2 | Ejercicio check |
| `condicionales-transferencia` | CONDICIONALES | 4.2 (extensión) | Ejercicio check opcional |
| `funciones-principal` | FUNCIONES | 7.1 | Ejercicio check |
| `funciones-transferencia` | FUNCIONES | 7.2 | Ejercicio check |

Los ejercicios legacy (`range-contrast-*`, `accumulator-contrast-*`, `accumulator-transfer-wallet`) se mantienen en lista blanca del motor pero **no se exponen** en la nueva ruta de aprendizaje.

---

*Fin del plan maestro TRAZA 2.0 — Listo para implementación faseada.*