# CLINE — Tarea 1: auditoría de TRAZA 2.0 (solo lectura)

Trabaja exclusivamente en el repositorio actual de TRAZA 2.0. La ruta esperada es `/Users/castrohernandez/Developer/traza`; confirma `pwd` antes de actuar.

## Objetivo

Reconstruir el estado real de la rama de trabajo, de Fase 0 y Fase 1A, y entregar un plan de documentación y diseño de TRAZA AI basado en el código real.

## Reglas inviolables

- Esta tarea es de SOLO LECTURA. No crear, editar, mover, borrar, formatear ni renombrar archivos.
- No ejecutar `git add`, `git commit`, `git push`, `git reset`, `git clean`, `git checkout`, `git switch`, `git stash`, `git rebase`, `git merge` ni despliegues.
- No cambiar de rama.
- No modificar dependencias ni ejecutar instaladores.
- No iniciar Fase 1B ni implementar IA.
- No habilitar M3 ni proveedores externos.
- No leer ni imprimir `.env`, tokens, claves, secretos, certificados o credenciales. Si detectas nombres de archivos sensibles, registra solo la ruta y no abras su contenido.
- No mezclar TRAZA con CASTROSO; no mencionar ni importar documentación de otros proyectos.
- No convertir datos reportados en verificados sin evidencia.

## Contexto de referencia

Lee `01_ESTADO_BASE_REPORTADO.md` del paquete inicial como pista histórica, no como fuente de verdad. Verifica también el contenido de la bitácora y documentación del repositorio.

## Pasos

1. Confirma ruta, rama, HEAD y estado Git (`git status --short --branch`, `git log -5 --oneline --decorate`).
2. Identifica archivos modificados, staged, untracked y eliminados, sin alterarlos.
3. Examina el árbol de archivos excluyendo dependencias, builds, cachés, secretos y archivos binarios grandes.
4. Localiza documentación: README, `docs/`, bitácora, ADR, contratos y planes.
5. Identifica stack real en manifests y lockfiles sin ejecutar instalaciones.
6. Mapea el flujo UI → cliente/servicio → Worker → Pyodide → Python, solo si el código confirma esos enlaces.
7. Lee y caracteriza `tracer.py`, `run_traced()`, adaptadores, tipos, mensajes y parseo de traza, si existen.
8. Identifica suites de pruebas, comandos exactos y cobertura. Ejecuta pruebas solo si son no destructivas, no alteran snapshots/fixtures y no requieren red ni secretos. Antes de ejecutar, explica el comando y pide aprobación.
9. Busca qué hay realmente sobre Fase 0, Fase 1A, Fase 1B, M3 y diseño de IA.
10. Contrasta el estado encontrado con `01_ESTADO_BASE_REPORTADO.md`.

## Entregable en la respuesta, sin escribir archivos

- Resumen ejecutivo del estado real.
- Datos de Git: rama, HEAD, ahead/behind si se puede comprobar, working tree.
- Inventario de archivos por categoría.
- Stack y versiones verificadas.
- Mapa de arquitectura con referencias a rutas y símbolos.
- Tabla de pruebas: comando, ejecutado/no ejecutado, resultado y razón.
- Matriz de discrepancias frente al estado reportado.
- Riesgos y bloqueos.
- Índice documental existente y documentos que se deben crear/actualizar.
- Diseño de trabajo recomendado para documentar TRAZA AI, sin decidir proveedor ni implementar.
- Siguiente paso mínimo y seguro.

Termina esperando revisión humana. No hagas cambios. No propongas que el usuario confirme algo que ya esté documentado en el repositorio.
