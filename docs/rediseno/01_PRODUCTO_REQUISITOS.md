# TRAZA 2.0 — Producto y requisitos

**Estado:** `[PROPUESTA]`  
**Fecha:** 18 de diciembre de 2026  
**Rama:** `redesign/doble-trazo`  
**Commit HEAD:** `39237b6`  
**Referencia:** `docs/rediseno/00_INDICE_VISION_CONVENCIONES.md` (convenciones y etiquetas)

---

## 1. Propósito del producto

TRAZA es un **Laboratorio de Razonamiento Algorítmico** educativo. Permite a estudiantes practicar el razonamiento algorítmico mediante el método **PACT**: Predicción, Análisis, Contraste y Transferencia. El estudiante:

1. **Predice** qué hará un programa (salida, variables, iteraciones).
2. **Ejecuta** el programa con Python real (Pyodide en Web Worker).
3. **Analiza** la traza real frente a su predicción.

---

## 2. Alcance del producto (qué está dentro y qué queda fuera)

### Dentro del alcance `[VERIFICADO]`

| Ámbito | Descripción | Evidencia |
|---|---|---|
| Ejecución de Python | Motor basado en `sys.settrace()`, Pyodide 0.27.2 en Web Worker | `src/python/tracer.py` `[VERIFICADO]`, `src/engine/pyodide.worker.ts` `[VERIFICADO]` |
| Recorrido PACT | 5 etapas: prediction, analysis, contrast, transfer, completed | `src/domain/pact/types.ts` `[VERIFICADO]` |
| Cuatro patrones | RANGE, ACUMULADORES, CONDICIONALES, FUNCIONES | `src/domain/pact/exercises.ts` `[VERIFICADO]`, `MATRIZ_REGRESION.md` `[VERIFICADO]` |
| 26 micropruebas | Distribuidas en los 4 patrones | `MATRIZ_REGRESION.md` `[VERIFICADO]`, `src/domain/diagnosis/microtests.ts` `[VERIFICADO]` |
| Máquina de estados PACT | Transiciones validadas, persistencia en localStorage | `src/domain/pact/session.ts` `[VERIFICADO]` |
| Contratos v1 preservados | 7 archivos con hashes SHA-256 verificados | `docs/rediseno/fase-0/LINEA_BASE.md` `[VERIFICADO]` |
| Contratos v2 aditivos | Envelope semántico, parser, proyección, protocolo Worker, adaptador, almacenamiento v2 | `src/domain/trace/v2/`, `src/engine/contracts/`, `src/domain/pact/sessionV2Storage.ts` `[VERIFICADO]` |
| Prototipo IA Fase 0 | Capas A/B/C, apagado por defecto, lista blanca de evidencia, validación estricta | `src/ai/` `[VERIFICADO]` |
| Pruebas | 39 archivos / 384 pruebas Vitest aprobadas | `npm test` `[VERIFICADO]` |
| E2E | 46/46 principal, 4/4 motor, 7/7 preview | `docs/rediseno/fase-0/VERIFICACION.md` `[VERIFICADO]` |

---

## 1. Propósito del producto

TRAZA es un **Laboratorio de Razonamiento Algorítmico** educativo. Permite a estudiantes practicar el razonamiento algorítmico mediante el método **PACT**: Predicción, Análisis, Contraste y Transferencia. El estudiante:

1. **Predice** qué hará un programa (salida, variables, iteraciones).
2. **Ejecuta** el programa con Python real (Pyodide en Web Worker).
3. **Analiza** la traza real frente a su predicción.
4. **Contrasta** sus explicaciones con micropruebas estructuradas.
5. **Transfiere** el razonamiento a un ejercicio variante.

TRAZA no es un servicio comercial. Es un proyecto educativo individual.

### Fuera del alcance `[PROPUESTA]`

| Ámbito | Razón |
|---|---|
| Publicación masiva a usuarios desconocidos | M3 desactivada, Worker no es sandbox (`ADR-01-AISLAMIENTO.md` `[VERIFICADO]`) |
| Proveedor externo de IA | Rechazado por defecto, requiere backend proxy y revisión legal (`src/ai/contracts.ts` `[VERIFICADO]`) |
| Backend propio | No existe en el código revisado `[VERIFICADO]` |
| Telemetría, analítica, cuentas de usuario | No hay llamadas de red del producto (`INVENTARIO_DEPENDENCIAS.md` `[VERIFICADO]`) |
| Integración con CASTROSO.JPG | TRAZA es independiente (`README_INICIO.md` `[DOCUMENTADO]`) |
4. **Contrasta** sus explicaciones con micropruebas estructuradas.
5. **Transfiere** el razonamiento a un ejercicio variante.


---


## 3. Requisitos funcionales del producto actual

---


## 3. Requisitos funcionales del producto actual


TRAZA no es un servicio comercial. Es un proyecto educativo individual de Mateo, vinculado al CBTis 224 y al XXIX CNPyPE 2027 de DGETI.


---


## 3. Requisitos funcionales del producto actual



---



---


## 3. Requisitos funcionales del producto actual

## 1. Propósito del producto

TRAZA es un **Laboratorio de Razonamiento Algorítmico** educativo. Permite a estudiantes practicar el razonamiento algorítmico mediante el método **PACT**: Predicción, Análisis, Contraste y Transferencia. El estudiante:

1. **Predice** qué hará un programa (salida, variables, iteraciones).
2. **Ejecuta** el programa con Python real (Pyodide en Web Worker).
3. **Analiza** la traza real frente a su predicción.
4. **Contrasta** sus explicaciones con micropruebas estructuradas.
5. **Transfiere** el razonamiento a un ejercicio variante.

TRAZA no es un servicio comercial. Es un proyecto educativo individual.
---

TRAZA no es un servicio comercial. Es un proyecto educativo individual. No está identificado con nombre de colegio, nombre del propietario o referencia a otros proyectos personales en esta documentación.
---

## 3. Requisitos funcionales del producto actual

| ID | Requisito | Verificación | Estado |
|---|---|---|---|
| RF-01 | El estudiante escribe código Python y lo ejecuta con traza real | E2E engine 4/4, `pyodide.integration.test.ts` 32 pruebas | `[VERIFICADO]` |
| RF-02 | La sesión PACT persiste en localStorage entre recargas | `src/domain/pact/session.ts`, `persistence.test.ts` 8 pruebas | `[VERIFICADO]` |
| RF-03 | Cuatro patrones con ejercicio principal y transferencia | `MATRIZ_REGRESION.md`, `exercises.ts` | `[VERIFICADO]` |
| RF-04 | 26 micropruebas con evaluación de hipótesis | `microtests.ts`, `evidence.test.ts` 9 pruebas | `[VERIFICADO]` |
| RF-05 | Exportación completa y de progreso de la sesión | `realExports.test.ts` 14 pruebas | `[VERIFICADO]` |
| RF-06 | Predicción inmutable tras envío | `session.ts` `submitPrediction`, `submitTransferPrediction` | `[VERIFICADO]` |
| RF-07 | Contrastes con respuestas y evaluaciones | `recordContrastAnswer`, `evaluatePattern` | `[VERIFICADO]` |
| RF-08 | Límite de 8 micropruebas por sesión | `MATRIZ_REGRESION.md` | `[VERIFICADO]` |
| RF-09 | Consentimiento del Laboratorio libre | `labConsent.ts`, `domain/labConsent.test.ts` 4 pruebas | `[VERIFICADO]` |
| RF-10 | IA apagada por defecto, sin proveedor externo | `DEFAULT_AI_CONFIG`, `orquestador.ts` | `[VERIFICADO]` |

---

## 4. Requisitos no funcionales del producto actual

| ID | Requisito | Verificación | Estado |
|---|---|---|---|
| RNF-01 | Límites de ejecución: 16 KiB fuente, 64 KiB salida, 2000 snapshots, 8 profundidad, 200 llamadas | `src/domain/limits.ts`, `tracer.py` — hashes verificados | `[VERIFICADO]` |
| RNF-02 | Paridad de límites TypeScript/Python | `limits-parity.test.ts` 10 pruebas | `[VERIFICADO]` |
| RNF-03 | Seguridad: bloqueo de importaciones, archivos, procesos, sys | `tracer-security.test.ts` 10 pruebas | `[VERIFICADO]` |
| RNF-04 | Privacidad: lista blanca de evidencia, campos prohibidos | `src/ai/evidence.ts`, `validation.ts`, `assistant.test.ts` 15 pruebas | `[VERIFICADO]` |
| RNF-05 | Accesibilidad automatizada en 4 rutas | `accessibility-motion.spec.ts` (7 pruebas dentro de las 46 E2E) | `[VERIFICADO]` |
| RNF-06 | Sin llamadas de red del producto | `INVENTARIO_DEPENDENCIAS.md` | `[VERIFICADO]` |
| RNF-07 | CSP de producción | `vite.config.ts` `CONTENT_SECURITY_POLICY` | `[VERIFICADO]` |
| RNF-08 | Build limpio | `npm run build` exit 0, 120 módulos | `[VERIFICADO]` |
| RNF-09 | Typecheck limpio | `npm run typecheck` exit 0 | `[VERIFICADO]` |
| RNF-10 | Lint limpio | `npm run lint` exit 0 | `[VERIFICADO]` |

---

## 5. Requisitos propuestos para TRAZA AI (no implementados)

| ID | Requisito | Verificación propuesta | Estado |
|---|---|---|---|
| AI-RF-01 | Asistencia pedagógica sin reemplazar resultados del motor | Pruebas de contrato | `[PROPUESTA]` |
| AI-RF-02 | Niveles graduados de ayuda (pregunta, pista, resumen) | Pruebas de comportamiento + rúbrica humana | `[PROPUESTA]` |
| AI-RF-03 | Uso solo de evidencia estructurada del motor | Pruebas contra afirmaciones no respaldadas | `[PROPUESTA]` |
| AI-RF-04 | Diferenciar predicción del estudiante vs resultado real | Casos PACT | `[PROPUESTA]` |
| AI-RF-05 | Respuesta estructurada con tipo de ayuda y referencias | Validación de esquema | `[PROPUESTA]` |
| AI-RF-06 | Manejo de timeout, rate limit, proveedor no disponible | Pruebas de fallos | `[PROPUESTA]` |
| AI-RF-07 | Desactivación de IA mediante feature flag | Test de apagado | `[PROPUESTA]` |
| AI-RF-08 | Motor funcional sin IA | Pruebas de degradación | `[PROPUESTA]` |
| AI-RNF-01 | Latencia objetivo por caso de uso | Pendiente de definición | `[PENDIENTE]` |
| AI-RNF-02 | Presupuesto máximo por sesión | Pendiente de definición | `[PENDIENTE]` |
| AI-RNF-03 | Retención y borrado de datos | Pendiente de revisión legal | `[PENDIENTE]` |
| AI-RNF-04 | Accesibilidad de respuestas de IA | Pendiente de definición | `[PENDIENTE]` |