import { expect, test } from "@playwright/test";

const ONBOARDING_KEY = "traza:onboarding:v1";
const SESSION_KEY = "traza:pact-session";

test("La introducción rápida aparece una vez y se puede saltar", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  const coach = page.getByTestId("onboarding-coach");
  await expect(coach).toBeVisible();
  await expect(coach.getByRole("heading", { name: "Predice antes de ejecutar" })).toBeVisible();

  await coach.getByRole("button", { name: "Saltar" }).click();
  await expect(coach).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), ONBOARDING_KEY)).toBe("seen");

  await page.reload();
  await expect(page.getByTestId("onboarding-coach")).toBeHidden();
});

test("La introducción rápida se puede pausar y anuncia sus cambios", async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/");

  const coach = page.getByTestId("onboarding-coach");
  const body = coach.locator(".coach-body");
  const firstTitle = coach.getByRole("heading", { name: "Predice antes de ejecutar" });
  await expect(firstTitle).toBeVisible();
  await expect(body).toHaveAttribute("aria-live", "polite");

  const pause = coach.getByRole("button", { name: "Pausar" });
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  await pause.click();
  const resume = coach.getByRole("button", { name: "Reanudar" });
  await expect(resume).toHaveAttribute("aria-pressed", "true");

  await page.clock.fastForward(9_000);
  await expect(firstTitle).toBeVisible();

  await resume.click();
  await page.clock.fastForward(8_500);
  await expect(coach.getByRole("heading", { name: "Ejecuta y observa" })).toBeVisible();
});

test("El recorrido guiado avanza, se pausa y sale con Escape", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "seen");
    window.localStorage.removeItem("traza:pact-session");
  }, ONBOARDING_KEY);
  await page.goto("/");

  const openDemo = page.getByTestId("open-demo");
  await openDemo.click();

  const tour = page.getByTestId("demo-tour");
  await expect(tour).toBeVisible();
  await expect(page.locator("#demo-title")).toHaveText("Primero, el estudiante se compromete.");

  // Pausa: el tiempo no debe cambiar de escena.
  const pause = page.getByTestId("demo-pause");
  await expect(pause).toHaveAttribute("aria-label", "Pausar recorrido");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-label", "Reanudar recorrido");
  await page.waitForTimeout(1_200);
  await expect(page.locator("#demo-title")).toHaveText("Primero, el estudiante se compromete.");

  // Teclado: flechas cambian de escena, espacio reanuda.
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#demo-title")).toHaveText("Python se ejecuta en el navegador.");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#demo-title")).toHaveText("Primero, el estudiante se compromete.");
  await page.keyboard.press(" ");
  await expect(pause).toHaveAttribute("aria-label", "Pausar recorrido");

  // Escape funciona aunque el foco haya quedado fuera del diálogo tras un clic.
  await page.locator(".demo-stage").click({ position: { x: 8, y: 8 } });
  await page.keyboard.press("Escape");
  await expect(tour).toBeHidden();
  await expect(page.locator("body")).not.toHaveClass(/demo-open/);
  expect(await page.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY)).toBeNull();
  await expect(openDemo).toBeFocused();
});

test("El recorrido termina y abre/enfoca las cuatro prácticas PACT", async ({ page }) => {
  await page.addInitScript((key) => window.localStorage.setItem(key, "seen"), ONBOARDING_KEY);
  await page.goto("/");

  await page.getByTestId("open-demo").click();
  const tour = page.getByTestId("demo-tour");
  await expect(tour).toBeVisible();

  for (let step = 1; step < 6; step += 1) {
    await page.keyboard.press("ArrowRight");
  }
  await expect(page.locator("#demo-title")).toHaveText("Predecir, ejecutar, comparar y transferir.");
  await expect(page.getByRole("button", { name: "Elegir una práctica PACT" })).toBeVisible();

  await page.getByRole("button", { name: "Elegir una práctica PACT" }).click();
  await expect(tour).toBeHidden();
  await expect(page.locator("h1").first()).toHaveText("Laboratorio libre");
  const guidedPractices = page.getByTestId("guided-practices");
  await expect(guidedPractices).toHaveAttribute("open", "");
  await expect(guidedPractices.locator("summary")).toBeFocused();
  await expect(guidedPractices.getByRole("button", { name: "Abrir práctica guiada" })).toHaveCount(4);
  await expect(guidedPractices).toContainText("Recorrer una secuencia");
  await expect(guidedPractices).toContainText("Actualizar un total");
  await expect(guidedPractices).toContainText("Elegir qué hacer según una situación");
  await expect(guidedPractices).toContainText("Crear una instrucción reutilizable");
  expect(await page.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY)).toBeNull();
});
