import { expect, test } from "@playwright/test";
import { fillPrediction, startPattern, waitForEngine } from "./helpers";

/**
 * Regresión de B2: el botón de reproducción (play/pause) y los controles de
 * paso deben avanzar, pausar y navegar la traza sin quedarse inertes.
 */
test("Traza: reproducción automática, pausa y paso a paso", async ({ page }) => {
  await startPattern(page, "RANGE");

  await fillPrediction(page, "prediction", {
    output: "2, 3, 4, 5",
    explanation: "range(2, 6) muestra 2, 3, 4 y 5.",
    variables: { numero: "5" },
    iterations: "1, 2, 3, 4",
  });
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();

  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-analysis")).toBeVisible({ timeout: 120_000 });

  const position = page.getByTestId("execution-position");
  await expect(position).toBeVisible();

  // Reproducir: la posición debe avanzar por sí sola.
  await page.getByTestId("execution-play").click();
  await expect.poll(async () => (await position.textContent()) ?? "").not.toContain("Paso 1 de");

  // Pausar: la posición se estabiliza.
  await page.getByTestId("execution-play").click();
  const pausedAt = await position.textContent();
  await page.waitForTimeout(600);
  expect(await position.textContent()).toBe(pausedAt);

  // Paso atrás y adelante responden a los controles.
  await page.getByTestId("execution-prev").click();
  await expect(position).not.toHaveText(pausedAt ?? "");
  const afterPrev = await position.textContent();
  await page.getByTestId("execution-next").click();
  await expect(position).toHaveText(pausedAt ?? "");
  expect(afterPrev).not.toBe(pausedAt);

  // Cambiar velocidad no rompe la reproducción posterior.
  await page.getByTestId("execution-speed").selectOption("1000");
  await page.getByTestId("execution-play").click();
  await expect.poll(async () => (await position.textContent()) ?? "").not.toContain("Paso 1 de");
  await page.getByTestId("execution-play").click();
});
