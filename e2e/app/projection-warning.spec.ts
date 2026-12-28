import { expect, test } from "@playwright/test";
import { grantLabConsent } from "./helpers";

test("el laboratorio avisa cuando v2 pierde detalles al proyectar la traza", async ({ page }) => {
  await grantLabConsent(page);
  await page.goto("/?engine=v2");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByTestId("python-editor").fill("valor = 1\nvalor = 2\nprint(valor)");
  await page.getByRole("button", { name: /Ejecutar/ }).click();

  await expect(page.locator(".console-content")).toContainText("2", { timeout: 120_000 });
  await expect(page.getByTestId("projection-warning")).toContainText("la traza está incompleta");
  await expect(page.getByTestId("projection-warning")).toContainText("cambios incrementales");
});
