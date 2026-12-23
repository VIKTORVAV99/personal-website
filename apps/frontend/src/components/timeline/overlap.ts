import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

import { CLOSED_CARD_HEIGHT_PX } from "./constants";
import { hasCard, type CommitNode } from "./types";

export const resolveDesktopOverlap = (
  nodes: CommitNode[],
  pxPerMonth: number,
  baseTotalRows: number,
  measuredHeightsByEntry?: Map<TimelineEntry, number>,
): { totalGridRows: number } => {
  for (const side of ["left", "right"] as const) {
    const sideNodes = nodes.filter((n) => n.side === side).sort((a, b) => a.gridRow - b.gridRow);
    for (const node of sideNodes) {
      if (!hasCard(node.entry)) continue;
      // Cards are closed until JavaScript runs and measures them.
      const height = measuredHeightsByEntry?.get(node.entry) ?? CLOSED_CARD_HEIGHT_PX;
      const minSpan = Math.max(2, Math.ceil(height / pxPerMonth) + 1);
      node.gridRowEnd = node.gridRow + minSpan;
    }
    let nextRow = -Infinity;
    for (const node of sideNodes) {
      if (node.gridRow < nextRow) {
        const shift = nextRow - node.gridRow;
        node.gridRow += shift;
        node.gridRowEnd += shift;
      }
      nextRow = node.gridRowEnd;
    }
  }

  const totalGridRows = Math.max(baseTotalRows, ...nodes.map((n) => n.gridRowEnd));
  return { totalGridRows };
};
