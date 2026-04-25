import { describe, it, expect } from "vitest";
import { useExecutionPlanner } from "@/utils/executionPlanner";

describe("Execution Planner", () => {
  it("simple chain", () => {
    const planner = useExecutionPlanner();

    const result = planner.buildPlan([
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [1] },
      { scriptId: 3, dependencies: [2] },
    ]);

    expect(result.waves).toEqual([[1], [2], [3]]);
  });

  it("parallel execution", () => {
    const planner = useExecutionPlanner();

    const result = planner.buildPlan([
      { scriptId: 1, dependencies: [] },
      { scriptId: 2, dependencies: [] },
      { scriptId: 3, dependencies: [1, 2] },
    ]);

    expect(result.waves[0]).toEqual(expect.arrayContaining([1, 2]));
  });

  it("missing dependency warning", () => {
    const planner = useExecutionPlanner();

    const result = planner.buildPlan([{ scriptId: 4, dependencies: [99] }]);

    expect(result.warnings.length).toBe(1);
    expect(result.warnings[0]).toContain("missing script 99");
  });
});
