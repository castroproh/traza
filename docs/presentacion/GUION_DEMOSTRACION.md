# Guion de demostración PACT

## Preparación

1. Instala dependencias con `npm ci` y ejecuta `npm run dev`.
2. Abre **Guía** para explicar el ciclo. Aclara que sus viñetas son ejemplos ilustrativos.
3. Pulsa **Elegir una práctica PACT** y elige un patrón. Para mostrar la ruta principal, el recorrido se ejecuta en ese orden: predicción, ejecución real, análisis, contraste, tutor, transferencia y resumen.
4. En predicción, registra una expectativa y una razón antes de ejecutar. En análisis, ejecuta Python y recorre estados/eventos. En contraste, responde las micropruebas disponibles y señala qué evidencia queda apoyada, contradicha o insuficiente. En transferencia, predice y ejecuta el ejercicio nuevo.

Las salidas listadas abajo son referencias del catálogo y de E2E de Chromium; deben usarse como comprobación técnica de la ejecución, no como respuesta que se entrega al estudiante antes de su predicción.

## RANGE — límite de `range()`

- **Principal:** `range(2, 6)` imprime `2`, `3`, `4`, `5`; la variable final `numero` vale `5`. Una predicción que termina en `4` permite ver la diferencia del cuarto valor.
- **Traza:** recorrer el `for` y observar cambios de `numero` en cada vuelta.
- **Contraste/tutor:** micropruebas sobre límite superior inclusivo o exclusivo; el tutor se contextualiza por RANGE y la etapa actual.
- **Transferencia:** numerar páginas con `range(5, 9)`, que produce `Página 5` a `Página 8`.
- **Cierre:** el resumen distingue la predicción guardada, los datos observados, estados de hipótesis y respuesta de transferencia. La transferencia es evidencia puntual, no certificación de dominio.
- **E2E representativo:** `e2e/app/range.spec.ts`.

## ACUMULADORES — conservar y actualizar estado

- **Principal:** el acumulador suma `1 + 2 + 3` e imprime `6`; observa `total` al cambiar durante el bucle.
- **Contraste/tutor:** una respuesta de valor final puede no distinguir todas las explicaciones; las micropruebas siguientes separan sustitución e inicialización.
- **Transferencia:** ahorro inicial de `50` con depósitos `10`, `20`, `30`, `40`; estados observados `60`, `80`, `110`, `150`.
- **E2E representativo:** `e2e/app/accumulators.spec.ts`.

## CONDICIONALES — evaluar condiciones

- **Principal:** permiso verdadero y edad `16` con `permiso and edad >= 18`; la condición completa es falsa y se imprime `no puede conducir`. La traza muestra el valor booleano y la rama ejecutada.
- **Contraste/tutor:** las micropruebas examinan qué significa exigir ambas partes y dejan explícito cuando la respuesta no basta para una conclusión.
- **Transferencia:** una actividad se cancela si `temperatura > 35 or lluvia`; con `30` y lluvia falsa se imprime `realizar`.
- **E2E representativo:** `e2e/app/conditionals.spec.ts`.

## FUNCIONES — parámetros, retorno y ámbito

- **Principal:** `calcular_total(5, 4)` devuelve `20` mediante `return`, y el programa imprime el valor guardado. Recorre llamada, variables locales y retorno.
- **Contraste/tutor:** micropruebas separan `print` de `return`, ámbito local y orden de argumentos.
- **Transferencia:** una función recibe `"Ana"` y devuelve `"Hola, Ana"`.
- **E2E representativo:** `e2e/app/functions.spec.ts`.

## Recuperar y cerrar

Después de completar un patrón, recarga la página para mostrar la recuperación local del resumen. Para iniciar otra práctica, la interfaz solicita confirmar el descarte de la sesión anterior. La acción de conservar cancela el reinicio; no borres almacenamiento del navegador durante una demostración que necesite recuperar progreso.

Para mostrar una advertencia de proyección parcial o una respuesta insuficiente, usa las pruebas automatizadas o escenarios preparados por el equipo. No presentes una vignette como una ejecución real ni modifiques el estado local a mano ante el público.
