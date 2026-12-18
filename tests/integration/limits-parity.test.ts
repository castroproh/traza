import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TRACE_LIMITS } from "../../src/domain/limits";
import { normalizeValue } from "../../src/domain/normalize";

const here = dirname(fileURLToPath(import.meta.url));
const tracer = readFileSync(join(here, "../../src/python/tracer.py"), "utf-8");

function pythonConstant(name: string): number {
  const match = new RegExp(`^${name}\\s*=\\s*([0-9_]+)\\s*$`, "m").exec(tracer);
  if (!match?.[1]) throw new Error(`No se encontró ${name} en tracer.py`);
  return Number(match[1].replaceAll("_", ""));
}

/**
 * La fuente de verdad sigue siendo `TRACE_LIMITS` en TypeScript. Esta prueba
 * detecta cualquier divergencia con las constantes que usa Python.
 */
describe("paridad de límites TS/Python", () => {
  it.each([
    ["maxSourceBytes", "MAX_SOURCE_BYTES"],
    ["maxOutputBytes", "MAX_OUTPUT_BYTES"],
    ["maxSnapshots", "MAX_SNAPSHOTS"],
    ["maxCallDepth", "MAX_CALL_DEPTH"],
    ["maxCalls", "MAX_CALLS"],
    ["maxValueDepth", "MAX_DEPTH"],
    ["maxItems", "MAX_ITEMS"],
    ["maxStringLength", "MAX_STR"],
  ] as const)("%s coincide con %s", (tsName, pythonName) => {
    expect(pythonConstant(pythonName)).toBe(TRACE_LIMITS[tsName]);
  });

  it("no conserva cifras de límites escritas a mano en los mensajes", () => {
    expect(tracer).not.toMatch(/limite de 64 KiB/);
    expect(tracer).not.toMatch(/limite de 16 KiB/);
  });

  it("la normalización TypeScript usa los mismos límites observables", () => {
    const long = normalizeValue("x".repeat(TRACE_LIMITS.maxStringLength + 50));
    expect(typeof long).toBe("string");
    expect(long).toHaveLength(TRACE_LIMITS.maxStringLength + 1);
    expect((long as string).endsWith("…")).toBe(true);

    const nested = normalizeValue([[[[1]]]]);
    expect(JSON.stringify(nested)).toContain("profundidad");
  });
});
