/**
 * Captura visual de TRAZA (B6).
 *
 * Recorre la interfaz real con Chromium + Pyodide y guarda capturas en `screenshots/`.
 *
 * Alcance:
 *  - Pantallas estáticas (inicio, aprender, experimentar, progreso) en 3 resoluciones.
 *  - Introducción rápida (onboarding) y recorrido guiado de 2 minutos en 3 resoluciones.
 *  - Flujo PACT completo (predicción → análisis → contraste → transferencia → resumen)
 *    para el patrón RANGE.
 *  - Predicción, análisis y reproducción de la traza para los otros tres patrones
 *    (ACUMULADORES, CONDICIONALES, FUNCIONES).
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
const THEME = process.env.THEME === "dark" ? "dark" : "light";
const STAGE = process.env.STAGE === "after" ? "after" : "before";
const screenshotsDir = join(root, "screenshots", STAGE, THEME);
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

// Respuestas conocidas que permiten completar el contraste de RANGE sin adivinar.
// El flujo visual no evalúa el contenido: solo necesita llegar a la transferencia.
const CONTRAST_ANSWERS = {
  range: ["0, 1, 2"],
};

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
  await page.locator(`.topnav .nav-item:has-text("${screenName}")`).click();
  await page.waitForTimeout(400);
}

async function shot(page, name) {
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(screenshotsDir, name), fullPage: true });
  console.log(`  ✓ ${name}`);
}

async function shotViewport(page, name) {
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(screenshotsDir, name), fullPage: false });
  console.log(`  ✓ ${name}`);
}

async function resetSession(page) {
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("traza:onboarding:v1", "seen");
  }).catch(() => {});
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await waitEngine(page);
}

async function startPattern(page, testid, isResponsive) {
  await navigateScreen(page, "Experimentar", isResponsive);
  const practices = page.locator(".pact-practices");
  if ((await practices.count()) && !(await practices.first().evaluate((el) => el.open))) {
    await practices.first().locator("summary").click();
  }
  await page.locator(`[data-testid="${testid}"]`).first().click();
  await page.locator('[data-testid="prediction-stage"]').waitFor({ timeout: 15000 });
}

async function submitMainPrediction(page, slug) {
  await page
    .locator('[data-testid="prediction-output"]')
    .fill(slug === "range" ? "2, 3, 4" : "6");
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
 * Responde micropruebas hasta que el contraste pueda completarse. Usa respuestas
 * conocidas cuando están disponibles y, si no, recorre las opciones visibles.
 * Devuelve `true` si el contraste quedó habilitado.
 */
async function completeContrast(page, slug) {
  const pending = [...(CONTRAST_ANSWERS[slug] ?? [])];
  for (let i = 0; i < MAX_CONTRAST_ANSWERS; i += 1) {
    const complete = page.locator('[data-testid="contrast-complete"]');
    if ((await complete.count()) && (await complete.isEnabled())) return true;

    const micro = page.locator('[data-testid="contrast-microtest"]');
    if (!(await micro.count()) || !(await micro.isVisible().catch(() => false))) return false;

    const options = page.getByTestId("contrast-options").getByRole("radio");
    const optionCount = await options.count();
    if (optionCount === 0) return false;
    const before = await page.locator(".evidence-item").count();

    const preferred = pending.shift();
    let chosen = false;
    if (preferred) {
      const option = page.getByRole("radio", { name: preferred, exact: true });
      if ((await option.count()) > 0) {
        await option.check();
        chosen = true;
      }
    }
    if (!chosen) await options.nth(i % optionCount).check();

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
  await page.locator('[data-testid="transfer-output"]').fill("5, 6, 7, 8");
  await page.locator('[data-testid="transfer-explanation"]').fill(
    "Captura visual de referencia: range(5, 9) empieza en 5 y se detiene antes de 9.",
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
  const isResponsive = vp.width <= 1024;
  console.log(`\n  Pattern ${pattern.slug} @ ${vp.name}`);

  await startPattern(page, pattern.testid, isResponsive);
  await page.waitForTimeout(400);
  await shot(page, `05_prediction_${tag}.png`);

  await submitMainPrediction(page, pattern.slug);
  await runMain(page);
  await page.waitForTimeout(300);
  await shot(page, `06_analysis_${tag}.png`);

  const reset = page.locator('[data-testid="trace-reset"]');
  const next = page.locator('[data-testid="execution-next"]');
  if ((await reset.count()) && (await next.count())) {
    await reset.first().click();
    for (let step = 0; step < 3; step += 1) {
      if (await next.first().isEnabled()) await next.first().click();
    }
    await page.waitForTimeout(300);
    await shot(page, `10_trace_playback_${tag}.png`);
  }

  if (!FULL_FLOW_PATTERNS.has(pattern.slug)) {
    console.log(`  · contraste/transferencia/resumen omitidos para ${pattern.slug} (ver límite documentado)`);
    return;
  }

  await page.locator('[data-testid="go-contrast"]').first().click();
  await page.locator('[data-testid="contrast-stage"]').waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
  await shot(page, `07_contrast_${tag}.png`);

  const contrastReady = await completeContrast(page, pattern.slug);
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
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      await page.addInitScript((theme) => {
        try {
          localStorage.setItem("traza:onboarding:v1", "seen");
        } catch {
          /* almacenamiento bloqueado */
        }
        if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
      }, THEME);
      const isResponsive = vp.width <= 1024;

      // Pantallas estáticas
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await waitEngine(page);
      await page.waitForTimeout(500);

      const coach = page.getByTestId("onboarding-coach");
      if (await coach.isVisible().catch(() => false)) {
        await shotViewport(page, `00_onboarding_${vp.name}.png`);
        await coach.getByRole("button", { name: "Saltar" }).click();
        await page.waitForTimeout(250);
      }

      await shot(page, `01_home_${vp.name}.png`);

      // Recorrido guiado: primera y última escena, sin esperar los 2 minutos.
      await page.getByTestId("open-demo").click();
      await page.waitForTimeout(350);
      await shotViewport(page, `11_demo_${vp.name}_01.png`);
      for (let scene = 1; scene < 6; scene += 1) {
        await page.locator(".demo-nav-next").click();
        await page.waitForTimeout(250);
      }
      await shotViewport(page, `11_demo_${vp.name}_06.png`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);

      await navigateScreen(page, "Aprender", isResponsive);
      await page.waitForTimeout(400);
      await shot(page, `02_learning_${vp.name}.png`);

      await navigateScreen(page, "Experimentar", isResponsive);
      await page.waitForTimeout(400);
      await shot(page, `03_experiment_${vp.name}.png`);

      await navigateScreen(page, "Mi Progreso", isResponsive);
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