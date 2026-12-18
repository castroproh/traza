# Manifiestos de integridad

## Política

`SHA256SUMS.txt` queda reservado como **manifiesto histórico del árbol de referencia en `HEAD`**. No se actualiza: cambiar sus sumas borraría la posibilidad de comprobar ese corte. Sus 839 referencias se contrastaron contra el árbol actual y Git:

- 745 archivos disponibles conservan la suma registrada.
- 77 archivos disponibles cambiaron desde ese corte; las diferencias concuerdan con archivos modificados en el árbol de trabajo.
- 17 rutas no están presentes en el árbol de trabajo. Cada suma coincide con el contenido de la ruta correspondiente en `HEAD`, y las 17 rutas también aparecen en el respaldo `traza-pre-fase2-20261213.tar.gz`.

Las 17 ausentes corresponden a módulos o pruebas retirados antes de esta revisión: `ExecutionReview.vue`, `MethodDiagram.vue`, `PatternIllustration.vue`, `VariableInspector.vue`, `ui/AppButton.vue`, `ui/BrandMark.vue`, `ui/Eyebrow.vue`, `ui/Tag.vue`, `useDiagnosis.ts`, `domain/pact.ts`, `domain/pactContent.ts`, `domain/pactStorage.ts`, `domain/session.ts`, `pact-integration.test.ts`, `pact-storage.test.ts`, `pact.test.ts` y `session.test.ts`. Las rutas y bytes históricos siguen verificables en Git y en el respaldo; no se recrearon encima de las eliminaciones ya presentes. Las pruebas y contratos actuales de `src/domain/pact/*`, `src/domain/diagnosis/validation.ts` y `src/domain/diagnosis/export.ts` se conservan en el árbol.

## Manifiesto del árbol vigente

[`../SHA256SUMS.current.txt`](../../SHA256SUMS.current.txt) contiene hashes calculados del contenido disponible en el árbol. Incluye archivos seguidos por Git y archivos nuevos no ignorados; excluye rutas que ya no existen, dependencias, salidas de build y archivos locales ignorados, además de ambos manifiestos. No es evidencia de una publicación ni reemplaza el manifiesto histórico.

```sh
npm run checksums:write
npm run checksums:verify
```

La generación ordena las rutas del inventario Git y calcula SHA-256 directamente desde los bytes del archivo. La verificación vuelve a recorrer el árbol y falla si una suma o el conjunto de archivos cambió. Para añadir o quitar archivos del manifiesto, primero revisa `.gitignore` y el inventario; no marques evidencia histórica como prescindible solo por estar fuera de la interfaz.
