# 13. Estrategia para la Protección de la Propiedad Intelectual — TRAZA 0.9.0

> **Estado**: Análisis de opciones. **No constituye asesoría jurídica**. Requiere revisión con asesor legal del plantel y, cuando corresponda, notario público.

---

## 13.1 Activos de propiedad intelectual en TRAZA

| Activo | Tipo de PI aplicable | Titularidad actual | Observaciones |
|--------|---------------------|-------------------|---------------|
| **Código fuente (TypeScript, Python, CSS, HTML)** | Derecho de autor (software como obra literaria) | 📝 **Por definir**: ¿Estudiante autor? ¿Obra en comisión (plantel)? ¿Coautoría con asesores? | Repositorio GitHub público = divulgación; no sustituye registro |
| **Nombre "TRAZA" + logotipo** | Marca (denominativa/mixta) | 📝 **Por definir** | Clase 9 (software), 41 (educación), 42 (SaaS) |
| **Diseño del ciclo PACT (metodología)** | Secreto industrial / Know-how / Derecho de autor (documentación) | 📝 **Por definir** | Metodología no patentable en MX; proteger como secreto o publicar con atribución |
| **Banco diagnóstico (hipótesis, micropruebas, matrices)** | Derecho de autor (compilación de datos/texto) + Secreto industrial | 📝 **Por definir** | Contenido educativo original |
| **Simulador (Python, perfiles, experimentos)** | Derecho de autor (software) | 📝 **Por definir** | Parte del proyecto integral |
| **Documentación técnica y pedagógica** | Derecho de autor (obra literaria) | 📝 **Por definir** | Incluye este expediente |
| **Dependencias de terceros (Vue, Pyodide, Vite, etc.)** | Licencias OSS (MIT, MPL-2.0, Apache-2.0, BSD) | **Terceros** | Ver `package.json` y `licenses/`; cumplimiento obligatorio |

---

## 13.2 Cuestiones de titularidad que DEBEN resolverse

| Pregunta | Opciones | Implicación | Decisión requerida |
|----------|----------|-------------|-------------------|
| **¿Quién es autor del código?** | a) Solo el estudiante<br>b) Estudiante + asesor técnico (coautoría)<br>c) Plantel (obra en comisión, Art. 87 LFD) | Define quién registra, quién licencia, quién decide comercialización | Reunión: estudiante, asesores, dirección, jurídico |
| **¿El plantel reclama derechos (obra en comisión)?** | Sí / No / Parcial | Si sí: plantel registra y decide licencia; estudiante retiene derechos morales | Política institucional DGETI / CBTIS 224 |
| **¿Los padres/tutores deben autorizar (menor de edad)?** | Sí (si autor < 18 al crear) / No (si ≥ 18) | Art. 13 LFD: menores necesitan representación para actos de disposición | Verificar edad al momento de creación sustancial |
| **¿Asesores tienen coautoría?** | Sí (aportación creativa original) / No (solo dirección) | Coautoría = derechos compartidos; requiere acuerdo escrito | Contrato de cesión/licencia o coautoría explícita |
| **¿Se registra ante INDAUTOR?** | Sí (recomendado) / No (solo depósito notarial / GitHub) | Registro = presunción legal de autoría y fecha; facilita defensa | **Recomendado**: registro software + marca |
| **¿Qué licencia se elige para el código?** | MIT / Apache-2.0 / GPL-3.0 / Licencia propietaria / Dual | Define qué pueden hacer terceros (usar, modificar, comercializar) | Alinear con política DGETI y decisión de titularidad |

---

## 13.3 Alternativas de licencia para el código (análisis comparativo)

| Licencia | Permite uso comercial | Exige código fuente derivados | Compatibilidad dependencias | Protección patentes | Complejidad | Recomendación preliminar |
|----------|----------------------|------------------------------|----------------------------|---------------------|-------------|--------------------------|
| **MIT** | ✅ | ❌ | ✅ Total | ❌ | Muy baja | Si objetivo: máxima adopción, sin restricciones |
| **Apache-2.0** | ✅ | ❌ | ✅ Total | ✅ (cláusula patentes) | Baja | **Recomendada** si se quiere protección de patentes + adopción |
| **GPL-3.0** | ✅ | ✅ (copyleft fuerte) | ⚠️ Incompatible con Apache-2.0 en algunos casos | ✅ | Media | Si objetivo: forzar apertura de derivados |
| **MPL-2.0** | ✅ | ✅ (por archivo, copyleft débil) | ✅ Total | ✅ | Media | Intermedio; usado por Pyodide |
| **Propietaria / Dual** | Control total | Control total | N/A | Control total | Alta | Si plantel quiere licenciar comercialmente |

> **Decisión no tomada**: Requiere definir titularidad primero. **No se elige licencia hasta resolver quién es titular**.

---

## 13.4 Registro ante INDAUTOR (Instituto Nacional del Derecho de Autor, México)

### Qué registrar
1. **Software (código fuente)**: Como "programa de cómputo" (Art. 13 LFD). Requiere: primera y última 50 páginas de código, o resumen + hash SHA-256 del repo completo.
2. **Marca "TRAZA"**: Denominativa y/o mixta (logotipo). Clases: 9 (software descargable), 41 (servicios educativos), 42 (SaaS, hosting).
3. **Documentación/Manuales**: Como obra literaria (opcional, pero refuerza titularidad).

### Costos y tiempos (referencia 2024, **verificar vigentes**)
| Trámite | Costo aprox. | Tiempo | Vigencia |
|---------|--------------|--------|----------|
| Registro de software | ~$1,200–1,500 MXN | 10–20 días hábiles | Vida del autor + 100 años / 50 años (persona moral) |
| Registro de marca (1 clase) | ~$2,500–3,000 MXN | 4–6 meses | 10 años (renovable) |
| Marca (3 clases: 9, 41, 42) | ~$7,500–9,000 MXN | 4–6 meses | 10 años |

### Proceso sugerido
1. Definir titularidad (acta de cesión/coautoría/notarización si procede).
2. Preparar depósito: código (primeras/últimas 50 pág. o hash repo), manual de usuario, descripción funcional.
3. Presentar solicitud en línea (INDAUTOR Digital) o presencial.
4. Registrar marca "TRAZA" en clases 9, 41, 42.
5. Conservar constancias y números de registro para incluir en documentación y concurso.

---

## 13.5 Dependencias de terceros (cumplimiento de licencias OSS)

| Dependencia | Licencia | Obligaciones | Estado en TRAZA |
|-------------|----------|--------------|-----------------|
| Vue 3 | MIT | Incluir copia de licencia + copyright | ✅ `package.json` + `LICENSES.md` (generar) |
| Pyodide | MPL-2.0 | Archivos MPL deben mantener licencia; cambios a archivos MPL = MPL | ✅ Sin modificaciones a Pyodide |
| Vite | MIT | Incluir licencia | ✅ |
| Vitest | MIT | Incluir licencia | ✅ |
| Playwright | Apache-2.0 | Incluir licencia + NOTICE | ✅ |
| TypeScript | Apache-2.0 | Incluir licencia | ✅ |
| @vue/compiler-sfc | MIT | Incluir licencia | ✅ |
| Otras (ver `npm ls --prod --parseable`) | Varias (MIT, BSD, ISC, Apache-2.0) | Incluir todas | 📝 **Generar `LICENSES.md` automatizado** (`license-checker` o `npm-license-crawler`) |

> **Acción**: Ejecutar `npx license-checker --production --csv > licenses.csv` y generar `LICENSES.md` en `dist/` y repo. Verificar que no hay dependencias GPL/AGPL que contaminen licencia elegida.

---

## 13.6 Repositorio GitHub público: ¿sustituye registro?

**NO.**
- GitHub = **evidencia de fecha y contenido** (commits firmados, timestamps).
- **No** otorga derechos de autor (estos nacen con la creación, Art. 5 LFD).
- **No** da presunción legal de titularidad frente a terceros (el registro INDAUTOR sí, Art. 187 LFD).
- **No** protege marca (nombre/logotipo).
- **Sí** es útil como prueba en juicio, pero **el registro es la vía principal** en México.

---

## 13.7 Estrategia recomendada (pasos secuenciales)

| Paso | Acción | Responsable | Plazo | Dependencia |
|------|--------|-------------|-------|-------------|
| 1 | Reunión de titularidad: estudiante, asesor técnico, asesor metodológico, dirección CBTIS 224, jurídico (si hay) | Autor + Plantel | Inmediato | — |
| 2 | Determinar: ¿Obra en comisión? ¿Coautoría? ¿Cesión de derechos patrimoniales al plantel? | Jurídico plantel | 1 semana | Paso 1 |
| 3 | Si menor de edad: obtener autorización escrita de padres/tutores para actos de disposición (registro, licencia) | Autor + Padres/tutores | 1 semana | Paso 2 |
| 4 | Redactar acta de coautoría / cesión / licencia exclusiva al plantel (según decisión) | Jurídico / Notario | 2 semanas | Paso 2–3 |
| 5 | Elegir licencia para código (recomendación: **Apache-2.0** por cláusula patentes + compatibilidad) | Titular(es) definidos | 1 semana | Paso 2 |
| 6 | Preparar depósito INDAUTOR: código (hash repo + primeras/últimas 50 pág.), manual, descripción | Autor | 1 semana | Paso 4–5 |
| 7 | Presentar registro de software ante INDAUTOR | Titular / Apoderado | Inmediato tras paso 6 | Paso 6 |
| 8 | Presentar registro de marca "TRAZA" (clases 9, 41, 42) | Titular / Apoderado | Inmediato tras paso 6 | Paso 6 |
| 9 | Generar `LICENSES.md` con todas las dependencias y añadir a `dist/` y repo | Autor | 1 día | Paso 5 |
| 10 | Incluir avisos de copyright y licencia en `README.md`, `package.json`, `index.html`, manuales | Autor | 1 día | Paso 5, 9 |

---

## 13.8 Riesgos de no resolver

| Riesgo | Consecuencia | Mitigación |
|--------|--------------|------------|
| **Titularidad indefinida** | Disputas futuras; plantel no puede licenciar/registrar; estudiante no puede probar autoría | Resolver **antes** de concurso y publicación masiva |
| **Licencia incompatible con dependencias** | Violación de licencias OSS (ej. usar GPL con Apache-2.0 sin compatibilidad) | Verificar con `license-checker` **antes** de elegir licencia |
| **Marca no registrada** | Tercero registra "TRAZA" en clase 9/41/42; impede uso exclusivo | Registrar marca **paralelamente** a software |
| **Menor sin autorización parental** | Actos de disposición (registro, licencia) anulables | Obtener autorización escrita **antes** de cualquier trámite |
| **Dependencia GPL/AGPL no detectada** | Obliga a abrir todo el código bajo GPL | Auditoría automatizada obligatoria en CI |

---

## 13.9 Conclusión

TRAZA tiene activos de PI claros (código, nombre, metodología, banco diagnóstico, documentación). **La decisión crítica es la titularidad**. Una vez resuelta (con participación de plantel, asesores, y padres/tutores si aplica), el camino es: **licencia Apache-2.0 para código + registro INDAUTOR (software + marca) + cumplimiento OSS automatizado**. No se elige licencia ni se inician trámites sin la reunión de titularidad.