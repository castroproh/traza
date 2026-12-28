# TRAZA 2.0 — Plan maestro vivo

**Actualizado:** 2026-12-26  
**Rama observada:** `redesign/doble-trazo`  
**Commit base observado:** `39237b6e6d09867b6d698c32cc4c2a1e9741cba6`

## 1. Alcance y criterio

TRAZA enseña a razonar sobre la ejecución observable de programas. La versión 2.0
conserva la identidad Doble Trazo, el trazador Python existente y PACT, y añade
capas explícitas para contratos, adaptadores, asistencia local, persistencia y
lenguajes. Este documento describe el estado comprobado del repositorio; no
convierte una interfaz, un selector o una prueba aislada en una capacidad real.

Estados usados en este documento:

- **IMPLEMENTADA Y VERIFICADA:** existe en código y tiene una verificación ejecutada.
- **IMPLEMENTADA PARCIALMENTE:** existe una parte funcional, con integración o cobertura pendiente.
- **DISEÑADA, NO INTEGRADA:** hay contratos/diseño, pero no forma parte del flujo de producto.
- **PENDIENTE:** no hay implementación suficiente.
- **BLOQUEADA:** existe un impedimento concreto documentado.

## 2. Protección de trabajo existente

La inspección inicial encontró cambios locales rastreados en [BITACORA.md](../rediseno/BITACORA.md),
[playwright.engine.config.ts](../../playwright.engine.config.ts) y
[pyodide.worker.ts](../../src/engine/pyodide.worker.ts), además de artefactos sin seguimiento
de Fase 1B, asistencia y pruebas. Se conservaron. También se observaron worktrees
registrados en `~/.copilot/copilot-worktrees/traza`, `~/Developer/traza-agentes` y
`traza-integration-lab`; no se modificaron.

No se ejecutaron `reset`, `clean`, `restore`, `checkout`, `stash`, `rebase`, `merge`,
staging, commit ni push.

## 3. Arquitectura actual comprobada

| Responsabilidad | Implementación observada | Estado |
|---|---|---|
| Shell y navegación | [App.vue](../../src/App.vue), hash routes, tema y modo proyección | IMPLEMENTADA Y VERIFICADA |
| Dominio PACT | [session.ts](../../src/domain/pact/session.ts), [types.ts](../../src/domain/pact/types.ts), ejercicios y resumen | IMPLEMENTADA Y VERIFICADA |
| Trazado Python v1 | [tracer.py](../../src/python/tracer.py), Pyodide local y [pyodide.worker.ts](../../src/engine/pyodide.worker.ts) | IMPLEMENTADA Y VERIFICADA |
| Contrato de trazas v2 | [protocolV2.ts](../../src/engine/contracts/protocolV2.ts), envelope, validación y proyección v1/v2 | IMPLEMENTADA PARCIALMENTE |
| Worker v2 | [workerV2.ts](../../src/engine/workerV2.ts), [clientV2.ts](../../src/engine/clientV2.ts), [browserWorkerV2.ts](../../src/engine/browserWorkerV2.ts) | IMPLEMENTADA PARCIALMENTE; integración UI pendiente |
| Adaptador Python | [pythonV1Adapter.ts](../../src/engine/adapters/python/pythonV1Adapter.ts) y proyección | IMPLEMENTADA Y VERIFICADA en unit/integration/E2E |
| Asistencia local | [evidence.ts](../../src/ai/evidence.ts), [localRules.ts](../../src/ai/rules/localRules.ts), catálogo y panel | IMPLEMENTADA PARCIALMENTE; integración inicial realizada en esta fase |
| Historial local | [session.ts](../../src/domain/pact/session.ts), [sessionV2Storage.ts](../../src/domain/pact/sessionV2Storage.ts), exportación | IMPLEMENTADA PARCIALMENTE; snapshot v2 integrado y recuperación probada, sin historial multi-sesión completo |
| UI Doble Trazo | [styles.css](../../src/styles.css) y componentes existentes | IMPLEMENTADA PARCIALMENTE; falta revisión transversal |
| Lenguajes adicionales | no existe adaptador ejecutable equivalente verificado | PENDIENTE |

### Flujo técnico actual

```text
App.vue → usePact/useTraceEngine → PACT
                                ├→ Worker v1 (predeterminado/compatibilidad)
                                └→ Worker v2 opt-in (`?engine=v2`) → adaptador Python v1 → run_traced()
                                   → TraceEnvelopeV2 → proyección conservadora → ExecutionResult/PACT
PACT session → buildEvidencePacket → reglas locales → PedagogicalPanel
```

El Worker no se considera sandbox de seguridad. Pyodide y el Worker son límites de
ejecución de la aplicación, no aislamiento demostrable frente a código hostil.

## 4. Arquitectura objetivo

1. **Dominio:** PACT, trazas, ejercicios, diagnósticos y persistencia no dependen de Vue.
2. **Contratos:** envelopes v2 validados en frontera; proyección v2→v1 explícita y probada.
3. **Adaptadores:** cada lenguaje declara capacidades, límites, eventos, errores y runtime.
4. **Ejecución:** cliente/Worker correlacionan `requestId`, `runId`, `languageId` y `sourceId`;
   cancelación y límites tienen resultados verificables.
5. **Pedagogía:** un hilo continuo Predicción → Análisis → Contraste → Transferencia → Resumen.
6. **Asistencia:** solo evidencia estructurada, salida validada, sin red ni proveedor externo;
   cada sugerencia debe citar referencias de evidencia.
7. **Memoria:** persistencia local voluntaria, exportación/importación validada y borrado explícito.
8. **Presentación:** Doble Trazo se conserva; foco, teclado, movimiento reducido y estados vacíos
   se revisan sin afirmar conformidad WCAG sin evaluación formal.

## 5. Módulos y contratos

- `src/domain/trace` define tipos y normalización de trazas.
- `src/domain/pact` es la máquina de estados y la política de ejercicios.
- `src/engine/contracts` define mensajes y envelopes; la UI no interpreta estructuras internas del Worker.
- `src/engine/adapters/<language>` es la frontera de cada runtime.
- `src/engine/*Worker*` contiene transporte y ejecución; no debe recibir lógica pedagógica.
- `src/ai/evidence.ts` es la lista blanca de evidencia; `src/ai/rules` valida y genera resultados deterministas.
- `src/components` presenta el dominio, sin persistir ni mutar sesiones directamente.
- `tests/unit`, `tests/components`, `tests/integration`, `tests/characterization` y `e2e` son capas separadas.

## 6. PACT y experiencia educativa

La máquina de estados existente conserva predicción inmutable, análisis de resultado,
contraste con micropruebas, transferencia y resumen. En esta fase, el panel de asistencia
se conecta al recorrido activo y muestra únicamente texto determinista sustentado por el
paquete de evidencia. La asistencia no reemplaza evaluación docente ni demuestra eficacia
pedagógica externa.

Los cuatro patrones conservados son RANGE, ACUMULADORES, CONDICIONALES y FUNCIONES.
Cada ejercicio debe seguir declarando objetivo, instrucción, entradas, resultado esperado,
evidencias, criterios, dificultades y pruebas en [exercises.ts](../../src/domain/pact/exercises.ts).

## 7. Lenguajes y compatibilidad

| Lenguaje | Estado | Criterio para declarar soporte |
|---|---|---|
| Python | IMPLEMENTADA Y VERIFICADA | ejecución Pyodide/tracer real, caracterización y adaptador v1→v2 |
| JavaScript | PENDIENTE | adaptador ejecutable, eventos reales, errores y pruebas de integración |
| TypeScript | DISEÑADA, NO INTEGRADA | estrategia de tipos y runtime explícita; no basta el selector |
| Java | PENDIENTE | runtime, licencia, aislamiento y pruebas reales evaluados |
| C | PENDIENTE | runtime y modelo de ejecución aceptables |
| C++ | PENDIENTE | runtime y modelo de ejecución aceptables |

La compatibilidad v1 se mantiene mediante adaptadores y proyecciones; no se reescribe
[tracer.py](../../src/python/tracer.py) para acomodar v2.

## 8. Privacidad y seguridad

No se añaden proveedores externos, llamadas de red, claves API ni SDK de IA. La evidencia
de asistencia excluye código, historial, textos libres, salidas crudas, identificadores de
sesión y datos personales. El almacenamiento local es controlable por el estudiante, pero
la cuota y el comportamiento del navegador pueden impedir persistencia. La importación debe
validar esquema y datos antes de escribir.

## 9. Fases y aceptación

| Fase | Objetivo | Estado | Evidencia/aceptación |
|---|---|---|---|
| 0 | Protección, línea base y plan | IMPLEMENTADA Y VERIFICADA | Git inspeccionado; scripts reales identificados; este plan |
| 1 | Estabilización y asistencia local | IMPLEMENTADA PARCIALMENTE | typecheck/lint/Vitest/build verdes; integración UI inicial |
| 2 | Dominio v2, Worker, Python y persistencia PACT | IMPLEMENTADA PARCIALMENTE | cliente v2 conectado opt-in en `useTraceEngine`; E2E Python→Worker v2→proyección→PACT→snapshot/recuperación; v1 predeterminado |
| 3 | PACT continuo | IMPLEMENTADA PARCIALMENTE | máquina PACT existente y panel conectado; falta E2E específico del panel |
| 4 | Historial y memoria | IMPLEMENTADA PARCIALMENTE | persistencia de sesión y exportación; falta historial multi-sesión/importación UI |
| 5 | JavaScript real | PENDIENTE | adaptador y código real ejecutado |
| 6 | Java/C/C++ | PENDIENTE | evaluación de runtime antes de implementar |
| 7 | UX y presentación | PENDIENTE | revisión responsive, teclado, foco, reduced motion y estados |
| 8 | Lanzamiento | BLOQUEADA hasta cerrar fases anteriores | regresión completa, documentación y demo reproducible |

## 10. Matriz objetivo → código → pruebas → aceptación

| Objetivo | Archivos/módulos | Pruebas actuales | Aceptación |
|---|---|---|---|
| Ejecutar y observar Python | [pyodide.worker.ts](../../src/engine/pyodide.worker.ts), [tracer.py](../../src/python/tracer.py) | `tests/integration/pyodide.integration.test.ts`, E2E | programa real devuelve snapshots y salida |
| Contratos v2 | [protocolV2.ts](../../src/engine/contracts/protocolV2.ts), [workerV2.ts](../../src/engine/workerV2.ts) | `tests/unit/engine/*`, `tests/integration/workerV2.integration.test.ts`, E2E engine | correlación, límites y errores validados |
| Enrutamiento opt-in v1/v2 | [useTraceEngine.ts](../../src/composables/useTraceEngine.ts), [clientV2.ts](../../src/engine/clientV2.ts), [browserWorkerV2.ts](../../src/engine/browserWorkerV2.ts) | pruebas unitarias cliente/proyección, E2E PACT v1 RANGE y E2E PACT v2 RANGE | v1 sigue predeterminado; una compuerta compartida evita doble ejecución; v2 se proyecta antes de PACT |
| PACT completo | [session.ts](../../src/domain/pact/session.ts), componentes PACT | `tests/unit/pact/*`, `e2e/app/*` | cada transición exige evidencia y conserva predicción |
| Asistencia sustentada | [evidence.ts](../../src/ai/evidence.ts), [localRules.ts](../../src/ai/rules/localRules.ts), [PedagogicalPanel.vue](../../src/components/pedagogical/PedagogicalPanel.vue) | `tests/unit/ai/*`, typecheck/lint | sugerencia local validada, referencias y sin red |
| Memoria controlada | [session.ts](../../src/domain/pact/session.ts), [sessionV2Storage.ts](../../src/domain/pact/sessionV2Storage.ts), [usePact.ts](../../src/composables/usePact.ts) | `tests/unit/pact/sessionV2Storage.test.ts`, `tests/integration/pactV2Flow.integration.test.ts`, `e2e/app/pact-v2-persistence.spec.ts` | guardar espejo v2, recuperar sin v1, validar, rechazar conflictos y preservar v1 |
| Identidad visual | [styles.css](../../src/styles.css), [App.vue](../../src/App.vue) | E2E brand, responsive, accessibility-motion | revisión visual y estados verificables |
| Segundo lenguaje | `src/engine/adapters/javascript/` (pendiente) | pendiente | código JavaScript real trazado |

## 11. Decisiones, riesgos y pendientes

- Se conserva el trazador histórico y se adapta su salida: reduce regresiones y mantiene la caracterización.
- La asistencia usa evidencia blanca y reglas locales: evita inventar diagnósticos y dependencias externas.
- El panel está activado explícitamente en el recorrido, pero no representa IA externa ni un diagnóstico.
- El Worker no se anuncia como sandbox; cualquier endurecimiento requiere evidencia de aislamiento.
- El cliente v2 está integrado opt-in mediante `?engine=v2`; v1 sigue predeterminado. No hay fallback automático tras fallo v2 porque repetir código podría duplicar efectos; el usuario puede volver explícitamente a v1 quitando el parámetro.
- Comparación actual: RANGE con la misma predicción/código devuelve salida y análisis PACT equivalente en E2E v1 y v2. Esto demuestra ese caso, no paridad general entre protocolos ni ejercicios.
- La persistencia v2 es un snapshot local seguro por `sessionId`; no es todavía un historial multi-sesión ni sincronización.
- Pendiente de implementación: historial multi-sesión, importación/exportación en UI y JavaScript real.
- Pendiente de verificación: E2E específico del panel, navegadores adicionales, WCAG formal y producción pública.

## 12. Continuidad

Siguiente tarea independiente: diseñar persistencia multi-sesión/importación validada sin alterar
las claves v1/v2 ni reemplazar datos ante conflictos. La integración del panel y la UX de
recuperación v2 ya tienen E2E. Archivos candidatos: [sessionV2Storage.ts](../../src/domain/pact/sessionV2Storage.ts),
[usePact.ts](../../src/composables/usePact.ts) y `e2e/app/`.
