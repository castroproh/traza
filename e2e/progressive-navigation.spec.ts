import { expect, test } from "@playwright/test";

test("la navegación prioriza aprender, conserva PACT y no genera errores de consola", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  for (const label of ["Inicio", "Aprender", "Experimentar", "Mi Progreso"]) {
    await expect(page.getByRole("button", { name: label, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: /Sesión activa/ })).toHaveCount(0);
  await expect(page.locator(".side-patterns")).toHaveCount(0);

  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Aprende Python desde cero" })).toBeVisible();
  await expect(page.getByText("100%", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Aún no disponible").first()).toBeVisible();
  await page.locator(".lesson-card").click();
  await expect(page.locator('[data-phase="discover"]')).toBeVisible();

  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await expect(page.getByTestId("python-editor")).toBeVisible();
  await page.locator(".pact-practices > summary").click();
  await expect(page.getByText("Observa cómo Python repite instrucciones para mostrar varios números y dónde se detiene.")).toBeVisible();
  await page.getByTestId("start-condicionales").click();
  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByText(/Una condición es una pregunta que puede responderse sí o no/)).toBeVisible();

  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await expect(page.getByRole("button", { name: /Sesión activa/ })).toBeVisible();
  await page.getByRole("button", { name: "Mi Progreso", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tu avance en TRAZA" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Sesión activa/ })).toBeVisible();
  await page.getByRole("button", { name: /Sesión activa/ }).click();
  await expect(page.getByTestId("prediction-stage")).toBeVisible();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
