import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas de extremo a extremo con Chromium real y Pyodide real.
 *
 * No se mockea el motor: el Worker carga el runtime local de `public/pyodide/`
 * y ejecuta los mismos ejercicios de la lista blanca que usa el estudiante.
 */

const DEFAULT_PORT = 4173;

/**
 * Permite aislar la suite con `PW_PORT`, por ejemplo `CI=1 PW_PORT=4181`.
 * Sin la variable se conserva el puerto histórico 4173.
 */
function resolvePort(): number {
  const raw = process.env["PW_PORT"];
  if (raw === undefined || raw.trim() === "") return DEFAULT_PORT;

  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PW_PORT inválido: "${raw}". Debe ser un entero entre 1 y 65535.`);
  }
  return port;
}

const port = resolvePort();
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e/app",
  testIgnore: ["**/mobile-test.spec.ts"],
  timeout: 180_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort --host 127.0.0.1`,
    url: baseURL,
    reuseExistingServer: !process.env["CI"],
    timeout: 180_000,
  },
});
