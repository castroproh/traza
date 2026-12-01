// TEXTO PROPIO: el autor lo reescribe
// Textos nuevos de interfaz (Etapa 5). No incluye textos pedagógicos ni los usados por pruebas.

export const copy = {
  brandSubtitle: "Laboratorio de razonamiento algorítmico",
  home: {
    eyebrow: "Un laboratorio para aprender paso a paso",
    title: "Tu primer programa empieza aquí.",
    subtitle:
      "Python es un lenguaje para darle instrucciones a la computadora. No necesitas experiencia: empezaremos mostrando un mensaje y veremos juntos qué sucede.",
    primary: "Probar con un ejercicio",
    secondary: "Aprender desde cero",
    demoHint: "Pulsa ejecutar para ver el resultado real de Python.",
    demoRun: "Ejecutar",
    demoRunning: "Ejecutando…",
    demoResultLabel: "Lo que muestra",
  },
  lessonPhases: {
    discover: "Descubrir",
    observe: "Observar",
    predict: "Predecir",
    execute: "Ejecutar",
    understand: "Comprender",
    experiment: "Probar",
    check: "Comprobar",
  } as Record<string, string>,
} as const;

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}