# 11. Factibilidad Técnica y Financiera — TRAZA 0.9.0

## 11.1 Recursos existentes (costo $0 adicional)

| Recurso | Detalle | Valor |
|---------|---------|-------|
| **Código fuente** | TypeScript/Vue/Python, 100% abierto, en repositorio Git | Ya desarrollado (0.6.0–0.8.0) |
| **Herramientas de desarrollo** | Node.js, npm, Vite, Vitest, Playwright, Python 3, Git | OSS, sin licencias |
| **Dependencias runtime** | Vue 3, Pyodide 0.27.2, librerías estándar | OSS (MIT/BSD/Apache-2.0) |
| **Infraestructura de build** | GitHub Actions / local `npm run build` | Gratis (GitHub Actions público) |
| **Alojamiento demo** | GitHub Pages / Netlify / Vercel (static) | Gratis para proyectos públicos |
| **Simulador** | Python 3, `unittest`, `matplotlib` (opcional) | OSS |
| **Documentación** | Markdown en repo, generable a PDF/DOCX | Pandoc/Markdown (gratis) |

---

## 11.2 Recursos que debe aportar el plantel (CBTIS 224)

| Recurso | Especificación | Costo estimado | Estado cotización |
|---------|----------------|----------------|-------------------|
| **Equipos de cómputo para aula** | 20–30 equipos (RAM ≥ 4 GB, navegador compatible) | **Existentes** (verificar inventario) | 📝 Pendiente confirmación |
| **Servidor web intranet / hosting** | nginx/Apache en red local OR GitHub Pages público | $0 (si usa equipamiento existente) | 📝 Pendiente decisión |
| **Red eléctrica y de datos** | Aula de cómputo funcional | **Existente** | 📝 Pendiente verificación |
| **Impresión de guías** | Manual estudiante (10–15 págs), Manual docente (5–10 págs), ~30 copias | $200–500 MXN (estimado) | 📝 **Pendiente cotización** |
| **Traslados a concurso (estatal/regional/nacional)** | Autobús/vuelos, viáticos, hospedaje (equipo 2–3 personas) | $15,000–50,000 MXN (estimado amplio) | 📝 **Pendiente cotización** |
| **Material didáctico complementario** | Proyector, pizarra, marcadores | **Existente** | — |

---

## 11.3 Gastos únicos (CAPEX) vs. recurrentes (OPEX)

| Concepto | Tipo | Estimación | Comentario |
|----------|------|------------|------------|
| Desarrollo (horas estudiante/asesor) | CAPEX (ya incurrido) | — | No es gasto futuro |
| Compra de equipos (si faltan) | CAPEX | $0–$150,000 MXN | Solo si plantel no tiene aula funcional |
| Adecuación de red/servidor | CAPEX | $0–$10,000 MXN | Configuración COOP/COEP, hosting local |
| Registro INDAUTOR (software + marca) | CAPEX | ~$1,500–3,000 MXN | Ver doc 13; **pendiente decisión** |
| Impresión guías (por generación) | OPEX | $200–500 MXN/año | Reimpresión por actualizaciones |
| Mantenimiento servidor (si local) | OPEX | $0–$5,000 MXN/año | Personal TI planta; $0 si GitHub Pages |
| Actualización Pyodide/dependencias | OPEX | Horas desarrollador/año | 1–2 días/año estimados |
| Participación concursos (traslados) | OPEX | $15,000–50,000 MXN/evento | Variable según sede |

---

## 11.4 Tabla de costos estimados (rangos, no cotizaciones finales)

| Categoría | Concepto | Rango estimado (MXN) | Fuente / Base |
|-----------|----------|---------------------|---------------|
| **Infraestructura** | Servidor local (mini PC / RPi 4 + SSD) | $3,000–8,000 | Mercado local; **opcional** (GitHub Pages = $0) |
| **Infraestructura** | Configuración nginx/SSL/COOP/COEP | $0–$2,000 | Horas TI planta; $0 si ya saben |
| **Propiedad Intelectual** | Registro INDAUTOR (código + nombre) | $1,500–3,000 | Tarifas INDAUTOR 2024; **pendiente confirmar** |
| **Impresión** | Guía estudiante (30 × 15 págs) | $300–600 | Copistería local; **cotizar** |
| **Impresión** | Guía docente (5 × 10 págs) | $100–200 | **Cotizar** |
| **Concurso Estatal** | Traslado + viáticos (3 personas, 2 días) | $5,000–15,000 | **Cotizar** según sede |
| **Concurso Nacional** | Vuelos + hospedaje + viáticos (3 personas, 4 días) | $30,000–60,000 | **Cotizar** según sede 2027 |
| **Capacitación** | Taller docentes (4 h, materiales) | $1,000–3,000 | Interno o externo; **estimar** |
| **Total primer año (sin equipos nuevos)** | | **$40,900–89,800** | **Rango amplio; dominado por concurso nacional** |
| **Total años subsecuentes** | | **$1,600–8,200** | Impresión + mantenimiento + concursos opcionales |

> **Advertencia**: **NO son cotizaciones finales**. Son rangos estimados para planificación. Cada ítem marcado "Cotizar" requiere cotización formal de proveedores antes de comprometer presupuesto.

---

## 11.5 Costos opcionales (mejoras futuras, no requeridas para 0.9.0)

| Mejora | Costo estimado | Justificación |
|--------|----------------|---------------|
| Auditoría accesibilidad WCAG 2.1 AA (externo) | $10,000–25,000 MXN | Inclusión; requisito eventual en convocatorias |
| Servicio de hosting gestionado (Netlify Pro, Vercel Pro) | $0–2,400 USD/año | Analytics, formularios, edge functions; **no necesario** para estático |
| Dominio propio (`traza.cbtis224.edu.mx`) | $500–1,500 MXN/año | Identidad institucional; **opcional** |
| Traducción a lenguas originarias (maya, náhuatl, etc.) | $5,000–15,000 MXN | Contexto local Sinaloa; **opcional** |
| Estudio de usabilidad formal (externo) | $20,000–50,000 MXN | Validación UX rigorosa; **opcional** |

---

## 11.6 Fuentes de financiamiento potenciales

| Fuente | Tipo | Viabilidad | Acción |
|--------|------|------------|--------|
| **Presupuesto ordinario CBTIS 224** | Interno | Media | Solicitud a dirección con proyecto aprobado |
| **Programa de Fortalecimiento de la Calidad Educativa (PFCE)** | Federal/Estatal | Media | Convocatoria anual; requiere proyecto |
| **Fondo de Apoyo a la Investigación Estudiantil (FAIE)** | Institucional | Baja | Depende de reglamento interno |
| **Patrocinio industria local (TI, maquiladoras)** | Privado | Media | Carta de intención + visibilidad en concurso |
| **Autogestión (rifas, venta de materiales)** | Escolar | Baja | Complementaria; no base del presupuesto |

---

## 11.7 Conclusión financiera

**El software en sí tiene costo marginal cero** (OSS, client-only, sin licencias). **Los costos reales son operativos y logísticos**: impresión, traslados a concurso, eventual registro de marca, y tiempo docente/TI. **El rango $40,900–89,800 MXN para el primer año** (sin compra de equipos) está dominado por la participación en el concurso nacional. **Todas las cifras son estimaciones**; se requieren cotizaciones formales y autorización presupuestal del plantel antes de comprometer gasto alguno.