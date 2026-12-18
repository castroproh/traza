import type { DiagnosisPatternId } from "../../domain/diagnosis/hypotheses";

/**
 * Metadatos puramente visuales de los cuatro patrones.
 *
 * No contiene reglas pedagógicas ni respuestas: solo la voz, el color y los
 * ejemplos ilustrativos que usan la portada y los paneles de contexto.
 */
export interface PatternPresentation {
  id: DiagnosisPatternId;
  index: string;
  slug: string;
  accent: string;
  accentSoft: string;
  tagline: string;
  everyday: string;
  codeExample: string;
  codeCaption: string;
  tags: readonly string[];
}

export const PATTERN_PRESENTATION: Record<DiagnosisPatternId, PatternPresentation> = {
  RANGE: {
    id: "RANGE",
    index: "01",
    slug: "range",
    accent: "#5b7cff",
    accentSoft: "rgba(91, 124, 255, 0.14)",
    tagline: "Secuencias, intervalos y límites.",
    everyday:
      "Numerar las páginas de un informe: empiezas en la página 1 y te detienes antes de la contraportada.",
    codeExample: "for pagina in range(1, 5):\n    print(pagina)",
    codeCaption: "El final del rango marca dónde detenerse, no un valor que se recorra.",
    tags: ["iteración", "límite", "secuencia"],
  },
  ACUMULADORES: {
    index: "02",
    id: "ACUMULADORES",
    slug: "acumuladores",
    accent: "#35d6a4",
    accentSoft: "rgba(53, 214, 164, 0.13)",
    tagline: "Estado que se conserva y crece.",
    everyday:
      "Un monedero: cada depósito se suma al saldo anterior en lugar de reemplazarlo.",
    codeExample: "saldo = 10\nfor deposito in range(1, 4):\n    saldo = saldo + deposito",
    codeCaption: "La variable de la izquierda conserva lo que ya había antes de la operación.",
    tags: ["estado", "total", "actualización"],
  },
  CONDICIONALES: {
    index: "03",
    id: "CONDICIONALES",
    slug: "condicionales",
    accent: "#ffb547",
    accentSoft: "rgba(255, 181, 71, 0.13)",
    tagline: "Caminos que dependen de una condición.",
    everyday:
      "Un semáforo: la misma calle se recorre o se espera según el color que esté encendido.",
    codeExample: "if tiene_permiso and edad >= 18:\n    print(\"avanzar\")\nelse:\n    print(\"esperar\")",
    codeCaption: "Cada operador lógico decide qué rama recibe el control.",
    tags: ["decisión", "and / or", "rama"],
  },
  FUNCIONES: {
    index: "04",
    id: "FUNCIONES",
    slug: "funciones",
    accent: "#d29bff",
    accentSoft: "rgba(210, 155, 255, 0.13)",
    tagline: "Entradas que se transforman en salidas.",
    everyday:
      "Una licuadora: recibe ingredientes, los procesa y entrega un resultado distinto.",
    codeExample: "def duplicar(valor):\n    return valor * 2\n\nresultado = duplicar(4)",
    codeCaption: "return entrega un valor; print solo muestra un efecto en la consola.",
    tags: ["parámetro", "return", "ámbito"],
  },
};

export const PACT_STAGE_PRESENTATION = [
  {
    id: "prediction",
    index: "01",
    label: "Predicción",
    short: "Lo que crees",
    description: "Lee el ejemplo y escribe qué resultado esperas antes de ejecutarlo. No pasa nada si tu idea cambia.",
  },
  {
    id: "analysis",
    index: "02",
    label: "Análisis",
    short: "Ejecutar el ejemplo",
    description: "Ejecuta el programa y revisa el resultado y los pasos que siguió Python.",
  },
  {
    id: "contrast",
    index: "03",
    label: "Contraste",
    short: "Comparar explicaciones",
    description: "Prueba ejemplos cortos para ver cuál de varias explicaciones encaja mejor.",
  },
  {
    id: "transfer",
    index: "04",
    label: "Transferencia",
    short: "Probar en otro caso",
    description: "Usa la misma idea con datos diferentes y explica lo que observas.",
  },
] as const;
