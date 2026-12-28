/**
 * Procedencia Fase 1A:
 * [HECHO] 34 programas ejecutados contra Pyodide y `src/python/tracer.py` reales.
 * [HECHO] La línea base determinista excluye `pythonMs` y fija snapshots por SHA-256.
 * [PROPUESTA] Caracterización previa al adaptador v1→v2; no modifica el motor v1.
 * [LÍMITE] Los casos límite documentan el comportamiento actual, no lo corrigen.
 * [NO VERIFICADO] Otros programas, versiones de Python o navegadores.
 */
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import baselineJson from "./baseline.json";
import { parseEngineJson } from "../../src/domain/parseTrace";
import { programSource, readPrograms, runRawJson, runRawTracer } from "./realTracer";

interface BaselineProgram {
  sourceSha256: string;
  output: string;
  error: string | null;
  errorKind: string | null;
  errorLine: number | null;
  snapshotCount: number;
  eventCounts: Record<string, number>;
  snapshotsDigest: string;
}

interface BaselineFile {
  tracerSha256: string;
  note: string;
  programs: Record<string, BaselineProgram>;
}

interface RawCondition {
  id: string;
  line: number;
  expression: string;
  result: boolean;
  hasElse: boolean;
  branch: string;
  branchLine?: number;
  notExecuted?: string;
}

interface RawSnapshot {
  sequence: number;
  line: number;
  event: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  condition?: RawCondition;
  iteration?: number;
  function?: string;
  depth?: number;
  callId?: number;
  scope?: string;
  callType?: string;
  returnValue?: unknown;
  globals?: Record<string, unknown>;
  detail?: string;
}

const baseline = baselineJson as unknown as BaselineFile;
const programs = readPrograms();
const byId = new Map(programs.map((program) => [program.id, program]));

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function snapshots(raw: Awaited<ReturnType<typeof runRawTracer>>): RawSnapshot[] {
  return raw.snapshots as unknown as RawSnapshot[];
}

function sourceOf(id: string): string {
  const program = byId.get(id);
  if (!program) throw new Error(`Programa desconocido: ${id}`);
  return programSource(program);
}

async function rawOf(id: string) {
  return runRawTracer(sourceOf(id));
}

describe("caracterización del motor Python v1 real", () => {
  it("coincide con la línea base determinista de los 34 programas", async () => {
    expect(baseline.tracerSha256).toHaveLength(64);
    for (const program of programs) {
      const expected = baseline.programs[program.id];
      expect(expected, `Falta ${program.id} en la línea base`).toBeDefined();
      const source = programSource(program);
      const raw = await runRawTracer(source);
      const actual = {
        sourceSha256: sha256(source),
        output: raw.output,
        error: raw.error ?? null,
        errorKind: raw.errorKind ?? null,
        errorLine: raw.errorLine ?? null,
        snapshotCount: raw.snapshots.length,
        eventCounts: raw.snapshots.reduce<Record<string, number>>((counts, snapshot) => {
          const event = String(snapshot["event"]);
          counts[event] = (counts[event] ?? 0) + 1;
          return counts;
        }, {}),
        snapshotsDigest: sha256(JSON.stringify(raw.snapshots)),
      };
      expect(actual, program.id).toEqual(expected);
    }
  });

  it("es determinista al repetir la misma fuente", async () => {
    const source = sourceOf("asignacion_secuencia");
    const first = await runRawTracer(source);
    const second = await runRawTracer(source);
    expect(second.output).toBe(first.output);
    expect(second.error).toBe(first.error);
    expect(second.errorKind).toBe(first.errorKind);
    expect(second.snapshots).toEqual(first.snapshots);
  });

  it("el parser v1 acepta todos los programas salvo iteration 0", async () => {
    const rejected: string[] = [];
    for (const program of programs) {
      const source = programSource(program);
      try {
        parseEngineJson(await runRawJson(source));
      } catch (error) {
        rejected.push(`${program.id}: ${(error as Error).message}`);
      }
    }
    expect(rejected).toEqual([
      "funcion_definida_en_bucle: Evento 8: iteración inválida.",
    ]);
    const raw = await rawOf("funcion_definida_en_bucle");
    expect(snapshots(raw)[8]).toMatchObject({ event: "line", function: "f", iteration: 0 });
  });

  it("asigna, conserva before/after y devuelve la salida real", async () => {
    const raw = await rawOf("asignacion_secuencia");
    expect(raw.output).toBe("6\n");
    expect(raw.error).toBeNull();
    expect(snapshots(raw).map((s) => [s.sequence, s.line, s.event])).toEqual([
      [0, 0, "call"],
      [1, 1, "line"],
      [2, 2, "line"],
      [3, 3, "line"],
      [4, 4, "line"],
      [5, 4, "return"],
    ]);
    expect(snapshots(raw).map((s) => s.after)).toEqual([
      undefined,
      { a: 1 },
      { a: 1, b: 3 },
      { a: 6, b: 3 },
      { a: 6, b: 3 },
      undefined,
    ]);
  });

  it("observa condiciones if/elif con rama, línea y rama no ejecutada", async () => {
    const raw = await rawOf("if_elif_else");
    const conditions = snapshots(raw).filter((s) => s.condition).map((s) => s.condition!);
    expect(conditions).toHaveLength(2);
    expect(conditions[0]).toMatchObject({
      id: "cond-1-L2",
      expression: "puntos >= 10",
      result: false,
      hasElse: true,
      branch: "elif",
      branchLine: 4,
      notExecuted: "then",
    });
    expect(conditions[1]).toMatchObject({
      id: "cond-2-L4",
      expression: "puntos >= 5",
      result: true,
      hasElse: true,
      branch: "then",
      branchLine: 5,
      notExecuted: "else",
    });
    expect(snapshots(raw).map((s) => s.line)).toEqual([0, 1, 2, 4, 5, 8, 8]);
  });

  it("marca branch none cuando la línea siguiente no permite determinarla", async () => {
    const raw = await rawOf("condicion_sin_rama_determinable");
    expect(snapshots(raw).find((s) => s.condition)?.condition).toMatchObject({
      result: true,
      branch: "none",
      hasElse: false,
    });
  });

  it("un pass produce un evento line y permite determinar la rama", async () => {
    const raw = await rawOf("pass_en_rama");
    expect(snapshots(raw).find((s) => s.condition)?.condition).toMatchObject({
      result: true,
      branch: "then",
      branchLine: 3,
    });
    expect(snapshots(raw).filter((s) => s.line === 3)).toHaveLength(1);
  });

  it("cuenta iteraciones de while y conserva la comprobación de salida", async () => {
    const raw = await rawOf("while_loop");
    const header = snapshots(raw).filter((s) => s.line === 3);
    expect(header.map((s) => s.iteration)).toEqual([1, 2, 3, undefined]);
    const body = snapshots(raw).filter((s) => s.line === 4);
    expect(body.map((s) => s.iteration)).toEqual([1, 2, 3]);
  });

  it("el contador de iteración es acumulado por bucle y llamada, no por padre", async () => {
    const raw = await rawOf("bucles_anidados");
    const outer = snapshots(raw).filter((s) => s.line === 2);
    const inner = snapshots(raw).filter((s) => s.line === 3);
    expect(outer.map((s) => s.iteration)).toEqual([1, 2, undefined]);
    expect(inner.map((s) => s.iteration)).toEqual([1, 2, undefined, 4, 5, undefined]);
  });

  it("break y continue conservan condiciones y ramas observadas", async () => {
    const raw = await rawOf("break_continue");
    const conditions = snapshots(raw).filter((s) => s.condition);
    const continueCondition = conditions.find((s) => s.condition?.line === 3 && s.condition.result);
    const breakCondition = conditions.find((s) => s.condition?.line === 5 && s.condition.result);
    expect(continueCondition?.condition).toMatchObject({ branch: "then", branchLine: 4 });
    expect(breakCondition?.condition).toMatchObject({ branch: "then", branchLine: 6 });
    expect(raw.output).toBe("8\n");
  });

  it("registra llamadas, profundidad, callId, globals y returnValue", async () => {
    const raw = await rawOf("llamadas_anidadas");
    const calls = snapshots(raw).filter((s) => s.event === "call");
    expect(calls.map((s) => [s.function, s.depth, s.callId, s.callType])).toEqual([
      ["<module>", 0, 1, "program"],
      ["exterior", 1, 2, "function"],
      ["interior", 2, 3, "function"],
    ]);
    expect(calls[1]?.globals).toMatchObject({ exterior: { unsupported: "function" } });
    const returns = snapshots(raw).filter((s) => s.event === "return");
    expect(returns.map((s) => [s.function, s.returnValue])).toEqual([
      ["interior", 4],
      ["exterior", 8],
      ["<module>", undefined],
    ]);
  });

  it("observa recursión con llamadas y retornos en orden", async () => {
    const raw = await rawOf("recursion");
    const calls = snapshots(raw).filter((s) => s.event === "call" && s.function === "factorial");
    expect(calls.map((s) => [s.depth, s.callId, s.before?.["n"]])).toEqual([
      [1, 2, 4],
      [2, 3, 3],
      [3, 4, 2],
      [4, 5, 1],
    ]);
    const returns = snapshots(raw).filter((s) => s.event === "return" && s.function === "factorial");
    expect(returns.map((s) => [s.depth, s.callId, s.returnValue])).toEqual([
      [4, 5, 1],
      [3, 4, 2],
      [2, 3, 6],
      [1, 2, 24],
    ]);
    expect(raw.output).toBe("24\n");
  });

  it("clasifica error de sintaxis sin snapshots", async () => {
    const raw = await rawOf("error_sintaxis");
    expect(raw).toMatchObject({
      output: "",
      error: "SyntaxError: invalid syntax (linea 2)",
      errorKind: "syntax",
      errorLine: 2,
    });
    expect(raw.snapshots).toHaveLength(0);
  });

  it("registra la excepción no capturada como último evento", async () => {
    const raw = await rawOf("error_no_capturado");
    expect(raw).toMatchObject({ error: "ZeroDivisionError: division by zero", errorKind: "runtime", errorLine: 2 });
    const last = snapshots(raw).at(-1)!;
    expect(last).toMatchObject({ event: "exception", line: 2, detail: "ZeroDivisionError: division by zero" });
    expect(last.after).toBeUndefined();
  });

  it("una excepción capturada deja evento exception y la ejecución continúa", async () => {
    const raw = await rawOf("excepcion_capturada");
    expect(raw.error).toBeNull();
    expect(raw.output).toBe("-1\n");
    const events = snapshots(raw);
    expect(events[3]).toMatchObject({ event: "exception", line: 2 });
    expect(events[5]).toMatchObject({ line: 4, after: { x: -1 } });
    expect(events.at(-1)?.event).toBe("return");
  });

  it("las clases de excepción no están disponibles en los builtins seguros", async () => {
    const raw = await rawOf("excepcion_nombre_no_disponible");
    expect(raw).toMatchObject({
      error: "NameError: name 'ZeroDivisionError' is not defined",
      errorKind: "runtime",
      errorLine: 3,
    });
  });

  it("la importación se rechaza antes de ejecutar el módulo", async () => {
    const raw = await rawOf("import_bloqueado");
    expect(raw).toMatchObject({
      error: "ImportError: __import__ not found",
      errorKind: "runtime",
      errorLine: 1,
    });
    expect(raw.snapshots).toHaveLength(3);
  });

  it("los límites de profundidad, llamadas y eventos son errores resource", async () => {
    const depth = await rawOf("limite_profundidad");
    expect(depth.error).toMatch(/profundidad maxima de llamadas \(8\)/);
    expect(depth.errorKind).toBe("resource");
    expect(depth.errorLine).toBeUndefined();
    expect(depth.snapshots.length).toBe(27);

    const calls = await rawOf("limite_llamadas");
    expect(calls.error).toMatch(/limite de llamadas \(200\)/);
    expect(calls.errorKind).toBe("resource");
    expect(calls.snapshots.length).toBe(1004);

    const events = await rawOf("limite_eventos");
    expect(events.error).toMatch(/limite de pasos registrados/);
    expect(events.errorKind).toBe("resource");
    expect(events.snapshots.length).toBe(2000);
  });

  it("los límites de fuente y salida se rechazan sin ejecución completa", async () => {
    const source = await rawOf("limite_fuente");
    expect(source).toMatchObject({
      output: "",
      error: "TraceLimitError: El codigo supera el limite de 16 KiB",
      errorKind: "resource",
    });
    expect(source.snapshots).toHaveLength(0);

    const output = await rawOf("limite_salida");
    expect(output).toMatchObject({
      output: "",
      error: "TraceLimitError: La salida supero el limite de 64 KiB",
      errorKind: "resource",
    });
    expect(output.snapshots).toHaveLength(3);
    expect(snapshots(output).at(-1)?.detail).toBe("OutputLimitError: La salida supero el limite de 64 KiB");
  });

  it("normaliza cadenas, profundidad y número de elementos", async () => {
    const raw = await rawOf("valores_truncados");
    const after = snapshots(raw)[3]!.after!;
    const texto = after["texto"] as string;
    expect(texto).toHaveLength(201);
    expect(texto.endsWith("…")).toBe(true);
    expect(after["anidado"]).toEqual([[[{ unsupported: "profundidad maxima" }]]]);
    expect(after["muchos"]).toHaveLength(50);
  });

  it("conserva mutaciones de listas y nombres prohibidos como claves v1", async () => {
    const mutations = await rawOf("mutacion_lista");
    expect(snapshots(mutations)[2]?.after).toEqual({ valores: [1, 2, 3, 4] });
    expect(snapshots(mutations)[3]?.after).toEqual({ valores: [9, 2, 3, 4] });

    const names = await rawOf("nombres_prohibidos");
    expect(Object.keys(snapshots(names)[3]!.before!)).toEqual(["constructor", "prototype"]);
    expect(names.output).toBe("3\n");
  });

  it("expone los casos que superan los límites del contrato v2", async () => {
    const many = await rawOf("muchas_variables");
    const maxKeys = Math.max(
      ...snapshots(many).map((s) => Object.keys(s.before ?? {}).length),
      ...snapshots(many).map((s) => Object.keys(s.after ?? {}).length),
    );
    expect(maxKeys).toBe(60);

    const identifier = await rawOf("identificador_largo");
    expect(Object.keys(snapshots(identifier)[1]!.after!)[0]).toHaveLength(250);

    const longError = await rawOf("error_mensaje_largo");
    expect(longError.errorKind).toBe("runtime");
    expect((longError.error ?? "").length).toBeGreaterThan(2000);

    const longCondition = await rawOf("condicion_larga");
    expect(snapshots(longCondition).find((s) => s.condition)?.condition?.expression.length).toBeGreaterThan(500);
  });
});
