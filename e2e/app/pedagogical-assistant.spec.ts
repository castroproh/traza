import { expect, test } from "@playwright/test";
import { fillPrediction, startPattern } from "./helpers";

test("la asistencia local acompaña PACT con evidencia de la etapa actual", async ({ page }) => {
  await startPattern(page, "RANGE");

  const panel = page.getByTestId("pedagogical-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("Límite superior de range()");
  await expect(page.getByTestId("pedagogical-evidence-level")).toContainText("Aún no hay evidencia suficiente");
  await expect(panel).toContainText("Aún no hay evidencia registrada para interpretar esta sesión");
  await expect(page.getByTestId("pedagogical-transparency")).toContainText(
    "Tutor local y determinista: aplica reglas locales sin red; no es un modelo de IA generativa ni una IA conectada.",
  );
  const limitations = page.getByTestId("pedagogical-limitations");
  await expect(limitations).toBeVisible();
  await expect(limitations).toContainText("Reglas locales deterministas: no hay proveedor externo ni red.");
  await expect(limitations).toContainText(
    "La lectura se limita a la evidencia estructurada de esta sesión; no es diagnóstico ni evaluación de dominio.",
  );
  await expect(limitations).toContainText(
    "La sugerencia no modifica snapshots, eventos ni la sesión.",
  );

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
