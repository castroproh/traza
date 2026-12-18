/**
 * Procedencia Fase 0:
 * [HECHO] Contrato base y aserción de adaptador con capacidades reales; separa
 * reproducción de trazas y depuración del motor; cubierto por pruebas unitarias.
 * [PROPUESTA] Interfaz para futuros adaptadores Python/JS/TS y de investigación.
 * [LÍMITE] El contrato no ejecuta ni aísla ningún lenguaje por sí mismo.
 * [NO VERIFICADO] Implementaciones concretas de adaptadores y depuración real.
 */
/**
 * Contrato base de adaptadores de lenguaje (Fase 0).
 *
 * Los adaptadores concretos (Python envuelto, pseudocódigo, JavaScript) se
 * implementan en fases posteriores. Este contrato obliga a declarar
 * capacidades reales y separa la reproducción de trazas de la depuración real
 * del motor.
 */

import {
  parseLanguageCapabilities,
  TraceV2ProtocolError,
} from "../../domain/trace/v2/parseTraceEnvelopeV2";
import type {
  LanguageCapabilities,
  TraceEnvelopeV2,
} from "../../domain/trace/v2/types";
import type { TraceValue } from "../../domain/types";

export interface AdapterSourceValidation {
  ok: boolean;
  message?: string;
  line?: number;
  column?: number;
}

export interface LanguageExecutionLimits {
  maxSourceBytes?: number;
  maxOutputBytes?: number;
  maxSnapshots?: number;
  maxDurationMs?: number;
}

export interface LanguageExecutionRequest {
  runId: string;
  sourceId: string;
  source: string;
  limits?: LanguageExecutionLimits;
}

export interface LanguageAdapter {
  readonly languageId: string;
  readonly displayName: string;
  readonly adapterVersion: string;
  readonly capabilities: LanguageCapabilities;
  formatValue(value: TraceValue): string;
  validateSource(source: string): AdapterSourceValidation;
  execute(request: LanguageExecutionRequest): Promise<TraceEnvelopeV2>;
}

export class AdapterContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdapterContractError";
  }
}

function requireNonEmpty(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new AdapterContractError(`${label}: se esperaba una cadena no vacía.`);
  }
  return value;
}

export function assertLanguageAdapter(adapter: LanguageAdapter): void {
  requireNonEmpty(adapter.languageId, "languageId");
  requireNonEmpty(adapter.displayName, "displayName");
  requireNonEmpty(adapter.adapterVersion, "adapterVersion");
  try {
    parseLanguageCapabilities(adapter.capabilities);
  } catch (error) {
    if (error instanceof TraceV2ProtocolError) {
      throw new AdapterContractError(error.message);
    }
    throw error;
  }
  if (typeof adapter.formatValue !== "function") {
    throw new AdapterContractError("formatValue debe ser una función.");
  }
  if (typeof adapter.validateSource !== "function") {
    throw new AdapterContractError("validateSource debe ser una función.");
  }
  if (typeof adapter.execute !== "function") {
    throw new AdapterContractError("execute debe ser una función.");
  }
}
