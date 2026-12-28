/**
 * Caracterización del motor Python v1 real (Fase 1A).
 *
 * Ejecuta los programas de `tests/characterization/programs.json` con Pyodide
 * y `src/python/tracer.py` sin modificarlos. Por defecto escribe un resumen en
 * `docs/rediseno/fase-1/evidencia/caracterizacion-2026-12-18.json` y el crudo
 * completo en el directorio temporal si se pasa `--full=<ruta>`.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tracerPath = join(root, "src/python/tracer.py");
const programsPath = join(root, "tests/characterization/programs.json");
const defaultOut = join(root, "docs/rediseno/fase-1/evidencia/caracterizacion-2026-12-18.json");

const args = process.argv.slice(2);
const outArg = args.find((arg) => !arg.startsWith("--"));
const fullArg = args.find((arg) => arg.startsWith("--full="));
const baselineArg = args.find((arg) => arg.startsWith("--baseline="));
const outputPath = outArg ? resolve(outArg) : defaultOut;
const fullPath = fullArg ? resolve(fullArg.slice("--full=".length)) : null;
const baselinePath = baselineArg ? resolve(baselineArg.slice("--baseline=".length)) : null;

const tracerSource = readFileSync(tracerPath, "utf8");
const programs = JSON.parse(readFileSync(programsPath, "utf8"));

function sourceFor(program) {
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

function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function utf8Bytes(text) {
  return Buffer.byteLength(text, "utf8");
}

const pyodide = await loadPyodide({ indexURL: join(root, "node_modules/pyodide/") });
pyodide.runPython(tracerSource);

const results = {};
for (const program of programs) {
  const source = sourceFor(program);
  const runTraced = pyodide.globals.get("run_traced");
  const rawJson = runTraced(source);
  runTraced.destroy();
  const raw = JSON.parse(rawJson);
  results[program.id] = {
    id: program.id,
    category: program.category,
    purpose: program.purpose,
    sourceSha256: sha256(source),
    sourceBytes: utf8Bytes(source),
    source: program.generator ? `[generado: ${utf8Bytes(source)} bytes]` : source,
    raw,
  };
}

const summary = {
  generatedAt: new Date().toISOString(),
  tracerSha256: sha256(tracerSource),
  tracerPath: "src/python/tracer.py",
  note: "Resultados observados en una ejecución real; pythonMs no es determinista.",
  programs: {},
};

for (const entry of Object.values(results)) {
  const raw = entry.raw;
  const snapshots = Array.isArray(raw.snapshots) ? raw.snapshots : [];
  const eventCounts = {};
  for (const snapshot of snapshots) {
    eventCounts[snapshot.event] = (eventCounts[snapshot.event] ?? 0) + 1;
  }
  const allEvents = snapshots;
  const events = allEvents.length <= 24
    ? allEvents
    : [...allEvents.slice(0, 12), ...allEvents.slice(-8)];
  const conditions = snapshots
    .filter((s) => s.condition)
    .map((s) => ({ sequence: s.sequence, line: s.line, condition: s.condition }));
  summary.programs[entry.id] = {
    category: entry.category,
    purpose: entry.purpose,
    sourceSha256: entry.sourceSha256,
    sourceBytes: entry.sourceBytes,
    source: entry.source,
    output: raw.output,
    outputBytes: utf8Bytes(typeof raw.output === "string" ? raw.output : ""),
    error: raw.error ?? null,
    errorKind: raw.errorKind ?? null,
    errorLine: raw.errorLine ?? null,
    pythonMs: raw.pythonMs,
    snapshotCount: snapshots.length,
    eventCounts,
    conditions: conditions.length,
    conditionObservations: conditions,
    eventsShown: events.length,
    events,
  };
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`resumen: ${outputPath}`);
if (baselinePath) {
  const baseline = {
    tracerSha256: summary.tracerSha256,
    note: "Línea base determinista de caracterización; excluye pythonMs.",
    programs: {},
  };
  for (const entry of Object.values(results)) {
    const raw = entry.raw;
    const snapshots = Array.isArray(raw.snapshots) ? raw.snapshots : [];
    const eventCounts = {};
    for (const snapshot of snapshots) {
      eventCounts[snapshot.event] = (eventCounts[snapshot.event] ?? 0) + 1;
    }
    baseline.programs[entry.id] = {
      sourceSha256: entry.sourceSha256,
      output: raw.output,
      error: raw.error ?? null,
      errorKind: raw.errorKind ?? null,
      errorLine: raw.errorLine ?? null,
      snapshotCount: snapshots.length,
      eventCounts,
      snapshotsDigest: sha256(JSON.stringify(snapshots)),
    };
  }
  mkdirSync(dirname(baselinePath), { recursive: true });
  writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`línea base: ${baselinePath}`);
}
if (fullPath) {
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, `${JSON.stringify(results, null, 2)}\n`);
  console.log(`completo: ${fullPath}`);
}
for (const [id, program] of Object.entries(summary.programs)) {
  const error = program.error === null ? "ninguno" : `${program.error.slice(0, 120)}…`;
  console.log(
    `${id}: snapshots=${program.snapshotCount} outputBytes=${program.outputBytes} ` +
      `error=${error} errorKind=${program.errorKind ?? "-"} errorLine=${program.errorLine ?? "-"}`,
  );
}
