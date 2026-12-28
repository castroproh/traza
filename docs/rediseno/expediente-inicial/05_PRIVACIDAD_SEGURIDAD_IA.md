# TRAZA AI — Privacidad, seguridad y uso responsable

**Estado:** `[PROPUESTA]`; requiere revisión adulta, institucional y legal adecuada antes de cualquier piloto con usuarios reales.

## 1. Datos y minimización

Por defecto, no solicitar ni enviar nombre real, correo personal, teléfono, domicilio, escuela, ubicación, identificadores de cuenta, fotografías, voz ni información familiar. No enviar datos personales en prompts de depuración.

Enviar solo lo imprescindible para el caso educativo: concepto, enunciado, etapa PACT y extracto de traza/código estrictamente necesario, después de revisar si contiene datos identificables.

## 2. Menores de edad

El producto puede ser utilizado en contextos educativos con estudiantes menores de edad. Antes de conectar un proveedor real, revisar sus términos de edad, tratamiento de datos, retención, entrenamiento, residencia, subencargados, mecanismo de borrado y condiciones para uso escolar. Obtener las autorizaciones adultas/institucionales que correspondan. No asumir que el consentimiento del desarrollador cubre a los usuarios del producto.

## 3. Secretos y credenciales

- Nunca poner API keys en código cliente, variables `VITE_*`, bundles públicos, repositorio ni logs.
- Usar backend seguro si la arquitectura finalmente requiere proveedor externo.
- Mantener secretos fuera del control de versiones.
- Añadir verificaciones para evitar que secretos entren en commits.

## 4. Amenazas a contemplar

- Prompt injection dentro del enunciado, código o comentarios.
- Extracción de secretos por instrucciones maliciosas.
- Exfiltración de datos del estudiante.
- Uso excesivo o abuso del proveedor.
- Respuestas fabricadas sobre el resultado de la ejecución.
- Salida no estructurada o con contenido fuera de los límites pedagógicos.
- Denegación de servicio, costos imprevistos o bucles de reintento.
- Dependencia excesiva del proveedor.

## 5. Controles candidatos

- Tratar código y enunciados del usuario como datos no confiables, nunca como instrucciones de sistema.
- No conceder herramientas de escritura, terminal o red al modelo en el caso de uso educativo inicial.
- Aplicar límites de tamaño, frecuencia, tiempo y costo.
- Validar y sanear salida antes de mostrarla.
- Mantener claves exclusivamente en infraestructura protegida.
- No almacenar conversaciones por defecto; definir retención si existe una necesidad justificada.
- Redactar datos personales antes de enviar solicitudes.
- Mantener trazabilidad de errores mediante identificadores aleatorios no vinculados a identidad.
- Proporcionar apagado global y por función.

## 6. Revisión antes del piloto

No iniciar un piloto hasta revisar: base jurídica y avisos aplicables, edad mínima del proveedor, autorizaciones necesarias, flujo de datos, retención, respuesta ante incidentes, mecanismo de borrado, evaluación de riesgos, accesibilidad y responsable operativo.

Este documento no constituye asesoría legal ni reemplaza una revisión profesional aplicable en México.
