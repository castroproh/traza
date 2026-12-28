/**
 * Procedencia Fase 1A:
 * [HECHO] Carga Pyodide real y ejecuta `src/python/tracer.py` sin modificarlo.
 * [PROPUESTA] Utilidades compartidas por caracterización y adaptador aislado.
 * [LÍMITE] Solo entorno Node de pruebas; no sustituye al Worker ni a la UI.
 * [NO VERIFICADO] Comportamiento en navegador para estos programas concretos.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";
import type { RawEngineResult } from "../../src/domain/parseTrace";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");

export interface CharacterizationProgram {
  id: string;
  category: string;
  purpose: string;
  source?: string;
  generator?: string;
}

export interface RawTracerResult {
  output: string;
  snapshots: Array<Record<string, unknown>>;
  error?: string | null;
  errorKind?: string | null;
  errorLine?: number | null;
  pythonMs?: number;
}

interface PyodideLike {
  runPython(code: string): unknown;
  globals: { get(name: string): unknown };
}

let tracerSourceCache: string | null = null;
let pyodidePromise: Promise<PyodideLike> | null = null;

export function getTracerSource(): string {
  if (tracerSourceCache === null) {
    tracerSourceCache = readFileSync(join(root, "src/python/tracer.py"), "utf8");
  }
  return tracerSourceCache;
}

export function readPrograms(): CharacterizationProgram[] {
  const raw = readFileSync(join(here, "programs.json"), "utf8");
  return JSON.parse(raw) as CharacterizationProgram[];
}

export function programSource(program: CharacterizationProgram): string {
  if (program.generator === "source_limit") {
    const line = "x = 1\n";
    return line.repeat(Math.ceil(17_000 / line.length));
  }
  if (program.generator === "long_condition") {
    return `if ${"1 == 1 and ".repeat(50)}True:\n    print("ok")`;
  }
  if (program.generator === "long_identifier") {
    const name = "a".repeat(250);
    return `${name} = 1\nprint(${name})\n`;
  }
  if (program.generator === "long_error") {
    return `{}["${"z".repeat(2200)}"]`;
  }
  if (program.generator === "many_variables") {
    const lines = Array.from({ length: 60 }, (_value, index) => `v${index} = ${index}`);
    return `${lines.join("\n")}\nprint(v0)\n`;
  }
  if (typeof program.source !== "string") {
    throw new Error(`Programa sin fuente: ${program.id}`);
  }
  return program.source;
}

async function getPyodide(): Promise<PyodideLike> {
  if (pyodidePromise === null) {
    pyodidePromise = (async () => {
      const pyodide = (await loadPyodide({
        indexURL: join(root, "node_modules/pyodide/"),
      })) as unknown as PyodideLike;
      pyodide.runPython(getTracerSource());
      return pyodide;
    })();
  }
  return pyodidePromise;
}

export async function runRawTracer(source: string): Promise<RawTracerResult> {
  const pyodide = await getPyodide();
  const runTraced = pyodide.globals.get("run_traced") as
    | (((code: string) => string) & { destroy(): void })
    | undefined;
  if (typeof runTraced !== "function") {
    throw new Error("run_traced no está disponible en el motor real.");
  }
  try {
    const json = runTraced(source);
    return JSON.parse(json) as RawTracerResult;
  } finally {
    runTraced.destroy();
  }
}

export async function runRawJson(source: string): Promise<string> {
  const pyodide = await getPyodide();
  const runTraced = pyodide.globals.get("run_traced") as
    | (((code: string) => string) & { destroy(): void })
    | undefined;
  if (typeof runTraced !== "function") {
    throw new Error("run_traced no está disponible en el motor real.");
  }
  try {
    return runTraced(source);
  } finally {
    runTraced.destroy();
  }
}

export async function runRealEngine(source: string): Promise<RawEngineResult> {
  const raw = await runRawJson(source);
  const { parseEngineJson } = await import("../../src/domain/parseTrace");
  return parseEngineJson(raw);
}
