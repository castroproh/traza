import type { LessonDefinition } from "./index";

export const lesson01: LessonDefinition = {
  id: "0.1",
  level: 0,
  order: 1,
  title: "Tu primera instrucción en Python",
  concept: "print — Mostrar mensajes en pantalla",
  prerequisites: [],

  discover: {
    idea: "Python puede mostrar mensajes en pantalla. Vamos a pedirle que diga hola.",
    analogy: "Es como cuando le dices a alguien: «di hola» y esa persona lo dice en voz alta.",
    illustration: "print-intro",
  },

  observe: {
    code: 'print("Hola mundo")',
    focusLines: [1],
    annotations: [
      { line: 1, text: "print es una instrucción que muestra texto en la consola.", type: "key-concept" },
      { line: 1, text: 'El texto va entre comillas. Se llama "cadena de texto".', type: "info" },
      { line: 1, text: "Los paréntesis indican qué texto queremos mostrar.", type: "info" },
    ],
  },

  predict: {
    question: "¿Qué crees que aparecerá en la consola cuando se ejecute este programa?",
    options: [
      { label: "Hola mundo", value: "Hola mundo", isUncertain: false },
      { label: 'print("Hola mundo")', value: 'print("Hola mundo")', isUncertain: false },
      { label: "(nada)", value: "", isUncertain: false },
      { label: "Todavía no lo sé", value: "uncertain", isUncertain: true },
    ],
    allowCustom: false,
  },

  execute: {
    visualization: "console",
    visualizationConfig: {
      showLineHighlight: true,
      animateOutput: true,
    },
    autoPlay: false,
  },

  understand: {
    explanation: "Python leyó la instrucción print(\"Hola mundo\"):\n\n1. Vio print → sabe que debe mostrar algo en pantalla\n2. Vio \"Hola mundo\" entre comillas → ese es el mensaje a mostrar\n3. Mostró el mensaje en la consola (sin las comillas)\n\nLas comillas le dicen a Python: \"esto es texto, no una orden\". En programación, a este texto entre comillas se le llama **cadena de texto** (o *string* en inglés).",
    technicalTerms: [
      {
        term: "cadena de texto",
        definition: "Cualquier texto escrito entre comillas. Python lo trata como datos, no como instrucciones.",
        example: '"Hola", "123", "¡Bienvenido a Python!"',
      },
      {
        term: "instrucción",
        definition: "Una orden que le das a Python para que haga algo. print es una instrucción que muestra texto.",
        example: 'print("Hola")',
      },
      {
        term: "consola",
        definition: "El área donde Python muestra los resultados de tu programa.",
        example: "Donde aparece «Hola mundo» después de ejecutar",
      },
    ],
  },

  experiment: {
    suggestions: [
      {
        description: "Cambia el saludo por tu nombre",
        codeChange: { line: 1, newText: 'print("Hola, soy [TU NOMBRE]")' },
        expectedObservation: "Verás tu nombre en la consola en lugar de «mundo»",
      },
      {
        description: "Prueba con números",
        codeChange: { line: 1, newText: "print(123)" },
        expectedObservation: "Python muestra el número sin comillas",
      },
      {
        description: "Mensaje vacío",
        codeChange: { line: 1, newText: 'print("")' },
        expectedObservation: "La consola muestra una línea vacía (solo salto de línea)",
      },
    ],
    editableLines: [1],
    constraints: {
      maxLength: 200,
      allowOnlyPrint: true,
    },
  },

  check: {
    task: "Escribe un programa que muestre tu nombre y tu edad en dos líneas separadas.",
    starterCode: 'print("Mi nombre es ___")\nprint("Mi edad es ___")',
    validation: "output-contains",
    validationConfig: {
      requiredPatterns: [
        "Mi nombre es",
        "Mi edad es",
      ],
      minLines: 2,
    },
    successMessage: "¡Perfecto! Has escrito tu primer programa que muestra información personal. Has aprendido que print puede usarse varias veces y cada una muestra una línea nueva.",
    hint: "Reemplaza los guiones bajos por tu nombre y tu edad. Mantén las comillas alrededor del texto.",
  },
};