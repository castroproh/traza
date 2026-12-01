import { expect, test } from "@playwright/test";

test("Experimentar ejecuta la fuente actual y descarta resultados obsoletos", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();

  const editor = page.getByTestId("python-editor");
  await expect(editor).toHaveValue('print("Hola mundo")');
  await editor.fill('print("fuente-exacta-742")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("fuente-exacta-742", { timeout: 60_000 });

  await editor.fill('print("fuente-nueva-951")');
  await expect(page.locator(".console-empty")).toBeVisible();
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("fuente-nueva-951", { timeout: 60_000 });
  await expect(page.locator(".console-content")).not.toContainText("fuente-exacta-742");
});

test("un ejemplo registrado carga y ejecuta el código que muestra", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByRole("combobox", { name: "Ejercicio de ejemplo" }).selectOption("range-principal");

  const editor = page.getByTestId("python-editor");
  await expect(editor).toHaveValue("for numero in range(2, 6):\n    print(numero)");
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("2\n3\n4\n5", { timeout: 60_000 });
});

test("Experimentar presenta errores reales de sintaxis y permite corregirlos", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  const editor = page.getByTestId("python-editor");
  await editor.fill("print(");
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.getByRole("alert")).toContainText(/SyntaxError|sintaxis/i, { timeout: 60_000 });

  await editor.fill('print("corregido")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("corregido", { timeout: 60_000 });
});
