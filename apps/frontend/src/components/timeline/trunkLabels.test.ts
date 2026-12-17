import { describe, it, expect } from "bun:test";

import { PX_PER_MONTH } from "./constants";
import { lifeEntry, makeNode } from "./testFixtures";
import { buildTrunkLabels } from "./trunkLabels";
import { monthToRow, nodeY, toAbsoluteMonth } from "./types";

describe("buildTrunkLabels", () => {
  it("labels each year marker at January of that year", () => {
    expect(buildTrunkLabels([], [2020, 2025], PX_PER_MONTH)).toEqual([
      { y: nodeY(monthToRow(toAbsoluteMonth(2020, 1)), PX_PER_MONTH), text: "2020" },
      { y: nodeY(monthToRow(toAbsoluteMonth(2025, 1)), PX_PER_MONTH), text: "2025" },
    ]);
  });

  it("labels a life node that has no card with its title, at its dot", () => {
    const node = makeNode({ lane: 0, row: 30, entry: lifeEntry({ title: "Born" }) });
    expect(buildTrunkLabels([node], [], PX_PER_MONTH)).toEqual([
      { y: nodeY(30, PX_PER_MONTH), text: "Born" },
    ]);
  });

  it("skips life nodes that show a card", () => {
    const node = makeNode({ lane: 0, entry: lifeEntry({ showDates: true }) });
    expect(buildTrunkLabels([node], [], PX_PER_MONTH)).toEqual([]);
  });

  it("skips work and education nodes", () => {
    expect(buildTrunkLabels([makeNode()], [], PX_PER_MONTH)).toEqual([]);
  });

  it("lists year markers before life labels", () => {
    const node = makeNode({ lane: 0, entry: lifeEntry({ title: "Born" }) });
    const labels = buildTrunkLabels([node], [2020], PX_PER_MONTH);
    expect(labels.map((l) => l.text)).toEqual(["2020", "Born"]);
  });
});
