import { afterEach, describe, expect, it, setSystemTime } from "bun:test";

import { currentDate } from "./currentDate.ts";

const frozen = new Date();

afterEach(() => {
  setSystemTime(frozen);
});

describe("currentDate", () => {
  it("reads the clock on every call, not when the module loads", () => {
    setSystemTime(new Date("1970-01-01T00:00:00Z"));
    expect(currentDate()).toEqual({ year: 1970, month: 1 });
    setSystemTime(new Date("2027-02-03T00:00:00Z"));
    expect(currentDate()).toEqual({ year: 2027, month: 2 });
  });

  it("uses UTC", () => {
    setSystemTime(new Date("2026-12-31T23:30:00-05:00"));
    expect(currentDate()).toEqual({ year: 2027, month: 1 });
  });
});
