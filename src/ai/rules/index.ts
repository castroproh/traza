/**
 * Procedencia Fase 0:
 * [HECHO] Reexporta las reglas locales y su evaluación de suficiencia.
 * [PROPUESTA] Punto de importación estable para la capa A.
 * [LÍMITE] No añade lógica ni capas B/C.
 * [NO VERIFICADO] Integración en la interfaz.
 */
export { assessEvidence, type EvidenceAssessment, type EvidenceLevel } from "./evidenceSufficiency";
export { generateLocalRulesSuggestion } from "./localRules";
