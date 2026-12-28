/**
 * Procedencia Fase 0:
 * [HECHO] Orquestador apagado por defecto, fallback determinista a reglas locales
 * y rechazo de proveedor externo; cubierto por pruebas unitarias.
 * [PROPUESTA] Punto de entrada futuro para capas A/B/C con consentimiento.
 * [LÍMITE] La validación de salida no sustituye una revisión de seguridad de red.
 * [NO VERIFICADO] Integración con UI, backend proxy o proveedores externos.
 */
/**
 * Orquestador de la asistencia pedagógica (Fase 0).
 *
 * Por defecto devuelve `disabled` sin construir evidencia ni llamar a ningún
 * adaptador. La capa A son reglas locales deterministas. La capa B solo puede
 * ejecutarse si se habilita explícitamente con un adaptador inyectado y su
 * salida se valida; si falla o intenta inventar referencias, se usa la capa A.
 * Ningún proveedor externo se integra en esta fase.
 */

import type { PactSession } from "../domain/pact/types";
import {
  DEFAULT_AI_CONFIG,
  type AiAssistantErrorReason,
  type AiConfig,
  type AiFallbackReason,
  type AiSuggestion,
  type ContextualAiAdapter,
} from "./contracts";
import { buildEvidencePacket } from "./evidence";
import { generateLocalRulesSuggestion } from "./rules/localRules";
import {
  AiValidationError,
  validateAiSuggestion,
  validateEvidencePacket,
} from "./validation";

export type PedagogicalAssistantResult =
  | { status: "disabled"; reason: string }
  | {
      status: "ok";
      suggestion: AiSuggestion;
      usedFallback: boolean;
      fallbackReason?: AiFallbackReason;
    }
  | { status: "error"; reason: AiAssistantErrorReason };

export interface PedagogicalAssistantInput {
  session: PactSession;
  config?: Partial<AiConfig>;
  contextualAdapter?: ContextualAiAdapter;
}

export async function runPedagogicalAssistant(
  input: PedagogicalAssistantInput,
): Promise<PedagogicalAssistantResult> {
  const config: AiConfig = { ...DEFAULT_AI_CONFIG, ...input.config };
  if (!config.enabled) {
    return {
      status: "disabled",
      reason: "La asistencia con IA está apagada por defecto en Fase 0.",
    };
  }
  if (config.externalProviderEnabled) {
    return {
      status: "disabled",
      reason:
        "Un proveedor externo no está permitido en Fase 0: requiere backend proxy, " +
        "consentimiento y revisión legal.",
    };
  }

  try {
    const packet = validateEvidencePacket(buildEvidencePacket(input.session));
    const runLocalRules = (
      fallbackReason?: AiFallbackReason,
    ): PedagogicalAssistantResult => {
      try {
        const result: PedagogicalAssistantResult = {
          status: "ok",
          suggestion: generateLocalRulesSuggestion(packet),
          usedFallback: fallbackReason !== undefined,
        };
        if (fallbackReason !== undefined) result.fallbackReason = fallbackReason;
        return result;
      } catch {
        return { status: "error", reason: "orchestration-failed" };
      }
    };

    if (config.adaptiveLayerEnabled) {
      return runLocalRules("adaptive-layer-unavailable");
    }

    if (!config.contextualLayerEnabled) {
      return runLocalRules();
    }

    if (!input.contextualAdapter) {
      return runLocalRules("contextual-adapter-missing");
    }

    let candidate: unknown;
    try {
      candidate = await input.contextualAdapter.generate(packet);
    } catch {
      return runLocalRules("contextual-adapter-failed");
    }

    try {
      const suggestion = validateAiSuggestion(
        candidate,
        packet.evidence.map((item) => item.id),
      );
      if (suggestion.generatedBy !== "contextual-adapter") {
        throw new AiValidationError(
          "El adaptador contextual debe declarar generatedBy=contextual-adapter.",
        );
      }
      return { status: "ok", suggestion, usedFallback: false };
    } catch {
      // Mantener el detalle fuera de la UI; el código tipado sirve para
      // observabilidad y pruebas sin filtrar contenido del adaptador.
      return runLocalRules("contextual-output-rejected");
    }
  } catch {
    return { status: "error", reason: "orchestration-failed" };
  }
}
