# Evidencia técnica P1.3

Fecha de ejecución: **27 de diciembre de 2026**. Estos resultados se ejecutaron en el árbol de trabajo local de P1.3, sin crear commits. El HEAD base era `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`; había 103 elementos locales antes de esta fase.

Entorno ejecutor observado: Node.js `v26.8.1`, npm `11.19.0`. El requisito del proyecto se mantiene en Node.js `>=22.12`, según `package.json`.

## Resultados ejecutados en P1.3

| Comando | Resultado real |
|---|---|
| `npm run typecheck` | Aprobado (`vue-tsc --noEmit`). |
| `npm run lint` | Aprobado (`eslint .`). |
| `npm test` | 49 archivos y 447 pruebas aprobados. |
| `npm run build` | Aprobado. Copió Pyodide 0.27.2 y compiló `dist/`. |
| `npx playwright test --config=playwright.config.ts e2e/app/demo.spec.ts` | 4/4 aprobados; comprueba CTA, apertura y visibilidad de los cuatro patrones. |
| `npm run test:e2e:all` | App 53/53, engine 6/6 y preview 7/7 aprobados. |
| `node scripts/audit-contrast.mjs` | Aprobado: todas las parejas reportadas superaron los umbrales del script en temas claro, oscuro y proyección; el script imprimió `TODO AA` y salió con código 0. No equivale a certificación WCAG. |

La suite app incluyó recorridos PACT de RANGE, ACUMULADORES, CONDICIONALES y FUNCIONES; pruebas de tutor, persistencia, proyección parcial y recuperación; accesibilidad automatizada; y tamaños 1440×900, 1280×800, 820×1180, 390×844 y 320×800. La suite de preview ejecutó Pyodide local y cubrió 1440×900, 1280×800, 820×1180 y 390×844. La suite engine cubrió ejecución y recuperación del Worker/Pyodide.

Las suites E2E necesitaron iniciar servidores locales de Vite/preview. Chromium y la ejecución Python real se usaron en esos recorridos; no se simuló Pyodide en las pruebas de producción.

## Comparación con P1.2

La línea base P1.2, reportada en la fase previa, era Vitest 447/447, app 53/53, engine 6/6, preview 7/7, typecheck, lint y build aprobados. P1.3 conserva esos conteos y añade la verificación focal de 4/4 del salto de la guía a las prácticas.

| Bundle | P1.2 histórica | Build P1.3 ejecutado | Diferencia |
|---|---:|---:|---:|
| JavaScript principal, sin gzip | 454.98 kB | 455.48 kB | +0.50 kB |
| JavaScript principal, gzip | 134.56 kB | 134.78 kB | +0.22 kB |
| CSS, sin gzip | 219.33 kB | 219.33 kB | 0 |
| CSS, gzip | 33.53 kB | 33.53 kB | 0 |
| Worker | 112.57 kB | 112.57 kB | 0 |

El incremento pequeño de JavaScript acompaña la apertura/enfoque del selector guiado desde la guía. No se hizo una optimización de rendimiento: no se identificó una regresión funcional o un cuello de botella reproducible que la justificara.

## Avisos y alcance

Vite volvió a advertir que externaliza módulos `node:*` encontrados en `node_modules/pyodide/pyodide.mjs`. El build terminó bien y el E2E de preview cargó Pyodide local y ejecutó Python real. El aviso corresponde a la entrada compartida Node/navegador de Pyodide y permanece explicado en [ARQUITECTURA.md](../arquitectura/ARQUITECTURA.md); no se silenciaron warnings ni se cambió configuración.

Node y el navegador imprimieron avisos `NO_COLOR`/`FORCE_COLOR` del entorno de ejecución; no causaron fallos. La auditoría de contraste y axe no constituyen por sí solas certificación de accesibilidad ni sustituyen pruebas manuales con tecnología asistiva o dispositivos físicos.

Estos datos son resultados técnicos de pruebas automatizadas. No se realizaron pruebas con participantes y no constituyen evidencia de eficacia pedagógica, aprendizaje ni dominio conceptual.
