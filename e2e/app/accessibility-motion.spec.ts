import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  chooseContrastOption,
  completeTransfer,
  startPattern,
  submitRangeMainPrediction,
  waitForEngine,
  waitForContrastEvidence,
} from "./helpers";

const ROUTES = ["/", "/#/aprender", "/#/experimentar", "/#/progreso"] as const;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("traza:onboarding:v1", "seen");
    localStorage.setItem("traza:lab-consent:v1", "accepted");
  });
});

for (const route of ROUTES) {
  test(`accesibilidad automatizada: ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(
      violations.map(({ id, impact, description, nodes }) => ({
        id,
        impact,
        description,
        elements: nodes.map(({ target, any }) => ({
          target,
          details: any.map(({ failureSummary, data }) => ({ failureSummary, data })),
        })),
      })),
    ).toEqual([]);
  });
}

test("axe: diálogos del laboratorio y el recorrido tienen nombre accesible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/experimentar");
  await page.evaluate(() => localStorage.removeItem("traza:lab-consent:v1"));
  await page.addInitScript(() => localStorage.removeItem("traza:lab-consent:v1"));
  await page.reload();
  await page.getByTestId("python-editor").fill('print("prueba")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  const consent = page.getByRole("dialog", { name: "Código libre en tu navegador" });
  await expect(consent).toBeVisible();
  const consentAudit = await new AxeBuilder({ page })
    .include(".consent-dialog")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(consentAudit.violations.map(({ id }) => id)).toEqual([]);
  await consent.getByRole("button", { name: "Cancelar" }).click();

  await page.getByRole("button", { name: "Inicio", exact: true }).click();
  await page.getByTestId("open-demo").click();
  const tour = page.getByRole("dialog", { name: "Primero, el estudiante se compromete." });
  await expect(tour).toBeVisible();
  const tourAudit = await new AxeBuilder({ page })
    .include(".demo-dialog")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(tourAudit.violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes.map(({ target, any, all }) => ({
      target,
      failures: [...any, ...all].map(({ id, data, message }) => ({ id, data, message })),
    })),
  }))).toEqual([]);
});

test("movimiento reducido y selección de filas de traza por teclado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator(".hero-copy")).toHaveCSS("animation-name", "none");
  await startPattern(page, "RANGE");
  await expect(page.getByTestId("prediction-submit")).toHaveCSS("transition-duration", "0s");

  await submitRangeMainPrediction(page);
  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("trace-table")).toBeVisible();

  const { violations } = await new AxeBuilder({ page })
    .include(".trace-table")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);

  const firstRow = page.getByTestId("trace-row-0");
  const secondRow = page.getByTestId("trace-row-1");
  await expect(firstRow).toHaveAttribute("tabindex", "0");
  await expect(firstRow).toHaveAttribute("aria-current", "step");

  await secondRow.focus();
  await page.keyboard.press("Enter");
  await expect(secondRow).toHaveAttribute("aria-current", "step");

  await firstRow.focus();
  await page.keyboard.press("Space");
  await expect(firstRow).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("status").filter({ hasText: /Paso 1 de/ })).toBeAttached();
  await expect(page.locator(".current-step-detail")).toHaveCSS("animation-name", "none");
});

test("el enlace para saltar al contenido sigue el orden de teclado", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "Saltar al contenido" });

  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("axe: el recorrido PACT completo conserva nombres y contraste accesibles", async ({ page }) => {
  const audit = async (selector: string) => {
    const result = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(result.violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, any }) => ({
        target,
        failures: any.map(({ failureSummary, data }) => ({ failureSummary, data })),
      })),
    }))).toEqual([]);
  };

  await startPattern(page, "RANGE");
  await audit(".pedagogical-panel");
  await submitRangeMainPrediction(page);
  await audit(".analysis-stage");
  await waitForEngine(page);
  await page.getByTestId("run-main").click();
  await expect(page.getByTestId("main-output")).toBeVisible({ timeout: 120_000 });
  await expect(page.locator(".console-result")).toHaveCSS("opacity", "1");
  await expect(page.locator(".comparison-block")).toHaveCSS("opacity", "1");
  await audit(".analysis-stage");

  await page.getByTestId("go-contrast").click();
  await expect(page.getByTestId("contrast-stage")).toBeVisible();
  await expect(page.locator(".workspace-body")).toHaveCSS("opacity", "1");
  await audit(".diagnostic-panel");
  await chooseContrastOption(page, "0, 1, 2");
  await waitForContrastEvidence(page, 1);
  await page.getByTestId("contrast-complete").click();

  await expect(page.getByTestId("transfer-stage")).toBeVisible();
  await expect(page.locator(".workspace-body")).toHaveCSS("opacity", "1");
  await audit(".transfer-stage");
  await completeTransfer(page, {
    output: "5, 6, 7, 8",
    explanation: "range(5, 9) se detiene antes de 9.",
    variables: { pagina: "8" },
    iterations: "1, 2, 3, 4",
  }, "RANGE");
  await expect(page.getByTestId("session-summary")).toBeVisible();
  await expect(page.locator(".workspace-body")).toHaveCSS("opacity", "1");
  await audit(".session-summary");
});
