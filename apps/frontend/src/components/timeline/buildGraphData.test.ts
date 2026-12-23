import { describe, it, expect } from "bun:test";

import { timelineEntries } from "#data/metadata.ts";

import { buildGraphData } from "./buildGraphData";
import { PX_PER_MONTH } from "./constants";
import { lifeEntry, workEntry } from "./testFixtures";

/** Strip the non-serializable `laneX` function for snapshot comparison. */
const snapshottable = (data: ReturnType<typeof buildGraphData>) => {
  const { laneX: _laneX, ...rest } = data;
  return rest;
};

describe("buildGraphData snapshot", () => {
  it("matches desktop snapshot", () => {
    // Time is pinned in src/tests/setup.ts (preloaded before any module),
    // so date-derived constants and this snapshot are stable across months.
    const result = buildGraphData(timelineEntries, PX_PER_MONTH);
    expect(snapshottable(result)).toMatchSnapshot();
  });
});

describe("buildGraphData — layouts", () => {
  // Timeline.svelte takes a card's desktop and compact rows from the same index.
  it("lists the same entries in the same order in both modes", () => {
    const [desktop, compact] = (["desktop", "compact"] as const).map((mode) =>
      buildGraphData(timelineEntries, PX_PER_MONTH, undefined, mode).nodes.map((n) => n.entry),
    );
    expect(compact).toEqual(desktop);
  });
});

describe("buildGraphData — life entries", () => {
  it("excludes life entries from branches", () => {
    const result = buildGraphData([lifeEntry(), workEntry()], PX_PER_MONTH);
    expect(result.branches.every((b) => b.type !== "life")).toBe(true);
    // But life entries still produce nodes
    expect(result.nodes.some((n) => n.entry.type === "life")).toBe(true);
  });
});

describe("buildGraphData — grouping", () => {
  it("puts same-group entries into a single branch", () => {
    const entries = [
      workEntry({ title: "Role A", endMonth: 6, group: "corp" }),
      workEntry({ title: "Role B", startYear: 2021, startMonth: 7, endYear: null, group: "corp" }),
    ];
    const result = buildGraphData(entries, PX_PER_MONTH);
    expect(result.branches).toHaveLength(1);
    expect(result.branches[0].entries).toHaveLength(2);
  });

  it("puts ungrouped entries into separate branches", () => {
    const entries = [
      workEntry({ title: "Job A", startYear: 2020, endYear: 2020 }),
      workEntry({ title: "Job B", startYear: 2021, endYear: 2021 }),
    ];
    const result = buildGraphData(entries, PX_PER_MONTH);
    expect(result.branches).toHaveLength(2);
    expect(result.branches[0].entries).toHaveLength(1);
    expect(result.branches[1].entries).toHaveLength(1);
  });
});

describe("buildGraphData — lane assignment", () => {
  it("reuses lanes for non-overlapping same-side branches", () => {
    const entries = [
      workEntry({ startYear: 2018, endYear: 2019 }),
      workEntry({ startYear: 2021, endYear: 2022 }),
    ];
    const result = buildGraphData(entries, PX_PER_MONTH);
    // Both are work → right side, non-overlapping → same lane
    expect(result.branches[0].lane).toBe(result.branches[1].lane);
  });
});

describe("buildGraphData — leader lines", () => {
  it("draws a straight leader when the role's midpoint falls between two rows", () => {
    const { leaderLines } = buildGraphData([workEntry()], PX_PER_MONTH);
    expect(leaderLines).toHaveLength(1);
    expect(leaderLines[0].points).toHaveLength(2);
  });
});

describe("buildGraphData — laneX", () => {
  it("laneX(0) returns the center x", () => {
    const result = buildGraphData(timelineEntries, PX_PER_MONTH);
    const center = result.laneX(0);
    // Branches at negative and positive lanes should be symmetric about center
    for (const branch of result.branches) {
      const bx = result.laneX(branch.lane);
      const mirrorLane = -branch.lane;
      const mirrorX = result.laneX(mirrorLane);
      // center - bx should equal mirrorX - center
      expect(center - bx).toBeCloseTo(mirrorX - center);
    }
  });
});
