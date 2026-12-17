import type { TimelineEntry } from "#interfaces/timelineEntry.ts";

import type { Branch, CommitNode } from "./types";

export const workEntry = (overrides: Partial<TimelineEntry> = {}): TimelineEntry => ({
  title: "Job",
  organization: "Corp",
  type: "work",
  startYear: 2020,
  startMonth: 1,
  endYear: 2021,
  endMonth: 12,
  showDates: true,
  ...overrides,
});

export const eduEntry = (overrides: Partial<TimelineEntry> = {}): TimelineEntry =>
  workEntry({ title: "School", organization: "Uni", type: "education", ...overrides });

export const lifeEntry = (overrides: Partial<TimelineEntry> = {}): TimelineEntry => ({
  title: "Born",
  organization: "Somewhere",
  type: "life",
  startYear: 1999,
  showDates: false,
  ...overrides,
});

export const makeBranch = (overrides: Partial<Branch> = {}): Branch => ({
  id: "test",
  type: "work",
  side: "right",
  lane: 1,
  entries: [workEntry()],
  forkRow: 10,
  endRow: 5,
  curveOffset: 3,
  isOngoing: false,
  color: "#3b82f6",
  ...overrides,
});

export const makeNode = (overrides: Partial<CommitNode> = {}): CommitNode => ({
  lane: 1,
  branchId: "test",
  row: 10,
  gridRow: 10,
  gridRowEnd: 13,
  color: "#3b82f6",
  entry: workEntry(),
  side: "right",
  ...overrides,
});
