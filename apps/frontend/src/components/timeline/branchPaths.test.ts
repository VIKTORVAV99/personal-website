import { describe, it, expect } from "bun:test";

import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

import type { Branch } from "./types";

import { buildBranchPaths } from "./branchPaths";
import { LANE_SPACING, PX_PER_MONTH } from "./constants";
import { assignLanes, buildLaneLayout } from "./lanes";
import { buildBranchNodes } from "./nodes";
import { makeBranch, workEntry } from "./testFixtures";
import { entryEndRow, nodeY } from "./types";

const { laneX } = buildLaneLayout(2, 2, LANE_SPACING);
const TRUNK_X = laneX(0);

const build = (branch: Branch) =>
  buildBranchPaths([branch], buildBranchNodes([branch]), laneX, PX_PER_MONTH)[0];

const curveCount = (d: string) => d.split(" C ").length - 1;

const tickYs = (entries: TimelineEntry[]) => {
  const [branch] = assignLanes(entries).branches;
  return build(branch)
    .d.split(` L ${laneX(branch.lane) - 5} `)
    .slice(1)
    .map((rest) => parseFloat(rest));
};

describe("buildBranchPaths — shape", () => {
  const branch = makeBranch({ lane: 1, forkRow: 10, endRow: 5, curveOffset: 3 });
  const forkY = nodeY(10, PX_PER_MONTH);
  const endY = nodeY(5, PX_PER_MONTH);
  const ch = 3 * PX_PER_MONTH;

  it("forks from the trunk one curve length below the fork row", () => {
    expect(build(branch).d.startsWith(`M ${TRUNK_X} ${forkY + ch} C `)).toBe(true);
  });

  it("runs up the branch lane to the end row", () => {
    expect(build(branch).d).toContain(`${laneX(1)} ${forkY} L ${laneX(1)} ${endY}`);
  });

  it("merges a finished branch back into the trunk", () => {
    const { d } = build(branch);
    expect(curveCount(d)).toBe(2);
    expect(d.endsWith(`, ${TRUNK_X} ${endY - ch}`)).toBe(true);
  });

  it("leaves an ongoing branch open at its end row", () => {
    const { d } = build({ ...branch, isOngoing: true });
    expect(curveCount(d)).toBe(1);
    expect(d.endsWith(` L ${laneX(1)} ${endY}`)).toBe(true);
  });

  it("uses the lane on the left for negative lanes", () => {
    const { d } = build({ ...branch, lane: -2 });
    expect(d).toContain(`${laneX(-2)} ${forkY} L ${laneX(-2)} ${endY}`);
  });

  it("carries the branch color and fork row", () => {
    const path = build({ ...branch, color: "#abc" });
    expect(path.color).toBe("#abc");
    expect(path.forkRow).toBe(10);
  });

  it("measures the drawn height including the merge curve", () => {
    expect(build(branch).verticalPx).toBe(forkY + ch - (endY - ch));
    expect(build({ ...branch, isOngoing: true }).verticalPx).toBe(forkY + ch - endY);
  });

  it("returns one path per branch, in order", () => {
    const branches = [
      makeBranch({ id: "a", color: "#111" }),
      makeBranch({ id: "b", color: "#222" }),
    ];
    const paths = buildBranchPaths(branches, buildBranchNodes(branches), laneX, PX_PER_MONTH);
    expect(paths.map((p) => p.color)).toEqual(["#111", "#222"]);
  });
});

describe("buildBranchPaths — ticks", () => {
  const first = workEntry({ title: "A", startYear: 2018, endYear: 2019, group: "corp" });
  const second = workEntry({ title: "B", startYear: 2020, endYear: 2021, group: "corp" });
  const third = workEntry({ title: "C", startYear: 2022, endYear: null, group: "corp" });

  it("draws no tick on a single-role branch", () => {
    expect(tickYs([first])).toEqual([]);
  });

  it("ticks the end of every role but the latest, bottom to top", () => {
    expect(tickYs([third, first, second])).toEqual([
      nodeY(entryEndRow(first), PX_PER_MONTH),
      nodeY(entryEndRow(second), PX_PER_MONTH),
    ]);
  });
});
