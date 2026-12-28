# TRAZA

**TRAZA 0.8.0** es una aplicación educativa para practicar razonamiento algorítmico mediante PACT: **Predicción, Análisis, Contraste y Transferencia**. El estudiante anticipa el comportamiento de un programa, lo ejecuta con Python real, examina la traza y contrasta sus explicaciones con micropruebas.

TRAZA forma parte del proyecto del CBTis 224 para el XXIX CNPyPE 2027 de DGETI y está registrado en SIGPE. La identidad visual es **Doble Trazo**. Esta versión documentada no equivale a una publicación o release.

## Estado y límites

La aplicación, el motor local y las pruebas de producto están implementados. La validación docente externa y el piloto educativo siguen pendientes. Los datos de pruebas automatizadas no demuestran efectividad educativa ni validez psicométrica.

El Laboratorio libre ejecuta código Python escrito por el usuario mediante Pyodide en un Web Worker. **El Worker no es un sandbox** y no existe un límite determinista de memoria. El laboratorio no debe presentarse como un entorno seguro para ejecutar código hostil. Consulta el [modelo de seguridad](docs/seguridad/SEGURIDAD.md).

## Tecnologías

- Vue 3 y TypeScript estricto.
- Vite para desarrollo y compilación.
- Pyodide para ejecutar Python localmente en WebAssembly.
- Web Worker de tipo módulo para el motor de traza.
- Vitest para pruebas unitarias, de componentes e integración.
- Playwright y Chromium para pruebas de navegador, motor y producción.

Las versiones están declaradas en `package.json` y `package-lock.json`.

## Requisitos e instalación

Se requiere Node.js 22.12 o posterior y npm. La instalación necesita conexión a internet; Pyodide se copia a `public/pyodide/` y se sirve desde el propio proyecto.

```sh
npm ci
npx playwright install chromium  # una vez para las pruebas de navegador
npm run dev
```

Abre la dirección local que muestra Vite. Los comandos principales son:

```sh
npm run typecheck       # TypeScript y Vue
npm run lint            # ESLint
npm run test:coverage   # Vitest con cobertura
npm run test:e2e:main   # Playwright contra el servidor de desarrollo
npm run test:e2e:engine # pruebas del cliente y del Worker real
npm run test:e2e:preview # build y Playwright sobre producción local
npm run test:e2e:all    # las tres suites de navegador
npm run build           # copia Pyodide, verifica tipos y genera dist/
npm audit --audit-level=moderate
```

Las pruebas E2E usan Chromium real y Pyodide local. `npm run test:e2e:main` admite `PW_PORT` para elegir puerto; consulta las configuraciones de Playwright antes de ejecutar suites en paralelo.

## Mapa del repositorio

```text
src/                 Aplicación Vue, dominio, componentes y motor
  components/        editor, traza, consola, PACT, lecciones, feedback, layout y patrones
  composables/       Coordinación reactiva de PACT y del motor
  content/           Lecciones y textos propios de la interfaz
  domain/            Reglas de negocio, PACT y diagnóstico
  engine/            Cliente, protocolo y Web Worker
  python/            Trazador ejecutado por Pyodide
  styles/            Tokens y movimiento de Doble Trazo
tests/               Vitest: unit, integration, components, security y fixtures
e2e/                 Playwright: app, engine y production
public/pyodide/      Runtime local generado para desarrollo y compilación
docs/                Documentación vigente, expediente y evidencia
analysis/simulator/  Simulador auxiliar, fuera del runtime de la aplicación
archive/             Material histórico preservado
scripts/             Preparación, exportación, auditorías y checksums
.vscode/             Recomendaciones y exclusión de archivos generados
```

Los puntos de entrada están en `src/main.ts` y `src/App.vue`. Las instrucciones específicas están en [`docs/README.md`](docs/README.md).

## Arquitectura breve

`App.vue` coordina las vistas y la sesión PACT. El dominio (`src/domain/`) valida las transiciones, calcula análisis, diagnóstico y resultados. Los componentes presentan cada etapa; no sustituyen las reglas del dominio. `useTraceEngine` administra el cliente, que intercambia mensajes tipados con `pyodide.worker.ts`. El Worker carga el trazador de `src/python/` y devuelve datos JSON que valida la aplicación.

El recorrido pedagógico se conserva en los módulos `src/domain/pact/` y en `src/content/lessons/`. El código Python y los límites de ejecución están descritos en la [arquitectura](docs/arquitectura/ARQUITECTURA.md) y la [documentación de seguridad](docs/seguridad/SEGURIDAD.md).

## Documentación

- [Índice y guía de documentación](docs/README.md)
- [Paquete técnico de presentación y guion de demostración](docs/presentacion/README.md)
- [Arquitectura y pruebas](docs/arquitectura/)
- [Diseño Doble Trazo y movimiento](docs/diseno/)
- [Seguridad del motor](docs/seguridad/SEGURIDAD.md)
- [Estado verificado y registros](docs/estado/)
- [Expediente 0.9.1](docs/expediente_0_9_1/README_EXPEDIENTE_0.9.1.md)
- [Material pedagógico y revisión docente](docs/pedagogia/)
- [Auditorías y evidencias](docs/auditoria/)

Los documentos históricos se mantienen identificados y separados del estado vigente. `SHA256SUMS.txt` conserva el manifiesto histórico; `SHA256SUMS.current.txt` se genera para el árbol actual mediante `npm run checksums:write` y se valida con `npm run checksums:verify`.
