# Solicitud de Documentación Oficial DGETI 2027

> **Vigencia:** las cifras «197 pruebas / 17 E2E / 0 vulnerabilidades» son del 2026-11-20.
> Ver [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md) antes de enviar este modelo.

**Proyecto**: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
**Versión**: 0.9.1
**Fecha**: 2026-11-20
**Dirigido a**: Coordinación DGETI — CBTIS 224, Culiacán, Sinaloa
**Remitente**: [Nombre del estudiante], [Matrícula], [Correo institucional]
**Asesor técnico**: [Nombre, cargo, correo]
**Asesor metodológico**: [Nombre, cargo, correo]

---

## Objetivo de la solicitud

Obtener la **convocatoria oficial completa** y la **rúbrica de evaluación vigente** del **XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027** (Categoría Alumno, Modalidad Prototipo de desarrollo de software) para asegurar que el expediente TRAZA cumple con todos los requisitos formales y criterios de evaluación actuales.

---

## Documentos requeridos

| # | Documento | Descripción | Formato esperado |
|---|-----------|-------------|------------------|
| 1 | **Convocatoria oficial 2027** | Texto completo con bases, requisitos, fechas, categorías, modalidades, documentos de entrega, criterios de elegibilidad | PDF oficial con membrete/logos DGETI |
| 2 | **Rúbrica de evaluación** | Criterios de calificación por apartado (puntajes, pesos, descriptores de desempeño), formato de acta de evaluación | PDF/Excel oficial |
| 3 | **Formatos de entrega** | Plantillas oficiales: portada, índice, declaraciones de autoría, cartas de asesores, constancias de originalidad | DOCX/PDF editables |
| 4 | **Cronograma oficial** | Fechas límite: registro, entrega estatal, entrega regional, entrega nacional, exposición | PDF/Calendario |
| 5 | **Lineamientos de propiedad intelectual** | Requisitos DGETI sobre registro, titularidad, licencias, cesiones para proyectos estudiantiles | PDF oficial |
| 6 | **Requisitos éticos** | Lineamientos para proyectos con participantes humanos (menores), comités de ética, consentimientos | PDF oficial |

---

## Justificación

El proyecto TRAZA se encuentra en fase de consolidación documental (versión 0.9.1) para participar en la fase local/estatal del concurso. El expediente actual contiene:

- **Prototipo técnico verificado**: TRAZA 0.8.0 (197 pruebas unitarias, 17 E2E, 0 vulnerabilidades, Pyodide 0.27.2, Vue 3, TypeScript estricto).
- **17 apartados DGETI documentados** con estados trazables (VERIFICADO/REPORTADO/PENDIENTE/BLOQUEADO).
- **Marco teórico estructurado** (6 ejes, 42 referencias candidatas en verificación).
- **Protocolo piloto exploratorio** diseñado y listo para revisión ética.
- **Análisis de propiedad intelectual** con 7 activos identificados y estrategia preliminar.

**Para garantizar alineación total**, es indispensable contar con la documentación oficial vigente 2027. La información disponible públicamente o de convocatorias anteriores puede no reflejar los requisitos actuales.

---

## Compromisos del solicitante

1. **Uso exclusivo** para la preparación del expediente TRAZA para el concurso DGETI 2027.
2. **Confidencialidad** de cualquier información no pública contenida en los documentos.
3. **Entrega oportuna** del expediente final en los formatos y plazos que establezca la convocatoria.
4. **Actualización inmediata** del expediente si la convocatoria/rúbrica difiere de lo asumido.

---

## Datos de contacto para respuesta

| Dato | Información |
|------|-------------|
| **Estudiante** | [Nombre completo] |
| **Matrícula** | [Número] |
| **Plantel** | CBTIS 224, Culiacán, Sinaloa |
| **Correo institucional** | [correo@cbtis224.edu.mx] |
| **Teléfono** | [Número] |
| **Asesor técnico** | [Nombre, correo, teléfono] |
| **Asesor metodológico** | [Nombre, correo, teléfono] |
| **Director/Responsable plantel** | [Nombre, cargo, correo] |

---

## Anexo: Resumen del proyecto TRAZA (para contextualizar la solicitud)

**TRAZA** es una aplicación web educativa que implementa el **ciclo PACT** (Predicción → Análisis → Contraste → Transferencia → Resumen) para diagnosticar el razonamiento algorítmico de estudiantes principiantes de programación (bachillerato tecnológico).

- **Tecnologías**: Vue 3, TypeScript, Vite, Pyodide 0.27.2 (CPython en WebAssembly), Web Worker ESM, `sys.settrace()`.
- **Arquitectura**: Client-only, sin backend, sin cuentas, sin PII, offline tras carga inicial.
- **Diagnóstico**: 4 patrones (RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES), 11 hipótesis contrastivas, 26 micropruebas adaptativas, evidencias `supports`/`insufficient`/`contradicts`.
- **Validación técnica**: 197 pruebas unitarias/integración + 17 E2E (Playwright/Chromium/Pyodide real) = 0 fallos; typecheck limpio; build reproducible; 0 vulnerabilidades `npm audit`.
- **Simulador reproducible**: 3 experimentos (canónico 740 sesiones, ruido 2,960, selectores 4,440) con perfiles sintéticos y semillas fijas.
- **Estado pedagógico**: Revisión docente y piloto exploratorio **planificados y documentados**, pendientes de autorización institucional.

---

**Atentamente,**

__________________________
**[Nombre del estudiante]**
Estudiante, CBTIS 224
[Fecha]

**Visto bueno asesor técnico:**

__________________________
**[Nombre del asesor técnico]**
[Cargo], CBTIS 224
[Fecha]

**Visto bueno asesor metodológico:**

__________________________
**[Nombre del asesor metodológico]**
[Cargo], CBTIS 224
[Fecha]

**Autorización dirección plantel:**

__________________________
**[Nombre del director/responsable]**
Director, CBTIS 224
[Fecha] — Sello institucional