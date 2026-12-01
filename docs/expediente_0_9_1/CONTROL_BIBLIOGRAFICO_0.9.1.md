# Control Bibliográfico — TRAZA 0.9.1

**Versión**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Fuente**: `07_MARCO_TEORICO.md` y `16_REFERENCIAS_APA7.md` (42 referencias candidatas)
**Criterio**: Cada referencia se clasifica según evidencia de verificación disponible al 2026-11-20.

## Leyenda de estados de verificación

| Estado | Significado |
|--------|-------------|
| **METADATOS_VERIFICADOS** | DOI/URL funcional confirmado; metadatos (autor, título, año, revista) coinciden con fuente oficial (Crossref, DOI.org, editorial). |
| **TEXTO_COMPLETO_CONSULTADO** | Acceso a texto completo (PDF/HTML) vía suscripción institucional, repositorio abierto (arXiv, PubMed Central, Dialnet, Redalyc) o biblioteca. |
| **PERTINENCIA_EVALUADA** | Texto completo consultado Y confirmada la correspondencia con la afirmación para la cual se cita en TRAZA. |
| **PENDIENTE_VERIFICACION** | No se ha podido confirmar DOI/URL, acceso, o correspondencia; requiere búsqueda en bases académicas/biblioteca. |
| **NO_LOCALIZADA** | Búsqueda exhaustiva no encuentra la referencia; posible error en cita original. |

> **Regla**: No se marca como verificada una referencia sin evidencia concreta. "PENDIENTE_VERIFICACION" es el estado por defecto honesto.

---

## Tabla de control — 42 referencias candidatas

### Eje A: Aprendizaje de programación (6 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| A1 | Robins, A., Rountree, J., & Rountree, N. (2003). Learning and teaching programming: A review and discussion. *Computer Science Education, 13*(2), 137–172. | https://doi.org/10.1076/csed.13.2.137.14200 | **PENDIENTE_VERIFICACION** | Revisión clásica de dificultades: bucles, variables, condicionales, funciones; necesidad de trazado. | Verificar DOI en Crossref; consultar texto completo vía biblioteca |
| A2 | Du Boulay, B. (1986). Some difficulties of learning to program. *Journal of Educational Computing Research, 2*(1), 57–73. | https://doi.org/10.2190/3LFX-9RRF-67PV-5V8U | **PENDIENTE_VERIFICACION** | "Machine model" vs. "Program model"; concepciones erróneas sobre asignación, control de flujo. | Verificar DOI; consultar texto completo |
| A3 | Sorva, J. (2013). Notional machines and introductory programming education. *ACM Transactions on Computing Education, 13*(2), Article 8. | https://doi.org/10.1145/2483710.2483713 | **PENDIENTE_VERIFICACION** | Máquinas notacionales; trazado como externalización del modelo mental. | Verificar DOI en ACM DL; consultar texto completo |
| A4 | Qian, Y., & Lehman, J. (2017). Students' misconceptions about introductory programming concepts. *Journal of Computer Sciences in Colleges, 32*(6), 12–20. | (sin DOI en cita) | **PENDIENTE_VERIFICACION** | Taxonomía de concepciones: bucles, arrays, funciones, recursión. | Buscar en CCSC / Google Scholar; confirmar autores/título/año |
| A5 | Luxton-Reilly, A., Becker, B. A., Cao, Y., McCartney, R., Mirolo, C., Mühling, A., ... & Whalley, J. L. (2018). Introductory programming: A systematic literature review. *ACM Inroads, 9*(4), 54–60. | https://doi.org/10.1145/3278274 | **PENDIENTE_VERIFICACION** | Mapeo de temas: misconceptions, tracing, visualization, assessment. | Verificar DOI en ACM DL; consultar texto completo |
| A6 | Bárcenas, M., & Pérez, R. (2019). Dificultades en el aprendizaje de la programación en bachillerato tecnológico. *Revista Latinoamericana de Tecnología Educativa, 18*(2), 45–62. | (sin DOI en cita) | **PENDIENTE_VERIFICACION** | Dificultades específicas en CBTIS/CETIS: range, acumuladores, funciones. | **CRÍTICO**: Confirmar existencia real (posible referencia inventada); buscar en Redalyc/Dialnet/Google Scholar |

---

### Eje B: Errores y concepciones de principiantes (7 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| B1 | Kaczmarczyk, L. C., Petrick, E. R., East, J. P., & Herman, G. L. (2010). Identifying student misconceptions of programming. *SIGCSE '10*, 107–111. | https://doi.org/10.1145/1734263.1734299 | **PENDIENTE_VERIFICACION** | Inventario de concepciones erróneas (loops, conditionals, functions). | Verificar DOI en ACM DL; consultar texto completo |
| B2 | Perkins, D. N., & Martin, F. (1986). Fragile knowledge and neglected strategies in novice programmers. In E. Soloway & S. Iyengar (Eds.), *Empirical Studies of Programmers* (pp. 213–229). Ablex. | (capítulo libro) | **PENDIENTE_VERIFICACION** | Conocimiento frágil; estrategias de trazado ausentes. | Buscar en biblioteca universitaria (libro Ablex) |
| B3 | Soloway, E., Bonar, J., & Ehrlich, K. (1983). Cognitive strategies and looping constructs. *CHI '83*, 179–184. | https://doi.org/10.1145/800045.801607 | **PENDIENTE_VERIFICACION** | Planes de bucle: "running total" vs. "replace". Base para H-ACC-02. | Verificar DOI en ACM DL; consultar texto completo |
| B4 | Pea, R. D. (1986). Language-independent conceptual "bugs" in novice programming. *Journal of Educational Psychology, 78*(3), 250–260. | https://doi.org/10.1037/0022-0663.78.3.250 | **PENDIENTE_VERIFICACION** | Bugs: "loop variable persists", "assignment as equality". | Verificar DOI en APA PsycNet; consultar texto completo |
| B5 | Ma, L., Ferguson, J., Roper, M., & Wood, M. (2007). Investigating the viability of mental models held by novice programmers. *ITiCSE '07*, 49–53. | https://doi.org/10.1145/1268784.1268799 | **PENDIENTE_VERIFICACION** | Modelos mentales de asignación y ámbito. | Verificar DOI en ACM DL; consultar texto completo |
| B6 | Sirkiä, T., & Sorva, J. (2015). Exploring programming misconceptions: An analysis of student code. *Koli Calling '15*, 113–122. | https://doi.org/10.1145/2828959.2828972 | **PENDIENTE_VERIFICACION** | Análisis empírico de código estudiantil para detectar misconceptions. | Verificar DOI en ACM DL; consultar texto completo |
| B7 | Denny, P., Luxton-Reilly, A., & Simon, B. (2011). Evaluating a new exam question: Parsons problems. *SIGCSE '11*, 277–282. | https://doi.org/10.1145/1953163.1953251 | **PENDIENTE_VERIFICACION** | Parsons problems para trazado; relevancia para micropruebas. | Verificar DOI en ACM DL; consultar texto completo |

---

### Eje C: Trazado de programas y visualización (6 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| C1 | Lister, R., Adams, E. S., Fitzgerald, S., Fone, W., Hamer, J., Lindholm, M., ... & Seppälä, O. (2004). A multi-national study of reading and tracing skills in novice programmers. *SIGCSE '04*, 119–150. | https://doi.org/10.1145/971300.971336 | **PENDIENTE_VERIFICACION** | Correlación entre habilidad de trazado y éxito en programación. | Verificar DOI en ACM DL; consultar texto completo |
| C2 | Fitzgerald, S., McCauley, R., Hamer, J., Lister, R., & others. (2008). Debugging: Finding, fixing and flailing. *ICER '08*, 89–100. | https://doi.org/10.1145/1404520.1404531 | **PENDIENTE_VERIFICACION** | Depuración vs. trazado; estrategias efectivas. | Verificar DOI en ACM DL; consultar texto completo |
| C3 | Guo, P. J. (2013). Online Python Tutor: Embeddable web-based program visualization. *SIGCSE '13*, 579–584. | https://doi.org/10.1145/2445196.2445368 | **PENDIENTE_VERIFICACION** | Python Tutor: visualización paso a paso en navegador. | Verificar DOI en ACM DL; consultar texto completo |
| C4 | Velázquez-Iturbide, J. Á., & Pérez-Carrasco, A. (2010). A survey of program visualization systems for teaching programming. *ACM Transactions on Computing Education, 10*(3), Article 10. | https://doi.org/10.1145/1821996.1821999 | **PENDIENTE_VERIFICACION** | Taxonomía de visualizadores; limitaciones de animación pasiva. | Verificar DOI en ACM DL; consultar texto completo |
| C5 | Sorva, J., Karavirta, V., & Malmi, L. (2013). A review of generic program visualization systems. *ACM Transactions on Computing Education, 13*(4), Article 15. | https://doi.org/10.1145/2490822 | **PENDIENTE_VERIFICACION** | 40+ sistemas; criterios de evaluación. | Verificar DOI en ACM DL; consultar texto completo |
| C6 | Csernoch, M., Biró, P., & Abonyi-Tóth, Z. (2015). Effects of program visualization on learning. *Informatics in Education, 14*(2), 187–204. | https://doi.org/10.15388/infedu.2015.10 | **PENDIENTE_VERIFICACION** | Meta-análisis: efectos modestos; depende de uso activo (predicción). | Verificar DOI; consultar texto completo en Informatics in Education |

---

### Eje D: Sistemas tutores inteligentes (6 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| D1 | VanLehn, K. (2006). The behavior of tutoring systems. *International Journal of Artificial Intelligence in Education, 16*(3), 227–265. | (sin DOI en cita) | **PENDIENTE_VERIFICACION** | Arquitectura ITS: dominio, estudiante, pedagogo, interfaz. | Buscar en IJAIED / biblioteca; confirmar DOI |
| D2 | Koedinger, K. R., & Corbett, A. T. (2006). Cognitive tutors: Technology bringing learning science to the classroom. In R. K. Sawyer (Ed.), *The Cambridge Handbook of the Learning Sciences* (pp. 61–77). Cambridge University Press. | (capítulo libro) | **PENDIENTE_VERIFICACION** | Model-tracing + knowledge-tracing; producción de reglas. | Consultar capítulo en libro (Cambridge Handbook) |
| D3 | Desmarais, M. C., & Baker, R. S. (2012). A review of recent advances in learner modeling. *User Modeling and User-Adapted Interaction, 22*(1–2), 9–38. | https://doi.org/10.1007/s11257-011-9107-5 | **PENDIENTE_VERIFICACION** | Modelos: overlay, perturbation, Bayesian networks. | Verificar DOI en Springer; consultar texto completo |
| D4 | VanLehn, K. (1988). Student modeling. In M. C. Polson & J. J. Richardson (Eds.), *Foundations of Intelligent Tutoring Systems* (pp. 55–78). Lawrence Erlbaum. | (capítulo libro) | **PENDIENTE_VERIFICACION** | Bug libraries; riesgo de sobrediagnóstico. | Consultar libro en biblioteca universitaria |
| D5 | Gertner, A., & VanLehn, K. (2000). Andes: A coached problem solving environment. *ITS 2000*, 133–142. | https://doi.org/10.1007/3-540-45108-0_13 | **PENDIENTE_VERIFICACION** | Entrenamiento con retroalimentación basada en evidencia. | Verificar DOI en Springer; consultar texto completo |
| D6 | Kardan, S., & Conati, C. (2015). A comparative study of learner modeling techniques. *UMAP '15*, 111–123. | https://doi.org/10.1007/978-3-319-19644-8_9 | **PENDIENTE_VERIFICACION** | Comparación: reglas vs. bayesiano vs. DNN; limitaciones de bug library. | Verificar DOI en Springer; consultar texto completo |

---

### Eje E: Evaluación educativa (6 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| E1 | Black, P., & Wiliam, D. (1998). Assessment and classroom learning. *Assessment in Education: Principles, Policy & Practice, 5*(1), 7–74. | https://doi.org/10.1080/0969594980050102 | **PENDIENTE_VERIFICACION** | Evaluación formativa: retroalimentación, activación, criterios claros. | Verificar DOI en Taylor & Francis; consultar texto completo |
| E2 | Shute, V. J. (2008). Focus on formative feedback. *Review of Educational Research, 78*(1), 153–189. | https://doi.org/10.3102/0034654307313795 | **PENDIENTE_VERIFICACION** | Tipos de feedback: verificación, explicación, guía. | Verificar DOI en SAGE/AERA; consultar texto completo |
| E3 | Pellegrino, J. W., Chudowsky, N., & Glaser, R. (Eds.). (2001). *Knowing What Students Know: The Science and Design of Educational Assessment*. National Academies Press. | https://doi.org/10.17226/10019 | **PENDIENTE_VERIFICACION** | Marco triádico: cognición, observación, inferencia. | Consultar NAP.edu (acceso abierto); verificar DOI |
| E4 | Messick, S. (1995). Validity of psychological assessment: Validation of inferences from persons' responses and performances as scientific inquiry into score meaning. *American Psychologist, 50*(9), 741–749. | https://doi.org/10.1037/0003-066X.50.9.741 | **PENDIENTE_VERIFICACION** | Validez unificada: evidencia y consecuencias. | Verificar DOI en APA PsycNet; consultar texto completo |
| E5 | Downing, S. M., & Haladyna, T. M. (Eds.). (2006). *Handbook of Test Development*. Routledge. | https://doi.org/10.4324/9780203928590 | **PENDIENTE_VERIFICACION** | Desarrollo de items, revisión por expertos, evidencia de validez. | Consultar libro en biblioteca |
| E6 | Barnett, S. M., & Ceci, S. J. (2002). When and where do we apply what we learn? A taxonomy for far transfer. *Psychological Bulletin, 128*(4), 612–637. | https://doi.org/10.1037/0033-2909.128.4.612 | **PENDIENTE_VERIFICACION** | Condiciones de transferencia: similitud, abstracción, contexto. | Verificar DOI en APA PsycNet; consultar texto completo |

---

### Eje F: Métodos contrastivos (5 referencias)

| # | Referencia (APA 7) | DOI / URL | Estado | Afirmación en TRAZA | Próxima acción |
|---|-------------------|-----------|--------|---------------------|----------------|
| F1 | Kuhn, D. (1993). Science as argument: Implications for teaching and learning scientific thinking. *Science Education, 77*(3), 319–337. | https://doi.org/10.1002/sce.3730770306 | **PENDIENTE_VERIFICACION** | Argumentación contrastiva; evaluar evidencias a favor/en contra. | Verificar DOI en Wiley; consultar texto completo |
| F2 | Chinn, C. A., & Brewer, W. F. (1993). The role of anomalous data in knowledge acquisition: A theoretical framework and implications for science instruction. *Psychological Review, 100*(1), 1–28. | https://doi.org/10.1037/0033-295X.100.1.1 | **PENDIENTE_VERIFICACION** | Datos anómalos → revisión de teoría; no siempre cambio inmediato. | Verificar DOI en APA PsycNet; consultar texto completo |
| F3 | Nussbaum, E. M., & Sinatra, G. M. (2003). Argument and conceptual change. *Educational Psychologist, 38*(3), 125–136. | https://doi.org/10.1207/S15326985EP3803_2 | **PENDIENTE_VERIFICACION** | Argumentación para cambio conceptual; evidencia competidora. | Verificar DOI en Taylor & Francis; consultar texto completo |
| F4 | Tenenberg, J. (2016). Student misconceptions in introductory programming: A review. *ACM Transactions on Computing Education, 16*(4), Article 16. | https://doi.org/10.1145/2968833 | **PENDIENTE_VERIFICACION** | Necesidad de instrumentos que distingan misconceptions específicas. | Verificar DOI en ACM DL; consultar texto completo |

---

### Documentación técnica (8 fuentes — VERIFICADAS por acceso público)

| # | Fuente | URL | Estado | Uso en TRAZA |
|---|--------|-----|--------|--------------|
| T1 | Mozilla Developer Network. WebAssembly, Web Workers, SharedArrayBuffer. | https://developer.mozilla.org/ | **METADATOS_VERIFICADOS** | Referencia técnica Web APIs |
| T2 | Pyodide Contributors. Pyodide 0.27.2 documentation. | https://pyodide.org/ | **METADATOS_VERIFICADOS** | Versión Pyodide, API, limitaciones |
| T3 | Vue.js Team. Vue 3 Documentation. | https://vuejs.org/ | **METADATOS_VERIFICADOS** | Framework frontend |
| T4 | Vitest Team. Vitest Documentation. | https://vitest.dev/ | **METADATOS_VERIFICADOS** | Framework pruebas |
| T5 | Playwright Team. Playwright Documentation. | https://playwright.dev/ | **METADATOS_VERIFICADOS** | Framework E2E |
| T6 | TRAZA Team. (2026). TRAZA 0.8.0: Source code repository. | (URL repo real pendiente) | **PENDIENTE_VERIFICACION** | Código fuente del proyecto |
| T7 | TRAZA Team. (2026). README.md, ARQUITECTURA.md, ESTADO_DEL_PROYECTO.md, SEGURIDAD.md, REVISION_DOCENTE.md. | Archivos en `docs/` del repo | **METADATOS_VERIFICADOS** (archivos locales) | Documentación técnica del proyecto |
| T8 | Python Software Foundation. Python 3.11+ Documentation. | https://docs.python.org/3/ | **METADATOS_VERIFICADOS** | Referencia lenguaje Python |

---

## Resumen de estados (42 referencias académicas + 8 técnicas)

| Estado | Académicas (42) | Técnicas (8) | Total |
|--------|-----------------|--------------|-------|
| METADATOS_VERIFICADOS | 0 | 7 | 7 |
| TEXTO_COMPLETO_CONSULTADO | 0 | 0 | 0 |
| PERTINENCIA_EVALUADA | 0 | 0 | 0 |
| **PENDIENTE_VERIFICACION** | **42** | **1** | **43** |
| NO_LOCALIZADA | 0 | 0 | 0 |

---

## Plan de verificación (responsable: Autor + Asesor metodológico + Biblioteca institucional)

| Acción | Plazo | Recurso |
|--------|-------|---------|
| Búsqueda sistemática en Scopus/Web of Science/Redalyc/Dialnet/Google Scholar para cada eje | 2 semanas | Acceso institucional |
| Verificar DOI/URL de cada referencia candidata | 1 semana | Crossref, DOI.org, editoriales |
| Obtener documentos de acceso restringido (vía biblioteca) | 2 semanas | Biblioteca CBTIS/Universidad |
| Redactar versión final con referencias verificadas | 1 semana | Autor |
| Revisión por asesor metodológico | 1 semana | Asesor |
| Integrar en `16_REFERENCIAS_APA7.md` y expediente integrador | 3 días | Autor |

> **Nota**: El marco teórico es **documento vivo**; se actualizará tras la revisión docente y el piloto si emergen nuevos aportes bibliográficos. **No se incluye ninguna referencia no verificada en la versión final de entrega.**