/**
 * Procedencia Fase 1B:
 * [HECHO] E2E interno del cliente y Worker v2 reales con Pyodide local en Chromium.
 * [PROPUESTA] Verifica contrato v2, límites, errores, concurrencia, timeout,
 * cancelación, reinicio y recuperación sobre el mismo `pyodide.worker.ts` de v1.
 * [LÍMITE] No usa la UI educativa ni PACT; no es un sandbox ni prueba código hostil.
 * [NO VERIFICADO] Otros navegadores, producción o red lenta.
 */
import { expect, test, type Page } from "@playwright/test";
import type { V2BasicSummary, V2RecoverySummary } from "./support/v2-harness-types";

async function runScenario<T>(page: Page, scenario: "basico" | "recuperacion"): Promise<T> {
  await page.goto(`/e2e/engine/support/v2-harness.html?escenario=${scenario}`);
  const output = page.getByTestId("v2-salida");
  await expect(output).toHaveAttribute("data-estado", /listo|error/, { timeout: 150_000 });
  const state = await output.getAttribute("data-estado");
  const text = (await output.textContent()) ?? "";
  if (state !== "listo") {
    throw new Error(`El arnés E2E v2 falló: ${text}`);
  }
  return JSON.parse(text) as T;
}

test("Worker v2 real: ejecución, errores, límites, validación previa y concurrencia", async ({
  page,
}) => {
  const result = await runScenario<V2BasicSummary>(page, "basico");

  expect(result.validacionPrevia).toMatchObject({ kind: "validation", workersCreated: 0 });
  expect(result.validacionPrevia.message).toMatch(/excede maxSourceBytes/);
  expect(result.opcionesInvalidas).toMatchObject({ kind: "validation" });
  expect(result.opcionesInvalidas.message).toMatch(/entero positivo seguro/);

  expect(result.ejecucionCorrecta).toMatchObject({
    runId: "run-ok",
    languageId: "python",
    sourceId: "src-ok",
    adapterVersion: "1.0.0",
    languageProfileVersion: "traza-python-v1",
    status: "success",
    output: "6\n",
    outputTruncated: false,
    errorKind: null,
    errorLine: null,
    errorMessage: null,
    errorName: null,
    sequencesOk: true,
    eventIdsOk: true,
    firstEventId: "py1-evt-0",
    provenanceEngine: "observed",
    provenanceTruncated: false,
    sourceHashLength: 64,
  });
  expect(result.ejecucionCorrecta.eventCount).toBeGreaterThan(4);
  expect(result.ejecucionCorrecta.eventKinds).toContain("call");
  expect(result.ejecucionCorrecta.eventKinds).toContain("return");
  expect(result.ejecucionCorrecta.lastEventId).toBe(
    `py1-evt-${result.ejecucionCorrecta.eventCount - 1}`,
  );
  expect(result.ejecucionCorrecta.limitationsCount).toBeGreaterThan(0);
  expect(result.ejecucionCorrecta.limitationsCount).toBeLessThanOrEqual(50);
  expect(result.ejecucionCorrecta.limitationsText).toMatch(/sys\.settrace/);
  expect(result.ejecucionCorrecta.durationMs).toBeGreaterThanOrEqual(0);
  expect(result.ejecucionCorrecta.limitsApplied).toMatchObject({
    maxSourceBytes: 16_384,
    maxOutputBytes: 65_536,
    maxSnapshots: 2000,
    maxCalls: 200,
  });

  expect(result.errorPrograma).toMatchObject({
    runId: "run-error",
    status: "error",
    output: "",
    errorKind: "runtime",
    errorLine: 2,
    errorMessage: "ZeroDivisionError: division by zero",
    errorName: "ZeroDivisionError",
    eventCount: 4,
    sequencesOk: true,
    eventIdsOk: true,
    provenanceEngine: "observed",
  });
  expect(result.errorPrograma.eventKinds).toContain("exception");

  expect(result.errorSintaxis).toMatchObject({
    runId: "run-syntax",
    status: "error",
    output: "",
    errorKind: "syntax",
    errorLine: 2,
    errorName: "SyntaxError",
    eventCount: 0,
    provenanceEngine: "observed",
  });
  expect(result.errorSintaxis.errorMessage).toContain("SyntaxError");

  expect(result.lenguajeSinAdaptador.kind).toBe("run");
  expect(result.lenguajeSinAdaptador.message).toMatch(
    /No hay adaptador v2 registrado para el lenguaje "javascript"/,
  );

  expect(result.limitesSolicitados).toMatchObject({
    runId: "run-limits",
    status: "limit",
    output: "6",
    outputTruncated: true,
    errorKind: "resource",
    errorName: "TraceLimitError",
    eventCount: 2,
    sequencesOk: true,
    eventIdsOk: true,
    provenanceEngine: "observed",
    provenanceTruncated: true,
  });
  expect(result.limitesSolicitados.limitationsText).toMatch(/maxOutputBytes solicitado/);
  expect(result.limitesSolicitados.limitationsText).toMatch(/maxSnapshots solicitado/);
  expect(result.limitesSolicitados.limitsApplied).toMatchObject({
    maxSourceBytes: 16_384,
    maxOutputBytes: 1,
    maxSnapshots: 2,
  });

  expect(result.maxDurationMsDentroDelLimite.status).toBe("success");
  expect(result.maxDurationMsDentroDelLimite.limitsApplied.maxDurationMs).toBe(15_000);

  expect(result.concurrentes).toEqual([
    {
      runId: "run-concurrente-a",
      responseRunId: "run-concurrente-a",
      status: "success",
      errorKind: null,
    },
    {
      runId: "run-concurrente-b",
      responseRunId: "run-concurrente-b",
      status: "error",
      errorKind: "runtime",
    },
  ]);

  // Un solo Worker y una sola carga de Pyodide en todo el escenario básico.
  expect(result.workerCreations).toBe(1);
  expect(result.statusHistory).toEqual(["loading", "loading", "ready"]);
});

test("Worker v2 real: timeout, cancelación, reinicio y recuperación con Pyodide", async ({
  page,
}) => {
  const result = await runScenario<V2RecoverySummary>(page, "recuperacion");

  expect(result.inicial).toMatchObject({ status: "success", output: "inicial\n" });

  expect(result.timeout.kind).toBe("timeout");
  expect(result.timeout.message).toMatch(/maxDurationMs \(400 ms\)/);
  expect(result.timeout.workerCreationsAtTimeout).toBe(1);
  expect(result.recuperacionTrasTimeout).toMatchObject({
    status: "success",
    output: "recuperado\n",
    workerCreations: 2,
  });

  expect(result.cancelacion.kind).toBe("cancelled");
  expect(result.cancelacion.message).toMatch(/canceló/);
  expect(result.recuperacionTrasCancelar).toMatchObject({
    status: "success",
    output: "recuperado-2\n",
    workerCreations: 3,
  });

  expect(result.reinicio.kind).toBe("worker");
  expect(result.reinicio.message).toMatch(/reinició/);
  expect(result.recuperacionTrasReiniciar).toMatchObject({
    status: "success",
    output: "recuperado-3\n",
    workerCreations: 4,
  });
});
