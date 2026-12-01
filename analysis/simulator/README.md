# Simulador de estudiantes sintéticos

Herramienta de análisis **fuera del bundle** de TRAZA. Genera sesiones
sintéticas contra el banco diagnóstico real de la versión 0.8.0 y produce
métricas reproducibles en JSON, CSV y Markdown.

> **No son estudiantes reales.** Los perfiles son reglas artificiales. Los
> resultados no estiman prevalencias, no miden aprendizaje y no sustituyen
> validación psicométrica ni pedagógica. El instrumento sigue pendiente de
> revisión docente y de validación con personas.

## Qué hace

1. Carga `bank.json`, exportado desde el código TypeScript de producción
   (`npm run export:bank`). El simulador **no redefine** hipótesis, firmas ni
   micropruebas: usa las del instrumento real.
2. Genera respuestas con perfiles declarativos (correcto, una hipótesis,
   mixto, ambiguo, inconsistente, aleatorio, error ocasional, solo conocidas).
3. Ejecuta el mismo ciclo que la aplicación: evaluar evidencias, seleccionar la
   siguiente microprueba y decidir cuándo parar.
4. Agrega métricas: matriz de confusión, resolución, abstención, uso de
   micropruebas, ambigüedad y resistencia al ruido.
5. Compara el selector de producción (`adaptive`) con una línea base fija y un
   prototipo experimental de ganancia de información.

## Qué no hace

- No ejecuta Python del estudiante ni usa Pyodide.
- No modifica el bundle ni se importa desde `src/`.
- No usa IA generativa ni asigna probabilidades a estudiantes reales.
- No ajusta parámetros después de ver los resultados.
- No sustituye el selector de producción por el prototipo experimental.

## Estructura

```
analysis/simulator/
├── bank.json          # exportado del banco real (no editar a mano)
├── bank.py            # carga y validación de integridad
├── evidence.py        # reglas deterministas de interpretación
├── selection.py       # adaptive, fixed e information_gain (experimental)
├── profiles.py        # perfiles sintéticos
├── responses.py       # generación de respuestas
├── simulation.py      # sesiones y experimentos
├── metrics.py         # matriz de confusión y métricas agregadas
├── experiments.py     # suite canónica, ruido y selectores
├── reporting.py       # JSON, CSV, Markdown y gráficos opcionales
├── models.py          # modelos de datos
├── __main__.py        # CLI
└── tests/             # pruebas con unittest
```

## Uso

Desde la raíz del repositorio:

```bash
# 1. Exportar el banco real (requiere Node y dependencias ya instaladas)
npm run export:bank

# 2. Ejecutar la suite estándar (semilla 2026, 20 sesiones por perfil)
python3 -m analysis.simulator

# 3. Personalizar
python3 -m analysis.simulator --sessions 50 --seed 42 --output analysis/simulator/outputs
```

Salidas en `analysis/simulator/outputs/`:

- `results.json`: configuración, métricas agregadas y notas.
- `sessions.csv`: una fila por sesión sintética.
- `metrics.csv`: métricas por patrón y selector.
- `RESULTS.md`: informe legible con tablas y advertencias.
- `charts/*.png`: solo si `matplotlib` está instalado.

## Perfiles

| Perfil | Regla | Uso esperado |
| --- | --- | --- |
| `correcto` | Siempre el resultado correcto | Comprobar que no se inventan concepciones |
| `hipotesis::H-*` | Firma de una hipótesis cuando la prueba la evalúa; acierta en las demás | Medir identificación |
| `mixto` | Mezcla firmas del patrón | Comprobar inestabilidad |
| `ambiguo` | Responde «No estoy seguro» con probabilidad dada | Medir abstención |
| `inconsistente` | Alterna firmas rivales | Comprobar que no se fuerza un diagnóstico |
| `aleatorio` | Opción visible al azar | Línea base negativa |
| `error-ocasional` | Firma fija con errores aleatorios | Medir tolerancia al ruido |
| `solo-conocidas` | Acierta pruebas iniciales y falla las intermedias | Comprobar no generalización |

Los perfiles `aleatorio`, `ambiguo`, `inconsistente`, `mixto` y
`solo-conocidas` no tienen una hipótesis generadora única: se excluyen de la
exactitud de identificación y de los falsos positivos, pero sí cuentan para
resolución, abstención y uso de micropruebas.

## Reglas y métricas

Las reglas de evidencia replican `src/domain/diagnosis/evidence.ts`:

- respuesta ambigua o de incertidumbre → `insufficient`;
- respuesta que coincide con la firma → `supports`;
- respuesta correcta cuando la hipótesis predecía otra cosa → `contradicts`;
- respuesta correcta que también predice una hipótesis no normativa →
  `insufficient` (no se confunde compatibilidad con apoyo);
- cualquier otro caso → `insufficient`.

Métricas principales:

- **Resolución**: sesiones donde ninguna hipótesis del patrón quedó
  `insufficient`.
- **Abstención**: sesión sin diagnóstico e sin resolución por insuficiencia.
- **Exactitud de identificación**: proporción de perfiles con hipótesis cuya
  hipótesis generadora fue el diagnóstico emitido.
- **Falsos positivos**: diagnóstico incorrecto distinto de abstención o
  diagnóstico múltiple.
- **Uso de micropruebas**: media, mediana y máximo por sesión.
- **Ambigüedad**: respuestas ambiguas o de incertidumbre por sesión.
- **Resistencia al ruido**: exactitud con y sin ruido, y su caída.

## Selectores

- `adaptive`: réplica determinista del selector de producción. Prioriza cubrir
  hipótesis sin decidir y luego separar parejas rivales.
- `fixed`: línea base que recorre el banco en orden, sin adaptación.
- `information_gain`: **experimental**. Prior uniforme sobre hipótesis abiertas,
  verosimilitudes declaradas en `selection.py` y entropía esperada. No se usa en
  producción ni se recomienda sin evidencia externa.

La hipótesis que generó las respuestas se usa solo para medir. El selector
recibe únicamente el patrón, las respuestas observadas y las firmas públicas.

## Pruebas

```bash
python3 -m unittest discover -s analysis/simulator/tests -v
```

Las pruebas cubren integridad del banco, paridad básica de reglas, determinismo
de selectores, reproducibilidad por semilla, métricas y escritura de salidas.

## Limitaciones

- Las firmas del banco son el principal supuesto: si una firma es incorrecta,
  la simulación hereda el error.
- Los perfiles no modelan fatiga, lectura, motivación ni contexto educativo.
- La selección y las reglas son deterministas; no hay estimación de
  incertidumbre estadística.
- La exactitud sobre perfiles artificiales no se generaliza a estudiantes.
- Los gráficos requieren `matplotlib`; sin él se generan igualmente los datos.

Cualquier conclusión educativa requiere revisión docente y un estudio con
estudiantes reales, consentimiento y análisis psicométrico adecuado.
