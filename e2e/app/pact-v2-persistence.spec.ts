import { expect, test } from "@playwright/test";
import { startPattern } from "./helpers";

test("PACT recupera la sesión v2 cuando falta la clave v1", async ({ page }) => {
  await startPattern(page, "RANGE");
  await page.evaluate(() => window.localStorage.removeItem("traza:pact-session"));
  await page.reload();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
  await expect(page.getByTestId("resume-banner")).toContainText("copia v2 local");
  await expect(page.getByTestId("pedagogical-panel")).toContainText("Aún no hay evidencia suficiente");
});

test("PACT recupera v2 si la copia v1 está dañada y conserva un aviso claro", async ({ page }) => {
  await startPattern(page, "RANGE");
  await page.evaluate(() => window.localStorage.setItem("traza:pact-session", "{json roto"));
  await page.reload();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("resume-banner")).toContainText("copia v2 local");
  await expect(page.getByTestId("session-warning")).toContainText("La copia principal está dañada");
  await expect(page.getByTestId("session-warning")).toContainText("se recuperó la sesión desde la copia v2 local");
  await expect(page.getByTestId("discard-session")).toBeVisible();
});

test("PACT descarta una instantánea v2 corrupta o incompatible sin v1 y no reaparece al recargar", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.setItem("traza:onboarding:v1", "seen");
    window.localStorage.removeItem("traza:pact-session");
    window.localStorage.setItem("traza:pact-session:v2", "{json roto");
    window.localStorage.setItem("traza:otra-clave", "se-conserva");
  });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toContainText("La sesión v2 no es un JSON válido.");
  await page.getByTestId("discard-session").click();
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  expect(await page.evaluate(() => ({
    v2: window.localStorage.getItem("traza:pact-session:v2"),
    other: window.localStorage.getItem("traza:otra-clave"),
  }))).toEqual({ v2: null, other: "se-conserva" });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);

  await page.evaluate(() => {
    window.localStorage.setItem(
      "traza:pact-session:v2",
      JSON.stringify({ schemaVersion: 3 }),
    );
  });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toContainText(
    "La sesión v2 guardada pertenece a otro esquema.",
  );
  await page.getByTestId("discard-session").click();
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  expect(await page.evaluate(() => ({
    v2: window.localStorage.getItem("traza:pact-session:v2"),
    other: window.localStorage.getItem("traza:otra-clave"),
  }))).toEqual({ v2: null, other: "se-conserva" });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
});

test("PACT muestra el error si falla el descarte de una v2 inválida y permite reintentarlo", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.setItem("traza:onboarding:v1", "seen");
    window.localStorage.removeItem("traza:pact-session");
    window.localStorage.setItem("traza:pact-session:v2", "{json roto");
    window.localStorage.setItem("traza:otra-clave", "se-conserva");
  });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toContainText("La sesión v2 no es un JSON válido.");

  await page.evaluate(() => {
    const originalRemoveItem = Storage.prototype.removeItem;
    const testWindow = window as Window & { restoreStoredRemoveItem?: () => void };
    testWindow.restoreStoredRemoveItem = () => {
      Storage.prototype.removeItem = originalRemoveItem;
    };
    Storage.prototype.removeItem = function (this: Storage, key: string) {
      if (this === window.localStorage && key === "traza:pact-session:v2") return;
      return originalRemoveItem.call(this, key);
    };
  });

  await page.getByTestId("discard-session").click();
  await expect(page.locator(".app-error")).toContainText(
    "No se pudo descartar la sesión guardada. Comprueba el almacenamiento del navegador e inténtalo de nuevo.",
  );
  await expect(page.getByTestId("session-warning")).toContainText("La sesión v2 no es un JSON válido.");
  await expect(page.getByTestId("discard-session")).toBeVisible();
  expect(
    await page.evaluate(() => ({
      v2: window.localStorage.getItem("traza:pact-session:v2"),
      other: window.localStorage.getItem("traza:otra-clave"),
    })),
  ).toEqual({ v2: "{json roto", other: "se-conserva" });

  await page.evaluate(() => {
    (window as Window & { restoreStoredRemoveItem?: () => void }).restoreStoredRemoveItem?.();
  });
  await page.getByTestId("discard-session").click();
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
  await expect(page.locator(".app-error")).toHaveCount(0);
  expect(
    await page.evaluate(() => ({
      v2: window.localStorage.getItem("traza:pact-session:v2"),
      other: window.localStorage.getItem("traza:otra-clave"),
    })),
  ).toEqual({ v2: null, other: "se-conserva" });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
});

test("PACT conserva la sesión y la navegación si falla el descarte de una copia principal dañada", async ({
  page,
}) => {
  await startPattern(page, "RANGE");
  await page.evaluate(() => window.localStorage.setItem("traza:pact-session", "{json roto"));
  await page.reload();

  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByTestId("session-warning")).toBeVisible();
  await expect(page.getByTestId("discard-session")).toBeVisible();
  await expect(page.getByTestId("resume-banner")).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#/sesion");

  const savedValues = await page.evaluate(() => {
    window.localStorage.setItem("traza:otra-clave", "se-conserva");
    return {
      v1: window.localStorage.getItem("traza:pact-session"),
      v2: window.localStorage.getItem("traza:pact-session:v2"),
    };
  });

  await page.evaluate(() => {
    const originalRemoveItem = Storage.prototype.removeItem;
    const testWindow = window as Window & { restoreStoredRemoveItem?: () => void };
    testWindow.restoreStoredRemoveItem = () => {
      Storage.prototype.removeItem = originalRemoveItem;
    };
    Storage.prototype.removeItem = function (this: Storage, key: string) {
      if (this === window.localStorage && key === "traza:pact-session") {
        throw new Error("storage unavailable");
      }
      return originalRemoveItem.call(this, key);
    };
  });

  await page.getByTestId("discard-session").click();
  await expect(page.locator(".app-error")).toContainText(
    "No se pudo descartar la sesión guardada. Comprueba el almacenamiento del navegador e inténtalo de nuevo.",
  );
  await expect(page.getByTestId("prediction-stage")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toHaveCount(0);
  await expect(page.getByTestId("session-warning")).toBeVisible();
  await expect(page.getByTestId("discard-session")).toBeVisible();
  await expect(page.getByTestId("resume-banner")).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#/sesion");
  expect(await page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
    other: window.localStorage.getItem("traza:otra-clave"),
  }))).toEqual({ ...savedValues, other: "se-conserva" });

  await page.evaluate(() => {
    (window as Window & { restoreStoredRemoveItem?: () => void }).restoreStoredRemoveItem?.();
  });
  await page.getByTestId("discard-session").click();
  await expect(page.getByRole("heading", { name: /Tu primer programa empieza/ })).toBeVisible();
  await expect(page.getByTestId("prediction-stage")).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe("");
  await expect(page.locator(".app-error")).toHaveCount(0);
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
  await expect(page.getByTestId("resume-banner")).toHaveCount(0);
  expect(await page.evaluate(() => ({
    v1: window.localStorage.getItem("traza:pact-session"),
    v2: window.localStorage.getItem("traza:pact-session:v2"),
    other: window.localStorage.getItem("traza:otra-clave"),
  }))).toEqual({ v1: null, v2: null, other: "se-conserva" });
  await page.reload();
  await expect(page.getByTestId("session-warning")).toHaveCount(0);
});
