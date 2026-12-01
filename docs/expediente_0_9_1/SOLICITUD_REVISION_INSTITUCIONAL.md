# Solicitud de Revisiones Institucionales — TRAZA 0.9.1

**Proyecto**: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
**Versión**: 0.9.1
**Fecha**: 2026-11-20
**Dirigido a**: Dirección / Coordinación Académica / Jefatura Informática / Comité Ética — CBTIS 224
**Remitente**: [Nombre del estudiante], [Matrícula], [Correo institucional]

---

## Resumen de revisiones requeridas

| # | Revisión | Instancia responsable | Documento base | Estado | Plazo solicitado |
|---|----------|----------------------|----------------|--------|------------------|
| 1 | **Infraestructura tecnológica** | Jefatura Informática | `10_VIABILIDAD.md` (Checklist 15 ítems) | **Pendiente respuesta** | Semana 1 |
| 2 | **Datos institucionales (matrícula, reprobación)** | Coordinación Académica | `03_JUSTIFICACION.md` | **Pendiente respuesta** | Semana 2 |
| 3 | **Titularidad PI + estrategia licencia** | Dirección + Asesores + Jurídico | `13_PROPIEDAD_INTELECTUAL.md` | **Pendiente reunión** | Semana 1 |
| 4 | **Autorización protocolo piloto + ética** | Comité Ética + Dirección | `PROTOCOLO_PILOTO.md` | **Pendiente presentación** | Semana 4 |
| 5 | **Revisión docente instrumento (4 patrones)** | 2–3 Docentes Programación | `GUIA_REVISION_DOCENTE.md` | **Pendiente convocatoria** | Semana 5–6 |
| 6 | **Cotizaciones formales** | Administración + Proveedores | `11_FACTIBILIDAD_COSTOS.md` | **Pendiente solicitud** | Semana 3 |
| 7 | **Alineación metodológica con convocatoria** | Asesor Metodológico + Dirección | `06_METODOLOGIA.md` | **Pendiente P01** | Semana 2 |

---

## 1. Verificación de Infraestructura Tecnológica (Jefatura Informática)

**Documento base**: `10_VIABILIDAD.md` — Sección "Checklist institucional 15 ítems"

**Solicitud**: Completar y firmar el siguiente checklist confirmando que el CBTIS 224 cumple los requisitos técnicos para ejecutar TRAZA 0.8.0 en aulas de cómputo.

| # | Requisito técnico | Cumple (S/N) | Especificación / Observaciones |
|---|-------------------|--------------|--------------------------------|
| 1 | Navegador compatible (Chrome/Edge/Firefox ≥ 100) | | Versión: |
| 2 | WebAssembly habilitado | | |
| 3 | Web Workers (ES modules) permitidos | | |
| 4 | SharedArrayBuffer / COOP/COEP configurado | | Header `Cross-Origin-Opener-Policy: same-origin`<br>`Cross-Origin-Embedder-Policy: require-corp` |
| 5 | localStorage disponible (5 MB mínimo) | | |
| 6 | RAM ≥ 4 GB por equipo | | Modelo equipos: |
| 7 | Conexión a internet estable (solo carga inicial Pyodide ~15 MB) | | Ancho de banda: |
| 8 | Red local permite acceso a `localhost` / servidor intranet | | |
| 9 | Sistema operativo compatible (Windows 10+/Linux/macOS) | | SO: |
| 10 | Permisos para descargar Chromium (Playwright E2E) | | Solo para validación técnica |
| 11 | Proyector/pantalla para demostración docente | | |
| 12 | Aula con toma eléctrica por equipo | | |
| 13 | Respaldos de energía (UPS) deseables | | |
| 14 | Soporte TI disponible durante pilotos/concursos | | Horario: |
| 15 | Alojamiento: GitHub Pages (externo) O servidor intranet local | | Decisión: |

**Respuesta esperada**: Checklist firmado por Jefe de Informática con fecha y sello.

---

## 2. Datos Institucionales (Coordinación Académica)

**Documento base**: `03_JUSTIFICACION.md` — Dimensiones Educativa y Social

**Solicitud**: Proporcionar datos oficiales (con fuente y fecha) para fundamentar la justificación del proyecto.

| Dato requerido | Año/Periodo | Valor | Fuente oficial |
|----------------|-------------|-------|----------------|
| Matrícula total CBTIS 224 | 2025–2026 | | Estadística DGETI / Control escolar |
| Matrícula 3er/4to semestre (programación) | 2025–2026 | | Control escolar |
| Tasa de reprobación en Programación I/II | 2023–2025 | | Actas de evaluación / SIAA |
| Tasa de deserción en área de programación | 2023–2025 | | Control escolar |
| Número de docentes de programación | 2025–2026 | | Planta docente |
| Horas semanales de programación (plan DGETI) | Vigente | | Programa oficial |

**Uso**: Únicamente para fundamentar la justificación en el expediente DGETI. No se publican datos nominales.

---

## 3. Titularidad de Propiedad Intelectual (Dirección + Asesores + Jurídico)

**Documento base**: `13_PROPIEDAD_INTELECTUAL.md` — Sección "5 Cuestiones de titularidad que DEBEN resolverse"

**Solicitud**: Convocar reunión formal para definir y documentar decisiones sobre:

| Cuestión | Decisión requerida | Acta esperada |
|----------|-------------------|---------------|
| **Autor principal** | ¿El estudiante es autor único del código/metodología? | Sí/No + fundamento |
| **Obra en comisión** | ¿El plantel considera que es obra realizada en comisión de servicio? | Sí/No + base legal |
| **Menores de edad** | ¿El estudiante era menor al crear la obra? Cesión padres/tutores | Documento cesión |
| **Coautoría asesores** | ¿Asesores técnico/metodológico son coautores? % participación | % cada uno |
| **Derechos del plantel** | ¿Qué derechos reclama CBTIS 224? (licencia, marca, explotación) | Detalle |
| **Licencia de publicación** | ¿MIT / Apache-2.0 / GPL-3.0 / MPL-2.0 / Propietaria? | Decisión + fundamento |
| **Registro INDAUTOR** | ¿Quién tramita? ¿A nombre de quién? | Titular / Apoderado |
| **Marca "TRAZA"** | ¿Registro de marca? ¿Titular? | Decisión |

**Resultado esperado**: Acta de reunión firmada por todos los participantes con decisiones explícitas.

---

## 4. Autorización Protocolo Piloto + Ética (Comité Ética + Dirección)

**Documento base**: `PROTOCOLO_PILOTO.md` — Completo (PI, diseño, instrumentos, ética, cronograma)

**Solicitud**:
1. **Revisión metodológica**: Asesor metodológico valida diseño (exploratorio, mixto, n=20–30, sin grupo control).
2. **Presentación a Comité de Ética**: Entregar protocolo + formularios consentimiento/asentimiento.
3. **Dictamen favorable**: Comité emite resolución por escrito.
4. **Autorización Dirección**: Director aprueba ejecución en plantel.

**Formularios incluidos en protocolo**:
- Consentimiento informado padres/tutores (menores < 18)
- Asentimiento estudiante (lenguaje adaptado)
- Hoja de información del estudio
- Registro de IDs aleatorios (custodia docente responsable)

**Compromiso**: No iniciar reclutamiento ni recopilación sin **todos los documentos firmados**.

---

## 5. Revisión Docente del Instrumento (2–3 Docentes Programación)

**Documento base**: `GUIA_REVISION_DOCENTE.md` — Matriz 10 criterios × 4 patrones + acta firmas

**Solicitud**:
1. Identificar 2–3 docentes de programación (CBTIS 224 o red DGETI) con ≥2 años experiencia.
2. Distribuir: `GUIA_REVISION_DOCENTE.md` + App TRAZA 0.8.0 + PDFs referencia (banco, ejercicios, matrices).
3. Cada revisor completa **una matriz por patrón** (4 × ~25 min = ~100 min) + matriz global + firma.
4. Consolidar observaciones en `GUIA_REVISION_DOCENTE.md` (Sección 8: Registro de cambios).
5. Entregar actas firmadas para anexar al expediente.

**Perfil revisor**: Ver `GUIA_REVISION_DOCENTE.md` Sección 2.

---

## 6. Cotizaciones Formales (Administración + Proveedores)

**Documento base**: `11_FACTIBILIDAD_COSTOS.md` — Tabla "Costos estimados (rangos, no cotizaciones finales)"

**Solicitud**: Obtener **mínimo 3 cotizaciones por concepto** para convertir estimaciones en presupuesto real.

| Concepto | Especificación | Proveedores sugeridos |
|----------|----------------|----------------------|
| Impresión guía estudiante (30 × 15 págs) | Color, encuadernado, papel 90g | 3 copisterías locales |
| Impresión guía docente (5 × 10 págs) | Color, grapado | 3 copisterías locales |
| Traslado concurso estatal (3 pers, 2 días) | Autobús, viáticos, hospedaje | 3 líneas de autobús / agencias |
| Traslado concurso nacional (3 pers, 4 días) | Vuelos, hospedaje, viáticos | 3 aerolíneas / agencias |
| Registro INDAUTOR (software + marca) | Tarifas oficiales 2024 | INDAUTOR directo |
| Alojamiento web (si no GitHub Pages) | Hosting estático + SSL | 3 proveedores |

**Entrega**: Cotizaciones en PDF con RFC, vigencia, desglose IVA, firmadas por proveedor.

---

## 7. Alineación Metodológica (Asesor Metodológico + Dirección)

**Documento base**: `06_METODOLOGIA.md` — Requiere convocatoria oficial (P01)

**Solicitud**: Una vez recibida la convocatoria/rúbrica oficial (P01), revisar y ajustar:
- Definición de "investigación tecnológica" según DGETI 2027.
- Correspondencia componente-metodológico ↔ criterio-rúbrica.
- Evidencias requeridas por cada criterio de evaluación.
- Formato de entrega (PDF/DOCX, páginas, anexos, portada).

---

## Formato de respuesta institucional

Para cada revisión, se espera respuesta por escrito (oficio/correo oficial) con:

| Campo | Descripción |
|-------|-------------|
| **Asunto** | Respuesta: [Nombre revisión] — TRAZA 0.9.1 |
| **Destinatario** | [Estudiante] + [Asesores] |
| **Remitente** | Instancia responsable (firma + cargo + sello) |
| **Fecha** | DD/MM/AAAA |
| **Contenido** | Decisión / Información solicitada / Observaciones / Próximos pasos |
| **Anexos** | Documentos generados (checklist firmado, acta, cotizaciones, dictamen) |

---

## Compromisos del solicitante

1. **Trazabilidad**: Cada respuesta se archiva en `docs/expediente_0_9_1/anexos/revision_institucional/`.
2. **Actualización**: El expediente se actualiza con la información recibida (matriz cumplimiento, justificación, viabilidad, costos, PI).
3. **Confidencialidad**: Datos institucionales se usan solo para el expediente DGETI.
4. **Plazos**: Se respetan los plazos solicitados; se informa de desviaciones con antelación.

---

## Contacto para dudas

| Rol | Nombre | Correo | Teléfono |
|-----|--------|--------|----------|
| Estudiante/Autor | [Nombre] | [correo@cbtis224.edu.mx] | [Tel] |
| Asesor técnico | [Nombre] | [correo] | [Tel] |
| Asesor metodológico | [Nombre] | [correo] | [Tel] |

---

**Atentamente,**

__________________________
**[Nombre del estudiante]**
Estudiante, CBTIS 224
[Fecha]

**Con copia a:**
- Asesor técnico
- Asesor metodológico
- Dirección CBTIS 224