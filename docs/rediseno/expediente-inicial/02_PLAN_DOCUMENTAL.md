# Plan documental integral de TRAZA 2.0

## Objetivo

Crear un expediente técnico-pedagógico único, mantenible y verificable que explique el producto, su estado actual, su arquitectura, la metodología PACT, el sistema de asistencia IA propuesto, las decisiones de privacidad y la hoja de ruta.

## Principios editoriales

- Escribir en español técnico claro.
- Separar estrictamente estado actual, decisiones aprobadas y propuestas.
- Cada afirmación técnica importante debe citar rutas de archivos, símbolos, pruebas, comandos o decisiones.
- No duplicar documentación existente sin necesidad: preferir enlazar, consolidar o actualizar.
- No inventar usuarios, métricas, resultados, validaciones, fechas, proveedores ni requisitos.
- Mantener los documentos breves en lo repetido y completos en las especificaciones.
- Registrar cambios sustanciales en la bitácora.

## Índice objetivo

La estructura final debe adaptarse a las convenciones ya existentes. Esta es una propuesta, no una orden para crear duplicados:

| Documento | Pregunta que resuelve | Estado inicial |
|---|---|---|
| `00_INDICE.md` | ¿Dónde está cada documento y cuál es su autoridad? | Propuesta |
| `01_VISION_Y_ALCANCE.md` | ¿Qué problema educativo resuelve TRAZA y qué queda fuera? | Propuesta |
| `02_PRODUCTO_Y_REQUISITOS.md` | ¿Qué puede hacer el producto y para quién? | Propuesta |
| `03_METODOLOGIA_PACT.md` | ¿Cómo se traduce PACT en actividades y evidencias? | Parcial / auditar |
| `04_ARQUITECTURA_ACTUAL.md` | ¿Cómo funciona hoy el sistema real? | Auditar desde código |
| `05_ESTADO_Y_MATRIZ_EVIDENCIAS.md` | ¿Qué está implementado, probado, pendiente o bloqueado? | Auditar |
| `06_ARQUITECTURA_IA_PROPUESTA.md` | ¿Cómo podría integrarse la asistencia IA sin sustituir el motor? | Propuesta |
| `07_CONTRATOS_IA_PROPUESTOS.md` | ¿Qué mensajes, tipos y errores requiere el diseño? | Propuesta |
| `08_PRIVACIDAD_SEGURIDAD_IA.md` | ¿Qué datos se procesan y qué controles hacen falta? | Propuesta / revisión |
| `09_EVALUACION_IA.md` | ¿Cómo demostrar calidad pedagógica y técnica? | Propuesta |
| `10_HOJA_DE_RUTA.md` | ¿Qué fases, dependencias y criterios de aceptación siguen? | Propuesta |
| `11_DECISIONES_ARQUITECTONICAS.md` | ¿Qué decisiones se aprobaron y por qué? | Plantilla |
| `12_GLOSARIO.md` | ¿Qué significan los conceptos del proyecto? | Propuesta |

## Fases de documentación

### D0 — Inventario y auditoría

- Capturar estado Git antes de editar.
- Inventariar rutas, módulos, configuración, tests y documentación.
- Leer la bitácora completa y seguir referencias a documentos previos.
- Ejecutar únicamente comandos de lectura y pruebas no destructivas autorizadas.
- Producir matriz de evidencia y lista de discrepancias.

**Salida:** informe de auditoría; ningún cambio de código; ningún cambio de Git.

### D1 — Documentar el sistema existente

- Describir arquitectura actual a partir del código.
- Mapear flujo desde interfaz hasta Worker y motor, si esa relación se confirma.
- Documentar contratos reales, errores, límites, pruebas y dependencias.
- Explicar PACT según los materiales vigentes.

**Salida:** documentación del estado actual; cada afirmación con evidencia.

### D2 — Especificar TRAZA AI

- Definir objetivos pedagógicos y no objetivos.
- Definir casos de uso, límites, privacidad y riesgos.
- Comparar opciones arquitectónicas sin elegir proveedor prematuramente.
- Especificar contratos y estrategia de evaluación como propuestas.

**Salida:** diseño revisable, todavía no integrado.

### D3 — Roadmap y criterios de aceptación

- Dividir desarrollo en fases con dependencias explícitas.
- Identificar puertas de aprobación del propietario.
- Definir rollback, feature flags y métricas mínimas.
- Mantener el roadmap separado del estado ya realizado.

**Salida:** hoja de ruta propuesta y backlog priorizado.

## Criterio de finalización

El expediente está listo para revisión cuando todos los documentos tienen estado, fecha de revisión, referencias internas consistentes, evidencia trazable y una lista explícita de cuestiones abiertas. No se exige iniciar implementación de IA para completar esta etapa.
