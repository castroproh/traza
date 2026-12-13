import { expect, test } from "@playwright/test";

type LogoState = {
  complete: boolean;
  width: number;
  height: number;
};

async function readLogo(
  logo: import("@playwright/test").Locator,
): Promise<LogoState> {
  return logo.evaluate((image: HTMLImageElement) => ({
    complete: image.complete,
    width: image.naturalWidth,
    height: image.naturalHeight,
  }));
}

test("la marca usa el logotipo negro en claro y el blanco en oscuro", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  const brand = page.getByRole("button", { name: "Ir al inicio de TRAZA" });
  const lightLogo = brand.locator("img.brand-logo--light");
  const darkLogo = brand.locator("img.brand-logo--dark");

  await expect(brand).toBeVisible();
  await expect(lightLogo).toBeVisible();
  await expect(darkLogo).toBeHidden();
  await expect
    .poll(async () => (await readLogo(lightLogo)).width)
    .toBe(1424);
  await expect
    .poll(async () => (await readLogo(darkLogo)).width)
    .toBe(1424);
  expect(await readLogo(lightLogo)).toEqual({ complete: true, width: 1424, height: 392 });

  await page.emulateMedia({ forcedColors: "active" });
  await expect(lightLogo).toBeHidden();
  await expect(darkLogo).toBeHidden();
  await expect(page.locator(".brand-fallback")).toBeVisible();
  await page.emulateMedia({ forcedColors: "none" });
  await expect(lightLogo).toBeVisible();

  const assets = await page.evaluate(async () =>
    Promise.all(
      ["/logo-traza-negro.png", "/logo-traza-blanco.png", "/favicon.svg"].map(async (url) => {
        const response = await fetch(url);
        return response.status;
      }),
    ),
  );
  expect(assets).toEqual([200, 200, 200]);

  await page.getByRole("button", { name: "Cambiar a tema oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(lightLogo).toBeHidden();
  await expect(darkLogo).toBeVisible();
  expect(await readLogo(darkLogo)).toEqual({ complete: true, width: 1424, height: 392 });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
