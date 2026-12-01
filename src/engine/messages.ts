import type { ExerciseId } from "../domain/exercises";
import type { ExecutionResult } from "../domain/types";

export interface SourceRunInput {
  activityId: string;
  codeVersion: number;
  source: string;
}

export interface SourceRunReceipt extends SourceRunInput {
  requestId: number;
  result: ExecutionResult;
}

/** Interfaz → Worker. PACT usa IDs; las actividades educativas envían fuente. */
export type WorkerRequest =
  | { type: "init" }
  | { type: "run"; requestId: number; exerciseId: ExerciseId }
  | ({ type: "run-source"; requestId: number } & SourceRunInput);

/** Worker → Interfaz. */
export type WorkerResponse =
  | { type: "status"; status: "loading" | "ready" }
  | { type: "result"; requestId: number; result: ExecutionResult }
  | ({ type: "source-result"; requestId: number; result: ExecutionResult } & SourceRunInput)
  | { type: "error"; phase: "init"; message: string }
  | { type: "error"; phase: "run"; requestId: number; message: string }
  | ({ type: "source-error"; requestId: number; message: string } & SourceRunInput);

export function isWorkerRequest(value: unknown): value is WorkerRequest {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (v["type"] === "init") return true;
  const validRequestId =
    typeof v["requestId"] === "number" &&
    Number.isSafeInteger(v["requestId"]) &&
    v["requestId"] > 0;
  if (v["type"] === "run") return (
    validRequestId &&
    typeof v["exerciseId"] === "string"
  );
  if (v["type"] === "run-source") return (
    validRequestId &&
    typeof v["activityId"] === "string" &&
    v["activityId"].length > 0 &&
    v["activityId"].length <= 120 &&
    typeof v["codeVersion"] === "number" &&
    Number.isSafeInteger(v["codeVersion"]) &&
    v["codeVersion"] > 0 &&
    typeof v["source"] === "string"
  );
  return false;
}
