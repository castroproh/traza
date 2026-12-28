# TRAZA 2.0 — Hoja de ruta

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md`

## 1. Fases consolidadas

### 1.1 Fase 0 — Cierre técnico

- [x] Contratos v1 preservados e hashes verificados.
- [x] 384 pruebas Vitest aprobadas (344 base + 40 de Fase 1A).
- [x] E2E principal 46/46, motor 4/4, preview 7/7.
- [x] Typecheck, lint, build limpio.
- [x] M3 desactivada (ADR-01).
- [x] Sin proveedor externo de IA.
- [x] Ningún archivo v1 modificado.
- [x] Bitácora histórica conservada sin modificaciones.
- [ ] **Puerta:** Propietario revisa y acepta el baseline.

### 1.2 Fase 1A — Caracterización finalizada

- [x] 34 programas caracterizados con Pyodide 0.27.2.
- [x] 384 pruebas incluyen 22 de caracterización.
- [x] Adaptador Python v1→v2 aislado documentado y probado.
- [x] Semántica de eventos y proyección v2→v1 documentada.
- [x] Fixtures reales 0.8.0 capturadas y hasheadas.
- [ ] **Puerta:** Propietario revisa evidencia de caracterización.

---

## 2. Evolución del motor y contratos v2

### 2.1 Pending de integración v2

- [ ] Adaptador concreto para un proveedor de IA evaluado.
- [ ] Migración explícita v1→v2 en sesión PACT.
- [ ] Proyección v2→v1 con pérdida documentada.
- [ ] Contratos de adaptador validadados.
- [ ] Pruebas de integración v2 en UI/Worker.
- [ ] **Puerta:** Revisión legal y de privacidad antes de integrar.

### 2.2 Mejoras del motor

- [ ] Depuración real del motor (distinta a reproducción de trazas).
- [ ] Optimización de límites y performance.
- [ ] Soporte de lectores de pantalla para accesibilidad.
- [ ] **Puerta:** Priorizar según necesidad pedagógica.

---

## 3. Desarrollo de TRAZA AI

### 3.1 Propuesta de arquitectura

- [ ] Definir feature flags definitivos (`ai_enabled`, `ai_provider_enabled`, `ai_pilot_enabled`).
- [ ] Implementar Capa A (reglas locales) — ya existente.
- [ ] Evaluar y seleccionar proveedor externo.
- [ ] Crear adaptador concreto para el proveedor.
- [ ] Definir contratos de entrada/salida normalizados.
- [ ] Implementar constructor de contexto con minimización.
- [ ] Implementar orquestador con fallback a Capa A.
- [ ] Ejecutar piloto supervisado con autorización.
- [ ] **Puerta:** Aprobación del propietario tras piloto.

### 3.2 Evaluación

- [ ] Definir dataset sintético versionado.
- [ ] Aplicar rúbrica humana de 8 dimensiones.
- [ ] Medir Exactitud, Fidelidad, Pedagogía, PACT, Robustez, Seguridad, Privacidad, Accesibilidad, Operación.
- [ ] Definir umbrales de aprobación.
- [ ] **Puerta:** Resultados del piloto revisados, riesgos atendidos.

---

## 4. Seguridad

### 4.1 Pendientes

- [ ] Revisión legal/CNPyPE 2027 definitiva.
- [ ] Auditoría WCAG 2.2 AA manual.
- [ ] Pentest independiente contra Pyodide.
- [ ] Comportamiento en navegadores distintos a Chromium.
- [ ] Despliegue en producción con CSP real.
- [ ] **Puerta:** Autorización completa antes de cualquier release con funcionalidad de IA.

---

## 5. Preparación para publicación

### 5.1 Pending

- [ ] Consolidar expediente dokumental (9 documentos + anexos).
- [ ] Revisar consistencia de enlaces y referencias.
- [ ] Validar que no hay código modificado ni commits pendientes en el árbol de trabajo.
- [ ] Verificar que BITACORA.md conserve su integridad histórica.
- [ ] **Puerta:** Propietario firma off-boarding del expediente.

---

## 6. Dependencias y criterios de aceptación

| Dependencia | Criterio de aceptación |
|---|---|
| Propietario autoriza expediente | Firma off-boarding del documento 00. |
| Proveedor de IA evaluado | Contrato, precio, privacidad, edad mínima aprobados. |
| Pilotaje IA completado | Métricas dentro de umbrales definidos. |
| Auditoría legal completada | Sin observaciones pendientes. |
| Accesibilidad WCAG AA | Informes de auditoría satisfactorios. |

---

**Fin de la hoja de ruta.** El expediente TRAZA 2.0 está listo para revisión del propietario y para iniciar la siguiente etapa de ingeniería con las debidas autorizaciones.