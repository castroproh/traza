# TRAZA 2.0 — Hoja de ruta propuesta

**Estado:** `[PROPUESTA]`. No equivale a autorización para iniciar desarrollo.

## Principio de planificación

Cerrar y validar cada etapa antes de abrir la siguiente. Ninguna fecha, porcentaje ni estimación se considera comprometida hasta conocer capacidad, dependencias y riesgos.

## Etapas

### R0 — Baseline y auditoría (primero)

**Objetivo:** establecer el estado real de Fase 0 y Fase 1A, incluyendo árbol Git y pruebas.

Entregables:
- Inventario del repositorio.
- Matriz de evidencia.
- Informe de discrepancias respecto a los reportes anteriores.
- Lista de cambios locales y archivos sin seguimiento.

Puerta: propietario revisa y acepta el baseline.

### R1 — Documentación del sistema actual

**Objetivo:** describir arquitectura, flujo, contratos, metodología PACT y pruebas reales.

Puerta: cada afirmación técnica importante tiene evidencia rastreable.

### R2 — Descubrimiento y especificación de IA

**Objetivo:** cerrar requisitos, casos de uso, límites, riesgos y arquitectura conceptual.

Entregables:
- Requisitos funcionales/no funcionales.
- ADR de opciones arquitectónicas.
- Mapa de datos y amenazas.
- Contratos propuestos.
- Plan de evaluación.

Puerta: revisión y aprobación expresa del propietario; revisión de privacidad antes de servicios externos.

### R3 — Prototipo sin proveedor real

**Objetivo:** probar UI/flujo y contratos mediante un adaptador simulado, solo si se aprueba.

Condiciones:
- No activar M3 ni proveedor externo.
- No tocar motor ni Worker fuera del alcance aprobado.
- Feature flag apagado por defecto.
- Dataset sintético/no identificable.

Puerta: pruebas de contrato, accesibilidad, degradación y seguridad.

### R4 — Integración controlada de proveedor

**Objetivo:** integrar un proveedor evaluado mediante backend seguro, si se autoriza.

Prerequisitos: términos/edad, privacidad, costo, infraestructura, autorización y tests de seguridad revisados.

Puerta: revisión completa y aprobación antes de habilitar a usuarios.

### R5 — Piloto supervisado y evaluación

**Objetivo:** evaluar la utilidad pedagógica y técnica en un entorno controlado y autorizado.

Puerta: resultados revisados, riesgos atendidos y decisión informada sobre continuidad.

### R6 — Liberación gradual

**Objetivo:** habilitación progresiva, apagado rápido, monitoreo mínimo y rollback probado.

Puerta: release checklist y autorización final.

## Backlog inicial

1. Confirmar el estado actual del repositorio y rama.
2. Comprobar la historia y los cambios de Fase 0/1A.
3. Leer contratos y fixtures realmente presentes.
4. Mapear flujo del motor Python y Worker a partir del código.
5. Completar documentación de PACT.
6. Identificar decisiones ya tomadas sobre M3 y proveedor.
7. Documentar opciones de arquitectura IA sin elegir tecnología prematuramente.
8. Definir evaluación pedagógica con casos sintéticos.

## Fuera de alcance de esta hoja de ruta

Cualquier tarea, identidad, sitio o repositorio de CASTROSO. TRAZA es independiente.
