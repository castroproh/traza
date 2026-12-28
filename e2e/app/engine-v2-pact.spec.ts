import { expect, test } from "@playwright/test";
import { fillPrediction, startPattern, waitForEngine } from "./helpers";

test("PACT opt-in v2: ejecuta el caso RANGE, analiza y recupera la sesión persistida", async ({ page }) => {
  await startPattern(page, "RANGE", "v2");
  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) incluye 2 y termina antes de 6.",
    variables: { numero: "5" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
  await waitForEngine(page);

  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-output")).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId("main-output")).toContainText("2");
  await expect(page.getByTestId("main-output")).toContainText("5");
  await expect(page.getByTestId("main-analysis")).toBeVisible();
  await expect(page.getByTestId("projection-warning")).toBeVisible();

  const storage = await page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
  }));
  expect(storage.v1).not.toBeNull();
  expect(storage.v2).not.toBeNull();
  const v1Session = JSON.parse(storage.v1 ?? "null") as { analysis?: { allMatch?: boolean } };
  const v2Record = JSON.parse(storage.v2 ?? "null") as {
    schemaVersion?: number;
    data?: { analysis?: { allMatch?: boolean } };
  };
  expect(v1Session.analysis?.allMatch).toBe(true);
  expect(v2Record.schemaVersion).toBe(2);
  expect(v2Record.data?.analysis?.allMatch).toBe(true);

  await page.reload();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
  await expect(page.getByTestId("main-output")).toContainText("2");
  await expect(page.getByTestId("main-analysis")).toBeVisible();
});
