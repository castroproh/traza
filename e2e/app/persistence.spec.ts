import { expect, test } from "@playwright/test";
import {
  chooseContrastOption,
  fillPrediction,
  startPattern,
  storedSession,
  submitRangeMainPrediction,
  waitForContrastEvidence,
  waitForEngine,
} from "./helpers";

test("persistencia: recarga y continúa en la etapa correcta sin repetir preguntas", async ({ page }) => {
  await startPattern(page, "RANGE");
  await submitRangeMainPrediction(page);
  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-output")).toBeVisible({ timeout: 120_000 });

  // Recarga durante el análisis: la etapa y el resultado se recuperan.
  await page.reload();
  await expect(page.getByTestId("resume-banner")).toBeVisible();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
  await expect(page.getByTestId("main-output")).toContainText("2");

  await page.getByTestId("go-contrast").click();
  await chooseContrastOption(page, "0, 1, 2");
  await waitForContrastEvidence(page, 1);
  await expect(page.getByTestId("contrast-complete")).toBeEnabled();

  // Recarga tras responder: la evidencia se reconstruye y no se repite la microprueba.
  await page.reload();
  await expect(page.getByTestId("resume-banner")).toBeVisible();
  await expect(page.getByTestId("contrast-stage")).toBeVisible();
  await expect(page.getByTestId("contrast-evidence").locator("article")).toHaveCount(1);
  await expect(page.getByTestId("contrast-microtest")).toHaveCount(0);
  await expect(page.getByTestId("contrast-complete")).toBeEnabled();

  let session = await storedSession(page);
  expect(session?.["stage"]).toBe("contrast");
  const contrast = session?.["contrast"] as { answers?: unknown[] } | undefined;
  expect(contrast?.answers).toHaveLength(1);

  // Continúa a transferencia y recarga también allí.
  await page.getByTestId("contrast-complete").click();
  await expect(page.getByTestId("transfer-stage")).toBeVisible();
  await fillPrediction(page, "transfer", {
    output: "5, 6, 7, 8",
    explanation: "El límite 9 no se imprime.",
    variables: { pagina: "8" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("transfer-submit").click();
  await expect(page.getByTestId("transfer-locked")).toBeVisible();

  await page.reload();
  await expect(page.getByTestId("resume-banner")).toBeVisible();
  await expect(page.getByTestId("transfer-stage")).toBeVisible();
  await expect(page.getByTestId("transfer-locked")).toBeVisible();
  await expect(page.getByTestId("run-transfer")).toBeEnabled({ timeout: 120_000 });

  session = await storedSession(page);
  expect(session?.["stage"]).toBe("transfer");
});

test("reinicio de sesión: vuelve a Predicción y descarta el avance guardado", async ({ page }) => {
  await startPattern(page, "RANGE");
  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) empieza en 2 y termina antes de 6.",
    variables: { numero: "5" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();

  const before = await storedSession(page);
  expect(before?.["stage"]).toBe("analysis");
  expect(before?.["prediction"]).not.toBeNull();

  await page.getByRole("button", { name: "Reiniciar", exact: true }).click();
  await expect(page.getByTestId("session-guard-dialog")).toContainText("Descartarla puede eliminar el progreso guardado");
  await page.getByTestId("session-guard-confirm").click();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  const after = await storedSession(page);
  expect(after?.["stage"]).toBe("prediction");
  expect(after?.["prediction"]).toBeNull();
  expect(after?.["sessionId"]).not.toBe(before?.["sessionId"]);

  // `Reiniciar` re-siembra una sesión nueva: la clave se reescribe, no se elimina.
  // Lo que debe desaparecer es el avance anterior, no la clave en sí.
  const raw = await page.evaluate(() => window.localStorage.getItem("traza:pact-session"));
  expect(raw).not.toBeNull();
  expect(raw).not.toContain(String(before?.["sessionId"]));
});
