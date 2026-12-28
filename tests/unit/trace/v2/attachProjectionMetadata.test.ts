import { describe, expect, it } from "vitest";
import { attachProjectionMetadata } from "../../../../src/domain/trace/v2/attachProjectionMetadata";
import { projectTraceV2ToLegacy } from "../../../../src/domain/trace/v2/projectToV1";
import { validEnvelope } from "./helpers";

describe("metadatos de proyección v2 → resultado visible", () => {
  it("marca una proyección completa sin warnings", () => {
    const envelope = validEnvelope();
    envelope.events[1]!.state = { variables: { numero: 2 } };
    const projection = projectTraceV2ToLegacy(envelope);
    if (projection.status === "unavailable") throw new Error("Proyección inesperadamente unavailable");

    const result = attachProjectionMetadata(projection);
    expect(result.projectionStatus).toBe("projected");
    expect(result.warnings).toEqual([]);
    expect(result.success).toBe(true);
  });

  it("conserva partial y cada warning de campos no representados", () => {
    const envelope = validEnvelope();
    envelope.events[1]!.column = 6;
    envelope.events[1]!.outputDelta = "2\\n";
    const projection = projectTraceV2ToLegacy(envelope);
    if (projection.status === "unavailable") throw new Error("Proyección inesperadamente unavailable");

    const result = attachProjectionMetadata(projection);
    expect(result.projectionStatus).toBe("partial");
    expect(result.warnings).toEqual(projection.warnings);
    expect(result.warnings?.join(" ")).toMatch(/column/);
    expect(result.warnings?.join(" ")).toMatch(/outputDelta/);
    expect(result.success).toBe(true);
  });

  it("mantiene separado el fallo de ejecución del estado parcial de proyección", () => {
    const envelope = validEnvelope();
    envelope.status = "error";
    envelope.output = "";
    envelope.error = { kind: "runtime", message: "falla observada" };
    envelope.events[1]!.column = 3;
    const projection = projectTraceV2ToLegacy(envelope);
    if (projection.status === "unavailable") throw new Error("Proyección inesperadamente unavailable");

    const result = attachProjectionMetadata(projection);
    expect(result.success).toBe(false);
    expect(result.error).toBe("falla observada");
    expect(result.projectionStatus).toBe("partial");
  });
});
