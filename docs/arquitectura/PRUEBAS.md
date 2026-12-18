# Pruebas y verificación

TRAZA usa Vitest para contratos y lógica del dominio, Pyodide real para la integración Python y Playwright para los recorridos en Chromium. Las comprobaciones disponibles son:

| Comando | Qué comprueba |
|---|---|
| `npm run typecheck` | Tipos de la aplicación, pruebas y configuración. |
| `npm run lint` | Reglas de ESLint en el repositorio. |
| `npm test` | Pruebas unitarias y de integración, incluida la ejecución real de Pyodide. |
| `npm run test:coverage` | La misma suite con el reporte de cobertura V8 en consola y HTML (`coverage/`). No impone porcentajes mínimos. |
| `npm run build` | Tipos y compilación de producción, con Pyodide copiado a `public/pyodide/`. |
| `npm run test:e2e:main` | Recorridos de interfaz en Chromium. |
| `npm run test:e2e:engine` | Integración navegador–Worker–Pyodide, incluyendo timeout y recuperación. |
| `npm run test:e2e:preview` | Recorridos sobre el build servido por `vite preview`. |
| `npm run test:e2e:all` | Ejecuta las tres configuraciones de Playwright anteriores. |
| `npm audit --audit-level=moderate` | Avisos conocidos para las dependencias instaladas al momento de la consulta. |

Playwright requiere que Chromium esté instalado (`npx playwright install chromium`). La integración de Pyodide requiere las dependencias locales de `npm ci`; no utiliza un motor simulado. La salida de cobertura se genera localmente y no se considera evidencia de una corrida hasta guardar el log con fecha y commit.

El flujo de integración continua ejecuta tipos, lint, suite con cobertura, build y auditoría; un segundo trabajo instala Chromium y recorre las suites de navegador. Una aprobación automática no sustituye la revisión manual de interacción con teclado, lector de pantalla, contraste, movimiento reducido ni el comportamiento en dispositivos reales.
