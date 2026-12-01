/**
 * Captura visual de TRAZA (B6).
 *
 * Recorre la interfaz real con Chromium + Pyodide y guarda capturas en `screenshots/`.
 *
 * Alcance:
 *  - Pantallas estáticas (inicio, aprendizaje, método, progreso) en 3 resoluciones.
 *  - Flujo PACT completo (predicción → análisis → contraste → transferencia → resumen)
 *    para el patrón RANGE.
 *  - Predicción y análisis para los otros tres patrones (ACUMULADORES, CONDICIONALES,
 *    FUNCIONES).
 *
 * Limitación documentada:
 *  - Las etapas de contraste, transferencia y resumen final solo se capturan para RANGE.
 *    Los demás patrones comparten el mismo shell y los mismos componentes, por lo que su
 *    contraste/transferencia/completado son visualmente equivalentes salvo por el contenido
 *    del ejercicio. Para inspección visual de esos estados en otros patrones se puede repetir
 *    el recorrido manualmente o ampliar `FULL_FLOW_PATTERNS`.
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const screenshotsDir = join(root, "screenshots");
mkdirSync(screenshotsDir, { recursive: true });

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];

const PATTERNS = [
  { slug: "range", testid: "start-range" },
  { slug: "acumuladores", testid: "start-accumulators" },
  { slug: "condicionales", testid: "start-condicionales" },
  { slug: "funciones", testid: "start-funciones" },
];

const FULL_FLOW_PATTERNS = new Set(["range"]);
const MAX_CONTRAST_ANSWERS = 8;

async function isServerRunning() {
  try {
    const res = await fetch(BASE_URL);
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

async function waitForServer(timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isServerRunning()) return true;
    await new Promise((r) => setTimeout(r, 800));
  }
  throw new Error("Server timeout");
}

async function waitEngine(page, timeout = 90000) {
  await page.waitForFunction(
    () => {
      const el = document.querySelector(".engine-state");
      return Boolean(el && /Python listo/.test(el.textContent ?? ""));
    },
    undefined,
    { timeout },
  );
}

async function navigateScreen(page, screenName, isResponsive) {
  if (isResponsive) {
    const menuBtn = page.locator("button.menu-button");
    if (await menuBtn.isVisible().catch(() => false)) {
      await menuBtn.click();
      await page.waitForTimeout(350);
    }
  }
  await page.locator(`.side-nav button.side-link:has-text("${screenName}")`).click();
  await page.waitForTimeout(400);
}

async function shot(page, name) {
  await page.screenshot({ path: join(screenshotsDir, name), fullPage: true });
  console.log(`  ✓ ${name}`);
}

async function resetSession(page) {
  await page.evaluate(() => localStorage.clear()).catch(() => {});
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await waitEngine(page);
}

async function startPattern(page, testid) {
  await page.locator(`[data-testid="${testid}"]`).first().click();
  await page.locator('[data-testid="prediction-stage"]').waitFor({ timeout: 15000 });
}

async function submitMainPrediction(page) {
  await page.locator('[data-testid="prediction-output"]').fill("6");
  await page.locator('[data-testid="prediction-explanation"]').fill(
    "Captura visual de referencia: predicción registrada antes de ejecutar.",
  );
  await page.locator('[data-testid="prediction-submit"]').click();
  await page.locator('[data-testid="analysis-stage"]').waitFor({ timeout: 15000 });
}

async function runMain(page) {
  await page.waitForFunction(
    () => {
      const btn = document.querySelector('[data-testid="run-main"]');
      return Boolean(btn && !btn.disabled);
    },
    undefined,
    { timeout: 60000 },
  );
  await page.locator('[data-testid="run-main"]').click();
  await page.locator('[data-testid="main-analysis"]').waitFor({ timeout: 60000 });
}

/**
 * Responde micropruebas con la opción esperada (penúltima del set de opciones) hasta que
 * el contraste pueda completarse. Devuelve `true` si el contraste quedó habilitado.
 */
async function completeContrast(page) {
  for (let i = 0; i < MAX_CONTRAST_ANSWERS; i += 1) {
    const complete = page.locator('[data-testid="contrast-complete"]');
    if ((await complete.count()) && (await complete.isEnabled())) return true;

    const micro = page.locator('[data-testid="contrast-microtest"]');
    if (!(await micro.count()) || !(await micro.isVisible().catch(() => false))) return false;

    const options = page.locator('[data-testid^="contrast-option-"]');
    const optionCount = await options.count();
    if (optionCount === 0) return false;
    const expectedIndex = Math.max(0, optionCount - 2);
    const before = await page.locator(".evidence-item").count();

    await options.nth(expectedIndex).check();
    await page.locator('[data-testid="contrast-check"]').click();

    await page.waitForFunction(
      (prev) => {
        if (document.querySelectorAll(".evidence-item").length > prev) return true;
        const btn = document.querySelector('[data-testid="contrast-complete"]');
        return Boolean(btn && !btn.disabled);
      },
      before,
      { timeout: 60000 },
    );
  }
  const complete = page.locator('[data-testid="contrast-complete"]');
  return Boolean((await complete.count()) && (await complete.isEnabled()));
}

async function completeTransfer(page) {
  await page.locator('textarea[data-testid="transfer-output"]').fill("3");
  await page.locator('[data-testid="transfer-explanation"]').fill(
    "Captura visual de referencia: transferencia registrada antes de ejecutar.",
  );
  await page.locator('[data-testid="transfer-submit"]').click();

  await page.waitForFunction(
    () => {
      const btn = document.querySelector('[data-testid="run-transfer"]');
      return Boolean(btn && !btn.disabled);
    },
    undefined,
    { timeout: 60000 },
  );
  await page.locator('[data-testid="run-transfer"]').click();
  await page.locator('pre[data-testid="transfer-output"]').waitFor({ timeout: 60000 });
  await page.locator('[data-testid="complete-session"]').click();
  await page.locator('[data-testid="session-summary"]').waitFor({ timeout: 15000 });
}

async function capturePattern(page, pattern, vp) {
  const tag = `${pattern.slug}_${vp.name}`;
  console.log(`\n  Pattern ${pattern.slug} @ ${vp.name}`);

  await startPattern(page, pattern.testid);
  await page.waitForTimeout(400);
  await shot(page, `05_prediction_${tag}.png`);

  await submitMainPrediction(page);
  await runMain(page);
  await page.waitForTimeout(300);
  await shot(page, `06_analysis_${tag}.png`);

  if (!FULL_FLOW_PATTERNS.has(pattern.slug)) {
    console.log(`  · contraste/transferencia/resumen omitidos para ${pattern.slug} (ver límite documentado)`);
    return;
  }

  await page.locator('[data-testid="go-contrast"]').first().click();
  await page.locator('[data-testid="contrast-stage"]').waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
  await shot(page, `07_contrast_${tag}.png`);

  const contrastReady = await completeContrast(page);
  if (!contrastReady) {
    console.warn("  ! El contraste no alcanzó estado completable; se omite transferencia/resumen.");
    return;
  }

  await page.locator('[data-testid="contrast-complete"]').click();
  await page.locator('[data-testid="transfer-stage"]').waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
  await shot(page, `08_transfer_${tag}.png`);

  await completeTransfer(page);
  await page.waitForTimeout(300);
  await shot(page, `09_completed_${tag}.png`);
}

async function main() {
  let serverProcess = null;
  const alreadyRunning = await isServerRunning();

  if (!alreadyRunning) {
    console.log("Starting Vite dev server...");
    serverProcess = spawn(
      "npm",
      ["run", "dev", "--", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
      { cwd: root, stdio: "inherit", shell: true },
    );
  }

  try {
    await waitForServer();
    console.log("Server ready at " + BASE_URL);

    const browser = await chromium.launch({ headless: true });

    for (const vp of VIEWPORTS) {
      console.log(`\nCapturing viewport: ${vp.name} (${vp.width}x${vp.height})...`);
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      const isResponsive = vp.width <= 1024;

      // Pantallas estáticas
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await waitEngine(page);
      await page.waitForTimeout(500);
      await shot(page, `01_home_${vp.name}.png`);

      await navigateScreen(page, "Aprendizaje", isResponsive);
      await page.waitForTimeout(400);
      await shot(page, `02_learning_${vp.name}.png`);

      await navigateScreen(page, "Método PACT", isResponsive);
      await page.waitForTimeout(400);
      await shot(page, `03_method_${vp.name}.png`);

      await navigateScreen(page, "Progreso", isResponsive);
      await page.waitForTimeout(400);
      await shot(page, `04_progress_${vp.name}.png`);

      // Flujos de sesión
      for (const pattern of PATTERNS) {
        await resetSession(page);
        await capturePattern(page, pattern, vp);
      }

      await context.close();
    }

    await browser.close();
    console.log("\nAll visual screenshots captured in screenshots/");
    console.log("Limitación: contraste/transferencia/resumen solo capturados para RANGE.");
  } finally {
    if (serverProcess) {
      serverProcess.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error("Capture failed:", err);
  process.exit(1);
});