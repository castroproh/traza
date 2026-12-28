# TRAZA 2.0 — Estado base reportado

**Corte de referencia:** 18 de diciembre de 2026.  
**Estado:** datos heredados de informes previos; requieren auditoría local.

## Identidad y objetivo

TRAZA es un Laboratorio de Razonamiento Algorítmico con enfoque educativo. La metodología pedagógica identificada es **PACT**: Predicción, Análisis, Contraste y Transferencia.

## Repositorio y rama reportados

- Ruta local: `/Users/castrohernandez/Developer/traza`.
- Rama: `redesign/doble-trazo`.
- Último commit de referencia: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
- Mensaje reportado: `feat(fase-0): cerrar contratos aislados y verificación de TRAZA`.
- Bitácora conocida: `docs/rediseno/BITACORA.md`.

Todos los datos anteriores están `[REPORTADO]`; verificar HEAD, estado del árbol, tracking remoto y rama real antes de continuar.

## Stack reportado

- Vue 3.5.45.
- TypeScript 5.6.3.
- Vite 6.4.6.
- Pyodide 0.27.2 ejecutado en Web Worker.
- Motor Python con `tracer.py` y función `run_traced()`.
- Vitest 5.1.1.
- Playwright 1.65.1.

Las versiones y rutas son referencias reportadas. Extraer las versiones reales de `package.json`, lockfile, configuración y archivos existentes.

## Estado técnico reportado

### Fase 0

Se reportó como completada y verificada localmente el 18-12-2026. Incluye contratos aislados, delimitación del asistente de IA, fixtures y consideraciones de privacidad. La cifra de pruebas asociada a esta fase debe comprobarse contra los logs originales y la suite actual.

### Fase 1A

Se reportó como técnicamente completada: caracterización del motor Python y adaptador aislado. En el informe más reciente se indicaron 384 pruebas Vitest pasando. Deben identificarse comandos, suites, resultados y fecha exacta de ejecución. No basta con copiar cifras de un mensaje anterior.

### Git

Se reportó que Fase 1A aún tenía cambios sin commit, incluidos archivos no rastreados y cambios en la bitácora. No asumir que sigue así: ejecutar `git status --short --branch` y revisar cada archivo.

### Límites conocidos

- No iniciar Fase 1B hasta cerrar auditoría y obtener autorización.
- M3 permanece desactivada según el último estado reportado.
- No hay proveedor externo de IA habilitado según el último estado reportado.
- No integrar la IA en la UI o el Worker actual durante la tarea de documentación.
- No hacer commit, push, merge ni despliegue sin autorización explícita.

## Fuentes de verdad, en orden

1. Código y configuración vigentes en el árbol local.
2. Pruebas y salidas reproducibles recientes.
3. Git: rama, commits, diff, archivos rastreados y no rastreados.
4. Documentación vigente del propio repositorio.
5. Informes previos y esta ficha de estado (solo como pista, no como evidencia).

## Registro de discrepancias

Cline debe añadir una tabla con: afirmación heredada, evidencia encontrada, resultado (confirmada/corregida/no verificable), ruta o comando de soporte y acción necesaria.
