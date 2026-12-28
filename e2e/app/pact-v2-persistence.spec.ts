import { expect, test } from "@playwright/test";
import { startPattern } from "./helpers";

test("PACT recupera la sesión v2 cuando falta la clave v1", async ({ page }) => {
  await startPattern(page, "RANGE");
  await page.evaluate(() => window.localStorage.removeItem("traza:pact-session"));
  await page.reload();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
  await expect(page.getByTestId("resume-banner")).toContainText("copia v2 local");
  await expect(page.getByTestId("pedagogical-panel")).toContainText("Aún no hay evidencia suficiente");
});

test("PACT recupera v2 si la copia v1 está dañada y conserva un aviso claro", async ({ page }) => {
  await startPattern(page, "RANGE");
  await page.evaluate(() => window.localStorage.setItem("traza:pact-session", "{json roto"));
  await page.reload();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("resume-banner")).toContainText("copia v2 local");
  await expect(page.getByTestId("session-warning")).toContainText("La copia principal está dañada");
  await expect(page.getByTestId("session-warning")).toContainText("se recuperó la sesión desde la copia v2 local");
  await expect(page.getByTestId("discard-session")).toBeVisible();
});
