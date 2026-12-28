import type { ExecutionResult } from "../../types";
import type { LegacyProjectionAvailable } from "./projectToV1";

/** Conserva en el resultado visible el estado y las pérdidas de la proyección. */
export function attachProjectionMetadata(
  projection: LegacyProjectionAvailable,
): ExecutionResult {
  return {
    ...projection.result,
    projectionStatus: projection.status,
    warnings: [...projection.warnings],
  };
}
