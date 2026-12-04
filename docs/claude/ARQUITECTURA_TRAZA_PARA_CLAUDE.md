# ARQUITECTURA DE TRAZA PARA CLAUDE

## 3.1 Stack tecnológico

| Tecnología | Uso en TRAZA | Versión | Archivos clave |
|------------|-------------|---------|----------------|
| **Vue 3** | Framework de interfaz | 3.x | `src/main.ts`, `src/App.vue` |
| **TypeScript** | Tipado estricto | `tsconfig.json` | `src/domain/types.ts` |
| **Vite** | Build tool | `package.json` | `vite.config.ts` |
| **Pyodide** | Ejecución Python en navegador | `scripts/copy-pyodide.mjs` | `public/pyodide/` |
| **Web Worker** | Aislamiento de ejecución | `src/engine/browserWorker.ts` | `src/engine/` |
| **CSS propio** | Sistema visual | `src/styles.css`, `src/styles/tokens.css` | Varios componentes |
| **Vitest** | Testing unitario | `package.json` | `tests/` |
| **Playwright** | Testing E2E | `package.json` | `playwright.config.ts` |

Por cada tecnología indica:
- Uso real.
- Versión comprobada.
- Archivos relacionados.
- Función dentro de TRAZA.
- Dependencia de otras partes.

## 3.2 Mapa de arquitectura (capas)

Explica las capas:
- Presentación.
- Componentes.
- Estado.
- Dominio.
- Diagnóstico.
- Contenido.
- Ejecución.
- Python.
- Worker.
- Trazas.
- Persistencia.
- Pruebas.

Identifica las relaciones entre ellas. Incluye diagramas Mermaid cuando ayuden a explicar:
- Arquitectura.
- Flujo de ejecución.
- Flujo PACT.
- Comunicación entre editor, Worker y visualización.
- Persistencia.
- Sincronización de reproducción.

Los diagramas deben representar la implementación real, no una arquitectura imaginada.

## 3.3 Archivos esenciales

Genera una tabla de archivos y módulos relevantes:

| Ruta | Función | Responsabilidad | Dependencias | Estado | Evidencia |
|------|---------|----------------|--------------|--------|-----------|

Incluye los archivos realmente importantes, no solamente los que tienen nombres descriptivos.

Explica los archivos críticos y su relación con el producto.

No reproduzcas código innecesario. Incluye fragmentos concretos solamente cuando ayuden a comprender una decisión o un comportamiento.