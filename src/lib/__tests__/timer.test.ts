import { describe, expect, it } from "vitest";
import { formatClock } from "../dates";
import {
  allocateHourly,
  allocateSegmentsHourly,
  modeAfterWork,
  remainingSecondsAt,
  totalSegmentSeconds,
} from "../timer";

describe("modeAfterWork", () => {
  it("selects a short break until the configured session count", () => {
    expect(modeAfterWork(1, 4)).toBe("shortBreak");
    expect(modeAfterWork(2, 4)).toBe("shortBreak");
    expect(modeAfterWork(3, 4)).toBe("shortBreak");
  });

  it("selects a long break after the configured session count", () => {
    expect(modeAfterWork(4, 4)).toBe("longBreak");
    expect(modeAfterWork(8, 4)).toBe("longBreak");
    expect(modeAfterWork(2, 2)).toBe("longBreak");
    expect(modeAfterWork(1, 1)).toBe("longBreak");
  });
});

describe("allocateHourly", () => {
  it("splits a session that spans an hour boundary", () => {
    const start = new Date("2026-07-20T10:50:00").getTime();
    const end = new Date("2026-07-20T11:15:00").getTime();
    expect(allocateHourly(start, end)).toEqual({ "10": 600, "11": 900 });
  });

  it("keeps a session within one hour in a single bucket", () => {
    const start = new Date("2026-07-20T09:00:00").getTime();
    const end = new Date("2026-07-20T09:25:00").getTime();
    expect(allocateHourly(start, end)).toEqual({ "9": 1500 });
  });

  it("handles sessions spanning multiple hours", () => {
    const start = new Date("2026-07-20T09:30:00").getTime();
    const end = new Date("2026-07-20T11:30:00").getTime();
    expect(allocateHourly(start, end)).toEqual({ "9": 1800, "10": 3600, "11": 1800 });
  });

  it("returns an empty record for an inverted range", () => {
    expect(allocateHourly(2000, 1000)).toEqual({});
  });
});

describe("allocateSegmentsHourly", () => {
  it("merges multiple segments into hourly buckets", () => {
    const segments = [
      {
        start: new Date("2026-07-20T10:00:00").getTime(),
        end: new Date("2026-07-20T10:10:00").getTime(),
      },
      {
        start: new Date("2026-07-20T10:55:00").getTime(),
        end: new Date("2026-07-20T11:05:00").getTime(),
      },
    ];
    expect(allocateSegmentsHourly(segments)).toEqual({ "10": 900, "11": 300 });
  });
});

describe("totalSegmentSeconds", () => {
  it("sums segment durations and ignores negative spans", () => {
    expect(
      totalSegmentSeconds([
        { start: 0, end: 60_000 },
        { start: 100_000, end: 90_000 },
      ]),
    ).toBe(60);
  });
});

describe("remainingSecondsAt", () => {
  it("rounds up and never goes negative", () => {
    expect(remainingSecondsAt(10_500, 10_000)).toBe(1);
    expect(remainingSecondsAt(10_000, 10_000)).toBe(0);
    expect(remainingSecondsAt(9_000, 10_000)).toBe(0);
  });
});

describe("formatClock", () => {
  it("formats seconds as MM:SS", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(1500)).toBe("25:00");
    expect(formatClock(180 * 60)).toBe("180:00");
  });
});
