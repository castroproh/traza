# TRAZA 2.0 — Registro de ejecución

## 2026-12-26 — Línea base y estabilización de asistencia

- Confirmada ruta del repositorio: `/Volumes/Yo externit/DEVELOPMENT/PROJECTS/Developer/traza`.
- Rama: `redesign/doble-trazo`; commit observado: `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`.
- Se detectaron cambios locales y worktrees existentes; se preservaron. No hubo reset, clean, stash,
  checkout, merge, commit, push ni staging.
- Línea base ejecutada: `npm test` → 43 archivos y 425 pruebas aprobadas; `typecheck` y `lint`
  fallaban en la asistencia local sin integrar.
- Cambios realizados:
  - reparado el catálogo determinista y sus tipos;
  - reparado `usePedagogicalAssistant` para devolver `ComputedRef` reactivo y contratos válidos;
  - reparado `PedagogicalPanel` eliminando imports y watchers muertos, y reemplazando `v-html` por interpolación segura;
  - corregida la prueba del catálogo para usar `AiEvidencePacket` sin `any`;
  - conectado `PedagogicalPanel` a [App.vue](../../src/App.vue) durante las etapas activas de PACT.
- Verificaciones posteriores:
  - `npm run typecheck` → aprobado;
  - `npm run lint` → aprobado;
  - `npm test -- --reporter=dot` → 43 archivos, 425 pruebas aprobadas;
  - `npm run build` → aprobado; bundle Vite generado.
- E2E seriales con `CI=1` y Chromium/Pyodide local:
  - `npm run test:e2e:main` → 46/46 aprobadas;
  - `npm run test:e2e:engine` → 6/6 aprobadas, incluyendo Worker v2, timeout, cancelación y recuperación.
- Se añadió `e2e/app/pedagogical-assistant.spec.ts` para verificar la visibilidad del panel,
  el mensaje sin predicción y el cambio de mensaje tras guardar la predicción.
- La primera ejecución de esa prueba descubrió que el panel construía un `usePact` independiente;
  se corrigió pasando la sesión activa de `App.vue` como `Ref` reactiva. La prueba quedó en 1/1.
- Verificación final después de la corrección:
  - `npm run typecheck` → aprobado;
  - `npm run lint` → aprobado;
  - `npm test -- --reporter=dot` → 43 archivos, 425 pruebas aprobadas;
  - `npm run build` → aprobado;
  - `CI=1 npm run test:e2e:main` → 47/47 aprobadas, incluyendo la nueva prueba del panel;
  - `CI=1 npm run test:e2e:engine` → 6/6 aprobadas.
- Aún no verificado: JavaScript real, historial multi-sesión y aislamiento de Worker.

## 2026-12-26 — Fase 2: dominio v2, Python y persistencia PACT

- Se mantuvieron intactos los cambios locales del Worker y los contratos existentes.
- Se añadió en [sessionV2Storage.ts](../../src/domain/pact/sessionV2Storage.ts) una instantánea v2 segura:
  valida sesiones v1 antes de guardar, actualiza solo la misma `sessionId`, rechaza conflictos,
  verifica la escritura y permite borrar únicamente la copia correspondiente.
- [usePact.ts](../../src/composables/usePact.ts) ahora:
  - conserva v1 como clave compatible;
  - escribe una copia v2 al persistir una sesión;
  - recupera desde v2 solo cuando v1 no existe;
  - expone migración v1→v2 explícita;
  - evita que una sesión distinta sobrescriba la copia existente.
- Se añadió [pactV2Flow.integration.test.ts](../../tests/integration/pactV2Flow.integration.test.ts):
  ejecuta Python real con Pyodide, crea `TraceEnvelopeV2`, proyecta a v1, registra el análisis PACT
  y recupera la sesión desde almacenamiento v2. La proyección resultó `partial` por metadatos v2
  que v1 no puede representar; el resultado pedagógico se conservó.
- Se añadieron pruebas unitarias de actualización/conflicto de snapshots y E2E de recuperación
  cuando falta `traza:pact-session` en [pact-v2-persistence.spec.ts](../../e2e/app/pact-v2-persistence.spec.ts).
- Verificación final:
  - typecheck aprobado;
  - ESLint aprobado;
  - Vitest: **44 archivos, 428 pruebas aprobadas**;
  - build de producción aprobado;
  - E2E principal: **48/48 aprobadas**;
  - E2E motor: **6/6 aprobadas**.
- La validación standalone de `typescript-runtime-validation` creó el plan en
  `.tsupgrader/runtime-validation/eval-plan.json`, pero el servicio terminó la ejecución con
  `Transport closed` antes de ejecutar aserciones; quedó un resultado incompleto en
  `.tsupgrader/runtime-validation/standalone-result.json`. No se interpreta como fallo del código.
- Estado de Fase 2: **IMPLEMENTADA PARCIALMENTE**. Python, contratos v2, proyección y snapshot
  PACT están conectados y verificados; el cliente Worker v2 aún no sustituye el camino v1 de la UI.
- Próxima tarea ejecutable: conectar `TraceEngineV2Client` a una ruta UI opt-in con proyección
  explícita a `ExecutionResult`, sin activar otros lenguajes ni modificar `tracer.py`.
- Próxima tarea: prueba E2E del panel en una sesión PACT y persistencia multi-sesión mínima.

## 2026-12-26 — Integración real opt-in del Worker v2 y ajuste UX PACT

- Se inspeccionaron los cambios locales de [usePact.ts](../../src/composables/usePact.ts),
  [sessionV2Storage.ts](../../src/domain/pact/sessionV2Storage.ts) y
  [pyodide.worker.ts](../../src/engine/pyodide.worker.ts); no se reescribió ni reemplazó el Worker.
- [useTraceEngine.ts](../../src/composables/useTraceEngine.ts) ahora admite `protocol: "v1" | "v2"`.
  v1 conserva el comportamiento predeterminado; App y laboratorio aceptan `?engine=v2` como
  activación explícita para ejecutar mediante `TraceEngineV2Client` y el Worker existente.
- Para ambos métodos (`run` por ejercicio y `runSource`), v2 recibe fuente, crea IDs correlacionados,
  valida la respuesta, proyecta el envelope con `projectTraceV2ToLegacy` y entrega `ExecutionResult`
  al flujo PACT/vistas. Si la proyección no es representable, conserva el error y no inventa datos.
- Ambos clientes comparten la compuerta `inFlight`, cancelación por protocolo activo y terminación
  conjunta al reiniciar/descartar; no se lanzan motores paralelos por la misma solicitud.
  No hay fallback automático tras fallo v2 (evita repetir código con posibles efectos); v1 es la
  ruta de compatibilidad explícita al omitir `?engine=v2`.
- Los fallos de protocolo v2 mantienen mensajes de validación, ejecución, timeout, worker y
  cancelación; se preservaron también los mensajes específicos v1 (incluido el límite de fuente).
  Una regresión temporal detectada por `source-limits.spec.ts` durante verificación se corrigió y
  la suite principal completa volvió a pasar.
- Se añadió [engine-v2-pact.spec.ts](../../e2e/app/engine-v2-pact.spec.ts): ejecuta RANGE con v2,
  contrasta salida/análisis con el E2E equivalente v1, verifica persistencia v1+v2 y recarga.
  La equivalencia observada se limita a este caso y no se declara paridad global.
- UX PACT independiente: recuperar una sesión válida solo desde v2 ya no dispara el aviso de error;
  el banner de reanudación indica que se restauró desde la copia v2 local. Se amplió
  [pact-v2-persistence.spec.ts](../../e2e/app/pact-v2-persistence.spec.ts) para comprobarlo.
- Verificación final sobre el estado combinado:
  - `npm run typecheck` → aprobado;
  - `npm run lint` → aprobado;
  - `npm test -- --reporter=dot` → **44 archivos, 428 pruebas aprobadas**;
  - `npm run build` → aprobado (se mantienen advertencias existentes de módulos `node:*` de Pyodide externalizados por Vite);
  - `CI=1 npm run test:e2e:engine` → **6/6 aprobadas**;
  - `CI=1 npm run test:e2e:main` → **49/49 aprobadas**, incluyendo v1, v2 y recuperación PACT.
- Estado de Fase 2: **IMPLEMENTADA PARCIALMENTE**; el Worker v2 ya forma parte del flujo real opt-in,
  pero v1 continúa predeterminado y la proyección es deliberadamente conservadora. No se afirma
  paridad global; falta ampliar comparación a más ejercicios/errores y la importación/historial
  multi-sesión de PACT.
- No se modificó `src/python/tracer.py`; no se añadieron dependencias; no se realizaron operaciones Git
  destructivas ni staging/commit/push.
