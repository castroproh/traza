import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/#/aprender", "/#/experimentar", "/#/progreso"];

// Palabras de interfaz en inglés que no deben aparecer en TRAZA.
// Se excluyen los ejemplos de código y los nombres técnicos.
const ENGLISH_UI_WORDS = [
  "run", "running", "loading", "cancel", "retry", "success", "next", "back",
  "close", "open", "start", "finish", "pause", "resume", "completed", "continue",
  "submit", "clear", "save", "delete", "settings", "home", "learn", "learning",
  "progress", "experiment", "predict", "analyze", "analyse", "compare", "transfer",
  "step", "previous", "click", "select", "output", "input", "example",
  "ready", "failed", "warning", "results", "loading", "try again",
  "division by zero", "invalid syntax", "is not defined",
];
// «Enter» solo se admite como nombre de tecla en los atajos con Ctrl o Command.
const ALLOWED_TECHNICAL_TERMS = ["Enter"] as const;

const ENGLISH_COPY = new RegExp(
  `\\b(?:${ENGLISH_UI_WORDS.join("|")})\\b`,
  "i",
);

async function findEnglishInterfaceCopy(page: Page): Promise<string[]> {
  return page.evaluate((patternSource) => {
    const pattern = new RegExp(patternSource, "i");
    const globalPattern = new RegExp(patternSource, "gi");
    const isPermittedTechnicalTerm = (value: string, index: number, match: string) =>
      ALLOWED_TECHNICAL_TERMS.some((term) =>
        match.toLowerCase() === term.toLowerCase() &&
        /(?:Ctrl|Control|Command)\s*\+\s*$/i.test(value.slice(Math.max(0, index - 12), index)),
      );
    const visible = (element: Element) => {
      const style = getComputedStyle(element);
      return style.visibility !== "hidden" && style.display !== "none" && element.getClientRects().length > 0;
    };
    const messages: string[] = [];
    const copy = document.body.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("pre, code, textarea, script, style").forEach((node) => node.remove());
    const text = copy.innerText ?? copy.textContent ?? "";
    for (const line of text.split(/\s*\n\s*/)) {
      const value = line.replace(/\s+/g, " ").trim();
      if (value && pattern.test(value)) {
        for (const match of value.matchAll(globalPattern)) {
          if (isPermittedTechnicalTerm(value, match.index ?? 0, match[0])) continue;
          const start = Math.max(0, (match.index ?? 0) - 45);
          const end = Math.min(value.length, (match.index ?? 0) + match[0].length + 45);
          messages.push(`${match[0]}: …${value.slice(start, end)}…`);
        }
      }
    }

    document.querySelectorAll("[aria-label], [title], [placeholder], img[alt]").forEach((element) => {
      if (!visible(element) || element.closest("pre, code, textarea")) return;
      for (const attribute of ["aria-label", "title", "placeholder", "alt"]) {
        const value = element.getAttribute(attribute)?.trim() ?? "";
        if (value && pattern.test(value)) {
          for (const match of value.matchAll(globalPattern)) {
            if (isPermittedTechnicalTerm(value, match.index ?? 0, match[0])) continue;
            messages.push(`${attribute} ${match[0]}: ${value}`);
          }
        }
      }
    });
    return [...new Set(messages)];
  }, ENGLISH_COPY.source);
}

test("la interfaz visible se mantiene en español de México", async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
    expect(await findEnglishInterfaceCopy(page), route).toEqual([]);
  }

  await page.goto("/#/experimentar");
  await page.evaluate(() => localStorage.removeItem("traza:lab-consent:v1"));
  await page.reload();
  await page.getByTestId("python-editor").fill('print("Hola")');
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await findEnglishInterfaceCopy(page), "diálogo del laboratorio").toEqual([]);
  await page.getByRole("button", { name: "Aceptar y ejecutar" }).click();
  await expect(page.getByTestId("console-output")).toContainText("Hola", { timeout: 60_000 });

  await page.getByTestId("python-editor").fill("print(1 / 0)");
  await page.getByRole("button", { name: /Ejecutar/ }).click();
  const runtimeError = page.locator(".lab-error");
  await expect(runtimeError).toContainText("Python no permite dividir entre cero", { timeout: 60_000 });
  expect(await findEnglishInterfaceCopy(page), "error real de Python").toEqual([]);

  await page.getByRole("button", { name: "Inicio", exact: true }).click();
  await page.getByTestId("open-demo").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  for (let scene = 0; scene < 6; scene += 1) {
    expect(await findEnglishInterfaceCopy(page), `recorrido, escena ${scene + 1}`).toEqual([]);
    const next = page.getByRole("button", { name: "Escena siguiente" });
    if ((await next.count()) === 0 || !(await next.isEnabled())) break;
    await next.click();
  }
});
