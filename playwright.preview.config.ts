import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e/production",
  testMatch: "production.spec.ts",
  // Evita colisiones de artefactos si las suites se ejecutan en paralelo.
  outputDir: "test-results/preview",
  fullyParallel: false,
  reporter: "list",
  timeout: 120_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: "http://127.0.0.1:4174",
    browserName: "chromium",
    headless: true,
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4174 --strictPort",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
