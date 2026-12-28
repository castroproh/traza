/**
 * Procedencia Fase 1A:
 * [HECHO] Adaptador aislado Python v1→v2; ejecuta mediante un runner inyectado,
 * valida el contrato v2 y no está conectado a la UI ni al Worker.
 * [PROPUESTA] Fábrica para pruebas de integración reales o para una fase posterior.
 * [LÍMITE] Usa crypto.subtle para SHA-256 y límites fijos del motor v1.
 * [NO VERIFICADO] Instalación en el Worker real o en navegación sin red.
 */

import { TRACE_LIMITS } from "../../../domain/limits";
import type { RawEngineResult } from "../../../domain/parseTrace";
import { parseTraceEnvelopeV2 } from "../../../domain/trace/v2/parseTraceEnvelopeV2";
import type { TraceEnvelopeV2 } from "../../../domain/trace/v2/types";
import type { TraceValue } from "../../../domain/types";
import {
  AdapterContractError,
  assertLanguageAdapter,
  type AdapterSourceValidation,
  type LanguageAdapter,
  type LanguageExecutionRequest,
} from "../../contracts/LanguageAdapter";
import {
  projectPythonV1ToV2,
  PYTHON_V1_ADAPTER_VERSION,
  PYTHON_V1_CAPABILITIES,
  PYTHON_V1_LANGUAGE_ID,
  PYTHON_V1_LANGUAGE_PROFILE,
} from "./pythonV1Projection";

export interface PythonV1AdapterOptions {
  /** Ejecuta el motor Python v1 real y devuelve su resultado ya parseado. */
  run: (source: string) => Promise<RawEngineResult>;
  adapterVersion?: string;
  languageProfileVersion?: string;
}

/** Formato de presentación explícito para valores normalizados; no interpreta tipos. */
export function formatPythonTraceValue(value: TraceValue): string {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return `[${value.map((item) => formatPythonTraceValue(item)).join(", ")}]`;
  }
  const entries = Object.entries(value).map(
    ([key, child]) => `${JSON.stringify(key)}: ${formatPythonTraceValue(child)}`,
  );
  return `{${entries.join(", ")}}`;
}

export function validatePythonV1Source(source: string): AdapterSourceValidation {
  const bytes = new TextEncoder().encode(source).length;
  if (bytes > TRACE_LIMITS.maxSourceBytes) {
    return {
      ok: false,
      message: `El código supera el límite de ${TRACE_LIMITS.maxSourceBytes / 1024} KiB (${bytes} bytes UTF-8).`,
    };
  }
  return { ok: true };
}

async function sha256Hex(value: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle === undefined) {
    throw new AdapterContractError("crypto.subtle no está disponible para calcular sourceHash.");
  }
  const digest = await subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createPythonV1Adapter(options: PythonV1AdapterOptions): LanguageAdapter {
  const adapterVersion = options.adapterVersion ?? PYTHON_V1_ADAPTER_VERSION;
  const languageProfileVersion =
    options.languageProfileVersion ?? PYTHON_V1_LANGUAGE_PROFILE;

  const adapter: LanguageAdapter = {
    languageId: PYTHON_V1_LANGUAGE_ID,
    displayName: "Python (TRAZA v1)",
    adapterVersion,
    capabilities: { ...PYTHON_V1_CAPABILITIES },
    formatValue: formatPythonTraceValue,
    validateSource: validatePythonV1Source,

    async execute(request: LanguageExecutionRequest): Promise<TraceEnvelopeV2> {
      if (request.limits !== undefined) {
        const hasLimits = Object.values(request.limits).some((value) => value !== undefined);
        if (hasLimits) {
          throw new AdapterContractError(
            "Esta adaptación aislada usa los límites fijos del motor Python v1; no aplica límites por solicitud.",
          );
        }
      }
      // La validación es asesoría previa de la interfaz. `execute` delega en el
      // motor real para que un exceso de fuente quede como límite observado en
      // el envelope, igual que en v1, en lugar de ocultarse tras una excepción.
      const sourceHash = await sha256Hex(request.source);
      const result = await options.run(request.source);
      const projected = projectPythonV1ToV2({
        result,
        sourceHash,
        runId: request.runId,
        sourceId: request.sourceId,
        adapterVersion,
        languageProfileVersion,
      });
      return parseTraceEnvelopeV2(projected);
    },
  };

  assertLanguageAdapter(adapter);
  return adapter;
}
