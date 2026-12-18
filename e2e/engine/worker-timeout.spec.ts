import { expect, test } from "@playwright/test";

test("Pyodide bloqueado agota el timeout, termina el Worker y se recupera", async ({ page }) => {
  await page.goto("/e2e/engine/support/timeout-harness.html");
  await page.getByRole("button", { name: "Probar timeout y recuperación" }).click();

  await expect(page.getByTestId("timeout-error")).toHaveText(
    "La operación tardó demasiado y se detuvo. Puedes intentarlo de nuevo.",
    { timeout: 30_000 },
  );
  await expect(page.getByTestId("first-recovery")).toHaveText("6", { timeout: 60_000 });
  await expect(page.getByTestId("program-error")).toHaveText(
    "ZeroDivisionError: Python no permite dividir entre cero (línea 2).",
  );
  await expect(page.getByTestId("second-recovery")).toHaveText("6");
});
