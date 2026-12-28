import { expect, type Page } from "@playwright/test";

export const STORAGE_KEY = "traza:pact-session";
export const LEGACY_KEY = "traza:diagnostic-session";
export const LAB_CONSENT_KEY = "traza:lab-consent:v1";

/** Evita el diálogo de consentimiento en pruebas que ya lo cubren aparte. */
export async function grantLabConsent(page: Page): Promise<void> {
  await page.addInitScript(
    (key) => window.localStorage.setItem(key, "accepted"),
    LAB_CONSENT_KEY,
  );
}

const START_BUTTONS = {
  RANGE: "start-range",
  ACUMULADORES: "start-accumulators",
  CONDICIONALES: "start-condicionales",
  FUNCIONES: "start-funciones",
} as const;

const PATTERN_LABELS = {
  RANGE: "Límite superior de range()",
  ACUMULADORES: "Acumulación de estado",
  CONDICIONALES: "Evaluación de condiciones",
  FUNCIONES: "Funciones, parámetros y ámbito",
} as const;

const TUTOR_PROMPT_MARKERS: Readonly<Record<E2EPattern, Readonly<Record<"Predicción" | "Análisis" | "Contraste" | "Transferencia", string>>>> = {
  RANGE: {
    "Predicción": "límite final",
    "Análisis": "último número observado",
    "Contraste": "salida de las micropruebas",
    "Transferencia": "dato del rango cambia",
  },
  ACUMULADORES: {
    "Predicción": "conservará total",
    "Análisis": "estados consecutivos de total",
    "Contraste": "valores observados",
    "Transferencia": "qué valor se conserva",
  },
  CONDICIONALES: {
    "Predicción": "cada parte de la condición",
    "Análisis": "valores booleanos",
    "Contraste": "una condición o si deben cumplirse ambas",
    "Transferencia": "qué condición basta",
  },
  FUNCIONES: {
    "Predicción": "valor devolverá la función",
    "Análisis": "evento de retorno",
    "Contraste": "return de lo que print muestra",
    "Transferencia": "qué recibe el parámetro",
  },
};

export async function expectTutorContext(
  page: Page,
  pattern: E2EPattern,
  stage: "Predicción" | "Análisis" | "Contraste" | "Transferencia",
): Promise<void> {
  const panel = page.getByTestId("pedagogical-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText(PATTERN_LABELS[pattern]);
  await expect(panel).toContainText(`Etapa actual: ${stage}`);
  await expect(panel).toContainText(TUTOR_PROMPT_MARKERS[pattern][stage]);
}

export type E2EPattern = keyof typeof START_BUTTONS;

export async function startPattern(page: Page, pattern: E2EPattern, protocol: "v1" | "v2" = "v1"): Promise<void> {
  await page.goto(protocol === "v2" ? "/?engine=v2" : "/");
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.locator(".pact-practices > summary").click();
  await page.getByTestId(START_BUTTONS[pattern]).click();
  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expectTutorContext(page, pattern, "Predicción");
}

export async function submitConditionalMainPrediction(page: Page): Promise<void> {
  await fillPrediction(page, "prediction", {
    output: "no puede conducir",
    explanation: "Tiene permiso, pero 16 no llega a 18; con and hacen falta las dos condiciones.",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
}

export async function submitFunctionMainPrediction(page: Page): Promise<void> {
  await fillPrediction(page, "prediction", {
    output: "20",
    explanation: "La función devuelve precio * cantidad: 5 * 4 = 20.",
    variables: { resultado: "20" },
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
}

/**
 * Elige una opción de contraste por su texto visible. Playwright normaliza los
 * espacios del nombre accesible, así que las respuestas multilínea se pueden
 * indicar con espacios (por ejemplo: "local global").
 */
export async function chooseContrastText(page: Page, name: string): Promise<void> {
  const options = page.getByTestId("contrast-options");
  await expect(options).toBeVisible();
  await options.getByRole("radio", { name, exact: true }).check();
  await page.getByTestId("contrast-check").click();
}

export async function waitForEngine(page: Page): Promise<void> {
  const runMain = page.getByTestId("run-main");
  await expect(runMain).toBeVisible();
  await expect(runMain).toBeEnabled({ timeout: 120_000 });
}

export async function fillPrediction(
  page: Page,
  prefix: string,
  input: {
    output: string;
    explanation: string;
    variables?: Record<string, string>;
    iterations?: string;
  },
): Promise<void> {
  await page.getByTestId(`${prefix}-output`).fill(input.output);
  await page.getByTestId(`${prefix}-explanation`).fill(input.explanation);
  for (const [name, value] of Object.entries(input.variables ?? {})) {
    await page.getByTestId(`${prefix}-variable-${name}`).fill(value);
  }
  if (input.iterations !== undefined) {
    await page.getByTestId(`${prefix}-iterations`).fill(input.iterations);
  }
  await expect(page.getByTestId(`${prefix}-submit`)).toBeEnabled();
}

export async function submitRangeMainPrediction(page: Page): Promise<void> {
  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) empieza en 2 y termina antes de 6.",
    variables: { numero: "5" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-summary-range-principal")).toBeVisible();
  await expect(page.getByTestId("prediction-locked")).toBeVisible();
  await expect(page.getByTestId("prediction-saved-output")).toHaveText("2, 3, 4, 5");
}

export async function submitAccumulatorMainPrediction(page: Page): Promise<void> {
  await fillPrediction(page, "prediction", {
    output: "6",
    explanation: "Se conserva el total: 0+1=1, 1+2=3, 3+3=6.",
    variables: { total: "6", numero: "3" },
    iterations: "1, 2, 3",
  });
  await page.getByTestId("prediction-submit").click();
  // Espera la transición después de guardar la predicción.
  await page.waitForSelector('[data-testid="analysis-summary-suma-1-3"]', { state: 'visible', timeout: 10000 });
  await expect(page.getByTestId("prediction-locked")).toBeVisible();
  await expect(page.getByTestId("prediction-saved-output")).toHaveText("6");
}

export async function chooseContrastOption(page: Page, name: string): Promise<void> {
  const options = page.getByTestId("contrast-options");
  await expect(options).toBeVisible();
  await options.getByRole("radio", { name, exact: true }).check();
  await page.getByTestId("contrast-check").click();
}

export async function waitForContrastEvidence(page: Page, count: number): Promise<void> {
  await expect(page.getByTestId("contrast-evidence").locator("article")).toHaveCount(count, {
    timeout: 120_000,
  });
}

export async function completeTransfer(
  page: Page,
  input: {
    output: string;
    explanation: string;
    variables: Record<string, string>;
    iterations?: string;
  },
  pattern?: E2EPattern,
): Promise<void> {
  if (pattern) await expectTutorContext(page, pattern, "Transferencia");
  await fillPrediction(page, "transfer", input);
  await page.getByTestId("transfer-submit").click();
  await expect(page.getByTestId("run-transfer")).toBeVisible();
  await expect(page.getByTestId("run-transfer")).toBeEnabled({ timeout: 120_000 });
  await page.getByTestId("run-transfer").click();
  await expect(page.getByTestId("transfer-output")).toBeVisible({ timeout: 120_000 });
  await page.getByTestId("complete-session").click();
  await expect(page.getByTestId("session-summary")).toBeVisible();
}

export async function storedSession(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  }, STORAGE_KEY);
}
