import { expect, test } from "@playwright/test";
import { fillPrediction, grantLabConsent } from "./helpers";

const VIEWPORTS = [
  { name: "escritorio amplio", width: 1440, height: 900 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "móvil", width: 390, height: 844 },
  { name: "móvil estrecho", width: 320, height: 800 },
] as const;

for (const viewport of VIEWPORTS) {
  test(`diseño adaptable: ${viewport.name} (${viewport.width}×${viewport.height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();

    const overflowStart = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowStart).toBeLessThanOrEqual(1);

    if (viewport.width <= 1024) await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.getByRole("button", { name: "Aprender", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Aprende Python desde cero" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tu primera instrucción", exact: true })).toBeVisible();
    await expect(page.getByText("100%", { exact: true })).toHaveCount(0);
    const overflowLearn = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowLearn).toBeLessThanOrEqual(1);

    await page.getByRole("button", { name: "Ver prácticas complementarias" }).click();
    await expect(page.getByRole("heading", { name: "Laboratorio libre" })).toBeVisible();
    await page.locator(".pact-practices > summary").click();
    await expect(page.getByTestId("start-range")).toBeVisible();

    const overflowExperiment = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowExperiment).toBeLessThanOrEqual(1);

    await page.getByTestId("start-range").click();
    await expect(page.getByTestId("prediction-stage")).toBeVisible();
    await expect(page.getByTestId("stepper")).toBeVisible();
    await expect(page.getByTestId("stepper").locator("li")).toHaveCount(4);
    for (const label of ["Predicción", "Análisis", "Contraste", "Transferencia"]) {
      await expect(page.getByTestId("stepper")).toContainText(label);
    }

    const submitBox = await page.getByTestId("prediction-submit").boundingBox();
    expect(submitBox).not.toBeNull();
    expect(submitBox?.height ?? 0).toBeGreaterThanOrEqual(40);

    const overflowForm = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowForm).toBeLessThanOrEqual(1);

    await fillPrediction(page, "prediction", {
      output: "2, 3, 4, 5",
      explanation: "range(2, 6) no incluye el 6.",
    });
    await page.getByTestId("prediction-submit").click();
    await expect(page.getByTestId("analysis-stage")).toBeVisible();
    await expect(page.getByTestId("run-main")).toBeVisible();

    const overflowAnalysis = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowAnalysis).toBeLessThanOrEqual(1);
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 320, height: 800 },
]) {
  test(`laboratorio móvil ${viewport.width}px: paneles y código conservan ancho útil`, async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });

    await page.setViewportSize(viewport);
    await grantLabConsent(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.getByRole("button", { name: "Experimentar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Laboratorio libre" })).toBeVisible();

    await page.getByRole("combobox", { name: "Ejercicio de ejemplo" }).selectOption("range-principal");
    const editor = page.getByTestId("python-editor");
    await expect(editor).toHaveValue("for numero in range(2, 6):\n    print(numero)");
    await page.getByRole("button", { name: /Ejecutar/ }).click();
    await expect(page.locator(".console-content")).toContainText("2\n3\n4\n5", { timeout: 60_000 });
    await expect(page.locator(".lab-rule")).toBeVisible();

    await expect(page.getByRole("heading", { name: "Tu código" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Salida y variables" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recorrido de la ejecución" })).toBeVisible();
    await expect(page.getByTestId("execution-controls")).toBeVisible();

    const layout = await page.evaluate(() => {
      const measure = (selector: string) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
        return { left, right, top, bottom, width, height };
      };
      const bench = document.querySelector(".lab-bench");
      return {
        viewportWidth: window.innerWidth,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        bench: measure(".lab-bench"),
        sheet: measure(".lab-sheet"),
        evidence: measure(".lab-evidence"),
        rule: measure(".lab-rule"),
        columns: bench
          ? getComputedStyle(bench).gridTemplateColumns.split(" ").filter(Boolean)
          : [],
      };
    });

    expect(layout.overflow).toBeLessThanOrEqual(1);
    expect(layout.bench).not.toBeNull();
    expect(layout.columns).toHaveLength(1);

    const benchWidth = layout.bench?.width ?? 0;
    for (const key of ["sheet", "evidence", "rule"] as const) {
      const panel = layout[key];
      expect(panel, `${key} debe existir`).not.toBeNull();
      if (!panel) continue;
      const minimumWidth = viewport.width <= 320 ? 250 : 280;
      expect(panel.width, `${key} debe conservar un ancho útil`).toBeGreaterThan(minimumWidth);
      expect(Math.abs(panel.width - benchWidth), `${key} debe ocupar la columna del banco`).toBeLessThanOrEqual(1);
      expect(panel.height, `${key} debe tener altura`).toBeGreaterThan(0);
      expect(panel.left, `${key} no debe salir por la izquierda`).toBeGreaterThanOrEqual(0);
      expect(panel.right, `${key} no debe salir por la derecha`).toBeLessThanOrEqual(
        layout.viewportWidth + 1,
      );
    }

    const { sheet, rule, evidence } = layout;
    expect(sheet).not.toBeNull();
    expect(rule).not.toBeNull();
    expect(evidence).not.toBeNull();
    if (sheet && rule && evidence) {
      expect(sheet.bottom, "la hoja no debe solaparse con la regla").toBeLessThanOrEqual(rule.top + 1);
      expect(rule.bottom, "la regla no debe solaparse con la evidencia").toBeLessThanOrEqual(
        evidence.top + 1,
      );
    }

    const editorBox = await editor.boundingBox();
    expect(editorBox).not.toBeNull();
    expect(editorBox?.width ?? 0).toBeGreaterThan(200);
    expect(editorBox?.x ?? 0).toBeGreaterThanOrEqual(0);
    expect((editorBox?.x ?? 0) + (editorBox?.width ?? 0)).toBeLessThanOrEqual(
      layout.viewportWidth + 1,
    );

    const consoleBox = await page.locator(".console-view").boundingBox();
    expect(consoleBox).not.toBeNull();
    expect(consoleBox?.width ?? 0).toBeGreaterThan(200);
    expect(consoleBox?.x ?? 0).toBeGreaterThanOrEqual(0);
    expect((consoleBox?.x ?? 0) + (consoleBox?.width ?? 0)).toBeLessThanOrEqual(
      layout.viewportWidth + 1,
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
}
