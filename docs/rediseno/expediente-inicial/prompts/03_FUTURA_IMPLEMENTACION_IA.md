# CLINE — Plantilla futura: implementación de TRAZA AI (NO EJECUTAR TODAVÍA)

**Estado:** reservada para una fase futura. No ejecutar hasta que exista aprobación expresa del propietario y los documentos de requisitos/arquitectura/privacidad estén aprobados.

Cuando se autorice, completar antes:

- ADR de arquitectura aprobada:
- Proveedor y modelo evaluados:
- Entorno de backend autorizado:
- Flujo de datos aprobado:
- Controles para usuarios menores y contexto educativo revisados:
- Presupuesto y límites aprobados:
- Feature flags y plan de rollback definidos:
- Criterios de aceptación y suite de evaluación listos:
- Alcance exacto de archivos autorizados:

## Restricciones que deberán mantenerse

- No exponer credenciales en frontend ni en repositorio.
- Motor determinista como fuente de verdad.
- IA sin capacidad de modificar ni ejecutar el código del estudiante.
- Funcionalidad central disponible sin IA.
- Feature flag apagado por defecto.
- Datos mínimos, sintéticos en desarrollo y sin PII en logs.
- Pruebas de contrato, errores, privacidad, seguridad, accesibilidad y calidad pedagógica.
- Implementación incremental, con diff revisable y rollback.

## Secuencia futura

1. Confirmar branch y working tree limpio o comprender exactamente los cambios existentes.
2. Crear adaptador simulado y contratos aprobados.
3. Implementar servicio de aplicación sin proveedor real.
4. Validar con dataset sintético y rúbrica aprobada.
5. Revisar seguridad y privacidad.
6. Integrar proveedor real solo tras aprobación adicional.
7. Ejecutar piloto supervisado autorizado.
8. Habilitar gradualmente y mantener apagado de emergencia.

Esta plantilla no constituye autorización para ejecutar ninguna tarea.
