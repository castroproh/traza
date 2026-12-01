# 10. Estudio de Viabilidad — TRAZA 0.9.0

## 10.1 Viabilidad técnica

| Requisito técnico | Estado | Verificación / Acción |
|-------------------|--------|----------------------|
| **Navegador compatible** | ✅ Verificado | Chrome 89+, Edge 89+, Firefox 90+, Safari 15+ (WASM, Web Worker ESM, ES2020, `SharedArrayBuffer` headers) |
| **Pyodide runtime local** | ✅ Verificado | `scripts/copy-pyodide.mjs` copia de `node_modules` a `public/pyodide/` (~15 MB); `indexURL` local; funciona offline tras carga |
| **Web Worker ESM** | ✅ Verificado | `worker.format: "es"` en `vite.config.ts`; `pyodide.worker.ts` carga Pyodide una vez (promesa memoizada) |
| **`sys.settrace()` en WASM** | ✅ Verificado | Funciona en Pyodide 0.27.2; eventos `line`, `call`, `return`, `exception` capturados |
| **Límites de recursos** | ✅ Implementado | 2000 eventos traza, 15 s timeout cliente → `Worker.terminate()` |
| **Persistencia localStorage** | ✅ Verificado | Esquema v1, validación, recálculo evidencias, manejo sesión corrupta |
| **Sin backend / sin BD** | ✅ Diseño | Arquitectura client-only confirmada |
| **Accesibilidad básica** | 📝 Parcial | CSS semántico, navegación teclado en stepper; **pendiente auditoría WCAG AA** |
| **Responsive (móvil/tablet/desktop)** | ✅ Verificado | 3 E2E en `responsive.spec.ts` (1280×800, 820×1180, 390×844) |

### Requisitos mínimos de cliente (verificados en desarrollo)

- **RAM**: ≥ 2 GB disponible (Pyodide ~100 MB en memoria WASM + heap)
- **CPU**: Doble núcleo ≥ 1.5 GHz (traza + UI reactiva)
- **Almacenamiento**: ≥ 50 MB libres (Pyodide cache + localStorage)
- **Red**: Solo para carga inicial (~15 MB Pyodide) o `npm install` en desarrollo
- **Permisos**: Sin permisos especiales; HTTPS o `localhost` (requerido para `SharedArrayBuffer` en Pyodide 0.27+)

> **Nota**: `SharedArrayBuffer` requiere headers `Cross-Origin-Opener-Policy: same-origin` y `Cross-Origin-Embedder-Policy: require-corp` en el servidor. En desarrollo, Vite los configura automáticamente. En producción estática, el servidor web (nginx, Apache, GitHub Pages) debe servirlos.

---

## 10.2 Viabilidad operativa

| Aspecto | Evaluación | Evidencia / Acción requerida |
|---------|------------|------------------------------|
| **Instalación en plantel** | Simple | Copiar carpeta `dist/` a servidor web local o intranet; o servir con `npx serve dist` |
| **Actualización** | Reemplazo de `dist/` | Versionado en `package.json` y esquema de sesión; no migración de datos (localStorage por navegador) |
| **Mantenimiento** | Bajo | Dependencias estables (0 vulns); actualizaciones puntuales de Pyodide/Vue/Vite |
| **Capacitación docente** | Mínima (1–2 h) | Guía de uso: iniciar app, seleccionar patrón, seguir PACT, exportar JSON; no requiere conocimientos de Python |
| **Soporte técnico** | Interno (autor/asesor) | Logs en consola del navegador; vista técnica en app (`useTraceEngine`); reinicio Worker |
| **Escalabilidad** | Ilimitada (client-side) | Cada navegador ejecuta su propia instancia; sin límite de concurrencia en servidor |

---

## 10.3 Viabilidad educativa

| Criterio | Evaluación | Comentario |
|----------|------------|------------|
| **Alineación curricular DGETI** | ✅ Alta | Patrones: `range` (bucles), acumuladores (variables/operadores), condicionales (estructuras de control), funciones (módulo funciones) — todos en programa 3er/4to semestre |
| **Nivel de dificultad** | ✅ Principiante | Micropruebas `beginner`/`intermediate`; ejercicios PACT con andamiaje (predicción guiada) |
| **Tiempo de sesión** | 📝 Estimado 20–30 min | **Pendiente medición real en piloto**; simulación: ~3 micropruebas × ~2 min + predicción/análisis/transferencia |
| **Uso autónomo vs. guiado** | Diseñado para guiado | Docente introduce concepto → estudiante usa TRAZA → docente revisa resúmenes exportados |
| **Retroalimentación accionable** | ✅ Diseñada | Resumen exporta: observaciones, inferencias, hipótesis sin resolver, limitaciones explícitas |
| **Inclusión (ritmos distintos)** | ✅ Sin límite de tiempo duro | 15 s timeout por ejecución (generoso para ejercicios cortos); estudiante avanza a su ritmo |

---

## 10.4 Viabilidad institucional (CBTIS 224)

| Requisito institucional | Estado | Acción / Responsable |
|------------------------|--------|----------------------|
| **Autorización de uso en aula** | 📝 Pendiente | Dirección CBTIS 224 / Jefatura de Informática |
| **Infraestructura de cómputo confirmada** | 📝 Pendiente | Lista de comprobación enviada a Jefatura de Informática (ver abajo) |
| **Conexión a red escolar** | 📝 Pendiente | Verificar acceso a servidor intranet o GitHub Pages |
| **Política de datos de menores** | ✅ Compatible | Sin PII, sin cuentas, localStorage local; **pendiente validación jurídica plantel** |
| **Registro de propiedad intelectual** | 📝 Pendiente | Estrategia en doc 13; requiere definición titularidad |
| **Presupuesto para concurso (traslados, impresión)** | 📝 Pendiente | Administración CBTIS 224 |

---

## 10.5 Lista de comprobación técnica para CBTIS 224

> **Enviar a Jefatura de Informática / Responsable de TI del plantel**

| Ítem | Especificación | Cumple (Sí/No/Parcial) | Observaciones |
|------|----------------|------------------------|---------------|
| Navegador instalado | Chrome ≥ 89 / Edge ≥ 89 / Firefox ≥ 90 | | |
| Versión SO | Windows 10+ / Linux / macOS (cualquiera con navegador arriba) | | |
| RAM por equipo | ≥ 4 GB (recomendado 8 GB) | | |
| CPU | Doble núcleo ≥ 2 GHz | | |
| Espacio en disco libre | ≥ 500 MB | | |
| Red: acceso a servidor intranet | HTTP/HTTPS en puerto 80/443 | | |
| Red: acceso a GitHub Pages (opcional) | `https://*.github.io` | | |
| Headers COOP/COEP configurables | En servidor web (nginx/Apache) | | Requerido para Pyodide 0.27+ |
| `localStorage` habilitado | No bloqueado por política de grupo | | |
| JavaScript habilitado | Sí (por defecto) | | |
| WebAssembly habilitado | Sí (por defecto en navegadores arriba) | | |
| Impresora disponible (para guías/resultados) | Opcional | | |

---

## 10.6 Conclusión de viabilidad

**Técnicamente viable**: El prototipo funciona en navegadores estándar, sin backend, con recursos modestos. **Operativamente viable**: Instalación simple, mantenimiento bajo, capacitación mínima. **Educativamente viable**: Alineado a currículo, nivel adecuado, retroalimentación accionable. **Institucionalmente**: **Pendiente de confirmación de infraestructura, autorizaciones y presupuesto por CBTIS 224**. No se declara viabilidad institucional completa sin datos del plantel.