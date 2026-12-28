/**
 * Procedencia Fase 1B:
 * [HECHO] Tipos del resumen que el arnés de navegador v2 escribe como JSON en el DOM.
 * [PROPUESTA] Contrato de observación para el spec E2E con Worker y Pyodide reales.
 * [LÍMITE] Solo pruebas internas; no forma parte de la aplicación ni de la UI.
 * [NO VERIFICADO] Otros navegadores distintos de Chromium.
 */
export interface V2ErrorSummary {
  name: string;
  kind: string;
  message: string;
}

export interface V2EnvelopeSummary {
  runId: string;
  languageId: string;
  sourceId: string;
  adapterVersion: string;
  languageProfileVersion: string;
  status: string;
  output: string;
  outputTruncated: boolean;
  errorKind: string | null;
  errorLine: number | null;
  errorMessage: string | null;
  errorName: string | null;
  eventCount: number;
  eventKinds: string[];
  sequencesOk: boolean;
  eventIdsOk: boolean;
  firstEventId: string | null;
  lastEventId: string | null;
  provenanceEngine: string;
  provenanceTruncated: boolean;
  limitationsCount: number;
  limitationsText: string;
  sourceHashLength: number;
  durationMs: number;
  limitsApplied: Record<string, number | string | boolean>;
}

export interface V2BasicSummary {
  validacionPrevia: V2ErrorSummary & { workersCreated: number };
  opcionesInvalidas: V2ErrorSummary;
  ejecucionCorrecta: V2EnvelopeSummary;
  errorPrograma: V2EnvelopeSummary;
  errorSintaxis: V2EnvelopeSummary;
  lenguajeSinAdaptador: V2ErrorSummary;
  limitesSolicitados: V2EnvelopeSummary;
  maxDurationMsDentroDelLimite: V2EnvelopeSummary;
  concurrentes: Array<{
    runId: string;
    responseRunId: string;
    status: string;
    errorKind: string | null;
  }>;
  statusHistory: string[];
  workerCreations: number;
}

export interface V2RecoverySummary {
  inicial: V2EnvelopeSummary;
  timeout: V2ErrorSummary & { workerCreationsAtTimeout: number };
  recuperacionTrasTimeout: V2EnvelopeSummary & { workerCreations: number };
  cancelacion: V2ErrorSummary;
  recuperacionTrasCancelar: V2EnvelopeSummary & { workerCreations: number };
  reinicio: V2ErrorSummary;
  recuperacionTrasReiniciar: V2EnvelopeSummary & { workerCreations: number };
}
