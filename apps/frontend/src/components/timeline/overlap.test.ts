import { describe, it, expect } from "bun:test";

import { CLOSED_CARD_HEIGHT_PX, PX_PER_MONTH } from "./constants";
import { resolveDesktopOverlap } from "./overlap";
import { makeNode, workEntry } from "./testFixtures";

describe("resolveDesktopOverlap", () => {
  it("shifts overlapping same-side nodes down", () => {
    const nodes = [
      makeNode({ gridRow: 10, gridRowEnd: 20, side: "right" }),
      makeNode({ gridRow: 15, gridRowEnd: 25, side: "right" }),
    ];
    resolveDesktopOverlap(nodes, PX_PER_MONTH, 100);
    // Second node should be shifted so it doesn't overlap
    expect(nodes[1].gridRow).toBeGreaterThanOrEqual(nodes[0].gridRowEnd);
  });

  it("does not shift nodes on opposite sides", () => {
    const nodes = [
      makeNode({ gridRow: 10, gridRowEnd: 20, side: "left" }),
      makeNode({ gridRow: 10, gridRowEnd: 20, side: "right" }),
    ];
    resolveDesktopOverlap(nodes, PX_PER_MONTH, 100);
    // Nodes on different sides should not affect each other
    expect(nodes[0].gridRow).toBe(10);
    expect(nodes[1].gridRow).toBe(10);
  });

  it("shrinks large chronological gridRowEnd to match measured height", () => {
    const entry = workEntry();
    const nodes = [makeNode({ gridRow: 10, gridRowEnd: 28, side: "right", entry })];
    const measuredHeights = new Map([[entry, PX_PER_MONTH * 5.5]]);

    resolveDesktopOverlap(nodes, PX_PER_MONTH, 100, measuredHeights);

    expect(nodes[0].gridRowEnd).toBe(17);
  });

  it("uses measured card height when provided", () => {
    const entry = workEntry();
    const nodes = [makeNode({ gridRow: 10, gridRowEnd: 11, side: "right", entry })];
    const measuredHeights = new Map([[entry, PX_PER_MONTH * 7.2]]);

    resolveDesktopOverlap(nodes, PX_PER_MONTH, 100, measuredHeights);

    expect(nodes[0].gridRowEnd - nodes[0].gridRow).toBe(9);
  });

  it("leaves room for a closed card until it is measured", () => {
    const nodes = [makeNode({ gridRow: 10 }), makeNode({ gridRow: 11 })];

    resolveDesktopOverlap(nodes, PX_PER_MONTH, 100);

    const room = (nodes[1].gridRow - nodes[0].gridRow) * PX_PER_MONTH;
    expect(room).toBeGreaterThanOrEqual(CLOSED_CARD_HEIGHT_PX);
  });
});
