import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const outputPath = resolve(root, "SHA256SUMS.current.txt");
const excluded = new Set(["SHA256SUMS.txt", "SHA256SUMS.current.txt"]);
const paths = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { cwd: root },
)
  .toString("utf8")
  .split("\0")
  .filter((path) => path && !excluded.has(path) && existsSync(resolve(root, path)))
  .filter((path) => statSync(resolve(root, path)).isFile())
  .sort();

const rows = paths.map((path) => {
  const bytes = readFileSync(resolve(root, path));
  const hash = createHash("sha256").update(bytes).digest("hex");
  return `${hash}  ./${path}`;
});
const rendered = `${rows.join("\n")}\n`;

if (process.argv.includes("--check")) {
  let current;
  try {
    current = readFileSync(outputPath, "utf8");
  } catch {
    console.error("No se encontró SHA256SUMS.current.txt; genéralo con npm run checksums:write.");
    process.exitCode = 1;
  }
  if (current !== undefined && current !== rendered) {
    console.error("Los hashes del árbol actual no coinciden con SHA256SUMS.current.txt.");
    process.exitCode = 1;
  }
  if (process.exitCode !== 1) console.log(`${rows.length} archivos verificados; manifiesto vigente sin cambios.`);
} else {
  writeFileSync(outputPath, rendered);
  console.log(`Manifiesto vigente generado: ${rows.length} archivos.`);
}
