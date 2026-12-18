import { expect, test } from "@playwright/test";
import { grantLabConsent } from "./helpers";

test("la primera ejecución libre exige consentimiento y lo recuerda", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  const editor = page.getByTestId("python-editor");
  await editor.fill('print("consentimiento-ok")');
  const run = page.getByRole("button", { name: /Ejecutar/ });

  await run.click();
  const dialog = page.getByRole("dialog", { name: "Código libre en tu navegador" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("no son un sandbox");
  await dialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".console-content")).toHaveCount(0);
  await expect(page.locator(".console-empty")).toBeVisible();

  await run.click();
  await dialog.getByRole("button", { name: "Aceptar y ejecutar" }).click();
  await expect(page.locator(".console-content")).toContainText("consentimiento-ok", { timeout: 60_000 });

  await page.reload();
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByTestId("python-editor").fill('print("segunda-vez")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.getByRole("dialog", { name: "Código libre en tu navegador" })).toBeHidden();
  await expect(page.locator(".console-content")).toContainText("segunda-vez", { timeout: 60_000 });
});

test("Experimentar ejecuta la fuente actual y descarta resultados obsoletos", async ({ page }) => {
  await grantLabConsent(page);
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
  await grantLabConsent(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByRole("combobox", { name: "Ejercicio de ejemplo" }).selectOption("range-principal");

  const editor = page.getByTestId("python-editor");
  await expect(editor).toHaveValue("for numero in range(2, 6):\n    print(numero)");
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("2\n3\n4\n5", { timeout: 60_000 });
});

test("Experimentar presenta errores reales de sintaxis y permite corregirlos", async ({ page }) => {
  await grantLabConsent(page);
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

test("abandonar el laboratorio cancela la carga y permite volver a ejecutar", async ({ page }) => {
  await grantLabConsent(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByTestId("python-editor").fill('print("recuperado")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Aprende Python desde cero" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Ejecución cancelada" })).toBeVisible();

  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.getByTestId("python-editor").fill('print("recuperado")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.locator(".console-content")).toContainText("recuperado", { timeout: 60_000 });
});
