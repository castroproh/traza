# DECISIONES DE TRAZA

| ID | Decisión | Motivo | Fecha | Fuente | Estado | Consecuencias |
|----|----------|--------|-------|--------|--------|--------------|
| D1 | Sistema visual DOBLE TRAZO | Representar dos trazos sobre un mismo eje (predicción/realidad) | 1-12-2026 | Diseño autoría | Confirmado | Componentes adaptados: 19 UI, tokens CSS, DoubleTrace.vue |
| D2 | Tema claro predeterminado | Verificar comportamiento real antes de cambiar | 1-12-2026 | Análisis repositorio | Confirmado | Tema claro mantiene compatibilidad |
| D3 | No modificar zonas protegidas | Preservar motor y contenido pedagógico | 1-12-2026 | Restricciones proyecto | Confirmado | Sin modificaciones en engine, tracer, types, content |
| D4 | 19 componentes adaptados visualmente | Mejorar coherencia visual sin alterar lógica | 1-12-2026 | Análisis visual | Confirmado | Sin alterar lógica de negocio |
| D5 | Predicción en Laboratorio requiere datos reales | No inventar predicciones falsas | 1-12-2026 | Diseño DOBLE TRAZO | Confirmado | Solo mostrar ejecución y evidencia |
| D5 | Offline después de primera carga | Funciona sin red continua | 1-12-2026 | Testing offline | Confirmado | Recursos locales, sin peticiones nuevas |

| D7 | Focus-visible en 11 componentes | Mejorar accesibilidad visual | 1-12-2026 | Análisis accesibilidad | Parcial | 2 componentes faltan por adaptar |
| D8 | Media queries en src/styles.css | Responsive en viewports clave | 1-12-2026 | Análisis visual | Parcial | Faltan algunos viewports por probar |
| D8 | Modo proyector visual | Tipografía ampliada, contraste ≥ 7:1 | 1-12-2026 | Análisis visual | Parcial | Requiere verificación en hardware |

| D9 | Build y tests aprobados | Validar calidad antes de entregar | 1-12-2026 | `npm run typecheck && npm test && npm run build` | Confirmado | 232/232 Vitest passing, build OK |
| D10 | Información pendiente del autor | Datos que solo el autor puede proporcionar | 1-12-2026 | Convocatoria CNPyPE 2027 | Pendiente | Datos del plantel, modalidad, línea PROIDET, etc. |