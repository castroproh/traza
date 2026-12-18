# Inventario de dependencias — Fase 0

> Foto del 2026-12-18. No se instalaron dependencias ni se modificó el lockfile en
> esta ejecución. Cualquier dependencia nueva queda sujeta a revisión D-11.

## 1. Dependencias declaradas

| Paquete | Versión declarada | Tipo | Uso observado |
|---|---|---|---|
| `vue` | `3.5.45` | Producción | Interfaz reactiva. |
| `pyodide` | `0.27.2` | Producción | Intérprete Python/WASM local; runtime copiado a `public/pyodide/`. |
| `@axe-core/playwright` | `4.14.1` | Desarrollo | Integración de auditoría accesible en Playwright; no se ejecutó una auditoría axe nueva en esta fase. |
| `@playwright/test` | `^1.65.1` (instalado `1.65.1`) | Desarrollo | E2E principal, motor, preview y spike de aislamiento. |
| `@types/node` | `^22.20.5` (instalado `22.20.5`) | Desarrollo | Tipos de Node en herramientas. |
| `@vitejs/plugin-vue` | `5.2.1` | Desarrollo | Compilación de componentes Vue. |
| `@vitest/coverage-v8` | `5.1.1` | Desarrollo | Cobertura opcional; no se ejecutó cobertura en esta fase. |
| `eslint` | `^10.17.0` (instalado `10.17.0`) | Desarrollo | Lint. |
| `eslint-plugin-vue` | `^10.13.0` (instalado `10.13.0`) | Desarrollo | Reglas Vue. |
| `typescript` | `5.6.3` | Desarrollo | Tipado. |
| `typescript-eslint` | `^8.75.0` (instalado `8.75.0`) | Desarrollo | Soporte TypeScript en ESLint. |
| `vite` | `6.4.6` | Desarrollo | Servidor y build. |
| `vitest` | `5.1.1` | Desarrollo | Pruebas unitarias/integración. |
| `vue-tsc` | `3.3.14` | Desarrollo | Typecheck de Vue/TS. |

## 2. Árbol auditado y resultado

- `[HECHO]` `npm audit` ejecutado el 2026-12-18 devolvió `found 0 vulnerabilities`
  (`docs/rediseno/fase-0/evidencia/npm-audit.txt`).
- `[HECHO]` Metadatos de `npm audit --json` en la misma fecha: 231 dependencias
  contabilizadas (27 de producción, 205 de desarrollo, 53 opcionales, 1 peer); todas
  las categorías de vulnerabilidad en 0.
- `[HECHO]` `npm ls --depth=0` resolvió las versiones instaladas listadas arriba.
- `[HECHO]` No se añadieron paquetes de IA, no se habilitó ningún proveedor externo y
  no se instaló nada en esta fase.
- `[LÍMITE]` `npm audit` es una consulta a la base de datos pública en la fecha
  indicada; no prueba ausencia de vulnerabilidades ni cubre riesgos no reportados.
- `[LÍMITE]` Las dependencias de desarrollo participan en el build y las pruebas; su
  cadena transitiva no se revisó manualmente en esta fase.

## 3. Recursos y red

- `[HECHO]` La aplicación sirve Pyodide desde `public/pyodide/`; el paquete se copia
  localmente con `scripts/copy-pyodide.mjs`. No hay CDN declarado.
- `[HECHO]` La búsqueda estática en `src/`, `index.html` no encontró llamadas de red
  del producto a servicios externos; las URL observadas son `data:image/svg+xml` o
  documentación. No hay fuentes remotas ni telemetría en el código revisado.
- `[HECHO]` El prototipo de IA de Fase 0 no importa ningún SDK de red y su orquestador
  rechaza `externalProviderEnabled: true`.
- `[LÍMITE]` La CSP de producción y las cabeceras de `vite preview` están definidas en
  `vite.config.ts`; el despliegue real debe replicarlas. Los archivos `docs/` y las
  pruebas no se ejecutan en el navegador del usuario.
- `[NO VERIFICADO]` Comportamiento en un servidor de producción real, integridad de la
  cadena de suministro del despliegue y revisión legal de cualquier proveedor futuro.

## 4. Política para dependencias futuras

- `[PROPUESTA]` Cualquier dependencia nueva debe pasar revisión D-11: justificación,
  licencia, tamaño, superficie de red, alternativa sin dependencia y actualización del
  lockfile, sin instalar nada antes de la aprobación.
- `[PROPUESTA]` Un proveedor externo de IA no se integrará en el navegador ni con
  claves en cliente; requerirá backend proxy, consentimiento y revisión legal.
- `[NO VERIFICADO]` Aprobación D-11 para dependencias no solicitadas en esta fase.
