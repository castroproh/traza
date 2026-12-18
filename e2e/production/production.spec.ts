import { expect, test } from "@playwright/test";

const PRODUCTION_VIEWPORTS = [
  { name: "escritorio amplio", width: 1440, height: 900 },
  { name: "escritorio", width: 1280, height: 800 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "móvil", width: 390, height: 844 },
] as const;

async function navigate(page: import("@playwright/test").Page, label: string): Promise<void> {
  if (page.viewportSize()!.width <= 1024) {
    await page.getByRole("button", { name: "Abrir menú" }).click();
  }
  await page.getByRole("button", { name: label, exact: true }).click();
}

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page): Promise<void> {
  const dimensions = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scroll - dimensions.client).toBeLessThanOrEqual(1);
}

async function expectReadableTitle(page: import("@playwright/test").Page): Promise<void> {
  const title = page.locator("h1:visible").first();
  await expect(title).toBeVisible();
  const fontSize = Number.parseFloat(await title.evaluate((element) => getComputedStyle(element).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(22);
}

test("la portada difiere la descarga de Pyodide hasta abrir el laboratorio", async ({ page }) => {
  const runtimeRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.includes("/pyodide/")) runtimeRequests.push(request.url());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(runtimeRequests).toEqual([]);

  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await expect(page.getByTestId("python-editor")).toBeVisible();
  await expect.poll(() => runtimeRequests.length, { timeout: 60_000 }).toBeGreaterThan(0);
});

test("el bundle de producción carga Pyodide local y ejecuta el ejercicio", async ({ page }) => {
  const runtimeRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.includes("/pyodide/")) runtimeRequests.push(request.url());
  });

  await page.goto("/");
  // La portada no descarga Pyodide: el runtime se carga al abrir una actividad.
  await expect(page.getByRole("status")).toHaveText("Motor en espera", { timeout: 10_000 });

  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.locator(".pact-practices > summary").click();
  await page.getByTestId("start-range").click();
  await expect(page.getByTestId("prediction-stage")).toBeVisible();

  await page.getByTestId("prediction-output").fill("6");
  await page.getByTestId("prediction-explanation").fill("Captura de producción de referencia.");
  await page.getByTestId("prediction-submit").click();
  await expect(page.getByTestId("analysis-stage")).toBeVisible();

  const runMain = page.getByTestId("run-main");
  await expect(runMain).toBeEnabled({ timeout: 120_000 });
  await runMain.click();
  await expect(page.getByTestId("main-output")).toContainText(/2\s+3\s+4\s+5/, { timeout: 120_000 });

  expect(runtimeRequests.some((request) => request.includes("pyodide.asm.wasm"))).toBe(true);
  for (const request of runtimeRequests) {
    expect(new URL(request).origin).toBe(new URL(page.url()).origin);
  }
});

test("la interfaz de producción distingue errores Python, límites y timeout, y recupera el Worker", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.addInitScript(() => {
    window.localStorage.setItem("traza:lab-consent:v1", "accepted");
    const state = { created: 0, terminated: 0 };
    const targetWindow = window as Window & { __trazaWorkerState?: typeof state };
    targetWindow.__trazaWorkerState = state;
    const NativeWorker = window.Worker;
    window.Worker = new Proxy(NativeWorker, {
      construct(Target, args) {
        const worker = Reflect.construct(Target, args) as Worker;
        state.created += 1;
        const postMessage = worker.postMessage.bind(worker);
        worker.postMessage = (message: unknown) => {
          if (
            typeof message === "object" && message !== null &&
            "type" in message && message.type === "run-source" &&
            "source" in message && message.source === "# traza-test-no-response"
          ) return;
          postMessage(message);
        };
        const terminate = worker.terminate.bind(worker);
        worker.terminate = () => {
          state.terminated += 1;
          terminate();
        };
        return worker;
      },
    });
  });

  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("Motor en espera", { timeout: 10_000 });
  await navigate(page, "Experimentar");
  const editor = page.getByTestId("python-editor");
  const run = page.getByRole("button", { name: /Ejecutar/ });

  await editor.fill("print(");
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/SyntaxError|sintaxis/i, { timeout: 30_000 });

  await editor.fill("print(1 / 0)");
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/ZeroDivisionError|divisi[oó]n/i, { timeout: 30_000 });

  await editor.fill("for i in range(1000):\n    print(i)");
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/TraceLimitError|pasos registrados/i, { timeout: 60_000 });

  // Simula solo la falta de respuesta del Worker para probar el timeout de interfaz.
  // El E2E de desarrollo aparte ejecuta un Worker Python realmente bloqueado.
  await editor.fill("# traza-test-no-response");
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/tard[oó] demasiado y se detuvo/i, { timeout: 90_000 });
  const terminatedWorker = await page.evaluate(() =>
    (window as Window & { __trazaWorkerState?: { created: number; terminated: number } }).__trazaWorkerState,
  );
  expect(terminatedWorker).toEqual({ created: 1, terminated: 1 });

  await editor.fill('print("Worker nuevo y listo")');
  await run.click();
  await expect(page.locator(".console-content")).toContainText("Worker nuevo y listo", { timeout: 90_000 });
  const recoveredWorker = await page.evaluate(() =>
    (window as Window & { __trazaWorkerState?: { created: number; terminated: number } }).__trazaWorkerState,
  );
  expect(recoveredWorker?.created).toBe(2);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

for (const viewport of PRODUCTION_VIEWPORTS) {
  test(`bundle responsive: ${viewport.name} (${viewport.width}×${viewport.height})`, async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    await expect(page.getByRole("status")).toHaveText("Motor en espera", { timeout: 10_000 });

    await navigate(page, "Aprender");
    await expect(page.getByRole("heading", { name: "Aprende Python desde cero" })).toBeVisible();
    await expectReadableTitle(page);
    await expectNoHorizontalOverflow(page);
    await page.locator(".lesson-card-link").click();
    await expect(page.locator('[data-phase="discover"]')).toBeVisible();
    await expectReadableTitle(page);
    const lessonControl = await page.locator('[data-phase="discover"] .btn-continue').boundingBox();
    expect(lessonControl?.height ?? 0).toBeGreaterThanOrEqual(40);
    await expectNoHorizontalOverflow(page);

    await navigate(page, "Experimentar");
    await expect(page.getByTestId("python-editor")).toBeVisible();
    await expectReadableTitle(page);
    const editorBox = await page.getByTestId("python-editor").boundingBox();
    expect(editorBox?.width ?? 0).toBeGreaterThanOrEqual(240);
    await expectNoHorizontalOverflow(page);

    await navigate(page, "Mi Progreso");
    await expect(page.getByRole("heading", { name: "Tu avance en TRAZA" })).toBeVisible();
    await expectReadableTitle(page);
    await expectNoHorizontalOverflow(page);

    await navigate(page, "Experimentar");
    await page.locator(".pact-practices > summary").click();
    await page.getByTestId("start-range").click();
    await expect(page.getByTestId("prediction-stage")).toBeVisible();
    await expectReadableTitle(page);
    const predictionControl = await page.getByTestId("prediction-submit").boundingBox();
    expect(predictionControl?.height ?? 0).toBeGreaterThanOrEqual(40);
    await expectNoHorizontalOverflow(page);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
}
