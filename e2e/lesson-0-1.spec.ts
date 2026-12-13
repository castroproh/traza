import { expect, test } from "@playwright/test";

test("la lección 0.1 ejecuta el código mostrado y comprueba una ejecución nueva", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await page.locator(".lesson-card").click();

  await expect(page.locator('[data-phase="discover"]')).toBeVisible();
  await page.locator('[data-phase="discover"] .btn-continue').click();
  await expect(page.locator('[data-phase="predict"]')).toBeVisible();
  await page.locator('[data-phase="predict"] input[type="radio"]').first().check();
  await page.getByRole("button", { name: /Guardar predicción y ejecutar/ }).click();

  await expect(page.locator('[data-phase="execute"]')).toBeVisible();
  await expect(page.locator('[data-phase="execute"] .code-line')).toContainText('print("Hola mundo")');
  await page.locator('[data-phase="execute"]').getByRole("button", { name: "Ejecutar programa" }).click();
  await expect(page.locator('[data-phase="execute"] .console-content')).toContainText("Hola mundo", { timeout: 60_000 });

  await page.locator('[data-phase="execute"] .btn-continue').click();
  await expect(page.locator('[data-phase="experiment"]')).toBeVisible();
  const experimentEditor = page.locator('[data-phase="experiment"] textarea[data-testid="python-editor"]');
  await experimentEditor.fill('print("Hola, Ada")');
  await page.locator('[data-phase="experiment"]').getByRole("button", { name: "Ejecutar mi versión" }).click();
  await expect(page.locator('[data-phase="experiment"] .console-content')).toContainText("Hola, Ada", { timeout: 60_000 });

  await page.locator('[data-phase="experiment"] .btn-continue').click();
  await expect(page.locator('[data-phase="check"] textarea[data-testid="python-editor"]'))
    .toHaveValue('print("Mi nombre es ___")\nprint("Mi edad es ___")');
  await page.locator('[data-phase="check"] textarea[data-testid="python-editor"]')
    .fill('print("Mi nombre es Ada")\nprint("Mi edad es 25")');
  await page.locator('[data-phase="check"]').getByRole("button", { name: "Verificar mi respuesta" }).click();
  await expect(page.locator('[data-phase="check"] .console-content')).toContainText("Mi edad es 25", { timeout: 60_000 });
  await expect(page.locator('[data-phase="check"] .check-success')).toContainText("¡Perfecto!");

  await page.getByRole("button", { name: "Lección completada" }).click();
  await expect(page.locator(".curriculum")).toBeVisible();
});

test("editar la solución invalida la comprobación anterior y otra fase no la puede aprobar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await page.locator(".lesson-card").click();
  await page.locator('[data-phase="discover"] .btn-continue').click();
  await page.locator('[data-phase="predict"] input[type="radio"]').first().check();
  await page.getByRole("button", { name: /Guardar predicción y ejecutar/ }).click();
  await page.locator('[data-phase="execute"] button', { hasText: "Ejecutar programa" }).click();
  await page.locator('[data-phase="execute"] .btn-continue').click();
  await page.locator('[data-phase="experiment"] textarea[data-testid="python-editor"]').fill(
    'print("Mi nombre es Ada")\nprint("Mi edad es 25")',
  );
  await page.locator('[data-phase="experiment"]').getByRole("button", { name: "Ejecutar mi versión" }).click();
  await page.locator('[data-phase="experiment"] .btn-continue').click();

  const checkEditor = page.locator('[data-phase="check"] textarea[data-testid="python-editor"]');
  await expect(page.locator('[data-phase="check"] .check-success')).toHaveCount(0);
  await checkEditor.fill('print("Mi nombre es Ada")\nprint("Mi edad es 25")');
  await page.locator('[data-phase="check"]').getByRole("button", { name: "Verificar mi respuesta" }).click();
  await expect(page.locator('[data-phase="check"] .check-success')).toBeVisible();

  await checkEditor.fill('print("Mi nombre es Ada")\nprint("Mi edad es 26")');
  await expect(page.locator('[data-phase="check"] .check-success')).toHaveCount(0);
  await expect(page.locator('[data-phase="check"] .console-empty')).toBeVisible();
  await expect(page.locator('[data-phase="check"] .console-view')).toHaveAttribute("data-status", "idle");
  await expect(page.getByRole("button", { name: "Lección completada" })).toHaveCount(0);
});
