/**
 * Línea base y captura final de TRAZA (DOBLE TRAZO).
 *
 * Este script es evidencia de auditoría, no una prueba de producto:
 *  - captura nueve viewports exigidos por el encargo;
 *  - captura tema claro, oscuro, proyector, modales y error de motor;
 *  - mide desbordamiento horizontal, tamaños táctiles y estilos calculados;
 *  - comprueba que el motor real sigue ejecutando después de cortar la red;
 *  - registra peticiones externas, errores de consola y errores de página.
 *
 * No modifica src/. Por defecto escribe en
 * docs/rediseno/evidencia/linea-base/. Para la captura final:
 *
 *   TRAZA_EVIDENCE_DIR=docs/rediseno/evidencia/final \
 *   TRAZA_EVIDENCE_NAME=final node scripts/audit-final.mjs
 *
 * (scripts/audit-final.mjs es un alias de este mismo arnés.)
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const PORT = 4176;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const EVIDENCE_DIR =
  process.env.TRAZA_EVIDENCE_DIR || join("docs", "rediseno", "evidencia", "linea-base");
const EVIDENCE_NAME = process.env.TRAZA_EVIDENCE_NAME || "linea-base";
const OUT_DIR = join(root, EVIDENCE_DIR);
const SHOTS_DIR = join(OUT_DIR, "capturas");
const DATA_DIR = join(OUT_DIR, "datos");
mkdirSync(SHOTS_DIR, { recursive: true });
mkdirSync(DATA_DIR, { recursive: true });

const VIEWPORTS = [
  { name: "360x740", width: 360, height: 740 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "844x390", width: 844, height: 390 },
];

const report = {
  generatedAt: new Date().toISOString(),
  baseURL: BASE_URL,
  node: process.version,
  viewports: [],
  screenChecks: [],
  flows: [],
  states: [],
  requests: { origins: [], external: [], count: 0 },
  console: { errors: [], pageErrors: [], failedRequests: [] },
  offline: null,
  notes: [],
};

function log(message) {
  console.log(message);
}

function recordError(scope, error) {
  const text = error instanceof Error ? error.stack ?? error.message : String(error);
  report.console.pageErrors.push({ scope, error: text });
  log(`  ! ${scope}: ${text.split("\n")[0]}`);
}

async function isServerRunning() {
  try {
    const response = await fetch(BASE_URL);
    return response.ok || response.status === 404;
  } catch {
    return false;
  }
}

async function waitForServer(timeoutMs = 120_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isServerRunning()) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("El servidor de Vite no respondió.");
}

async function waitForEngine(page, timeout = 120_000) {
  await page.waitForFunction(
    () => {
      const element = document.querySelector(".engine-state");
      return Boolean(element && /Python listo|Motor con error/.test(element.textContent ?? ""));
    },
    undefined,
    { timeout },
  );
  return page.locator(".engine-state").innerText();
}

async function shot(page, name, options = {}) {
  const path = join(SHOTS_DIR, `${name}.png`);
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => undefined);
  await page.waitForTimeout(options.wait ?? 220);
  await page.screenshot({ path, fullPage: options.fullPage ?? false });
  report.screenChecks.push({ screenshot: `${name}.png`, fullPage: options.fullPage ?? false });
  log(`  ✓ ${name}.png`);
  return path;
}

async function auditPage(page, label) {
  const audit = await page.evaluate(() => {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const token = (name) => rootStyle.getPropertyValue(name).trim();
    const accessibleName = (element) => {
      const labelledBy = element.getAttribute("aria-labelledby");
      const labelledText = labelledBy
        ? labelledBy
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent ?? "")
            .join(" ")
        : "";
      return (
        element.getAttribute("aria-label") ||
        labelledText ||
        element.getAttribute("title") ||
        element.textContent ||
        ""
      )
        .replace(/\s+/g, " ")
        .trim();
    };
    const visible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.visibility !== "hidden" &&
        style.display !== "none" &&
        Number(style.opacity) !== 0 &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const describe = (element) => {
      const tag = element.tagName.toLowerCase();
      const id = element.id ? `#${element.id}` : "";
      const className =
        typeof element.className === "string"
          ? `.${element.className.trim().split(/\s+/).slice(0, 3).join(".")}`
          : "";
      return `${tag}${id}${className}`;
    };
    const all = Array.from(document.querySelectorAll("body *"));
    const ids = Array.from(document.querySelectorAll("[id]"));
    const duplicateIds = [...new Set(ids.map((element) => element.id))].filter(
      (id) => ids.filter((element) => element.id === id).length > 1,
    );
    const focusableSelector =
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusable = Array.from(document.querySelectorAll(focusableSelector)).filter(visible);
    const namelessButtons = Array.from(document.querySelectorAll("button")).filter(
      (element) => visible(element) && !accessibleName(element),
    );
    const namelessLinks = Array.from(document.querySelectorAll("a[href]")).filter(
      (element) => visible(element) && !accessibleName(element),
    );
    const imagesWithoutAlt = Array.from(document.querySelectorAll("img")).filter(
      (element) => !element.hasAttribute("alt"),
    );
    const unlabeledFields = Array.from(
      document.querySelectorAll("input:not([type=hidden]), select, textarea"),
    ).filter((element) => {
      if (!visible(element)) return false;
      if (element.getAttribute("aria-label") || element.getAttribute("aria-labelledby")) return false;
      if (element.getAttribute("title")) return false;
      if (element.labels && element.labels.length > 0) return false;
      return true;
    });
    const smallTargets = focusable
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          element: describe(element),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          text: accessibleName(element).slice(0, 60),
        };
      })
      .filter((target) => target.width < 24 || target.height < 24);
    const overflowElements = all
      .filter(visible)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return { element: describe(element), left: Math.round(rect.left), right: Math.round(rect.right) };
      })
      .filter((item) => item.right > window.innerWidth + 2 || item.left < -2)
      .slice(0, 12);
    const styleOf = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const style = getComputedStyle(element);
      return {
        selector,
        backgroundColor: style.backgroundColor,
        color: style.color,
        borderColor: style.borderColor,
        boxShadow: style.boxShadow,
        outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
      };
    };
    const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).map(
      (element) => ({
        level: Number(element.tagName.slice(1)),
        text: (element.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120),
      }),
    );
    return {
      label: null,
      url: location.href,
      title: document.title,
      lang: document.documentElement.lang,
      theme: document.documentElement.dataset.theme ?? null,
      presentation: document.documentElement.dataset.presentation ?? null,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scroll: {
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      },
      body: {
        backgroundColor: bodyStyle.backgroundColor,
        color: bodyStyle.color,
        fontFamily: bodyStyle.fontFamily,
      },
      fonts: {
        plexSans: document.fonts.check('16px "IBM Plex Sans"'),
        plexMono: document.fonts.check('16px "IBM Plex Mono"'),
      },
      landmarks: {
        main: document.querySelectorAll("main").length,
        nav: document.querySelectorAll("nav").length,
        header: document.querySelectorAll("header").length,
        footer: document.querySelectorAll("footer").length,
      },
      headings: {
        count: headings.length,
        h1: headings.filter((heading) => heading.level === 1),
        sequence: headings.slice(0, 14),
      },
      duplicateIds,
      focusable: focusable.length,
      namelessButtons: namelessButtons.map(describe).slice(0, 10),
      namelessLinks: namelessLinks.map(describe).slice(0, 10),
      imagesWithoutAlt: imagesWithoutAlt.map(describe).slice(0, 10),
      unlabeledFields: unlabeledFields.map(describe).slice(0, 10),
      smallTargets: smallTargets.slice(0, 12),
      overflowElements,
      tokens: {
        paper: token("--paper"),
        ink: token("--ink"),
        ink2: token("--ink-2"),
        ink3: token("--ink-3"),
        actual: token("--actual"),
        discrepancia: token("--discrepancia"),
        prediccion: token("--prediccion"),
        prediccionWash: token("--prediccion-wash"),
        realidad: token("--realidad"),
        realidadWash: token("--realidad-wash"),
        divergencia: token("--divergencia"),
        divergenciaWash: token("--divergencia-wash"),
        funde: token("--funde"),
        colorPrediccion: token("--color-prediccion"),
        colorRealidad: token("--color-realidad"),
        colorDivergencia: token("--color-divergencia"),
        colorFunde: token("--color-funde"),
        colorPrediccionWash: token("--color-prediccion-wash"),
        cabezal: token("--cabezal"),
      },
      components: {
        solidButton: styleOf(".btn--solid"),
        outlineButton: styleOf(".btn--outline"),
        quietButton: styleOf(".btn--quiet"),
        evidenceSupport: styleOf('.evidence[data-tone="support"]'),
        evidenceContradict: styleOf('.evidence[data-tone="contradict"]'),
        activePactDot: styleOf(".pact-thread__step.is-active .pact-thread__dot"),
        activeStageSegment: styleOf(".stage-indicator__seg.is-on"),
        currentHistoryPill: styleOf(".history-pill.is-current"),
        mainControl: styleOf(".control-btn-main"),
      },
    };
  });
  audit.label = label;
  report.screenChecks.push(audit);
  return audit;
}

async function navigate(page, label, isResponsive) {
  if (isResponsive) {
    const menuButton = page.locator("button.menu-button");
    if (await menuButton.isVisible().catch(() => false)) {
      await menuButton.click();
      await page.waitForTimeout(250);
    }
  }
  await page.locator(`.topnav .nav-item:has-text("${label}")`).first().click();
  await page.waitForTimeout(400);
}

async function openPractices(page) {
  const summary = page.locator(".pact-practices > summary");
  const section = page.locator(".pact-practices").first();
  const isOpen = await section.evaluate((element) => Boolean(element.open)).catch(() => false);
  if (!isOpen) {
    await summary.click();
    await page.waitForTimeout(250);
  }
}

async function startRange(page, isResponsive) {
  await navigate(page, "Experimentar", isResponsive);
  await openPractices(page);
  await page.getByTestId("start-range").first().click();
  await page.getByTestId("prediction-stage").waitFor({ timeout: 20_000 });
  await page.waitForTimeout(300);
}

async function fillRangePrediction(page) {
  await page.getByTestId("prediction-output").fill("2, 3, 4, 5");
  await page.getByTestId("prediction-explanation").fill(
    "range(2, 6) empieza en 2 y termina antes de 6.",
  );
  const variable = page.getByTestId("prediction-variable-numero");
  if (await variable.count()) await variable.fill("5");
  const iterations = page.getByTestId("prediction-iterations");
  if (await iterations.count()) await iterations.fill("1, 2, 3, 4");
  await page.getByTestId("prediction-submit").click();
  await page.getByTestId("analysis-stage").waitFor({ timeout: 20_000 });
}

async function runMain(page) {
  const run = page.getByTestId("run-main");
  await run.waitFor({ state: "visible", timeout: 20_000 });
  await run.waitFor({ state: "attached" });
  await page.waitForFunction(
    () => {
      const button = document.querySelector('[data-testid="run-main"]');
      return Boolean(button && !button.disabled);
    },
    undefined,
    { timeout: 90_000 },
  );
  await run.click();
  await page.getByTestId("main-analysis").waitFor({ timeout: 90_000 });
  await page.waitForTimeout(300);
}

async function completeContrast(page) {
  const preferred = ["0, 1, 2"];
  for (let index = 0; index < 8; index += 1) {
    const complete = page.getByTestId("contrast-complete");
    if ((await complete.count()) && (await complete.isEnabled().catch(() => false))) return true;
    const microtest = page.getByTestId("contrast-microtest");
    if (!(await microtest.count()) || !(await microtest.isVisible().catch(() => false))) return false;
    const options = page.getByTestId("contrast-options").getByRole("radio");
    const optionCount = await options.count();
    if (optionCount === 0) return false;
    const before = await page.locator(".evidence-item").count();
    let chosen = false;
    const text = preferred.shift();
    if (text) {
      const option = page.getByRole("radio", { name: text, exact: true });
      if ((await option.count()) > 0) {
        await option.check();
        chosen = true;
      }
    }
    if (!chosen) await options.nth(index % optionCount).check();
    await page.getByTestId("contrast-check").click();
    await page.waitForFunction(
      (previous) => {
        if (document.querySelectorAll(".evidence-item").length > previous) return true;
        const button = document.querySelector('[data-testid="contrast-complete"]');
        return Boolean(button && !button.disabled);
      },
      before,
      { timeout: 90_000 },
    );
  }
  const complete = page.getByTestId("contrast-complete");
  return Boolean((await complete.count()) && (await complete.isEnabled().catch(() => false)));
}

async function completeTransfer(page) {
  await page.getByTestId("transfer-output").fill("5, 6, 7, 8");
  await page
    .getByTestId("transfer-explanation")
    .fill("range(5, 9) empieza en 5 y se detiene antes de 9.");
  await page.getByTestId("transfer-submit").click();
  await page.waitForFunction(
    () => {
      const button = document.querySelector('[data-testid="run-transfer"]');
      return Boolean(button && !button.disabled);
    },
    undefined,
    { timeout: 90_000 },
  );
  await page.getByTestId("run-transfer").click();
  await page.locator('pre[data-testid="transfer-output"]').waitFor({ timeout: 90_000 });
  await page.getByTestId("complete-session").click();
  await page.getByTestId("session-summary").waitFor({ timeout: 20_000 });
  await page.waitForTimeout(300);
}

async function runRangeFlow(page, viewport, mobile = false) {
  const tag = `${viewport.name}_flow`;
  log(`\n  Flujo PACT RANGE @ ${viewport.name}`);
  await startRange(page, mobile);
  await shot(page, `${tag}_01_prediction`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} prediction`);

  await fillRangePrediction(page);
  await shot(page, `${tag}_02_analysis_before_run`, { fullPage: !mobile });
  await runMain(page);
  await shot(page, `${tag}_03_analysis_after_run`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} analysis`);

  const reset = page.getByTestId("trace-reset");
  const next = page.getByTestId("execution-next");
  if ((await reset.count()) && (await next.count())) {
    await reset.first().click();
    for (let step = 0; step < 3; step += 1) {
      if (await next.first().isEnabled().catch(() => false)) await next.first().click();
    }
    await page.waitForTimeout(250);
    await shot(page, `${tag}_04_trace_playback`, { fullPage: !mobile });
  }

  await page.getByTestId("go-contrast").first().click();
  await page.getByTestId("contrast-stage").waitFor({ timeout: 20_000 });
  await page.waitForTimeout(300);
  await shot(page, `${tag}_05_contrast`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} contrast`);

  const complete = await completeContrast(page);
  if (complete) {
    await shot(page, `${tag}_06_contrast_evidence`, { fullPage: !mobile });
    await page.getByTestId("contrast-complete").click();
    await page.getByTestId("transfer-stage").waitFor({ timeout: 20_000 });
    await page.waitForTimeout(300);
    await shot(page, `${tag}_07_transfer`, { fullPage: !mobile });
    await completeTransfer(page);
    await shot(page, `${tag}_08_summary`, { fullPage: !mobile });
    await auditPage(page, `${viewport.name} summary`);
  } else {
    report.notes.push(`El contraste de RANGE no llegó a estado completable en ${viewport.name}.`);
  }
}

async function captureStaticScreens(page, viewport, mobile) {
  log(`\nViewport ${viewport.name}`);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  await shot(page, `${viewport.name}_00_carga`);
  await waitForEngine(page).catch((error) => recordError(`engine ${viewport.name}`, error));
  await shot(page, `${viewport.name}_01_inicio`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} inicio`);

  await page.getByTestId("open-demo").click();
  await page.waitForTimeout(350);
  await shot(page, `${viewport.name}_02_recorrido_escena_1`);
  await auditPage(page, `${viewport.name} recorrido`);
  for (let scene = 1; scene < 6; scene += 1) {
    await page.locator(".demo-nav-next").click();
    await page.waitForTimeout(220);
  }
  await shot(page, `${viewport.name}_03_recorrido_escena_6`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);

  await navigate(page, "Aprender", mobile);
  await shot(page, `${viewport.name}_04_aprender`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} aprender`);

  await navigate(page, "Experimentar", mobile);
  await shot(page, `${viewport.name}_05_experimentar`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} experimentar`);

  await navigate(page, "Mi Progreso", mobile);
  await shot(page, `${viewport.name}_06_progreso`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} progreso`);
}

async function captureTheme(theme, presentation, name, _viewports) {
  log(`\nEstado ${name}`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(
    ({ selectedTheme, projector }) => {
      localStorage.setItem("traza:onboarding:v1", "seen");
      localStorage.setItem("traza:theme", selectedTheme);
      localStorage.setItem("traza:presentation", projector ? "1" : "0");
    },
    { selectedTheme: theme, projector: presentation },
  );
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await waitForEngine(page).catch((error) => recordError(`engine ${name}`, error));
  await shot(page, `${name}_inicio`, { fullPage: true });
  await auditPage(page, `${name} inicio`);
  await navigate(page, "Experimentar", false);
  await shot(page, `${name}_experimentar`, { fullPage: true });
  await auditPage(page, `${name} experimentar`);
  await context.close();
  await browser.close();
}

async function captureOnboarding(viewport, mobile) {
  log(`\nOnboarding @ ${viewport.name}`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.removeItem("traza:onboarding:v1");
    localStorage.removeItem("traza:pact-session");
    localStorage.setItem("traza:theme", "light");
  });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.getByTestId("onboarding-coach").waitFor({ timeout: 20_000 });
  await shot(page, `${viewport.name}_07_onboarding`, { fullPage: !mobile });
  await auditPage(page, `${viewport.name} onboarding`);
  await page.getByRole("button", { name: "Saltar" }).click();
  await context.close();
  await browser.close();
}

async function captureSessionGuard() {
  log("\nModal de sesión en curso");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("traza:onboarding:v1", "seen");
    localStorage.removeItem("traza:pact-session");
    localStorage.setItem("traza:theme", "light");
  });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await startRange(page, false);
  await navigate(page, "Experimentar", false);
  await openPractices(page);
  await page.getByTestId("start-accumulators").first().click();
  await page.getByTestId("session-guard-dialog").waitFor({ timeout: 15_000 });
  await shot(page, "1440x900_08_modal_sesion");
  await auditPage(page, "1440x900 modal sesión");
  await page.getByTestId("session-guard-cancel").click();
  await context.close();
  await browser.close();
}

async function captureEngineError() {
  log("\nEstado de error del motor");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.route("**/pyodide-lock.json", (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("traza:onboarding:v1", "seen");
    localStorage.removeItem("traza:pact-session");
    localStorage.setItem("traza:theme", "light");
  });
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await shot(page, "1440x900_09_error_carga");
  await auditPage(page, "1440x900 error carga");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await openPractices(page);
  await page.getByTestId("start-range").first().click();
  await page.getByTestId("prediction-output").fill("2, 3, 4, 5");
  await page.getByTestId("prediction-explanation").fill("Prueba de error de motor controlado.");
  await page.getByTestId("prediction-submit").click();
  const engineError = page.getByTestId("engine-error");
  await engineError.waitFor({ timeout: 120_000 }).catch((error) => recordError("error motor", error));
  if (await engineError.isVisible().catch(() => false)) {
    await shot(page, "1440x900_10_error_ejecucion", { fullPage: true });
    await auditPage(page, "1440x900 error ejecución");
  }
  await context.close();
  await browser.close();
}

async function captureReflowAndZoom() {
  const cases = [
    { name: "320x800_reflow", width: 320, height: 800, type: "reflow 320 px" },
    { name: "683x384_zoom200", width: 683, height: 384, type: "proxy zoom 200%" },
    { name: "342x192_zoom400", width: 342, height: 192, type: "proxy zoom 400%" },
  ];
  for (const item of cases) {
    log(`\n${item.type} (${item.name})`);
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: item.width, height: item.height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem("traza:onboarding:v1", "seen");
      localStorage.setItem("traza:theme", "light");
      localStorage.setItem("traza:presentation", "0");
    });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await waitForEngine(page).catch((error) => recordError(`engine ${item.name}`, error));
    await shot(page, `${item.name}_inicio`);
    await auditPage(page, `${item.type} inicio`);
    await navigate(page, "Experimentar", true);
    await shot(page, `${item.name}_experimentar`, { fullPage: true });
    await auditPage(page, `${item.type} experimentar`);
    await context.close();
    await browser.close();
  }
}

async function main() {
  let serverProcess = null;
  if (!(await isServerRunning())) {
    log("Iniciando Vite...");
    serverProcess = spawn(
      "./node_modules/.bin/vite",
      ["--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
      { cwd: root, stdio: "ignore" },
    );
  }
  await waitForServer();

  const browser = await chromium.launch({ headless: true });
  const trackRequests = (page) => {
    page.on("console", (message) => {
      if (message.type() === "error") {
        report.console.errors.push({ text: message.text(), location: message.location() });
      }
    });
    page.on("pageerror", (error) => {
      report.console.pageErrors.push({ text: error.message, stack: error.stack });
    });
    page.on("requestfailed", (request) => {
      report.console.failedRequests.push({
        url: request.url(),
        failure: request.failure()?.errorText ?? "unknown",
      });
    });
    page.on("request", (request) => {
      const url = request.url();
      report.requests.count += 1;
      try {
        const origin = new URL(url).origin;
        if (!report.requests.origins.includes(origin)) report.requests.origins.push(origin);
        if (!origin.startsWith(BASE_URL) && !["data:", "blob:"].includes(origin)) {
          if (!report.requests.external.includes(url)) report.requests.external.push(url);
        }
      } catch {
        /* URL no parseable */
      }
    });
  };

  try {
    for (const viewport of VIEWPORTS) {
      const mobile = viewport.width <= 1024;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      trackRequests(page);
      await page.addInitScript(() => {
        localStorage.setItem("traza:onboarding:v1", "seen");
        localStorage.setItem("traza:theme", "light");
        localStorage.setItem("traza:presentation", "0");
      });
      try {
        await captureStaticScreens(page, viewport, mobile);
        if (viewport.name === "1440x900" || viewport.name === "390x844") {
          await runRangeFlow(page, viewport, mobile);
        }
      } catch (error) {
        recordError(`viewport ${viewport.name}`, error);
      }
      report.viewports.push({
        ...viewport,
        mobile,
        checks: report.screenChecks.filter((check) => check.label?.startsWith(viewport.name)),
      });

      if (viewport.name === "1440x900") {
        try {
          await context.setOffline(true);
          const offlineResult = await page.evaluate(async () => {
            const { TraceEngineClient } = await import("/src/engine/client.ts");
            const { createBrowserWorker } = await import("/src/engine/browserWorker.ts");
            const client = new TraceEngineClient(createBrowserWorker);
            try {
              const result = await client.run("suma-1-3");
              return {
                ok: true,
                success: result.success,
                output: result.output,
                snapshots: result.snapshots.length,
                durationMs: result.durationMs,
              };
            } catch (error) {
              return { ok: false, error: error instanceof Error ? error.message : String(error) };
            } finally {
              client.terminate();
            }
          });
          report.offline = { engineAfterNetworkOff: offlineResult };
          log(`  · Motor sin red: ${JSON.stringify(offlineResult)}`);
          await context.setOffline(false);
        } catch (error) {
          recordError("offline", error);
        }
      }
      await context.close();
    }

    await captureOnboarding(
      { name: "1440x900", width: 1440, height: 900 },
      false,
    );
    await captureOnboarding({ name: "390x844", width: 390, height: 844 }, true);
    await captureSessionGuard();
    await captureTheme("dark", false, "1440x900_dark", VIEWPORTS);
    await captureTheme("light", true, "1440x900_proyector", VIEWPORTS);
    await captureEngineError();
    await captureReflowAndZoom();
  } finally {
    await browser.close();
    if (serverProcess) serverProcess.kill("SIGTERM");
  }

  writeFileSync(join(DATA_DIR, `${EVIDENCE_NAME}.json`), JSON.stringify(report, null, 2));
  log(`\nDatos: ${join(DATA_DIR, `${EVIDENCE_NAME}.json`)}`);
  log(`Capturas: ${SHOTS_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
