# MATRIZ DE FUNCIONALIDADES DE TRAZA

| Área | Funcionalidad | Estado | Evidencia | Comentario |
|------|-------------|--------|-----------|------------|
| **Laboratorio** | Hoja con código y ejecución | Implementado parcialmente | Componentes adaptados visualmente | Cursor compartido en desarrollo |
| **Laboratorio** | Margen de traza con eventos | Implementado | `VariableMemoryView.vue` adaptado | Estados: Vacío, Preparando, Ejecutando, Terminó |
| **Laboratorio** | Evidencia (salida + variables) | Implementado | `ConsoleView.vue`, `VariableMemoryView.vue` | Sincronización con cursor en desarrollo |
| **Laboratorio** | Regla con transporte | Implementado parcialmente | `PACTProgress.vue`, `PactThread.vue` | Anterior/Play/Siguiente |
| **PACT** | Predicción con capa índigo | Implementado | `PredictionForm.vue` | Guardado en `traza:pact-session` |
| **PACT** | Ejecución real con Pyodide | Implementado | `browserWorker.ts` | Pyodide en navegador |
| **PACT** | Pista Doble (predicción vs realidad) | Implementado | `DoubleTrace.vue` | Índigo/verde/ámbar |
| **PACT** | Marca de registro ámbar | Implementado | `DoubleTrace.vue` | Primer punto de divergencia |
| **PACT** | Contraste visual | Implementado | Estilos en `src/styles/tokens.css` | Paleta --prediccion, --realidad, --divergencia |
| **PACT** | Transferencia con ficha de memoria | Implementado parcialmente | `TransferStage.vue` | Datos reales de sesión |
| **PACT** | Resumen de tres voces | Implementado parcialmente | `CompletionSummary.vue` | Observado, Inferido, Límites |
| **Responsive** | Escritorio (1200px+) | Implementado | Media queries en `src/styles.css` | Hoja 58%, Evidencia 42%, Regla abajo |
| **Responsive** | Tablet (768-1199) | Parcial | Media queries aplicadas | Hoja arriba, Evidencia/Regla abajo |
| **Responsive** | Móvil (390×844) | Parcial | Media queries, viewport meta | Código ≥ 16px, objetivos ≥ 44px |
| **Modo proyector** | Implementado visualmente | Parcial | `src/styles.css` media queries | Tipografía ampliada, trazos visibles |
| **Accesibilidad** | Focus-visible | Parcial | 11 componentes adaptados | Faltan en resto de componentes |
| **Accesibilidad** | WCAG 2.2 AA | Pendiente | | Por completar |
| **Offline** | Funciona después de carga | Implementado | Testing offline | Primera carga de Pyodide |
| **Build** | Completo | Aprobado | `npm run build` | 232 tests passing |
| **Typecheck** | Aprobado | Sin errores | `vue-tsc --noEmit` | -
| **Vitest** | 232 passing | Aprobado | `npm test -- --run` | -
| **Playwright** | 22 de 22 | Aprobado | Contexto previo | -

Notas:
- 19 componentes UI adaptados al sistema DOBLE TRAZO
- Tokens `--prediccion`, `--realidad`, `--divergencia`, `--funde` implementados
- Zonas protegidas sin modificar
- Predicción en Laboratorio libre requiere datos reales (no inventados)