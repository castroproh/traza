import { expect, test } from "@playwright/test";
import { grantLabConsent } from "./helpers";

test("Experimentar aplica límites de fuente, salida y snapshots y se recupera", async ({ page }) => {
  await grantLabConsent(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Experimentar", exact: true }).click();
  const editor = page.getByTestId("python-editor");
  const run = page.getByRole("button", { name: /Ejecutar/ });

  await editor.fill(`print("${"x".repeat(16_385)}")`);
  await run.click();
  await expect(page.getByRole("alert")).toContainText("16 KiB");

  await editor.fill('print("x" * 70000)');
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/limite|límite|TraceLimitError/i, { timeout: 60_000 });

  await editor.fill("for i in range(1000):\n    print(i)");
  await run.click();
  await expect(page.getByRole("alert")).toContainText(/pasos registrados|limite|límite/i, { timeout: 60_000 });

  await editor.fill('print("motor recuperado")');
  await run.click();
  await expect(page.locator(".console-content")).toContainText("motor recuperado", { timeout: 60_000 });
});

test("el timeout de una fuente termina el Worker y permite reinicializarlo", async ({ page }) => {
  await page.goto("/");
  const outcome = await page.evaluate(async () => {
    const { TraceEngineClient } = await import("/src/engine/client.ts");
    const { createBrowserWorker } = await import("/src/engine/browserWorker.ts");
    let suppressFirstSource = true;
    let firstWorkerTerminated = false;
    const factory = () => {
      const worker = createBrowserWorker();
      if (!suppressFirstSource) return worker;
      suppressFirstSource = false;
      return {
        post(message: Parameters<typeof worker.post>[0]) {
          if (message.type === "run-source") return;
          worker.post(message);
        },
        listen: worker.listen.bind(worker),
        terminate() {
          firstWorkerTerminated = true;
          worker.terminate();
        },
      };
    };
    const client = new TraceEngineClient(factory, { runTimeoutMs: 500 });
    try {
      let timedOut = false;
      try {
        await client.runSource({ activityId: "test:timeout", codeVersion: 1, source: 'print("Worker sin respuesta")' });
      } catch (cause) {
        timedOut = (cause as { kind?: string }).kind === "timeout";
      }
      const retry = await client.runSource({ activityId: "test:timeout", codeVersion: 2, source: 'print("recuperada")' });
      return { timedOut, firstWorkerTerminated, output: retry.result.output.trim() };
    } finally {
      client.terminate();
    }
  });

  expect(outcome).toEqual({ timedOut: true, firstWorkerTerminated: true, output: "recuperada" });
});
