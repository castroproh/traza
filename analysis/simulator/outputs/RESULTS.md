# Resultados del simulador de estudiantes sintéticos

> **Advertencia:** todas las sesiones provienen de perfiles artificiales definidos por reglas.
> No son estudiantes reales, no estiman prevalencias y no sustituyen validación psicométrica
> ni pedagógica.

Generado por `python -m analysis.simulator` a partir de `analysis/simulator/bank.json`.

## Experimento: canonico

- Semilla base: `2026`
- Sesiones: **740**
- Sesiones por perfil: `20`
- Niveles de ruido: `[0.0]`
- Selectores: `['adaptive']`

### Resumen global

| Métrica | Valor | IC 95% (simulación) |
| --- | --- | --- |
| Tasa de resolución | 91.62% | [89.40% – 93.41%] (n=740) |
| Abstención (evidencia insuficiente) | 4.32% | [3.08% – 6.04%] (n=740) |
| Sin concepción alternativa | 45.95% | — |
| De los cuales comprensión correcta (normativo) | 23.11% | — |
| Diagnóstico múltiple | 4.05% | [2.85% – 5.73%] (n=740) |
| Exactitud de identificación* | 76.47% | [71.68% – 80.67%] (n=340) |
| Falsos positivos* | 0.00% | [0.00% – 1.12%] (n=340) |
| Micropruebas por sesión (media) | 3.19 | — |
| Micropruebas por sesión (mediana) | 3.0 | — |
| Micropruebas máximas | 7 | — |
| Respuestas ambiguas por sesión | 0.35 | — |

*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

### Por patrón y selector

| Patrón::selector | Sesiones | Resolución | Exactitud* | IC exactitud (sim.) | Falsos positivos* | Micropruebas |
| --- | --- | --- | --- | --- | --- | --- |
| ACUMULADORES::adaptive | 180 | 85.00% | 75.00% | [64.52% – 83.19%] (n=80) | 0.00% | 2.77 |
| CONDICIONALES::adaptive | 200 | 90.50% | 80.00% | [71.12% – 86.66%] (n=100) | 0.00% | 3.83 |
| FUNCIONES::adaptive | 200 | 92.00% | 80.00% | [71.12% – 86.66%] (n=100) | 0.00% | 4.53 |
| RANGE::adaptive | 160 | 100.00% | 66.67% | [54.06% – 77.27%] (n=60) | 0.00% | 1.18 |

### Matrices de confusión por patrón (hipótesis generadora → diagnóstico emitido)

Solo incluyen sesiones con hipótesis generadora conocida. Cada celda cuenta sesiones sintéticas; no son prevalencias estudiantiles.

#### ACUMULADORES

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | normative |
| --- | --- | --- | --- |
| H-ACC-02 | 40 | 0 | 20 |
| H-ACC-03 | 0 | 20 | 0 |

#### CONDICIONALES

| Generadora \ Diagnóstico | H-COND-01 | H-COND-02 | H-COND-03 | none |
| --- | --- | --- | --- | --- |
| H-COND-01 | 40 | 0 | 0 | 20 |
| H-COND-02 | 0 | 20 | 0 | 0 |
| H-COND-03 | 0 | 0 | 20 | 0 |

#### FUNCIONES

| Generadora \ Diagnóstico | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | none |
| --- | --- | --- | --- | --- |
| H-FUNC-01 | 40 | 0 | 0 | 20 |
| H-FUNC-02 | 0 | 20 | 0 | 0 |
| H-FUNC-03 | 0 | 0 | 20 | 0 |

#### RANGE

| Generadora \ Diagnóstico | H-RANGE-01 | normative |
| --- | --- | --- |
| H-RANGE-01 | 40 | 20 |


*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

**Denominadores:** resolución, abstención, diagnóstico múltiple y uso de micropruebas se calculan sobre todas las sesiones del grupo. La exactitud de identificación y los falsos positivos se calculan solo sobre sesiones cuya regla de perfil define una hipótesis generadora (perfiles `hipotesis::H-*` y `error-ocasional::H-*`; los perfiles `correcto`, `mixto`, `ambiguo`, `inconsistente`, `aleatorio` y `solo-conocidas` no tienen una generadora única y quedan fuera de exactitud). Las sesiones `solo-conocidas` están diseñadas para no generalizar, por lo que su exactitud esperada es baja.

Los intervalos de incertidumbre (IC) son intervalos de Wilson al 95 % sobre el muestreo de las sesiones sintéticas. Describe variabilidad de simulación, nunca inferencia sobre una población de estudiantes reales.

### Por nivel de ruido

| Ruido | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| 0.0 | 660 | 90.61% | 69.23% | 4.85% | 3.20 |
| 0.1 | 80 | 100.00% | 100.00% | 0.00% | 3.04 |

### Por perfil sintético

| Perfil | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| aleatorio | 80 | 70.00% | 0.00% | 12.50% | 3.46 |
| ambiguo::50 | 80 | 63.75% | 0.00% | 22.50% | 3.62 |
| correcto | 80 | 100.00% | 0.00% | 0.00% | 2.50 |
| error-ocasional::H-ACC-02 | 20 | 100.00% | 100.00% | 0.00% | 3.00 |
| error-ocasional::H-COND-01 | 20 | 100.00% | 100.00% | 0.00% | 3.00 |
| error-ocasional::H-FUNC-01 | 20 | 100.00% | 100.00% | 0.00% | 5.10 |
| error-ocasional::H-RANGE-01 | 20 | 100.00% | 100.00% | 0.00% | 1.05 |
| hipotesis::H-ACC-02 | 20 | 100.00% | 100.00% | 0.00% | 3.00 |
| hipotesis::H-ACC-03 | 20 | 100.00% | 100.00% | 0.00% | 3.00 |
| hipotesis::H-COND-01 | 20 | 100.00% | 100.00% | 0.00% | 3.00 |
| hipotesis::H-COND-02 | 20 | 100.00% | 100.00% | 0.00% | 4.00 |
| hipotesis::H-COND-03 | 20 | 100.00% | 100.00% | 0.00% | 4.00 |
| hipotesis::H-FUNC-01 | 20 | 100.00% | 100.00% | 0.00% | 5.00 |
| hipotesis::H-FUNC-02 | 20 | 100.00% | 100.00% | 0.00% | 6.00 |
| hipotesis::H-FUNC-03 | 20 | 100.00% | 100.00% | 0.00% | 4.00 |
| hipotesis::H-RANGE-01 | 20 | 100.00% | 100.00% | 0.00% | 1.00 |
| inconsistente::50 | 80 | 98.75% | 0.00% | 1.25% | 2.75 |
| mixto | 80 | 90.00% | 0.00% | 3.75% | 3.34 |
| solo-conocidas::H-ACC-02 | 20 | 100.00% | 0.00% | 0.00% | 2.00 |
| solo-conocidas::H-COND-01 | 20 | 100.00% | 0.00% | 0.00% | 4.00 |
| solo-conocidas::H-FUNC-01 | 20 | 100.00% | 0.00% | 0.00% | 3.00 |
| solo-conocidas::H-RANGE-01 | 20 | 100.00% | 0.00% | 0.00% | 1.00 |

Los perfiles `aleatorio`, `ambiguo`, `inconsistente`, `mixto` y `solo-conocidas`
no tienen una hipótesis generadora única; su exactitud no se interpreta como acierto.
`solo-conocidas` está diseñado para **no generalizar**, por lo que se espera que baje la exactitud global.

### Resistencia al ruido (perfiles con hipótesis)

- Exactitud sin ruido: **100.00%**
- Exactitud con ruido: **100.00%**
- Caída de exactitud: **0.00%**

### Matriz de confusión (hipótesis generadora → diagnóstico)

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | H-COND-01 | H-COND-02 | H-COND-03 | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | H-RANGE-01 | none | normative |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H-ACC-02 | 40 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 20 |
| H-ACC-03 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| H-COND-01 | 0 | 0 | 40 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 0 |
| H-COND-02 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| H-COND-03 | 0 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 |
| H-FUNC-01 | 0 | 0 | 0 | 0 | 0 | 40 | 0 | 0 | 0 | 20 | 0 |
| H-FUNC-02 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 |
| H-FUNC-03 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 | 0 |
| H-RANGE-01 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 40 | 0 | 20 |

### Limitaciones de esta simulación

- Métricas calculadas sobre perfiles artificiales, no sobre estudiantes reales.
- La exactitud de identificación no mide aprendizaje ni validez psicométrica.
- Los resultados dependen de las firmas del banco y de los supuestos del simulador.

---

## Experimento: ruido

- Semilla base: `2027`
- Sesiones: **2960**
- Sesiones por perfil: `20`
- Niveles de ruido: `[0.0, 0.1, 0.2, 0.4]`
- Selectores: `['adaptive']`

### Resumen global

| Métrica | Valor | IC 95% (simulación) |
| --- | --- | --- |
| Tasa de resolución | 92.60% | [91.60% – 93.49%] (n=2960) |
| Abstención (evidencia insuficiente) | 3.99% | [3.34% – 4.75%] (n=2960) |
| Sin concepción alternativa | 40.41% | — |
| De los cuales comprensión correcta (normativo) | 19.53% | — |
| Diagnóstico múltiple | 4.86% | [4.15% – 5.70%] (n=2960) |
| Exactitud de identificación* | 72.57% | [70.14% – 74.88%] (n=1360) |
| Falsos positivos* | 2.65% | [1.92% – 3.64%] (n=1360) |
| Micropruebas por sesión (media) | 3.23 | — |
| Micropruebas por sesión (mediana) | 3.0 | — |
| Micropruebas máximas | 7 | — |
| Respuestas ambiguas por sesión | 0.34 | — |

*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

### Por patrón y selector

| Patrón::selector | Sesiones | Resolución | Exactitud* | IC exactitud (sim.) | Falsos positivos* | Micropruebas |
| --- | --- | --- | --- | --- | --- | --- |
| ACUMULADORES::adaptive | 720 | 85.83% | 66.56% | [61.22% – 71.51%] (n=320) | 0.94% | 2.78 |
| CONDICIONALES::adaptive | 800 | 93.50% | 76.50% | [72.10% – 80.39%] (n=400) | 7.25% | 3.65 |
| FUNCIONES::adaptive | 800 | 92.00% | 75.25% | [70.79% – 79.23%] (n=400) | 1.00% | 4.76 |
| RANGE::adaptive | 640 | 99.84% | 69.58% | [63.49% – 75.06%] (n=240) | 0.00% | 1.30 |

### Matrices de confusión por patrón (hipótesis generadora → diagnóstico emitido)

Solo incluyen sesiones con hipótesis generadora conocida. Cada celda cuenta sesiones sintéticas; no son prevalencias estudiantiles.

#### ACUMULADORES

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | insufficient | none | normative |
| --- | --- | --- | --- | --- | --- |
| H-ACC-02 | 164 | 1 | 3 | 14 | 58 |
| H-ACC-03 | 2 | 49 | 9 | 16 | 4 |

#### CONDICIONALES

| Generadora \ Diagnóstico | H-COND-01 | H-COND-02 | H-COND-03 | none |
| --- | --- | --- | --- | --- |
| H-COND-01 | 164 | 6 | 10 | 60 |
| H-COND-02 | 12 | 62 | 1 | 5 |
| H-COND-03 | 0 | 0 | 80 | 0 |

#### FUNCIONES

| Generadora \ Diagnóstico | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | insufficient | multiple | none |
| --- | --- | --- | --- | --- | --- | --- |
| H-FUNC-01 | 161 | 0 | 4 | 0 | 2 | 73 |
| H-FUNC-02 | 0 | 62 | 0 | 0 | 18 | 0 |
| H-FUNC-03 | 0 | 0 | 78 | 1 | 1 | 0 |

#### RANGE

| Generadora \ Diagnóstico | H-RANGE-01 | insufficient | normative |
| --- | --- | --- | --- |
| H-RANGE-01 | 167 | 1 | 72 |


*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

**Denominadores:** resolución, abstención, diagnóstico múltiple y uso de micropruebas se calculan sobre todas las sesiones del grupo. La exactitud de identificación y los falsos positivos se calculan solo sobre sesiones cuya regla de perfil define una hipótesis generadora (perfiles `hipotesis::H-*` y `error-ocasional::H-*`; los perfiles `correcto`, `mixto`, `ambiguo`, `inconsistente`, `aleatorio` y `solo-conocidas` no tienen una generadora única y quedan fuera de exactitud). Las sesiones `solo-conocidas` están diseñadas para no generalizar, por lo que su exactitud esperada es baja.

Los intervalos de incertidumbre (IC) son intervalos de Wilson al 95 % sobre el muestreo de las sesiones sintéticas. Describe variabilidad de simulación, nunca inferencia sobre una población de estudiantes reales.

### Por nivel de ruido

| Ruido | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| 0.0 | 660 | 90.91% | 69.23% | 4.55% | 3.20 |
| 0.1 | 980 | 94.69% | 84.83% | 3.06% | 3.19 |
| 0.2 | 660 | 91.97% | 64.62% | 4.09% | 3.26 |
| 0.4 | 660 | 91.82% | 56.54% | 4.70% | 3.31 |

### Por perfil sintético

| Perfil | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| aleatorio | 320 | 82.19% | 0.00% | 7.19% | 3.47 |
| ambiguo::50 | 320 | 75.94% | 0.00% | 15.31% | 3.61 |
| correcto | 320 | 96.56% | 0.00% | 3.12% | 2.70 |
| error-ocasional::H-ACC-02 | 80 | 100.00% | 100.00% | 0.00% | 3.00 |
| error-ocasional::H-COND-01 | 80 | 100.00% | 100.00% | 0.00% | 3.00 |
| error-ocasional::H-FUNC-01 | 80 | 100.00% | 100.00% | 0.00% | 5.10 |
| error-ocasional::H-RANGE-01 | 80 | 100.00% | 100.00% | 0.00% | 1.05 |
| hipotesis::H-ACC-02 | 80 | 100.00% | 100.00% | 0.00% | 3.00 |
| hipotesis::H-ACC-03 | 80 | 85.00% | 61.25% | 11.25% | 3.00 |
| hipotesis::H-COND-01 | 80 | 100.00% | 87.50% | 0.00% | 3.00 |
| hipotesis::H-COND-02 | 80 | 100.00% | 77.50% | 0.00% | 3.81 |
| hipotesis::H-COND-03 | 80 | 100.00% | 100.00% | 0.00% | 3.91 |
| hipotesis::H-FUNC-01 | 80 | 100.00% | 97.50% | 0.00% | 5.09 |
| hipotesis::H-FUNC-02 | 80 | 90.00% | 77.50% | 0.00% | 6.00 |
| hipotesis::H-FUNC-03 | 80 | 98.75% | 97.50% | 1.25% | 4.11 |
| hipotesis::H-RANGE-01 | 80 | 98.75% | 98.75% | 1.25% | 1.31 |
| inconsistente::50 | 320 | 94.37% | 0.00% | 4.69% | 2.87 |
| mixto | 320 | 91.87% | 0.00% | 2.19% | 3.33 |
| solo-conocidas::H-ACC-02 | 80 | 90.00% | 5.00% | 3.75% | 2.20 |
| solo-conocidas::H-COND-01 | 80 | 100.00% | 17.50% | 0.00% | 3.75 |
| solo-conocidas::H-FUNC-01 | 80 | 100.00% | 3.75% | 0.00% | 3.40 |
| solo-conocidas::H-RANGE-01 | 80 | 100.00% | 10.00% | 0.00% | 1.01 |

Los perfiles `aleatorio`, `ambiguo`, `inconsistente`, `mixto` y `solo-conocidas`
no tienen una hipótesis generadora única; su exactitud no se interpreta como acierto.
`solo-conocidas` está diseñado para **no generalizar**, por lo que se espera que baje la exactitud global.

### Resistencia al ruido (perfiles con hipótesis)

- Exactitud sin ruido: **100.00%**
- Exactitud con ruido: **90.47%**
- Caída de exactitud: **9.53%**

### Matriz de confusión (hipótesis generadora → diagnóstico)

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | H-COND-01 | H-COND-02 | H-COND-03 | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | H-RANGE-01 | insufficient | multiple | none | normative |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H-ACC-02 | 164 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 14 | 58 |
| H-ACC-03 | 2 | 49 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 16 | 4 |
| H-COND-01 | 0 | 0 | 164 | 6 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 60 | 0 |
| H-COND-02 | 0 | 0 | 12 | 62 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| H-COND-03 | 0 | 0 | 0 | 0 | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| H-FUNC-01 | 0 | 0 | 0 | 0 | 0 | 161 | 0 | 4 | 0 | 0 | 2 | 73 | 0 |
| H-FUNC-02 | 0 | 0 | 0 | 0 | 0 | 0 | 62 | 0 | 0 | 0 | 18 | 0 | 0 |
| H-FUNC-03 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 78 | 0 | 1 | 1 | 0 | 0 |
| H-RANGE-01 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 167 | 1 | 0 | 0 | 72 |

### Limitaciones de esta simulación

- Métricas calculadas sobre perfiles artificiales, no sobre estudiantes reales.
- La exactitud de identificación no mide aprendizaje ni validez psicométrica.
- Los resultados dependen de las firmas del banco y de los supuestos del simulador.

---

## Experimento: selectores

- Semilla base: `2028`
- Sesiones: **4440**
- Sesiones por perfil: `20`
- Niveles de ruido: `[0.0, 0.2]`
- Selectores: `['adaptive', 'fixed', 'information_gain']`

### Resumen global

| Métrica | Valor | IC 95% (simulación) |
| --- | --- | --- |
| Tasa de resolución | 91.96% | [91.12% – 92.72%] (n=4440) |
| Abstención (evidencia insuficiente) | 4.86% | [4.27% – 5.54%] (n=4440) |
| Sin concepción alternativa | 47.77% | — |
| De los cuales comprensión correcta (normativo) | 13.06% | — |
| Diagnóstico múltiple | 4.14% | [3.60% – 4.77%] (n=4440) |
| Exactitud de identificación* | 71.57% | [69.57% – 73.48%] (n=2040) |
| Falsos positivos* | 0.88% | [0.56% – 1.39%] (n=2040) |
| Micropruebas por sesión (media) | 5.02 | — |
| Micropruebas por sesión (mediana) | 6.0 | — |
| Micropruebas máximas | 7 | — |
| Respuestas ambiguas por sesión | 0.58 | — |

*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

### Por patrón y selector

| Patrón::selector | Sesiones | Resolución | Exactitud* | IC exactitud (sim.) | Falsos positivos* | Micropruebas |
| --- | --- | --- | --- | --- | --- | --- |
| ACUMULADORES::adaptive | 360 | 85.56% | 69.37% | [61.85% – 75.99%] (n=160) | 0.63% | 2.77 |
| ACUMULADORES::fixed | 360 | 85.00% | 68.75% | [61.20% – 75.42%] (n=160) | 0.63% | 7.00 |
| ACUMULADORES::information_gain | 360 | 86.11% | 71.88% | [64.46% – 78.27%] (n=160) | 0.63% | 5.94 |
| CONDICIONALES::adaptive | 400 | 92.50% | 79.50% | [73.37% – 84.51%] (n=200) | 4.00% | 3.71 |
| CONDICIONALES::fixed | 400 | 92.50% | 65.50% | [58.68% – 71.74%] (n=200) | 1.00% | 6.00 |
| CONDICIONALES::information_gain | 400 | 91.00% | 63.50% | [56.63% – 69.86%] (n=200) | 1.00% | 5.34 |
| FUNCIONES::adaptive | 400 | 92.00% | 78.50% | [72.30% – 83.63%] (n=200) | 0.50% | 4.66 |
| FUNCIONES::fixed | 400 | 88.75% | 75.50% | [69.10% – 80.94%] (n=200) | 0.50% | 6.00 |
| FUNCIONES::information_gain | 400 | 93.25% | 78.50% | [72.30% – 83.63%] (n=200) | 0.50% | 4.89 |
| RANGE::adaptive | 320 | 100.00% | 68.33% | [59.55% – 75.98%] (n=120) | 0.00% | 1.23 |
| RANGE::fixed | 320 | 99.69% | 66.67% | [57.83% – 74.47%] (n=120) | 0.00% | 7.00 |
| RANGE::information_gain | 320 | 100.00% | 66.67% | [57.83% – 74.47%] (n=120) | 0.00% | 5.42 |

### Matrices de confusión por patrón (hipótesis generadora → diagnóstico emitido)

Solo incluyen sesiones con hipótesis generadora conocida. Cada celda cuenta sesiones sintéticas; no son prevalencias estudiantiles.

#### ACUMULADORES

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | insufficient | none | normative |
| --- | --- | --- | --- | --- | --- |
| H-ACC-02 | 241 | 3 | 7 | 77 | 32 |
| H-ACC-03 | 0 | 95 | 8 | 14 | 3 |

#### CONDICIONALES

| Generadora \ Diagnóstico | H-COND-01 | H-COND-02 | H-COND-03 | none |
| --- | --- | --- | --- | --- |
| H-COND-01 | 199 | 3 | 1 | 157 |
| H-COND-02 | 4 | 98 | 4 | 14 |
| H-COND-03 | 0 | 0 | 120 | 0 |

#### FUNCIONES

| Generadora \ Diagnóstico | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | insufficient | multiple | none |
| --- | --- | --- | --- | --- | --- | --- |
| H-FUNC-01 | 240 | 0 | 3 | 1 | 3 | 113 |
| H-FUNC-02 | 0 | 105 | 0 | 0 | 15 | 0 |
| H-FUNC-03 | 0 | 0 | 120 | 0 | 0 | 0 |

#### RANGE

| Generadora \ Diagnóstico | H-RANGE-01 | none | normative |
| --- | --- | --- | --- |
| H-RANGE-01 | 242 | 74 | 44 |


*Calculado solo sobre perfiles con hipótesis generadora; una abstención no cuenta como falso positivo.*

**Denominadores:** resolución, abstención, diagnóstico múltiple y uso de micropruebas se calculan sobre todas las sesiones del grupo. La exactitud de identificación y los falsos positivos se calculan solo sobre sesiones cuya regla de perfil define una hipótesis generadora (perfiles `hipotesis::H-*` y `error-ocasional::H-*`; los perfiles `correcto`, `mixto`, `ambiguo`, `inconsistente`, `aleatorio` y `solo-conocidas` no tienen una generadora única y quedan fuera de exactitud). Las sesiones `solo-conocidas` están diseñadas para no generalizar, por lo que su exactitud esperada es baja.

Los intervalos de incertidumbre (IC) son intervalos de Wilson al 95 % sobre el muestreo de las sesiones sintéticas. Describe variabilidad de simulación, nunca inferencia sobre una población de estudiantes reales.

### Por nivel de ruido

| Ruido | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| 0.0 | 1980 | 91.26% | 69.23% | 5.10% | 4.99 |
| 0.1 | 480 | 100.00% | 95.00% | 0.00% | 5.32 |
| 0.2 | 1980 | 90.71% | 59.49% | 5.81% | 4.97 |

### Por perfil sintético

| Perfil | Sesiones | Resolución | Exactitud* | Abstención | Micropruebas |
| --- | --- | --- | --- | --- | --- |
| aleatorio | 480 | 75.83% | 0.00% | 14.17% | 5.14 |
| ambiguo::50 | 480 | 72.92% | 0.00% | 18.33% | 5.21 |
| correcto | 480 | 97.92% | 0.00% | 1.67% | 4.71 |
| error-ocasional::H-ACC-02 | 120 | 100.00% | 100.00% | 0.00% | 5.67 |
| error-ocasional::H-COND-01 | 120 | 100.00% | 80.00% | 0.00% | 4.88 |
| error-ocasional::H-FUNC-01 | 120 | 100.00% | 100.00% | 0.00% | 5.70 |
| error-ocasional::H-RANGE-01 | 120 | 100.00% | 100.00% | 0.00% | 5.02 |
| hipotesis::H-ACC-02 | 120 | 100.00% | 100.00% | 0.00% | 5.67 |
| hipotesis::H-ACC-03 | 120 | 91.67% | 79.17% | 6.67% | 5.61 |
| hipotesis::H-COND-01 | 120 | 100.00% | 80.00% | 0.00% | 4.91 |
| hipotesis::H-COND-02 | 120 | 100.00% | 81.67% | 0.00% | 5.13 |
| hipotesis::H-COND-03 | 120 | 100.00% | 100.00% | 0.00% | 5.32 |
| hipotesis::H-FUNC-01 | 120 | 99.17% | 98.33% | 0.00% | 5.68 |
| hipotesis::H-FUNC-02 | 120 | 91.67% | 87.50% | 0.00% | 6.00 |
| hipotesis::H-FUNC-03 | 120 | 100.00% | 100.00% | 0.00% | 5.34 |
| hipotesis::H-RANGE-01 | 120 | 100.00% | 100.00% | 0.00% | 5.05 |
| inconsistente::50 | 480 | 95.42% | 0.00% | 4.37% | 4.59 |
| mixto | 480 | 90.21% | 0.00% | 3.12% | 4.87 |
| solo-conocidas::H-ACC-02 | 120 | 92.50% | 0.83% | 5.83% | 4.14 |
| solo-conocidas::H-COND-01 | 120 | 100.00% | 5.83% | 0.00% | 4.82 |
| solo-conocidas::H-FUNC-01 | 120 | 98.33% | 1.67% | 0.83% | 4.22 |
| solo-conocidas::H-RANGE-01 | 120 | 100.00% | 1.67% | 0.00% | 4.29 |

Los perfiles `aleatorio`, `ambiguo`, `inconsistente`, `mixto` y `solo-conocidas`
no tienen una hipótesis generadora única; su exactitud no se interpreta como acierto.
`solo-conocidas` está diseñado para **no generalizar**, por lo que se espera que baje la exactitud global.

### Resistencia al ruido (perfiles con hipótesis)

- Exactitud sin ruido: **100.00%**
- Exactitud con ruido: **89.02%**
- Caída de exactitud: **10.98%**

### Matriz de confusión (hipótesis generadora → diagnóstico)

| Generadora \ Diagnóstico | H-ACC-02 | H-ACC-03 | H-COND-01 | H-COND-02 | H-COND-03 | H-FUNC-01 | H-FUNC-02 | H-FUNC-03 | H-RANGE-01 | insufficient | multiple | none | normative |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H-ACC-02 | 241 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 77 | 32 |
| H-ACC-03 | 0 | 95 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 14 | 3 |
| H-COND-01 | 0 | 0 | 199 | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 157 | 0 |
| H-COND-02 | 0 | 0 | 4 | 98 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 0 |
| H-COND-03 | 0 | 0 | 0 | 0 | 120 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| H-FUNC-01 | 0 | 0 | 0 | 0 | 0 | 240 | 0 | 3 | 0 | 1 | 3 | 113 | 0 |
| H-FUNC-02 | 0 | 0 | 0 | 0 | 0 | 0 | 105 | 0 | 0 | 0 | 15 | 0 | 0 |
| H-FUNC-03 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 120 | 0 | 0 | 0 | 0 | 0 |
| H-RANGE-01 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 242 | 0 | 0 | 74 | 44 |

### Limitaciones de esta simulación

- Métricas calculadas sobre perfiles artificiales, no sobre estudiantes reales.
- La exactitud de identificación no mide aprendizaje ni validez psicométrica.
- Los resultados dependen de las firmas del banco y de los supuestos del simulador.

---
