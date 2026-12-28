import { defineConfig, devices } from "@playwright/test";

/**
 * E2E interno del cliente y del Worker: incluye un Worker real de prueba que
 * queda bloqueado dentro de Pyodide para comprobar timeout y recuperación.
 * Vite se inicia directamente para no ejecutar prepare:pyodide desde npm run dev.
 */
export default defineConfig({
  testDir: "./e2e/engine",
  testMatch: ["app.spec.ts", "worker-timeout.spec.ts", "worker-v2.spec.ts"],
  // Evita colisiones de artefactos si las suites se ejecutan en paralelo.
  outputDir: "test-results/engine",
  timeout: 180_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:4175",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  webServer: {
    command: "./node_modules/.bin/vite --host 127.0.0.1 --port 4175 --strictPort",
    url: "http://127.0.0.1:4175",
    reuseExistingServer: !process.env["CI"],
    timeout: 120_000,
  },
});
