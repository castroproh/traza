import { expect, test } from "@playwright/test";
import { fillPrediction, startPattern } from "./helpers";

test("la asistencia local acompaña PACT con evidencia de la etapa actual", async ({ page }) => {
  await startPattern(page, "RANGE");

  const panel = page.getByTestId("pedagogical-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("Límite superior de range()");
  await expect(page.getByTestId("pedagogical-evidence-level")).toContainText("Aún no hay evidencia suficiente");
  await expect(panel).toContainText("Aún no hay evidencia registrada para interpretar esta sesión");

  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) empieza en 2 y termina antes de 6.",
    variables: { numero: "5" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("prediction-submit").click();

  await expect(page.getByTestId("analysis-stage")).toBeVisible();
  await expect(page.getByTestId("pedagogical-evidence-level")).toContainText("Evidencia parcial");
  await expect(panel).toContainText("todavía no hay una ejecución observada");
});
