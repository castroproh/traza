/**
 * Captura final de evidencia visual y de comportamiento.
 *
 * Reutiliza exactamente el mismo arnés que la línea base para que las
 * capturas antes/después sean comparables. Escribe en
 * docs/rediseno/evidencia/final/ y no modifica src/.
 *
 * Uso: node scripts/audit-final.mjs
 */
process.env.TRAZA_EVIDENCE_DIR ||= "docs/rediseno/evidencia/final";
process.env.TRAZA_EVIDENCE_NAME ||= "final";

await import("./audit-baseline.mjs");
