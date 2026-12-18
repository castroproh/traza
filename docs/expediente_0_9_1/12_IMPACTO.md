# 12. Impacto Social, Ecológico, Tecnológico y Sustentable — TRAZA 0.9.1

> **Vigencia:** «197 pruebas» y «0 vulnerabilidades» son del 2026-11-20. Ver
> [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md).

## 12.1 Impacto social

### Población beneficiaria directa
- **Estudiantes** de 3er/4to semestre de bachillerato tecnológico (CBTIS, CETIS, CECYTE) en primera materia de programación: ~30–40 por generación en CBTIS 224; escalable a ~500 planteles DGETI a nivel nacional.
- **Docentes** de programación: instrumento de diagnóstico formativo que complementa su observación, sin sustituir su criterio profesional.

### Beneficios sociales declarados (sin medir cuantitativamente aún)

| Beneficio | Descripción | Evidencia / Métrica futura |
|-----------|-------------|----------------------------|
| **Detección temprana de dificultades** | Identifica concepciones erróneas (límite `range`, acumulación, `and`/`or`, `return`/`print`, ámbito) en semanas 1–4, no en parcial final. | Piloto: tiempo hasta primera evidencia `supports`/`contradicts` vs. detección tradicional |
| **Reducción de brecha de comprensión** | Estudiantes con modelo mental frágil reciben retroalimentación específica (no "estudia más"), antes de que el tema avance. | Piloto: correlación hipótesis sin resolver → desempeño en evaluaciones posteriores |
| **Equidad de acceso** | Funciona en equipos escolares existentes, sin internet, sin cuentas, sin datos personales. No excluye por conectividad o privacidad. | Checklist viabilidad: 100% equipos compatibles en plantel |
| **Empoderamiento docente** | Exportación JSON con observaciones, inferencias, limitaciones → insumo para planeación didáctica, no "caja negra". | Revisión docente: utilidad percibida del resumen (escala Likert) |
| **Cultura de evidencia** | Estudiante aprende que "acertar no es entender"; `insufficient` normaliza la ambigüedad como parte del aprendizaje. | Piloto: cambio en autoeficacia / atribución (pre/post encuesta breve) |

> **No se afirma**: "TRAZA reduce la reprobación", "mejora el aprendizaje", "aumenta la matrícula". Estas son **hipótesis de impacto futuro**, requerirían estudio longitudinal controlado.

---

## 12.2 Impacto tecnológico

| Aportación tecnológica | Descripción | Grado de novedad |
|------------------------|-------------|------------------|
| **Ejecución real de CPython en navegador (Pyodide/WASM)** | Trazador `sys.settrace()` fiel a semántica oficial; no simulador ad-hoc. | Alta en contexto educativo mexicano (pocos precedentes en bachillerato) |
| **Arquitectura client-only (sin backend)** | Worker ESM + Pyodide local + localStorage; soberanía de datos, cero infraestructura servidor. | Media (patrón emergente: Pyodide, WasmEdge, WebContainers) |
| **Diagnóstico contrastivo determinista** | Reglas de evidencia puras (`supports`/`insufficient`/`contradicts`), selección adaptativa explicable, sin IA opaca. | Alta (difiere de *bug libraries* probabilísticas y tutores de caja negra) |
| **Simulador reproducible independiente** | Python puro, perfiles declarativos, semillas fijas, exportación JSON/CSV/MD; valida lógica sin estudiantes. | Media (práctica estándar en ITS research; rara en proyectos estudiantiles) |
| **Prototipo bayesiano experimental aislado** | Comparación justa (mismas sesiones) entre reglas deterministas y actualización bayesiana con supuestos declarados. | Alta (pocos proyectos documentan "camino no tomado" con misma transparencia) |
| **Ciclo PACT integrado** | Predicción bloqueada → Análisis real → Contraste adaptativo → Transferencia observacional → Resumen exportable. | Media (componentes conocidos; integración en herramienta única es aporte) |

---

## 12.3 Impacto ecológico (análisis realista)

| Factor | Análisis | Cuantificación (estimada) |
|--------|----------|---------------------------|
| **Reutilización de equipos existentes** | TRAZA corre en hardware de 4–6 años; no exige renovación. | Evita ~30 equipos nuevos × ~300 kg CO₂e c/u = **~9,000 kg CO₂e evitados** (estimación ciclo de vida) |
| **Ausencia de servidores dedicados** | Sin backend = sin servidores 24/7, sin refrigeración, sin red dedicada. | Ahorro vs. LMS cloud típico: ~50–200 kg CO₂e/año por plantel (estimado muy rough) |
| **Consumo en cliente** | Pyodide WASM: ~100–200 MB RAM, CPU pico durante traza (segundos). | ~0.5–2 Wh/sesión (estimado); despreciable vs. carga de pantalla |
| **Transferencia de datos** | Carga inicial ~15 MB Pyodide (una vez, cacheable). Offline después. | ~15 MB × 30 estudiantes = 450 MB/año → **< 1 kWh** en red |
| **Impresión de guías** | Papel: ~30 estudiantes × 25 págs = 750 hojas/año. | ~3.75 kg papel → **~10 kg CO₂e** (producción + transporte) |
| **Traslados a concursos** | Principal huella: transporte terrestre/aéreo. | Ver doc 11; variable según sede |

> **No se declaran**: "ahorro de X árboles", "carbono neutral", "eco-friendly". **Se presenta análisis de factores con estimaciones rough y fuentes declaradas**. La huella real depende de decisiones de implementación (hosting local vs. GitHub Pages, impresiones, viajes).

---

## 12.4 Sustentabilidad del proyecto

| Dimensión | Evaluación | Acciones para sostener |
|-----------|------------|------------------------|
| **Mantenimiento técnico** | ✅ Alta | Código TypeScript/Python limpio, tipado estricto, 197 pruebas, 0 vulns; dependencias estables (Vue 3, Pyodide 0.27 LTS). Actualización anual ~1–2 días. |
| **Independencia de servicios externos** | ✅ Alta | Sin API keys, sin CDN obligatorio (Pyodide local), sin auth providers. Funciona 100% en intranet aislada. |
| **Licencias** | ✅ Compatible | Vue (MIT), Pyodide (MPL-2.0), Vite (MIT), Vitest (MIT), Playwright (Apache-2.0), Python (PSF). Compatibles con distribución educativa gratuita. |
| **Distribución** | ✅ Simple | Archivos estáticos (`dist/`); copiables a USB, servidor local, GitHub Pages, cualquier hosting estático. |
| **Documentación** | 📝 En progreso | Expediente DGETI 0.9.0 + manuales técnico/usuario/docente; versionado en repo. |
| **Formación de relevos** | 📝 Pendiente | Documentar onboarding para futuros estudiantes/asesores; código comentado en puntos críticos. |
| **Evolución curricular** | 📝 Monitoreo | Alinear patrones a actualizaciones de programa DGETI (bucles, funciones, POO futuro). |
| **Financiamiento recurrente** | 📝 Bajo | Costos operativos mínimos (ver doc 11); principal variable: participación en concursos. |

---

## 12.5 Resumen de impacto (declaración honesta)

| Dimensión | Afirmación respaldada | NO afirmado (requiere evidencia) |
|-----------|----------------------|----------------------------------|
| **Social** | Instrumento accesible, sin PII, alineado a currículo, retroalimentación accionable diseñada. | Reducción de reprobación, cierre de brecha, mejora de equidad medida. |
| **Tecnológico** | Pyodide real + trazador fiel + arquitectura client-only + diagnóstico contrastivo determinista + simulador reproducible. | Superioridad técnica vs. todas las herramientas existentes. |
| **Ecológico** | Reutiliza hardware, sin servidores, baja transferencia, consumo cliente despreciable. Estimaciones rough documentadas. | "Cero huella", "carbono neutral", ahorros precisos. |
| **Sustentable** | Código mantenible, licencias compatibles, distribución simple, independencia externa. | Autosustento financiero garantizado, adopción nacional asegurada. |

> **Principio**: El impacto se **diseña y analiza**; la validación de su magnitud real es trabajo futuro (piloto, estudios de adopción, medición de huella real).