/**
 * Pruebas defensivas del ejecutor. Son controles benignos: no construyen
 * exploits reutilizables ni acceden a recursos externos. Su objetivo es
 * comprobar que las rutas conocidas de importación, apertura de archivos y
 * ejecución de procesos quedan bloqueadas durante el código del estudiante.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { parseEngineJson, type RawEngineResult } from "../../src/domain/parseTrace";

const here = dirname(fileURLToPath(import.meta.url));
const tracerSource = readFileSync(join(here, "../../src/python/tracer.py"), "utf-8");

interface PyRunner {
  runPython(code: string): unknown;
  globals: { get(name: string): ((source: string) => string) & { destroy(): void } };
}

let pyodide: PyRunner;

beforeAll(async () => {
  const { loadPyodide } = await import("pyodide");
  const indexURL = join(here, "../../node_modules/pyodide/");
  pyodide = (await loadPyodide({ indexURL })) as unknown as PyRunner;
  pyodide.runPython(tracerSource);
});

function run(source: string): RawEngineResult {
  const runTraced = pyodide.globals.get("run_traced");
  try {
    return parseEngineJson(runTraced(source));
  } finally {
    runTraced.destroy();
  }
}

function expectBlocked(source: string, pattern: RegExp): void {
  const result = run(source);
  expect(result.error).toMatch(pattern);
  expect(result.errorKind).toBe("runtime");
}

/**
 * Ruta de introspección disponible para cualquier objeto Python. Se usa solo
 * para comprobar que, incluso alcanzando `sys`, las capacidades peligrosas
 * siguen bloqueadas. No es una garantía de aislamiento.
 */
const reachSys = [
  "found = None",
  'for candidate in ().__class__.__base__.__subclasses__():',
  '    if candidate.__name__ == "catch_warnings":',
  "        found = candidate",
  'sys2 = found.__init__.__globals__["sys"]',
].join("\n");

describe("controles defensivos del ejecutor", () => {
  it("mantiene operativo print sin exponer el módulo builtins", () => {
    const result = run('print("Hola", 2)');
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("Hola 2\n");

    const introspection = run("print(print.__self__)");
    expect(introspection.error).toMatch(/AttributeError/);
  });

  it("no expone sys en el namespace del helper de condiciones", () => {
    const result = run(
      'print("sys" in __traza_cond__.__globals__, "builtins" in __traza_cond__.__globals__)',
    );
    expect(result.error).toBeUndefined();
    expect(result.output.trim()).toBe("False False");
  });

  it("bloquea la importación directa desde builtins", () => {
    expectBlocked(`${reachSys}\n${'sys2.modules["builtins"].__import__("os")'}`, /PermissionError/);
  });

  it("bloquea la importación a través de importlib", () => {
    expectBlocked(
      `${reachSys}\n${'sys2.modules["importlib"].import_module("os")'}`,
      /PermissionError/,
    );
  });

  it("bloquea la apertura de archivos", () => {
    expectBlocked(
      `${reachSys}\n${'sys2.modules["builtins"].open("/traza-security-test.txt", "w")'}`,
      /PermissionError/,
    );
  });

  it("bloquea la ejecución de procesos y el listado de directorios", () => {
    expectBlocked(`${reachSys}\n${'sys2.modules["os"].system("true")'}`, /PermissionError/);
    expectBlocked(`${reachSys}\n${'sys2.modules["os"].listdir("/")'}`, /PermissionError/);
  });

  it("bloquea la manipulación del trazador y del frame desde sys", () => {
    expectBlocked(`${reachSys}\n${"sys2.settrace(None)"}`, /PermissionError/);
    expectBlocked(`${reachSys}\n${"sys2._getframe(0)"}`, /PermissionError/);
  });

  it("bloquea acceso a compile y gc si ya existieran", () => {
    expectBlocked(`${reachSys}\n${'sys2.modules["builtins"].compile("1", "<x>", "eval")'}`, /PermissionError/);
    expectBlocked(
      `${reachSys}\n${'gc_mod = sys2.modules.get("gc")\nif gc_mod is not None:\n    gc_mod.get_objects()\nelse:\n    raise PermissionError("gc no disponible")'}`,
      /PermissionError/,
    );
  });

  it("bloquea el puente pyodide.code.run_js si se intenta alcanzar por sys.modules", () => {
    expectBlocked(
      `${reachSys}\n${'py_code = sys2.modules.get("pyodide.code")\nif py_code is not None:\n    py_code.run_js("1 + 1")\nelse:\n    raise PermissionError("pyodide.code no disponible")'}`,
      /PermissionError/,
    );
  });

  it("mantiene el límite de salida después de endurecer print", () => {
    const result = run('print("x" * 70000)');
    expect(result.errorKind).toBe("resource");
    expect(result.error).toMatch(/64 KiB/);
  });
});
