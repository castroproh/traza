import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { startPattern } from "./helpers";

test("reiniciar pide confirmación, conserva datos al cancelar y sustituye v1/v2 al confirmar", async ({ page }) => {
  await startPattern(page, "RANGE");
  const before = await page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
  }));
  expect(before.v1).not.toBeNull();
  expect(before.v2).not.toBeNull();

  await page.getByRole("button", { name: "Reiniciar" }).click();
  const dialog = page.getByTestId("session-guard-dialog");
  await expect(page.getByRole("dialog", { name: "Descartar la sesión anterior" })).toBeVisible();
  await expect(dialog).toContainText("Descartarla puede eliminar el progreso guardado");
  const dialogAudit = await new AxeBuilder({ page })
    .include("[data-testid='session-guard-dialog']")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(dialogAudit.violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target),
  }))).toEqual([]);

  await page.keyboard.press("Shift+Tab");
  await expect(page.getByTestId("session-guard-confirm")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("session-guard-cancel")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
  }))).toEqual(before);

  await page.getByRole("button", { name: "Cambiar a tema oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Reiniciar" }).click();
  await expect(dialog).toBeVisible();
  const darkDialogAudit = await new AxeBuilder({ page })
    .include("[data-testid='session-guard-dialog']")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(darkDialogAudit.violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target),
  }))).toEqual([]);
  await dialog.getByTestId("session-guard-cancel").click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
  }))).toEqual(before);

  await page.getByRole("button", { name: "Reiniciar" }).click();
  await page.getByTestId("session-guard-confirm").click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  const after = await page.evaluate(() => {
    const v1 = JSON.parse(window.localStorage.getItem("traza:pact-session") ?? "null") as { sessionId?: string };
    const record = JSON.parse(window.localStorage.getItem("traza:pact-session:v2") ?? "null") as {
      data?: { sessionId?: string };
    };
    return { v1: v1.sessionId, v2: record.data?.sessionId };
  });
  expect(after.v1).toBeTruthy();
  expect(after.v1).toBe(after.v2);
  expect(after.v1).not.toBe(JSON.parse(before.v1 ?? "null").sessionId);
  expect(await page.evaluate(() => window.localStorage.getItem("traza:pact-session:replacement-journal:v1"))).toBeNull();

  await page.reload();
  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("resume-banner")).toContainText("Sesión recuperada");
});
