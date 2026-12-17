import { DOT_EDGE, DOT_MARGIN, LEADER_CHANNEL_GAP, MAX_LEADER_CHANNELS } from "./constants";
import { nodeY, hasCard, type CommitNode, type LeaderLine } from "./types";

interface SideChannels {
  direction: 1 | -1;
  targetX: number;
  channelBase: number;
  ranges: Array<Array<{ min: number; max: number }>>;
}

const buildSideChannels = (
  side: CommitNode["side"],
  nodes: CommitNode[],
  laneX: (lane: number) => number,
  graphWidth: number,
): SideChannels => {
  const direction = side === "left" ? -1 : 1;

  // Compute outermost dot edge so channels are always past all dots
  let outerDotX = laneX(0);
  for (const node of nodes) {
    if (node.side !== side) continue;
    const nx = laneX(node.lane);
    if (direction * nx > direction * outerDotX) outerDotX = nx;
  }

  return {
    direction,
    targetX: side === "left" ? 0 : graphWidth,
    channelBase: outerDotX + direction * DOT_EDGE + direction * DOT_MARGIN,
    ranges: Array.from({ length: MAX_LEADER_CHANNELS }, () => []),
  };
};

export const buildLeaderLines = (
  nodes: CommitNode[],
  laneX: (lane: number) => number,
  graphWidth: number,
  pxPerMonth: number,
): LeaderLine[] => {
  const visibleNodes = nodes.filter((n) => hasCard(n.entry));

  // Separate channel tracking for left and right sides
  const channels = {
    left: buildSideChannels("left", visibleNodes, laneX, graphWidth),
    right: buildSideChannels("right", visibleNodes, laneX, graphWidth),
  };

  return visibleNodes.map((node) => {
    const { direction, targetX, channelBase, ranges } = channels[node.side];
    const dotY = nodeY(node.row, pxPerMonth);
    const cardY = nodeY(node.gridRow, pxPerMonth);
    const dotEdgeX = laneX(node.lane) + direction * DOT_EDGE;

    if (Math.abs(dotY - cardY) < 1) {
      // Straight horizontal line
      return {
        points: [
          { x: dotEdgeX, y: dotY },
          { x: targetX, y: dotY },
        ],
        color: node.color,
      };
    }

    // Find a free channel for the vertical segment
    const yMin = Math.min(dotY, cardY);
    const yMax = Math.max(dotY, cardY);
    const freeIdx = ranges.findIndex(
      (channel) => !channel.some((r) => yMin <= r.max + 4 && yMax >= r.min - 4),
    );

    // Clamp to last channel if all are occupied
    const channelIdx = freeIdx === -1 ? MAX_LEADER_CHANNELS - 1 : freeIdx;
    ranges[channelIdx].push({ min: yMin, max: yMax });

    const channelX = channelBase + direction * channelIdx * LEADER_CHANNEL_GAP;

    // 90-degree L-shaped path: dot → channel → card edge
    return {
      points: [
        { x: dotEdgeX, y: dotY },
        { x: channelX, y: dotY },
        { x: channelX, y: cardY },
        { x: targetX, y: cardY },
      ],
      color: node.color,
    };
  });
};
