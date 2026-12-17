import {
  nodeY,
  monthToRow,
  toAbsoluteMonth,
  hasCard,
  type CommitNode,
  type TrunkLabel,
} from "./types";

export const buildTrunkLabels = (
  nodes: CommitNode[],
  yearMarkers: number[],
  pxPerMonth: number,
): TrunkLabel[] => {
  const labels: TrunkLabel[] = [];
  for (const year of yearMarkers) {
    labels.push({
      y: nodeY(monthToRow(toAbsoluteMonth(year, 1)), pxPerMonth),
      text: String(year),
    });
  }
  for (const node of nodes) {
    if (!hasCard(node.entry)) {
      labels.push({
        y: nodeY(node.row, pxPerMonth),
        text: node.entry.title,
      });
    }
  }
  return labels;
};
