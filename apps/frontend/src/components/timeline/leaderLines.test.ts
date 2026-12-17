import { describe, it, expect } from "bun:test";

import type { CommitNode, LeaderLine } from "./types";

import {
  DOT_EDGE,
  DOT_MARGIN,
  LANE_SPACING,
  LEADER_CHANNEL_GAP,
  MAX_LEADER_CHANNELS,
  PX_PER_MONTH,
} from "./constants";
import { buildLaneLayout } from "./lanes";
import { buildLeaderLines } from "./leaderLines";
import { lifeEntry, makeNode } from "./testFixtures";
import { nodeY } from "./types";

const { graphWidth, laneX } = buildLaneLayout(2, 2, LANE_SPACING);
const y = (row: number) => nodeY(row, PX_PER_MONTH);

const build = (nodes: CommitNode[], pxPerMonth = PX_PER_MONTH) =>
  buildLeaderLines(nodes, laneX, graphWidth, pxPerMonth);

const displaced = (overrides: Partial<CommitNode> = {}) =>
  makeNode({ row: 10, gridRow: 14, ...overrides });

const channelX = (line: LeaderLine) => line.points[1].x;

describe("buildLeaderLines — level cards", () => {
  it("draws a straight line from the dot edge to the right card edge", () => {
    const [line] = build([makeNode({ lane: 1, row: 10, gridRow: 10, color: "#abc" })]);
    expect(line).toEqual({
      points: [
        { x: laneX(1) + DOT_EDGE, y: y(10) },
        { x: graphWidth, y: y(10) },
      ],
      color: "#abc",
    });
  });

  it("draws a straight line from the dot edge to the left card edge", () => {
    const [line] = build([makeNode({ lane: -1, side: "left", row: 10, gridRow: 10 })]);
    expect(line.points).toEqual([
      { x: laneX(-1) - DOT_EDGE, y: y(10) },
      { x: 0, y: y(10) },
    ]);
  });
});

describe("buildLeaderLines — displaced cards", () => {
  it("routes an L-shape through a channel just past the dot", () => {
    const [line] = build([displaced({ lane: 1 })]);
    const channel = laneX(1) + DOT_EDGE + DOT_MARGIN;
    expect(line.points).toEqual([
      { x: laneX(1) + DOT_EDGE, y: y(10) },
      { x: channel, y: y(10) },
      { x: channel, y: y(14) },
      { x: graphWidth, y: y(14) },
    ]);
  });

  it("mirrors the route on the left side", () => {
    const [line] = build([displaced({ lane: -1, side: "left" })]);
    const channel = laneX(-1) - DOT_EDGE - DOT_MARGIN;
    expect(line.points).toEqual([
      { x: laneX(-1) - DOT_EDGE, y: y(10) },
      { x: channel, y: y(10) },
      { x: channel, y: y(14) },
      { x: 0, y: y(14) },
    ]);
  });

  it("places channels past the outermost dot on that side", () => {
    const lines = build([
      makeNode({ lane: 2, row: 40, gridRow: 40 }),
      displaced({ lane: 1 }),
      displaced({ lane: -1, side: "left" }),
    ]);
    expect(channelX(lines[1])).toBe(laneX(2) + DOT_EDGE + DOT_MARGIN);
    expect(channelX(lines[2])).toBe(laneX(-1) - DOT_EDGE - DOT_MARGIN);
  });

  it("places channels past the trunk when a side has only trunk dots", () => {
    const [line] = build([displaced({ lane: 0 })]);
    expect(channelX(line)).toBe(laneX(0) + DOT_EDGE + DOT_MARGIN);
  });
});

describe("buildLeaderLines — channel allocation", () => {
  it("stacks overlapping vertical runs outwards", () => {
    const right = build([displaced(), displaced({ row: 12, gridRow: 16 })]);
    expect(channelX(right[1]) - channelX(right[0])).toBe(LEADER_CHANNEL_GAP);

    const left = build([
      displaced({ lane: -1, side: "left" }),
      displaced({ lane: -1, side: "left", row: 12, gridRow: 16 }),
    ]);
    expect(channelX(left[1]) - channelX(left[0])).toBe(-LEADER_CHANNEL_GAP);
  });

  it("shares a channel between runs that are clear of each other", () => {
    const lines = build([displaced(), displaced({ row: 15, gridRow: 18 })]);
    expect(channelX(lines[1])).toBe(channelX(lines[0]));
  });

  it("treats runs within 4px of each other as overlapping", () => {
    const lines = build([displaced(), displaced({ row: 15, gridRow: 18 })], 4);
    expect(channelX(lines[1]) - channelX(lines[0])).toBe(LEADER_CHANNEL_GAP);
  });

  it("reuses the last channel once all are taken", () => {
    const lines = build(Array.from({ length: MAX_LEADER_CHANNELS + 2 }, () => displaced()));
    const base = laneX(1) + DOT_EDGE + DOT_MARGIN;
    expect(lines.map((line) => (channelX(line) - base) / LEADER_CHANNEL_GAP)).toEqual([
      ...Array.from({ length: MAX_LEADER_CHANNELS }, (_, i) => i),
      MAX_LEADER_CHANNELS - 1,
      MAX_LEADER_CHANNELS - 1,
    ]);
  });
});

describe("buildLeaderLines — life nodes", () => {
  it("skips label-only life nodes", () => {
    expect(build([makeNode({ lane: 0, entry: lifeEntry() })])).toHaveLength(0);
  });

  it("keeps life nodes that show a card", () => {
    expect(build([makeNode({ lane: 0, entry: lifeEntry({ showDates: true }) })])).toHaveLength(1);
  });

  it("ignores label-only life nodes when finding the outermost dot", () => {
    const lines = build([makeNode({ lane: 2, entry: lifeEntry() }), displaced({ lane: 1 })]);
    expect(channelX(lines[0])).toBe(laneX(1) + DOT_EDGE + DOT_MARGIN);
  });
});
