import { describe, expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import ProjectionWarning from "../../src/components/trace/ProjectionWarning.vue";

describe("ProjectionWarning", () => {
  it("explica que la ejecución terminó con una traza incompleta y enumera pérdidas", async () => {
    const html = await renderToString(h(ProjectionWarning, {
      warnings: ["column no representable en v1.", "outputDelta no representado."],
    }));
    expect(html).toContain('role="status"');
    expect(html).toContain('data-testid="projection-warning"');
    expect(html).toContain("La ejecución terminó, pero la traza está incompleta.");
    expect(html).toContain("column no representable en v1.");
    expect(html).toContain("outputDelta no representado.");
  });
});
