# CLINE — Tarea 2: expediente de TRAZA y diseño de TRAZA AI

Ejecuta esta tarea solo después de que el propietario haya revisado el informe de auditoría de la Tarea 1 y autorizado la creación/actualización de documentación.

## Objetivo

Producir documentación profesional y coherente de TRAZA 2.0 y una especificación de TRAZA AI basada en la arquitectura real. No implementar código de producto.

## Límites

- Solo documentación en Markdown, salvo que el propietario autorice otro formato.
- No tocar código fuente, pruebas, configuración, dependencias, UI, Worker ni motor.
- No iniciar Fase 1B.
- No activar M3 ni proveedor externo.
- No añadir secretos ni datos personales.
- No hacer staging, commit, push, merge o despliegue.
- No borrar ni reemplazar documentos existentes. Si hay duplicados, proponer una consolidación y esperar aprobación.
- No escribir como hecho nada que no esté respaldado por el código, pruebas o documentación con autoridad.
- No mezclar TRAZA con CASTROSO ni otros proyectos.

## Método

1. Reutiliza primero la documentación ya existente.
2. Elige una ubicación documental consistente con las convenciones reales del repositorio. No impongas la ruta propuesta si ya existe otra estructura.
3. Redacta el índice y documentos necesarios del `02_PLAN_DOCUMENTAL.md`.
4. En arquitectura actual, cita rutas, símbolos, funciones y flujo real. Diferencia explícitamente el estado actual del diseño futuro.
5. Documenta PACT con base en la definición existente; marca los vacíos que requieran decisión del autor/docente.
6. Desarrolla TRAZA AI usando `03_REQUISITOS_TRAZA_AI.md`, `04_ARQUITECTURA_IA_PROPUESTA.md`, `05_PRIVACIDAD_SEGURIDAD_IA.md` y `06_EVALUACION_IA.md` como borradores conceptuales, pero ajústalos a evidencia real.
7. Compara opciones tecnológicas sin seleccionar proveedor, modelo, backend ni almacenamiento por defecto.
8. Crea ADRs solo como propuestas; nunca marques una decisión como aceptada si el propietario no la aprobó.
9. Actualiza la hoja de ruta sin cambiar el estado de fases existentes ni inventar fechas/estimaciones.
10. Añade a la bitácora un registro documental solo si la convención del repositorio lo permite y el cambio está dentro del alcance autorizado. No reescribas entradas anteriores.
11. Comprueba enlaces internos, consistencia de nombres, estados de evidencia y ausencia de contradicciones.

## Etiquetas obligatorias

`[VERIFICADO]`, `[REPORTADO]`, `[DOCUMENTADO]`, `[PROPUESTA]`, `[PENDIENTE]`, `[NO VERIFICADO]`.

## Entregables

- Índice del expediente.
- Visión, alcance y requisitos del producto.
- Metodología PACT.
- Arquitectura actual.
- Estado y matriz de evidencias.
- Requisitos y arquitectura conceptual de TRAZA AI.
- Contratos IA propuestos, claramente no vinculantes.
- Privacidad, seguridad y uso responsable.
- Plan de evaluación técnica y pedagógica.
- Hoja de ruta y backlog priorizado.
- Registro de decisiones/ADRs.
- Resumen de documentos nuevos y modificados.

## Verificación final

- Revisa `git diff --check` sin alterar archivos.
- Revisa el diff documental completo.
- Comprueba que no se modificó código ni configuración.
- Comprueba que no hubo staging ni commits.
- Informa exactamente qué se creó, qué quedó pendiente y qué decisiones requieren aprobación.

No continúes con implementación. Entrega los cambios para revisión humana.
