import { nodeY, entryEndRow, type Branch, type BranchPath, type CommitNode } from "./types";

export const buildBranchPaths = (
  branches: Branch[],
  nodes: CommitNode[],
  laneX: (lane: number) => number,
  pxPerMonth: number,
): BranchPath[] => {
  const mainX = laneX(0);

  return branches.map((branch) => {
    const bx = laneX(branch.lane);
    const forkY = nodeY(branch.forkRow, pxPerMonth);
    const endY = nodeY(branch.endRow, pxPerMonth);
    const ch = branch.curveOffset * pxPerMonth;
    const { isOngoing } = branch;

    let d =
      `M ${mainX} ${forkY + ch}` +
      ` C ${mainX} ${forkY + 0.4 * ch}, ${bx} ${forkY + 0.6 * ch}, ${bx} ${forkY}`;

    // Interleave tick segments (sorted descending y, bottom to top)
    const ticks = nodes
      .filter((n) => n.branchId === branch.id)
      .sort((a, b) => b.row - a.row)
      .slice(0, -1)
      .map((n) => nodeY(entryEndRow(n.entry), pxPerMonth));
    for (const ty of ticks) {
      d += ` L ${bx} ${ty} L ${bx - 5} ${ty} L ${bx + 5} ${ty} L ${bx} ${ty}`;
    }

    d += ` L ${bx} ${endY}`;

    if (!isOngoing) {
      d += ` C ${bx} ${endY - 0.6 * ch}, ${mainX} ${endY - 0.4 * ch}, ${mainX} ${endY - ch}`;
    }

    const verticalPx = Math.abs(forkY + ch - (isOngoing ? endY : endY - ch));
    return { d, color: branch.color, forkRow: branch.forkRow, verticalPx };
  });
};
