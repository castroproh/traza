# TRAZA 2.0 — Paquete inicial de documentación y trabajo con Cline CLI

> Este paquete es un punto de partida para auditar, documentar y planear TRAZA 2.0. No sustituye la inspección del repositorio local. Los datos de estado incluidos se marcan como reportados y deben revalidarse.

## Separación de proyectos

Este expediente pertenece exclusivamente a **TRAZA**, Laboratorio de Razonamiento Algorítmico. No debe incluir material, identidad visual, documentación, objetivos ni pendientes de CASTROSO o CASTROSO.JPG.

## Cómo utilizarlo

1. Descomprime esta carpeta fuera o dentro del repositorio local.
2. Lee `01_ESTADO_BASE_REPORTADO.md` y corrige cualquier dato que haya cambiado.
3. En Terminal, descomprime el paquete y copia su contenido a una carpeta nueva dentro del repositorio (este procedimiento no sobrescribe archivos existentes si la carpeta no existe):

   ```bash
   cd ~/Developer/traza
   mkdir -p docs/rediseno/expediente-inicial
   unzip -q ~/Downloads/TRAZA20_Paquete_Cline_Inicial.zip -d /tmp
   cp -R /tmp/traza20_cline_starter/. docs/rediseno/expediente-inicial/
   ```

   Si el ZIP está en otra carpeta, ajusta únicamente su ruta. Si `docs/rediseno/expediente-inicial/` ya contiene archivos, detente y revisa antes de copiar.
4. Ejecuta primero la tarea de solo lectura indicada en `prompts/01_AUDITORIA_SOLO_LECTURA.md`.
6. Revisa el plan y el inventario producidos por Cline. Solo después ejecuta `prompts/02_DOCUMENTAR_Y_DISENAR_IA.md`.
7. Revisa diffs y resultados. No autorices commits, push, merge, despliegue ni integración de IA sin una decisión explícita.

## Cline CLI: inicio conservador

Desde el repositorio:

```bash
cline --plan --auto-approve false "Lee docs/rediseno/expediente-inicial/prompts/01_AUDITORIA_SOLO_LECTURA.md y sigue sus límites. No modifiques archivos en esta primera tarea."
```

Si la versión instalada no reconoce algún alias, ejecuta `cline --help` y comprueba los nombres disponibles; no improvises flags. La documentación oficial vigente describe `--plan` / `-p`, `--cwd` / `-c`, y el control de aprobación automática.

> Importante: Cline CLI ejecuta en el equipo local y puede leer y modificar archivos según el modo y los permisos configurados. Mantén la aprobación automática desactivada y revisa cada operación.

## Convención de evidencia

Usa estas etiquetas en toda la documentación:

- `[VERIFICADO]`: comprobado directamente en código, pruebas o salida reproducible.
- `[REPORTADO]`: proviene de un informe anterior o de la memoria del proyecto, pero falta revalidación.
- `[DOCUMENTADO]`: aparece en documentación del repositorio, sin verificación independiente.
- `[PROPUESTA]`: diseño recomendado aún no aprobado.
- `[PENDIENTE]`: falta realizar trabajo.
- `[NO VERIFICADO]`: no hay evidencia suficiente.

Nunca conviertas `[REPORTADO]`, `[DOCUMENTADO]` o `[PROPUESTA]` en `[VERIFICADO]` sin evidencia.
