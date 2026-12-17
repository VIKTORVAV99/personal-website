import { describe, it, expect } from "bun:test";

import { COLOR_LIFE, MIN_SPAN } from "./constants";
import { buildLifeNodes, buildBranchNodes } from "./nodes";
import { eduEntry, lifeEntry, makeBranch, workEntry } from "./testFixtures";

describe("buildLifeNodes", () => {
  it("creates nodes only for life entries", () => {
    const nodes = buildLifeNodes([lifeEntry(), workEntry()]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0].entry.type).toBe("life");
  });

  it("assigns lane 0 and right side", () => {
    const nodes = buildLifeNodes([lifeEntry()]);
    expect(nodes[0].lane).toBe(0);
    expect(nodes[0].side).toBe("right");
  });

  it("uses COLOR_LIFE and branchId __life", () => {
    const nodes = buildLifeNodes([lifeEntry()]);
    expect(nodes[0].color).toBe(COLOR_LIFE);
    expect(nodes[0].branchId).toBe("__life");
  });

  it("sets gridRowEnd = row + MIN_SPAN", () => {
    const nodes = buildLifeNodes([lifeEntry()]);
    expect(nodes[0].gridRowEnd).toBe(nodes[0].row + MIN_SPAN);
  });

  it("returns empty array when no life entries", () => {
    expect(buildLifeNodes([workEntry()])).toHaveLength(0);
  });
});

describe("buildBranchNodes", () => {
  it("creates one node per branch entry", () => {
    const branch = makeBranch({
      entries: [
        workEntry({ title: "Job A" }),
        workEntry({ title: "Job B", startYear: 2022, endYear: null }),
      ],
      isOngoing: true,
    });
    expect(buildBranchNodes([branch])).toHaveLength(2);
  });

  it("inherits lane, branchId, color, and side from branch", () => {
    const branch = makeBranch({
      id: "my-branch",
      type: "education",
      side: "left",
      lane: -1,
      entries: [eduEntry()],
      color: "#22c55e",
    });
    const nodes = buildBranchNodes([branch]);
    expect(nodes[0].lane).toBe(-1);
    expect(nodes[0].branchId).toBe("my-branch");
    expect(nodes[0].color).toBe("#22c55e");
    expect(nodes[0].side).toBe("left");
  });

  it("ensures gridRowEnd - gridRow >= MIN_SPAN", () => {
    const branch = makeBranch({
      entries: [workEntry({ startMonth: 6, endYear: 2020, endMonth: 6 })],
    });
    const nodes = buildBranchNodes([branch]);
    expect(nodes[0].gridRowEnd - nodes[0].gridRow).toBeGreaterThanOrEqual(MIN_SPAN);
  });

  it("places the dot on a whole row, level with its card", () => {
    const [node] = buildBranchNodes([makeBranch({ forkRow: 10, endRow: 5 })]);
    expect(Number.isInteger(node.row)).toBe(true);
    expect(node.row).toBe(node.gridRow);
  });

  it("returns empty array for empty branches", () => {
    expect(buildBranchNodes([])).toHaveLength(0);
  });
});
