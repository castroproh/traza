import { expect, test } from "@playwright/test";
import { fillPrediction, startPattern, waitForEngine } from "../app/helpers";

test("carga Pyodide local y muestra los pasos reales del ejercicio", async ({ page }) => {
  const runtimeRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.includes("/pyodide/")) runtimeRequests.push(request.url());
  });

  await startPattern(page, "RANGE");
  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) empieza en 2 y se detiene antes de 6.",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();
  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-output")).toContainText(/2\s+3\s+4\s+5/, { timeout: 120_000 });
  await expect(page.getByTestId("main-analysis")).toBeVisible();

  expect(runtimeRequests.length).toBeGreaterThan(0);
  for (const request of runtimeRequests) {
    expect(new URL(request).origin).toBe(new URL(page.url()).origin);
  }
  expect(runtimeRequests.some((request) => request.includes("pyodide.asm.wasm"))).toBe(true);
});

test("muestra un error de carga y recupera el Worker al reintentar", async ({ page }) => {
  let allowRetry = false;
  let workerRequests = 0;
  await page.context().route("**/src/engine/pyodide.worker.ts*", async (route) => {
    workerRequests += 1;
    if (!allowRetry) {
      await route.fulfill({
        status: 200,
        contentType: "text/javascript",
        body: "throw new Error('test-only Worker startup failure')",
      });
      return;
    }
    await route.continue();
  });

  await startPattern(page, "RANGE");
  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) se detiene antes de 6.",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("engine-error")).toBeVisible({ timeout: 60_000 });
  expect(workerRequests).toBeGreaterThan(0);
  allowRetry = true;
  await page.getByTestId("retry-engine").click();
  await expect(page.locator(".engine-state")).toHaveText("Python listo", { timeout: 60_000 });
  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-output")).toContainText("5", { timeout: 60_000 });
});

test("interrumpe un Worker ocupado y reutiliza Pyodide después del timeout y un error de programa", async ({ page }) => {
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
