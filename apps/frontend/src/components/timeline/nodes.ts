import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

import { MIN_SPAN, COLOR_LIFE } from "./constants";
import { entryStartRow, entryEndRow, type CommitNode, type Branch } from "./types";

export const buildLifeNodes = (entries: TimelineEntry[]): CommitNode[] => {
  const nodes: CommitNode[] = [];
  for (const entry of entries) {
    if (entry.type === "life") {
      const row = entryStartRow(entry);
      const gridRowEnd = row + MIN_SPAN;
      nodes.push({
        lane: 0,
        branchId: "__life",
        row,
        gridRow: row,
        gridRowEnd,
        color: COLOR_LIFE,
        entry,
        side: "right",
      });
    }
  }
  return nodes;
};

export const buildBranchNodes = (branches: Branch[]): CommitNode[] => {
  const nodes: CommitNode[] = [];
  for (const branch of branches) {
    for (let i = 0; i < branch.entries.length; i++) {
      const entry = branch.entries[i];
      const sectionStartRow = i === 0 ? branch.forkRow : entryStartRow(entry);
      const sectionEndRow = i === branch.entries.length - 1 ? branch.endRow : entryEndRow(entry);
      const row = Math.round((sectionStartRow + sectionEndRow) / 2);
      const gridRowEnd = Math.max(entryStartRow(entry) + 1, row + MIN_SPAN);
      nodes.push({
        lane: branch.lane,
        branchId: branch.id,
        row,
        gridRow: row,
        gridRowEnd,
        color: branch.color,
        entry,
        side: branch.side,
      });
    }
  }
  return nodes;
};
