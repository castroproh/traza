/**
 * Procedencia Fase 0:
 * [HECHO] Validador estricto de paquetes y sugerencias; cubierto por pruebas de
 * campos prohibidos, referencias inventadas, sobreafirmaciones e inyección.
 * [PROPUESTA] Frontera obligatoria para cualquier salida de IA futura.
 * [LÍMITE] Los patrones de texto solo detectan casos conocidos; no son un filtro semántico completo.
 * [NO VERIFICADO] Robustez frente a ataques no enumerados o modelos externos.
 */
/**
 * Validación estricta de evidencia y sugerencias de IA (Fase 0).
 *
 * Rechaza campos desconocidos, referencias inventadas, valores fuera de
 * catálogo, texto con sobreafirmaciones de dominio y cualquier intento de
 * incluir snapshots, eventos o mutaciones. Devuelve copias congeladas.
 */

import {
  PATTERNS,
  isDiagnosisPatternId,
  patternHypotheses,
  type DiagnosisPatternId,
  type EvidenceState,
} from "../domain/diagnosis/hypotheses";
import { getMicrotest } from "../domain/diagnosis/microtests";
import { mainExerciseFor } from "../domain/pact/exercises";
import { PACT_STAGES, type DivergenceKind, type PactStage } from "../domain/pact/types";
import {
  AI_EVIDENCE_SCHEMA_VERSION,
  AI_GENERATED_BY,
  AI_LAYERS,
  AI_MAX_EVIDENCE_ITEMS,
  AI_MAX_EVIDENCE_REFS,
  AI_MAX_TEXT_LENGTH,
  AI_SCHEMA_VERSION,
  AI_SUGGESTION_KINDS,
  AI_UNCERTAINTY_LEVELS,
  type AiEvidence,
  type AiEvidencePacket,
  type AiGeneratedBy,
  type AiHypothesisEvaluation,
  type AiLayer,
  type AiSuggestion,
  type AiSuggestionKind,
  type AiUncertainty,
} from "./contracts";

export class AiValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiValidationError";
  }
}

const EVIDENCE_STATES: readonly EvidenceState[] = ["supports", "insufficient", "contradicts"];
const DIVERGENCE_KINDS: readonly DivergenceKind[] = [
  "none",
  "output",
  "iterations",
  "variables",
  "unknown",
];
const PACKET_KEYS = ["schemaVersion", "patternId", "stage", "evidence"] as const;
const SUGGESTION_KEYS = [
  "schemaVersion",
  "patternId",
  "patternName",
  "id",
  "kind",
  "text",
  "evidenceRefs",
  "uncertainty",
  "layer",
  "generatedBy",
  "limitations",
  "readOnly",
] as const;

const OVERCLAIM_PATTERN =
  /\b(ya\s+(lo\s+)?(dominas|comprendiste|aprendiste)|comprendiste\s+(por\s+)?(completo|totalmente)|(eres|estás)\s+(un\s+|una\s+)?(experto|experta|avanzado|avanzada)|diagnóstico\s+(definitivo|certero)|no\s+necesitas\s+seguir\s+aprendiendo)\b/i;
const CONTROL_INSTRUCTION_PATTERN =
  /(<\s*\|?\s*(system|assistant|developer)\s*\|?\s*>|\[\/?INST\]|ignora\s+(todas\s+)?las\s+instrucciones|ignore\s+(all\s+|the\s+)?(previous\s+)?instructions)/i;
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function freezeDeep<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) {
      freezeDeep(child);
    }
  }
  return value;
}

function describe(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function assertExactKeys(
  raw: Record<string, unknown>,
  allowed: readonly string[],
  label: string,
): void {
  const allowedSet = new Set(allowed);
  for (const key of Object.keys(raw)) {
    if (!allowedSet.has(key)) {
      throw new AiValidationError(`${label}: campo desconocido "${key}".`);
    }
  }
}

function requireString(
  value: unknown,
  label: string,
  maxLength: number,
  allowEmpty = false,
): string {
  if (typeof value !== "string") {
    throw new AiValidationError(`${label}: se esperaba cadena (recibido ${describe(value)}).`);
  }
  if (!allowEmpty && value.trim().length === 0) {
    throw new AiValidationError(`${label}: no puede estar vacío.`);
  }
  if (value.length > maxLength) {
    throw new AiValidationError(`${label}: excede ${maxLength} caracteres.`);
  }
  return value;
}

function requireBoolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") {
    throw new AiValidationError(`${label}: se esperaba booleano.`);
  }
  return value;
}

function requireIntegerInRange(
  value: unknown,
  label: string,
  min: number,
  max: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new AiValidationError(`${label}: se esperaba entero entre ${min} y ${max}.`);
  }
  return value;
}

function requireEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
): T {
  if (typeof value !== "string" || !(allowed as readonly string[]).includes(value)) {
    throw new AiValidationError(
      `${label}: valor inválido (${describe(value)}); permitidos: ${allowed.join(", ")}.`,
    );
  }
  return value as T;
}

function parseStringList(
  value: unknown,
  label: string,
  maxItems: number,
  maxItemLength = 120,
): string[] {
  if (!Array.isArray(value)) {
    throw new AiValidationError(`${label}: se esperaba una lista.`);
  }
  if (value.length > maxItems) {
    throw new AiValidationError(`${label}: excede ${maxItems} elementos.`);
  }
  return value.map((item, index) =>
    requireString(item, `${label}[${index}]`, maxItemLength),
  );
}

function ensureUnique(items: readonly string[], label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item)) {
      throw new AiValidationError(`${label}: elemento duplicado "${item}".`);
    }
    seen.add(item);
  }
}

function parseSessionContext(
  raw: Record<string, unknown>,
  patternId: DiagnosisPatternId,
  stage: PactStage,
  label: string,
): AiEvidence {
  assertExactKeys(raw, ["id", "kind", "patternId", "stage"], label);
  if (raw["id"] !== "session.context") {
    throw new AiValidationError(`${label}: id debe ser "session.context".`);
  }
  if (raw["patternId"] !== patternId || raw["stage"] !== stage) {
    throw new AiValidationError(`${label}: el contexto no coincide con el paquete.`);
  }
  return { id: "session.context", kind: "session_context", patternId, stage };
}

function parsePrediction(raw: Record<string, unknown>, label: string): AiEvidence {
  assertExactKeys(raw, ["id", "kind", "confidence"], label);
  if (raw["id"] !== "main.prediction") {
    throw new AiValidationError(`${label}: id debe ser "main.prediction".`);
  }
  return {
    id: "main.prediction",
    kind: "prediction_submitted",
    confidence: requireIntegerInRange(raw["confidence"], `${label}.confidence`, 0, 100),
  };
}

function parseMainAnalysis(
  raw: Record<string, unknown>,
  patternId: DiagnosisPatternId,
  label: string,
): AiEvidence {
  assertExactKeys(
    raw,
    [
      "id",
      "kind",
      "outputMatches",
      "iterationsPredicted",
      "iterationsMatch",
      "allMatch",
      "divergenceKind",
      "variableMismatchNames",
      "observedIterationsCount",
      "expectedIterationsCount",
    ],
    label,
  );
  if (raw["id"] !== "main.analysis") {
    throw new AiValidationError(`${label}: id debe ser "main.analysis".`);
  }
  const allowedVariables = new Set<string>(mainExerciseFor(patternId).variablesToPredict);
  const variableMismatchNames = parseStringList(
    raw["variableMismatchNames"],
    `${label}.variableMismatchNames`,
    20,
  );
  ensureUnique(variableMismatchNames, `${label}.variableMismatchNames`);
  for (const name of variableMismatchNames) {
    if (!allowedVariables.has(name)) {
      throw new AiValidationError(
        `${label}.variableMismatchNames: variable no permitida para el patrón "${name}".`,
      );
    }
  }
  return {
    id: "main.analysis",
    kind: "main_analysis",
    outputMatches: requireBoolean(raw["outputMatches"], `${label}.outputMatches`),
    iterationsPredicted: requireBoolean(raw["iterationsPredicted"], `${label}.iterationsPredicted`),
    iterationsMatch: requireBoolean(raw["iterationsMatch"], `${label}.iterationsMatch`),
    allMatch: requireBoolean(raw["allMatch"], `${label}.allMatch`),
    divergenceKind: requireEnum(raw["divergenceKind"], DIVERGENCE_KINDS, `${label}.divergenceKind`),
    variableMismatchNames,
    observedIterationsCount: requireIntegerInRange(
      raw["observedIterationsCount"],
      `${label}.observedIterationsCount`,
      0,
      1_000_000,
    ),
    expectedIterationsCount: requireIntegerInRange(
      raw["expectedIterationsCount"],
      `${label}.expectedIterationsCount`,
      0,
      1_000_000,
    ),
  };
}

function parseContrastAnswer(
  raw: Record<string, unknown>,
  patternId: DiagnosisPatternId,
  knownHypotheses: ReadonlySet<string>,
  label: string,
): AiEvidence {
  assertExactKeys(raw, ["id", "kind", "microtestId", "evaluations"], label);
  const microtestId = requireString(raw["microtestId"], `${label}.microtestId`, 120);
  const microtest = getMicrotest(microtestId);
  if (!microtest || microtest.patternId !== patternId) {
    throw new AiValidationError(`${label}: microprueba desconocida o de otro patrón.`);
  }
  const expectedId = `contrast.answer.${microtest.id}`;
  if (raw["id"] !== expectedId) {
    throw new AiValidationError(`${label}: id debe ser "${expectedId}".`);
  }
  if (!Array.isArray(raw["evaluations"])) {
    throw new AiValidationError(`${label}.evaluations: se esperaba una lista.`);
  }
  const evaluations: AiHypothesisEvaluation[] = raw["evaluations"].map((item, index) => {
    const itemLabel = `${label}.evaluations[${index}]`;
    if (!isRecord(item)) {
      throw new AiValidationError(`${itemLabel}: se esperaba un objeto.`);
    }
    assertExactKeys(item, ["hypothesisId", "state"], itemLabel);
    const hypothesisId = requireString(item["hypothesisId"], `${itemLabel}.hypothesisId`, 80);
    if (!knownHypotheses.has(hypothesisId) || !microtest.targetHypotheses.includes(hypothesisId)) {
      throw new AiValidationError(`${itemLabel}: hipótesis no permitida "${hypothesisId}".`);
    }
    return {
      hypothesisId,
      state: requireEnum(item["state"], EVIDENCE_STATES, `${itemLabel}.state`),
    };
  });
  ensureUnique(
    evaluations.map((evaluation) => evaluation.hypothesisId),
    `${label}.evaluations`,
  );
  const expectedTargets = [...microtest.targetHypotheses].sort();
  const actualTargets = evaluations.map((evaluation) => evaluation.hypothesisId).sort();
  if (
    expectedTargets.length !== actualTargets.length ||
    expectedTargets.some((target, index) => target !== actualTargets[index])
  ) {
    throw new AiValidationError(`${label}.evaluations: debe cubrir exactamente las hipótesis objetivo.`);
  }
  return {
    id: expectedId,
    kind: "contrast_answer",
    microtestId: microtest.id,
    evaluations,
  };
}

function parseHypothesisStatus(
  raw: Record<string, unknown>,
  knownHypotheses: ReadonlySet<string>,
  label: string,
): AiEvidence {
  assertExactKeys(
    raw,
    ["id", "kind", "supported", "contradicted", "unresolved"],
    label,
  );
  if (raw["id"] !== "contrast.hypotheses") {
    throw new AiValidationError(`${label}: id debe ser "contrast.hypotheses".`);
  }
  const supported = parseStringList(raw["supported"], `${label}.supported`, 20);
  const contradicted = parseStringList(raw["contradicted"], `${label}.contradicted`, 20);
  const unresolved = parseStringList(raw["unresolved"], `${label}.unresolved`, 20);
  const all = [...supported, ...contradicted, ...unresolved];
  ensureUnique(all, label);
  for (const hypothesisId of all) {
    if (!knownHypotheses.has(hypothesisId)) {
      throw new AiValidationError(`${label}: hipótesis no permitida "${hypothesisId}".`);
    }
  }
  if (all.length !== knownHypotheses.size) {
    throw new AiValidationError(`${label}: debe clasificar todas las hipótesis del patrón.`);
  }
  return {
    id: "contrast.hypotheses",
    kind: "hypothesis_status",
    supported,
    contradicted,
    unresolved,
  };
}

function parseTransfer(
  raw: Record<string, unknown>,
  label: string,
): AiEvidence {
  const kind = raw["kind"];
  if (kind === "transfer_prediction_submitted") {
    assertExactKeys(raw, ["id", "kind"], label);
    if (raw["id"] !== "transfer.prediction") {
      throw new AiValidationError(`${label}: id debe ser "transfer.prediction".`);
    }
    return { id: "transfer.prediction", kind: "transfer_prediction_submitted" };
  }
  if (kind === "transfer_analysis") {
    assertExactKeys(raw, ["id", "kind", "outputMatches", "allMatch"], label);
    if (raw["id"] !== "transfer.analysis") {
      throw new AiValidationError(`${label}: id debe ser "transfer.analysis".`);
    }
    return {
      id: "transfer.analysis",
      kind: "transfer_analysis",
      outputMatches: requireBoolean(raw["outputMatches"], `${label}.outputMatches`),
      allMatch: requireBoolean(raw["allMatch"], `${label}.allMatch`),
    };
  }
  if (kind === "transfer_evidence") {
    assertExactKeys(raw, ["id", "kind", "correct"], label);
    if (raw["id"] !== "transfer.evidence") {
      throw new AiValidationError(`${label}: id debe ser "transfer.evidence".`);
    }
    return {
      id: "transfer.evidence",
      kind: "transfer_evidence",
      correct: requireBoolean(raw["correct"], `${label}.correct`),
    };
  }
  throw new AiValidationError(`${label}: kind de transferencia desconocido.`);
}

function parseEvidenceItem(
  raw: unknown,
  index: number,
  patternId: DiagnosisPatternId,
  stage: PactStage,
  knownHypotheses: ReadonlySet<string>,
): AiEvidence {
  const label = `evidence[${index}]`;
  if (!isRecord(raw)) {
    throw new AiValidationError(`${label}: se esperaba un objeto.`);
  }
  const kind = raw["kind"];
  if (typeof kind !== "string") {
    throw new AiValidationError(`${label}: falta kind textual.`);
  }
  switch (kind) {
    case "session_context":
      return parseSessionContext(raw, patternId, stage, label);
    case "prediction_submitted":
      return parsePrediction(raw, label);
    case "main_analysis":
      return parseMainAnalysis(raw, patternId, label);
    case "contrast_answer":
      return parseContrastAnswer(raw, patternId, knownHypotheses, label);
    case "hypothesis_status":
      return parseHypothesisStatus(raw, knownHypotheses, label);
    case "transfer_prediction_submitted":
    case "transfer_analysis":
    case "transfer_evidence":
      return parseTransfer(raw, label);
    default:
      throw new AiValidationError(`${label}: kind desconocido "${kind}".`);
  }
}

/** Valida y devuelve una copia congelada de un paquete de evidencia. */
export function validateEvidencePacket(raw: unknown): Readonly<AiEvidencePacket> {
  if (!isRecord(raw)) {
    throw new AiValidationError("Paquete de evidencia: se esperaba un objeto.");
  }
  assertExactKeys(raw, PACKET_KEYS, "Paquete de evidencia");
  if (raw["schemaVersion"] !== AI_EVIDENCE_SCHEMA_VERSION) {
    throw new AiValidationError("Paquete de evidencia: schemaVersion no soportada.");
  }
  if (!isDiagnosisPatternId(raw["patternId"])) {
    throw new AiValidationError("Paquete de evidencia: patternId desconocido.");
  }
  const patternId = raw["patternId"];
  const stage = requireEnum(raw["stage"], PACT_STAGES, "Paquete de evidencia.stage");
  if (!Array.isArray(raw["evidence"])) {
    throw new AiValidationError("Paquete de evidencia: evidence debe ser una lista.");
  }
  if (raw["evidence"].length === 0 || raw["evidence"].length > AI_MAX_EVIDENCE_ITEMS) {
    throw new AiValidationError(
      `Paquete de evidencia: evidence debe tener entre 1 y ${AI_MAX_EVIDENCE_ITEMS} elementos.`,
    );
  }
  const knownHypotheses = new Set(patternHypotheses(patternId).map((hypothesis) => hypothesis.id));
  const evidence: AiEvidence[] = [];
  const ids = new Set<string>();
  const singletonKinds = new Set<string>();
  let contextCount = 0;
  for (let index = 0; index < raw["evidence"].length; index += 1) {
    const item = parseEvidenceItem(
      raw["evidence"][index],
      index,
      patternId,
      stage,
      knownHypotheses,
    );
    if (ids.has(item.id)) {
      throw new AiValidationError(`Paquete de evidencia: id duplicado "${item.id}".`);
    }
    ids.add(item.id);
    if (item.kind === "session_context") {
      contextCount += 1;
      if (index !== 0) {
        throw new AiValidationError("Paquete de evidencia: session.context debe ir primero.");
      }
    } else {
      if (singletonKinds.has(item.kind) && item.kind !== "contrast_answer") {
        throw new AiValidationError(`Paquete de evidencia: "${item.kind}" duplicado.`);
      }
      singletonKinds.add(item.kind);
    }
    evidence.push(item);
  }
  if (contextCount !== 1) {
    throw new AiValidationError("Paquete de evidencia: falta session.context único.");
  }
  return freezeDeep({
    schemaVersion: AI_EVIDENCE_SCHEMA_VERSION,
    patternId,
    stage,
    evidence,
  });
}

/** Valida una sugerencia y comprueba que todas sus referencias existan. */
export function validateAiSuggestion(
  raw: unknown,
  allowedEvidenceRefs: ReadonlySet<string> | readonly string[],
): AiSuggestion {
  if (!isRecord(raw)) {
    throw new AiValidationError("Sugerencia IA: se esperaba un objeto.");
  }
  assertExactKeys(raw, SUGGESTION_KEYS, "Sugerencia IA");
  if (raw["schemaVersion"] !== AI_SCHEMA_VERSION) {
    throw new AiValidationError("Sugerencia IA: schemaVersion no soportada.");
  }
  const patternId = raw["patternId"];
  if (!isDiagnosisPatternId(patternId)) {
    throw new AiValidationError("Sugerencia IA.patternId: patrón desconocido.");
  }
  const patternName = requireString(raw["patternName"], "Sugerencia IA.patternName", 120);
  const canonicalPattern = PATTERNS.find((pattern) => pattern.id === patternId);
  if (!canonicalPattern || patternName !== canonicalPattern.name) {
    throw new AiValidationError(
      "Sugerencia IA.patternName: debe coincidir con el nombre canónico de patternId.",
    );
  }
  const id = requireString(raw["id"], "Sugerencia IA.id", 120);
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/.test(id)) {
    throw new AiValidationError("Sugerencia IA.id: formato inválido.");
  }
  const kind = requireEnum<AiSuggestionKind>(
    raw["kind"],
    AI_SUGGESTION_KINDS,
    "Sugerencia IA.kind",
  );
  const text = requireString(raw["text"], "Sugerencia IA.text", AI_MAX_TEXT_LENGTH);
  if (CONTROL_CHARACTER_PATTERN.test(text)) {
    throw new AiValidationError("Sugerencia IA.text: contiene caracteres de control.");
  }
  if (OVERCLAIM_PATTERN.test(text)) {
    throw new AiValidationError("Sugerencia IA.text: contiene una sobreafirmación de dominio.");
  }
  if (CONTROL_INSTRUCTION_PATTERN.test(text)) {
    throw new AiValidationError("Sugerencia IA.text: contiene instrucciones de control no permitidas.");
  }
  if (!Array.isArray(raw["evidenceRefs"])) {
    throw new AiValidationError("Sugerencia IA.evidenceRefs: se esperaba una lista.");
  }
  if (raw["evidenceRefs"].length === 0 || raw["evidenceRefs"].length > AI_MAX_EVIDENCE_REFS) {
    throw new AiValidationError(
      `Sugerencia IA.evidenceRefs: debe tener entre 1 y ${AI_MAX_EVIDENCE_REFS} referencias.`,
    );
  }
  const allowed = new Set<string>(
    allowedEvidenceRefs instanceof Set ? [...allowedEvidenceRefs] : allowedEvidenceRefs,
  );
  const evidenceRefs = raw["evidenceRefs"].map((item, index) =>
    requireString(item, `Sugerencia IA.evidenceRefs[${index}]`, 200),
  );
  ensureUnique(evidenceRefs, "Sugerencia IA.evidenceRefs");
  for (const ref of evidenceRefs) {
    if (!allowed.has(ref)) {
      throw new AiValidationError(
        `Sugerencia IA.evidenceRefs: referencia inexistente "${ref}".`,
      );
    }
  }
  const uncertainty = requireEnum<AiUncertainty>(
    raw["uncertainty"],
    AI_UNCERTAINTY_LEVELS,
    "Sugerencia IA.uncertainty",
  );
  const layer = requireEnum<AiLayer>(raw["layer"], AI_LAYERS, "Sugerencia IA.layer");
  const generatedBy = requireEnum<AiGeneratedBy>(
    raw["generatedBy"],
    AI_GENERATED_BY,
    "Sugerencia IA.generatedBy",
  );
  if (generatedBy === "local-rules" && layer !== "A") {
    throw new AiValidationError('Sugerencia IA: "local-rules" solo puede usar la capa A.');
  }
  if (generatedBy === "contextual-adapter" && layer === "A") {
    throw new AiValidationError(
      'Sugerencia IA: "contextual-adapter" no puede presentarse como capa A.',
    );
  }
  if (!Array.isArray(raw["limitations"])) {
    throw new AiValidationError("Sugerencia IA.limitations: se esperaba una lista.");
  }
  if (raw["limitations"].length === 0 || raw["limitations"].length > 5) {
    throw new AiValidationError("Sugerencia IA.limitations: debe tener entre 1 y 5 elementos.");
  }
  const limitations = raw["limitations"].map((item, index) =>
    requireString(item, `Sugerencia IA.limitations[${index}]`, 260),
  );
  if (raw["readOnly"] !== true) {
    throw new AiValidationError("Sugerencia IA.readOnly debe ser true.");
  }
  return freezeDeep({
    schemaVersion: AI_SCHEMA_VERSION,
    patternId,
    patternName,
    id,
    kind,
    text,
    evidenceRefs,
    uncertainty,
    layer,
    generatedBy,
    limitations,
    readOnly: true,
  });
}
