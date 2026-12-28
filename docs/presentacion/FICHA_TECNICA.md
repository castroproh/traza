# TRAZA — ficha técnica

## Descripción

TRAZA es una aplicación educativa web para observar la ejecución de programas Python y poner en relación la predicción del estudiante con estados producidos por la ejecución. La interfaz conserva la identidad Doble Trazo y representa predicción y realidad como registros comparables.

## Arquitectura actual

- **Interfaz:** Vue 3 y TypeScript. `src/App.vue` coordina navegación y sesión; los componentes representan las etapas y sus evidencias.
- **Dominio:** `src/domain/pact/` contiene las transiciones, ejercicios, análisis, contraste, resumen y persistencia.
- **Motor:** el recorrido guiado usa la ruta v1 como predeterminada. El cliente envía identificadores de ejercicios permitidos al Web Worker ESM; Pyodide ejecuta Python real y el resultado tipado alimenta salida, snapshots y estados de variables.
- **Proyección:** cuando se usa el protocolo v2 experimental, el resultado proyectado conserva estado parcial y warnings; v2 no es el protocolo predeterminado.
- **Asistencia:** tutor local y determinista, contextualizado por patrón, etapa y evidencia disponible. No es un modelo generativo ni usa un servicio externo.
- **Persistencia:** sesión local en el navegador con recuperación. La interfaz solicita confirmación antes de reemplazar la sesión previa; conserva avisos de error y recuperación.

## Método PACT

1. **Predicción:** el estudiante registra qué espera observar y su explicación antes de ejecutar.
2. **Análisis:** el programa se ejecuta; se observan salida, eventos, variables y evolución de estados.
3. **Contraste:** micropruebas ejecutables aportan evidencia para apoyar, contradecir o dejar insuficientes explicaciones posibles.
4. **Transferencia:** una variante cambia el contexto o la forma del problema y produce una observación nueva.
5. **Resumen:** conserva predicción, análisis, contraste y transferencia. Completar el flujo no certifica dominio ni demuestra aprendizaje consolidado.

## Patrones disponibles

| Patrón | Concepto central | Transferencia del catálogo |
|---|---|---|
| RANGE | `range(inicio, fin)` excluye el límite superior. | Numeración de páginas con otro inicio y límite. |
| ACUMULADORES | Cada actualización usa el estado acumulado anterior. | Ahorro mensual con aportaciones crecientes y estado inicial distinto. |
| CONDICIONALES | `and` exige ambas partes; `or` permite que baste una. | Cancelación de actividad según temperatura o lluvia. |
| FUNCIONES | Parámetros, `return` y ámbito local. | Función que recibe un nombre y devuelve una cadena de saludo. |

## Tecnologías

Versiones declaradas en el manifiesto actual: Vue 3.5.45, TypeScript 5.6.3, Vite 6.4.6 y Pyodide 0.27.2. Vitest ejecuta pruebas unitarias e integración; Playwright con Chromium cubre navegador, Worker/Pyodide y build de producción.

## Alcances y limitaciones

- La ejecución del Laboratorio libre ocurre localmente mediante Pyodide, pero el Worker **no es un sandbox de seguridad completo**; no se debe ejecutar código hostil.
- La secuencia de traza tiene límites técnicos y no está diseñada para todos los casos de Python, como recursión, generadores, bucles `while` complejos o bucles anidados.
- Una proyección parcial declara warnings; el consumidor debe leerlos y no tratarla como traza íntegra.
- El tutor es determinista y se abstiene cuando falta evidencia. No reemplaza docencia ni ofrece explicaciones generativas.
- Los datos de pruebas automatizadas prueban contratos y recorridos técnicos; no demuestran eficacia educativa, dominio conceptual ni validez psicométrica.
- No hay service worker. Una recarga en frío puede necesitar que el servidor local esté disponible, aunque Pyodide se sirva desde archivos del proyecto durante la sesión.

Los detalles de la frontera de seguridad y ejecución están en [SEGURIDAD.md](../seguridad/SEGURIDAD.md); el mapa del código está en [ARQUITECTURA.md](../arquitectura/ARQUITECTURA.md).
