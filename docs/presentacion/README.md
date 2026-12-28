# Paquete técnico de presentación

Guía breve para instalar, iniciar y demostrar TRAZA. La identidad visual es Doble Trazo. La guía interactiva de la portada usa viñetas ilustrativas; el recorrido PACT con Python real se inicia desde **Elegir una práctica PACT** y luego una de las cuatro tarjetas.

## Requisitos e instalación

- Node.js 22.12 o posterior y npm, según `package.json`.
- Chromium instalado para E2E: `npx playwright install chromium`.
- Conexión a internet para instalar dependencias. El script `prepare:pyodide` copia Pyodide 0.27.2 a `public/pyodide/`; al ejecutar el prototipo, la aplicación sirve ese runtime local.

Desde la raíz del repositorio:

```sh
npm ci
npm run dev
```

Abre la dirección local que indique Vite. Para probar la compilación de producción:

```sh
npm run build
npm run preview
```

`preview` sirve `dist/` localmente. Para recorrer E2E sobre ese build:

```sh
npm run test:e2e:preview
```

## Empezar una demostración

1. En Inicio, abre **Guía** para una explicación breve de PACT. Sus viñetas están identificadas como ejemplos; no son una sesión real.
2. Pulsa **Elegir una práctica PACT**. TRAZA abre el Laboratorio libre y despliega las cuatro tarjetas de prácticas guiadas.
3. Elige un patrón y completa Predicción, Análisis, Contraste y Transferencia. La sesión termina con un resumen local que puede recuperarse al recargar.
4. Para la exposición, activa **modo proyector** desde la barra superior si necesitas ampliar la presentación.

Los resultados esperados y un guion por patrón están en [Guion de demostración](GUION_DEMOSTRACION.md). Los comandos y alcances de validación se documentan en [Evidencia técnica P1.3](VALIDACION_P1_3.md) una vez ejecutada esta fase.

## Documentos del paquete

- [Ficha técnica y arquitectura](FICHA_TECNICA.md)
- [Guion de demostración por patrón](GUION_DEMOSTRACION.md)
- [Validación técnica P1.3](VALIDACION_P1_3.md)

## Recuperación y problemas frecuentes

- **Pyodide no inicia:** deja que termine la carga del motor en el Laboratorio. Si falla, usa la acción de reintento del mensaje de error. En desarrollo confirma que `npm run prepare:pyodide` pudo copiar recursos desde `node_modules/pyodide`.
- **La sesión no aparece tras recargar:** la recuperación usa almacenamiento local del navegador. Conserva el aviso visible y no borres los datos del sitio si necesitas recuperar progreso. Una recarga fría puede depender de que el servidor local siga activo porque el proyecto no incluye service worker.
- **No ves las prácticas:** usa el botón de la guía o navega a **Experimentar** y abre el acordeón **Prácticas guiadas PACT**.
- **Falla una suite E2E:** verifica primero que Chromium esté instalado y que no haya otro proceso usando el puerto configurado. `test:e2e:main` admite `PW_PORT`.

Consulta el [modelo de seguridad](../seguridad/SEGURIDAD.md) antes de utilizar el Laboratorio libre con código que no sea de confianza. Pyodide ejecuta localmente, pero el Web Worker no constituye un sandbox de seguridad completo.
