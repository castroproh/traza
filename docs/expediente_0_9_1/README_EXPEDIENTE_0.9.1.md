# README — Expediente TRAZA DGETI 0.9.1

> **Vigencia:** corte histórico del 2026-11-20. Las cifras 197/17 y los estados «VERIFICADO» sin
> artefacto no describen el árbol de la Fase 2. Leer [`NOTA_DE_VIGENCIA_FASE2.md`](NOTA_DE_VIGENCIA_FASE2.md)
> y [`../estado/ESTADO_ACTUAL.md`](../estado/ESTADO_ACTUAL.md) antes de citar este expediente.

**Proyecto**: TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico
**Versión expediente**: 0.9.1-consolidada
**Fecha**: 2026-11-20
**Concurso**: XXIX Concurso Nacional de Prototipos y Proyectos de Emprendimiento DGETI 2027
**Categoría**: Alumno
**Modalidad**: Prototipo de desarrollo de software
**Plantel**: CBTIS 224, Culiacán, Sinaloa

---

## Estructura del expediente

```
docs/expediente_0_9_1/
├── 00_MATRIZ_CUMPLIMIENTO_DGETI.md      # Matriz interna de los 17 requisitos declarados
├── 01_INTRODUCCION.md                    # Requisito 1: Introducción
├── 02_PLANTEAMIENTO_PROBLEMA.md          # Requisito 2: Planteamiento del problema
├── 03_JUSTIFICACION.md                   # Requisito 3: Justificación
├── 04_HIPOTESIS.md                       # Requisito 4: Hipótesis
├── 05_OBJETIVOS.md                       # Requisito 5: Objetivos
├── 06_METODOLOGIA.md                     # Requisito 6: Metodología
├── 07_MARCO_TEORICO.md                   # Requisito 7: Marco teórico
├── 08_DESARROLLO_IMPLEMENTACION.md       # Requisito 8: Desarrollo e implementación
├── 09_PROPUESTA_VALOR.md                 # Requisito 9: Propuesta de valor
├── 10_VIABILIDAD.md                      # Requisito 10: Viabilidad
├── 11_FACTIBILIDAD_COSTOS.md             # Requisito 11: Factibilidad técnica y financiera
├── 12_IMPACTO.md                         # Requisito 12: Impacto
├── 13_PROPIEDAD_INTELECTUAL.md           # Requisito 13: Propiedad intelectual
├── 14_ANALISIS_RESULTADOS.md             # Requisito 14: Análisis de resultados
├── 15_CONCLUSIONES_PROVISIONALES.md      # Requisito 15: Conclusiones provisionales
├── 16_REFERENCIAS_APA7.md                # Requisito 16: Referencias bibliográficas
├── 17_ANEXOS.md                          # Requisito 17: Anexos
├── EXPEDIENTE_TRAZA_DGETI.md             # Integrador maestro (17 + soporte)
├── PROTOCOLO_PILOTO.md                   # Protocolo piloto exploratorio
├── GUIA_REVISION_DOCENTE.md              # Guía revisión docente (4 patrones)
├── CONTROL_BIBLIOGRAFICO_0.9.1.md        # Control individual 42 referencias
├── MATRIZ_PENDIENTES_0.9.1.md            # Pendientes priorizados con grafo dependencias
├── MATRIZ_PENDIENTES.md                  # Matriz complementaria heredada, con IDs propios
├── SOLICITUD_DOCUMENTACION_DGETI.md      # Modelo oficio convocatoria/rúbrica 2027
├── SOLICITUD_REVISION_INSTITUCIONAL.md   # Modelo oficio 7 revisiones internas
├── CONTROL_DE_CAMBIOS_0.9.1.md           # Trazabilidad 0.9.0 → 0.9.1
└── README_EXPEDIENTE_0.9.1.md            # Este archivo
```

**Expediente anterior preservado**: `docs/expediente_0_9/` (inalterado, versión 0.9.0-borrador)

---

## Convenciones internas de estado del expediente 0.9.1

| Estado | Significado | Uso |
|--------|-------------|-----|
| **VERIFICADO** | Evidencia documental o técnica comprobable y reproducible | Pruebas ejecutadas, código fuente, resultados simulador reproducibles, arquitectura documentada |
| **REPORTADO** | Resultado registrado pero no validado independientemente | Análisis estructurados, checklists completados, estimaciones con base declarada |
| **PENDIENTE** | Falta producir, revisar o completar; acción interna | Búsqueda bibliográfica, generación anexos, actualizaciones post-revisión/piloto |
| **BLOQUEADO** | Depende de institución, autoridad, tercero o autorización externa | Convocatoria DGETI, comité ética, titularidad PI, cotizaciones formales, infraestructura plantel |

> Esta es la taxonomía interna del expediente, no una clasificación publicada por DGETI. No se marca VERIFICADO solo por existir un archivo: debe haber evidencia comprobable.

La matriz `MATRIZ_PENDIENTES_0.9.1.md` es la referencia de seguimiento citada por este README y el documento integrador. `MATRIZ_PENDIENTES.md` se conserva como complemento histórico: sus identificadores P01–P20 no corresponden a los mismos pendientes uno por uno y no deben cruzarse como si fueran la misma tabla. Las dos matrices describen el corte documental del 20 de noviembre de 2026; ninguna acredita el estado actual del producto ni sustituye la convocatoria y rúbrica oficiales.

---

## Cifras técnicas de referencia (confirmadas 2026-11-20)

| Métrica | Valor | Fuente |
|---------|-------|--------|
| Versión TRAZA | 0.8.0 | `package.json` |
| Pruebas unitarias/integración (Vitest) | **197** | `npm test` |
| Pruebas E2E (Playwright/Chromium) | **17** | `npm run test:e2e` |
| Typecheck (vue-tsc) | **Limpio** | `npm run typecheck` |
| Build (Vite) | **OK** | `npm run build` |
| Vulnerabilidades (npm audit) | **0** | `npm audit` |
| Pyodide | **0.27.2** | `package.json` |
| Patrones diagnósticos | **4** | `hypotheses.ts` |
| Hipótesis diagnósticas | **11** | `hypotheses.ts` |
| Micropruebas | **26** | `microtests.ts` |
| Pares de discriminación | **10** | `discrimination.ts` |
| Ejercicios PACT (principal + transferencia) | **8** | `exercises.ts` |
| Simulador canónico | **740 sesiones** | `analysis/simulator/outputs/RESULTS.md` |
| Simulador ruido | **2,960 sesiones** | `analysis/simulator/outputs/RESULTS.md` |
| Simulador selectores | **4,440 sesiones** | `analysis/simulator/outputs/RESULTS.md` |

---

## Documentos clave para empezar

| Si necesitas... | Lee este archivo |
|-----------------|------------------|
| Vista general del expediente | `EXPEDIENTE_TRAZA_DGETI.md` |
| Estado de cumplimiento oficial | `00_MATRIZ_CUMPLIMIENTO_DGETI.md` |
| Qué es TRAZA y en qué etapa está | `01_INTRODUCCION.md` |
| Resultados técnicos y simulación | `14_ANALISIS_RESULTADOS.md` |
| Qué falta y quién lo resuelve | `MATRIZ_PENDIENTES_0.9.1.md` |
| Referencias bibliográficas (estado) | `CONTROL_BIBLIOGRAFICO_0.9.1.md` |
| Cómo solicitar documentos oficiales | `SOLICITUD_DOCUMENTACION_DGETI.md` |
| Cómo solicitar revisiones internas | `SOLICITUD_REVISION_INSTITUCIONAL.md` |
| Qué cambió desde 0.9.0 | `CONTROL_DE_CAMBIOS_0.9.1.md` |

---

## Generación de PDF/DOCX (entrega final)

### Requisitos previos
```bash
# Verificar instalación
pandoc --version
# Debe ser ≥ 2.19

# Verificar motor LaTeX (para PDF)
pdflatex --version  # o xelatex/lualatex
```

### Generar PDF del integrador maestro
```bash
cd docs/expediente_0_9_1

# Opción 1: PDF directo (requiere LaTeX)
pandoc EXPEDIENTE_TRAZA_DGETI.md \
  -o TRAZA_Expediente_DGETI_0.9.1.pdf \
  --pdf-engine=xelatex \
  -V geometry:margin=2.5cm \
  -V fontsize=11pt \
  -V documentclass=article \
  -V lang=es \
  --toc --toc-depth=3 \
  --metadata title="TRAZA — Expediente DGETI 0.9.1" \
  --metadata author="[Nombre estudiante], CBTIS 224" \
  --metadata date="2026-11-20"

# Opción 2: DOCX editable (no requiere LaTeX)
pandoc EXPEDIENTE_TRAZA_DGETI.md \
  -o TRAZA_Expediente_DGETI_0.9.1.docx \
  --toc --toc-depth=3 \
  --reference-doc=plantilla_referencia.docx  # opcional: plantilla con estilos institucionales
```

### Generar PDF de documentos individuales (para anexos)
```bash
# Ejemplo: matriz cumplimiento
pandoc 00_MATRIZ_CUMPLIMIENTO_DGETI.md -o anexos/00_MATRIZ_CUMPLIMIENTO_DGETI.pdf --pdf-engine=xelatex -V geometry:margin=2cm

# En lote (bash)
for f in *.md; do
  base="${f%.md}"
  pandoc "$f" -o "anexos/${base}.pdf" --pdf-engine=xelatex -V geometry:margin=2cm 2>/dev/null || echo "Falló: $f"
done
```

### Plantilla de portada (sin logotipos oficiales no autorizados)
Crear `portada.yaml`:
```yaml
title: "TRAZA — Laboratorio de diagnóstico contrastivo del razonamiento algorítmico"
subtitle: "Expediente técnico y pedagógico para el XXIX Concurso Nacional DGETI 2027"
version: "0.9.1-consolidada"
date: "2026-11-20"
author:
  - "[Nombre estudiante] (autor)"
  - "[Asesor técnico], [Cargo]"
  - "[Asesor metodológico], [Cargo]"
institution: "CBTIS 224, Culiacán, Sinaloa"
category: "Alumno"
modality: "Prototipo de desarrollo de software"
note: "Versión para revisión interna. No incluye logotipos oficiales sin autorización expresa."
```

Luego:
```bash
pandoc portada.yaml EXPEDIENTE_TRAZA_DGETI.md -o TRAZA_Expediente_DGETI_0.9.1.pdf --pdf-engine=xelatex --template=plantilla_portada.latex
```

---

## Verificación rápida de integridad (checklist)

Antes de entregar, confirmar:

- [ ] `00_MATRIZ_CUMPLIMIENTO_DGETI.md` tiene 17 filas (requisitos) + 7 filas (bloqueados P01–P07)
- [ ] `CONTROL_BIBLIOGRAFICO_0.9.1.md` lista 42 refs académicas + 8 técnicas con estados
- [ ] `MATRIZ_PENDIENTES_0.9.1.md` tiene grafo dependencias y plantilla seguimiento semanal
- [ ] `SOLICITUD_DOCUMENTACION_DGETI.md` y `SOLICITUD_REVISION_INSTITUCIONAL.md` listos para firmar
- [ ] `EXPEDIENTE_TRAZA_DGETI.md` integra los 17 apartados con estados coherentes
- [ ] Cifras técnicas coinciden en todos los documentos (197, 17, 740, 2960, 4440, 4, 11, 26, 10, 8)
- [ ] No hay referencias marcadas como verificadas sin evidencia en CONTROL_BIBLIOGRAFICO
- [ ] Documentos ética/PI/costos no aparentan aprobaciones inexistentes
- [ ] Expediente 0.9.0 preservado en `docs/expediente_0_9/`
- [ ] PDF/DOCX generados se abren correctamente y tablas son legibles

---

## Contacto

| Rol | Nombre | Correo |
|-----|--------|--------|
| Autor / Estudiante | [Nombre] | [correo@cbtis224.edu.mx] |
| Asesor técnico | [Nombre] | [correo] |
| Asesor metodológico | [Nombre] | [correo] |

---

**Última actualización**: 2026-11-20 — Versión 0.9.1-consolidada
**Expediente anterior**: `docs/expediente_0_9/` (preservado, no modificar)
