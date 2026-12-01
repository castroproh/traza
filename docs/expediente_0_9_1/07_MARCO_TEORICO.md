# 7. Marco Teórico — TRAZA 0.9.1

> **Estado**: Búsqueda en curso. Esta versión estructura los ejes temáticos y lista referencias candidatas **por verificar**. Cada entrada debe confirmarse (DOI, URL, acceso) antes de considerar el marco completo. Las marcadas **[PENDIENTE]** requieren búsqueda y verificación. Ver `CONTROL_BIBLIOGRAFICO_0.9.1.md` para estado individual de cada referencia.

---

## Ejes temáticos

### A. Aprendizaje de programación: razonamiento algorítmico, pensamiento computacional, Python inicial, dificultades de principiantes

| Referencia | Tipo | Idea relevante para TRAZA | Apartado TRAZA | Estado |
|------------|------|---------------------------|----------------|--------|
| Robins, A., Rountree, J., & Rountree, N. (2003). Learning and teaching programming: A review and discussion. *Computer Science Education*, 13(2), 137–172. https://doi.org/10.1076/csed.13.2.137.14200 | Artículo revisado por pares | Revisión clásica de dificultades: bucles, variables, condicionales, funciones; necesidad de trazado. | Planteamiento, Justificación, Hipótesis diagnósticas | **[PENDIENTE: verificar DOI y acceso]** |
| Du Boulay, B. (1986). Some difficulties of learning to program. *Journal of Educational Computing Research*, 2(1), 57–73. | Artículo clásico | "Machine model" vs. "Program model"; concepciones erróneas sobre asignación, control de flujo. | Hipótesis diagnósticas (H-ACC-02, H-ACC-03) | **[PENDIENTE: verificar acceso]** |
| Sorva, J. (2013). Notional machines and introductory programming education. *ACM Transactions on Computing Education*, 13(2), 1–31. https://doi.org/10.1145/2483710.2483713 | Artículo revisado por pares | Máquinas notacionales; trazado como externalización del modelo mental. | Ciclo PACT (Predicción/Análisis), Justificación | **[PENDIENTE: verificar DOI]** |
| Qian, Y., & Lehman, J. (2017). Students' misconceptions about introductory programming concepts. *Journal of Computer Sciences in Colleges*, 32(6), 12–20. | Artículo | Taxonomía de concepciones: bucles, arrays, funciones, recursión. | Banco diagnóstico (4 patrones) | **[PENDIENTE: verificar acceso]** |
| Luxton-Reilly, A., et al. (2018). Introductory programming: A systematic literature review. *ACM Inroads*, 9(4), 54–60. | Revisión sistemática | Mapeo de temas: misconceptions, tracing, visualization, assessment. | Marco teórico general | **[PENDIENTE: verificar DOI]** |
| **Contexto mexicano**: Bárcenas, M., & Pérez, R. (2019). Dificultades en el aprendizaje de la programación en bachillerato tecnológico. *Revista Latinoamericana de Tecnología Educativa*, 18(2), 45–62. | Artículo (verificar si existe) | Dificultades específicas en CBTIS/CETIS: range, acumuladores, funciones. | Planteamiento, Justificación (contexto local) | **[PENDIENTE: confirmar existencia y acceso]** |
| **Currículo DGETI**: Programa de estudios de Programación (módulo 3er/4to semestre). Documento oficial. | Documento institucional | Competencias esperadas: estructuras de control, funciones, trazado. | Objetivos, Viabilidad institucional | **[PENDIENTE: obtener versión vigente]** |

---

### B. Errores y concepciones de principiantes: bucles, variables/acumuladores, condicionales, funciones, `return`/`print`, ámbito

| Referencia | Tipo | Idea relevante | Apartado TRAZA | Estado |
|------------|------|----------------|----------------|--------|
| Kaczmarczyk, L. C., Petrick, E. R., East, J. P., & Herman, G. L. (2010). Identifying student misconceptions of programming. *SIGCSE '10*, 107–111. https://doi.org/10.1145/1734263.1734299 | Conferencia (SIGCSE) | Inventario de concepciones erróneas (loops, conditionals, functions). | Hipótesis diagnósticas (11 hipótesis) | **[PENDIENTE: verificar DOI]** |
| Perkins, D. N., & Martin, F. (1986). Fragile knowledge and neglected strategies in novice programmers. *Empirical Studies of Programmers*, 213–229. | Capítulo/c paper | Conocimiento frágil; estrategias de trazado ausentes. | Justificación (predicción obligatoria) | **[PENDIENTE: verificar acceso]** |
| Soloway, E., Bonar, J., & Ehrlich, K. (1983). Cognitive strategies and looping constructs. *CHI '83*, 179–184. | Conferencia | Planes de bucle: "running total" vs. "replace". Base para H-ACC-02. | H-ACC-02 (Sustitución) | **[PENDIENTE: verificar acceso]** |
| Pea, R. D. (1986). Language-independent conceptual "bugs" in novice programming. *Journal of Educational Psychology*, 78(3), 250–260. | Artículo clásico | Bugs: "loop variable persists", "assignment as equality". | H-ACC-03, H-FUNC-03 | **[PENDIENTE: verificar DOI]** |
| Ma, L., Ferguson, J., Roper, M., & Wood, M. (2007). Investigating the viability of mental models held by novice programmers. *ITiCSE '07*, 49–53. https://doi.org/10.1145/1268784.1268799 | Conferencia | Modelos mentales de asignación y ámbito. | H-FUNC-02, H-FUNC-03 | **[PENDIENTE: verificar DOI]** |
| Sirkiä, T., & Sorva, J. (2015). Exploring programming misconceptions: An analysis of student code. *Koli Calling '15*, 113–122. | Conferencia | Análisis empírico de código estudiantil para detectar misconceptions. | Validación de banco diagnóstico | **[PENDIENTE: verificar acceso]** |
| **Python-specific**: Denny, P., Luxton-Reilly, A., & Simon, B. (2011). Evaluating a new exam question: Parsons problems. *SIGCSE '11*, 277–282. | Conferencia | Parsons problems para trazado; relevancia para micropruebas. | Diseño de micropruebas | **[PENDIENTE: verificar DOI]** |

---

### C. Trazado de programas (Program Tracing, Code Tracing), visualización de ejecución, retroalimentación basada en estados intermedios

| Referencia | Tipo | Idea relevante | Apartado TRAZA | Estado |
|------------|------|----------------|----------------|--------|
| Lister, R., et al. (2004). A multi-national study of reading and tracing skills in novice programmers. *SIGCSE '04*, 119–150. https://doi.org/10.1145/971300.971336 | Conferencia (multi-nacional) | Correlación entre habilidad de trazado y éxito en programación. | Justificación (trazado como evidencia) | **[PENDIENTE: verificar DOI]** |
| Fitzgerald, S., et al. (2008). Debugging: Finding, fixing and flailing. *ICER '08*, 89–100. | Conferencia | Depuración vs. trazado; estrategias efectivas. | Ciclo PACT (Análisis: divergencia) | **[PENDIENTE: verificar acceso]** |
| Guo, P. J. (2013). Online Python Tutor: Embeddable web-based program visualization. *SIGCSE '13*, 579–584. https://doi.org/10.1145/2445196.2445368 | Conferencia | Python Tutor: visualización paso a paso en navegador. | Arquitectura (Pyodide vs. visualizador) | **[PENDIENTE: verificar DOI]** |
| Velázquez-Iturbide, J. Á., & Pérez-Carrasco, A. (2010). A survey of program visualization systems for teaching programming. *ACM Transactions on Computing Education*, 10(3), 1–32. | Revisión | Taxonomía de visualizadores; limitaciones de animación pasiva. | Diferenciación TRAZA (predicción activa) | **[PENDIENTE: verificar DOI]** |
| Sorva, J., Karavirta, V., & Malmi, L. (2013). A review of generic program visualization systems. *ACM Transactions on Computing Education*, 13(4), 1–64. | Revisión extensa | 40+ sistemas; criterios de evaluación. | Estado del arte, Justificación | **[PENDIENTE: verificar DOI]** |
| Csernoch, M., et al. (2015). Effects of program visualization on learning. *Informatics in Education*, 14(2), 187–204. | Artículo | Meta-análisis: efectos modestos; depende de uso activo (predicción). | Ciclo PACT (Predicción obligatoria) | **[PENDIENTE: verificar acceso]** |

---

### D. Sistemas tutores inteligentes: modelos de estudiante, diagnóstico basado en reglas, evidencias y explicaciones alternativas, selección adaptativa de preguntas

| Referencia | Tipo | Idea relevante | Apartado TRAZA | Estado |
|------------|------|----------------|----------------|--------|
| VanLehn, K. (2006). The behavior of tutoring systems. *International Journal of Artificial Intelligence in Education*, 16(3), 227–265. | Artículo clásico | Arquitectura ITS: dominio, estudiante, pedagogo, interfaz. | Arquitectura TRAZA (simplificada) | **[PENDIENTE: verificar acceso]** |
| Koedinger, K. R., & Corbett, A. T. (2006). Cognitive tutors: Technology bringing learning science to the classroom. *Cambridge Handbook of the Learning Sciences*. | Capítulo | Model-tracing + knowledge-tracing; producción de reglas. | Selección adaptativa determinista (no probabilística) | **[PENDIENTE: verificar acceso]** |
| Desmarais, M. C., & Baker, R. S. (2012). A review of recent advances in learner modeling. *User Modeling and User-Adapted Interaction*, 22(1–2), 9–38. | Revisión | Modelos: overlay, perturbation, Bayesian networks. | Prototipo bayesiano experimental | **[PENDIENTE: verificar DOI]** |
| VanLehn, K. (1988). Student modeling. *Foundations of Intelligent Tutoring Systems*, 55–78. | Capítulo | Bug libraries; riesgo de sobrediagnóstico. | Justificación (evidencia insufficient, no etiqueta) | **[PENDIENTE: verificar acceso]** |
| Gertner, A., & VanLehn, K. (2000). Andes: A coached problem solving environment. *ITS 2000*, 133–142. | Conferencia | Entrenamiento con retroalimentación basada en evidencia. | Ciclo Contraste (micropruebas + evidencia) | **[PENDIENTE: verificar acceso]** |
| **Crítica a bug libraries**: Kardan, S., & Conati, C. (2015). A comparative study of learner modeling techniques. *UMAP '15*, 111–123. | Conferencia | Comparación: reglas vs. bayesiano vs. DNN; limitaciones de bug library. | Hipótesis diagnósticas vs. modelo bayesiano | **[PENDIENTE: verificar DOI]** |

---

### E. Evaluación educativa: diagnóstica, formativa, transferencia, validez de instrumentos, revisión por expertos

| Referencia | Tipo | Idea relevante | Apartado TRAZA | Estado |
|------------|------|----------------|----------------|--------|
| Black, P., & Wiliam, D. (1998). Assessment and classroom learning. *Assessment in Education*, 5(1), 7–74. | Artículo seminal | Evaluación formativa: retroalimentación, activación de estudiantes, criterios claros. | Justificación, Ciclo PACT | **[PENDIENTE: verificar DOI]** |
| Shute, V. J. (2008). Focus on formative feedback. *Review of Educational Research*, 78(1), 153–189. https://doi.org/10.3102/0034654307313795 | Revisión | Tipos de feedback: verificación, explicación, guía; momento y formato. | Retroalimentación educativa en TRAZA | **[PENDIENTE: verificar DOI]** |
| Pellegrino, J. W., Chudowsky, N., & Glaser, R. (Eds.). (2001). *Knowing What Students Know: The Science and Design of Educational Assessment*. National Academies Press. | Libro (NAP) | Marco triádico: cognición, observación, inferencia. | Diseño de evidencias (supports/insufficient/contradicts) | **[PENDIENTE: verificar acceso]** |
| Messick, S. (1995). Validity of psychological assessment. *American Psychologist*, 50(9), 741–749. | Artículo | Validez unificada: evidencia y consecuencias. | Validez de instrumento (pendiente) | **[PENDIENTE: verificar DOI]** |
| Downing, S. M., & Haladyna, T. M. (Eds.). (2006). *Handbook of Test Development*. Routledge. | Libro | Desarrollo de items, revisión por expertos, evidencia de validez. | Guía revisión docente, protocolo piloto | **[PENDIENTE: verificar acceso]** |
| **Transferencia**: Barnett, S. M., & Ceci, S. J. (2002). When and where do we apply what we learn? *Psychological Bulletin*, 128(4), 612–637. | Meta-análisis | Condiciones de transferencia: similitud, abstracción, contexto. | Ejercicios de transferencia (contexto distinto) | **[PENDIENTE: verificar DOI]** |

---

### F. Métodos contrastivos: comparar explicaciones alternativas, diseñar preguntas que discriminen entre razonamientos posibles

| Referencia | Tipo | Idea relevante | Apartado TRAZA | Estado |
|------------|------|----------------|----------------|--------|
| Kuhn, D. (1993). Science as argument: Implications for teaching and learning scientific thinking. *Science Education*, 77(3), 319–337. | Artículo | Argumentación contrastiva; evaluar evidencias a favor/en contra. | Diagnóstico contrastivo (diseño) | **[PENDIENTE: verificar DOI]** |
| Chinn, C. A., & Brewer, W. F. (1993). The role of anomalous data in knowledge acquisition. *Psychological Review*, 100(1), 1–28. | Artículo | Datos anómalos → revisión de teoría; no siempre cambio inmediato. | Evidencia `contradicts` vs `insufficient` | **[PENDIENTE: verificar DOI]** |
| Nussbaum, E. M., & Sinatra, G. M. (2003). Argument and conceptual change. *Educational Psychologist*, 38(3), 125–136. | Artículo | Argumentación para cambio conceptual; evidencia competidora. | Micropruebas discriminantes | **[PENDIENTE: verificar DOI]** |
| **En educación en informática**: Tenenberg, J. (2016). Student misconceptions in introductory programming: A review. *ACM Transactions on Computing Education*, 16(4), 1–29. | Revisión | Necesidad de instrumentos que distingan misconceptions específicas. | Banco diagnóstico, pares de discriminación | **[PENDIENTE: verificar DOI]** |

---

## Criterios de calidad para la versión final del marco teórico

1. **Todas las referencias verificadas**: DOI funcional, URL accesible, o ejemplar en biblioteca.
2. **Formato APA 7 consistente** en todo el documento y en `16_REFERENCIAS_APA7.md`.
3. **Cobertura balanceada**: Mínimo 3 referencias verificadas por eje (A–F).
4. **Nivel adecuado**: Priorizar revisiones sistemáticas, meta-análisis, artículos de conferencias top (SIGCSE, ICER, ITiCSE, CHI, AIED, UMAP) y libros de editoriales académicas.
5. **Conexión explícita**: Cada referencia cita el apartado(es) de TRAZA a los que contribuye (columna "Apartado TRAZA").
6. **Sin invenciones**: Si una referencia no se encuentra, se marca **[PENDIENTE]** y no se cita en documentos finales hasta verificarse.

---

## Próximos pasos para completar el marco

| Acción | Responsable | Plazo estimado |
|--------|-------------|----------------|
| Búsqueda sistemática en Scopus/Web of Science/Redalyc/Dialnet/Google Scholar para cada eje | Autor + Asesor metodológico | 2 semanas |
| Verificar DOI/URL de cada referencia candidata | Autor | 1 semana |
| Obtener documentos de acceso restringido (vía biblioteca institucional) | Autor + Biblioteca CBTIS/Universidad | 2 semanas |
| Redactar versión final con referencias verificadas | Autor | 1 semana |
| Revisión por asesor metodológico | Asesor | 1 semana |
| Integrar en `16_REFERENCIAS_APA7.md` y expediente integrador | Autor | 3 días |

> **Nota**: El marco teórico es **documento vivo**; se actualizará tras la revisión docente y el piloto si emergen nuevos aportes bibliográficos.