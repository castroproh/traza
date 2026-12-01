/**
 * Auditoría DOM/estilos para E-01..E-14 (sin ver imágenes).
 * Extrae tamaños, familias, transformaciones y textos relevantes de las vistas.
 * Uso: node scripts/audit-dom.mjs  (requiere servidor en 4173)
 */
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const out = {};

async function open(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    try { localStorage.setItem("traza:onboarding:v1", "seen"); } catch {}
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  return { ctx, page };
}

// INICIO escritorio
{
  const { ctx, page } = await open(1440, 900);
  out.inicio = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const cs = h1 ? getComputedStyle(h1) : null;
    const eyebrows = [...document.querySelectorAll("*")].filter((el) => {
      const s = getComputedStyle(el);
      const t = (el.textContent || "").trim();
      return t.length > 0 && t.length < 60 && s.textTransform === "uppercase" &&
        parseFloat(s.letterSpacing) > 1 && /mono|mono/i.test(s.fontFamily) && el.children.length === 0;
    }).map((el) => (el.textContent || "").trim());
    const sidebar = document.querySelector(".sidebar, aside.side-nav, nav.side-nav");
    const sideW = sidebar ? sidebar.getBoundingClientRect().width : null;
    const bodyText = document.body.innerText;
    return {
      h1Text: h1?.textContent?.trim() || null,
      h1FontSize: cs?.fontSize || null,
      h1FontStyle: cs?.fontStyle || null,
      h1FontFamily: cs?.fontFamily || null,
      eyebrowCount: eyebrows.length,
      eyebrowSample: eyebrows.slice(0, 8),
      sidebarWidthPx: sideW,
      hasBreadcrumb: /TRAZA\s*\/\s*INICIO/i.test(bodyText),
      hasRecorridoBtn: /Recorrido/.test(bodyText),
      hasMacDots: !!document.querySelector(".window-dots, .mac-dots, .window-controls"),
      hasPythonBadge: /PYTHON/.test(bodyText) && !!document.querySelector(".badge, .tag, [class*='badge'], [class*='tag']"),
    };
  });
  await ctx.close();
}

// APRENDER
{
  const { ctx, page } = await open(1440, 900);
  await page.getByRole("button", { name: "Aprender", exact: true }).click();
  await page.waitForTimeout(400);
  out.aprender = await page.evaluate(() => {
    const t = document.body.innerText;
    return {
      hasUnoLecciones: /1\s+LECCIONES/i.test(t),
      hasDesdeCero: /Aprende Python desde cero/i.test(t),
      temasVendran: /Temas que vendr[aá]n/i.test(t),
      noDisponibleCount: (t.match(/Aún no disponible/gi) || []).length,
      cardLikeCount: document.querySelectorAll("[class*='card']").length,
    };
  });
  await ctx.close();
}

// EXPERIMENTAR
{
  const { ctx, page } = await open(1440, 900);
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  await page.waitForTimeout(400);
  out.experimentar = await page.evaluate(() => {
    const ta = document.querySelector("textarea");
    const t = document.body.innerText;
    return {
      hasTextarea: !!ta,
      textareaResizable: ta ? getComputedStyle(ta).resize : null,
      hasDobleEtiqueta: /TU C[ÓO]DIGO/i.test(t) && /Tu c[óo]digo Python/i.test(t),
      cargarEjemploDisabled: (() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Cargar ejemplo/i.test(x.textContent || ""));
        return b ? b.disabled : null;
      })(),
      practicesAccordion: !!document.querySelector(".pact-practices, details.pact-practices"),
    };
  });
  await ctx.close();
}

// MÓVIL: desbordamiento horizontal en inicio
{
  const { ctx, page } = await open(390, 844);
  out.movil = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  await ctx.close();
}

console.log(JSON.stringify(out, null, 2));
await browser.close();
process.exit(0);