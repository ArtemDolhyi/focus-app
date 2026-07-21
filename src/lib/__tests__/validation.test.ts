import { describe, expect, it } from "vitest";
import { clampInt, sanitizeDeadline, sanitizeSettingsPatch } from "../validation";

describe("clampInt", () => {
  it("clamps to the range and rounds", () => {
    expect(clampInt(200, 1, 180, 25)).toBe(180);
    expect(clampInt(0, 1, 180, 25)).toBe(1);
    expect(clampInt(24.7, 1, 180, 25)).toBe(25);
  });

  it("falls back for non-numeric input", () => {
    expect(clampInt("abc", 1, 180, 25)).toBe(25);
    expect(clampInt(NaN, 1, 180, 25)).toBe(25);
    expect(clampInt(Infinity, 1, 180, 25)).toBe(25);
  });
});

describe("sanitizeSettingsPatch", () => {
  it("clamps numeric settings into their allowed ranges", () => {
    expect(sanitizeSettingsPatch({ workMinutes: 999 })).toEqual({ workMinutes: 180 });
    expect(sanitizeSettingsPatch({ shortBreakMinutes: 0 })).toEqual({
      shortBreakMinutes: 1,
    });
    expect(sanitizeSettingsPatch({ sessionsBeforeLongBreak: 50 })).toEqual({
      sessionsBeforeLongBreak: 12,
    });
  });

  it("replaces invalid values with defaults", () => {
    expect(sanitizeSettingsPatch({ workMinutes: NaN })).toEqual({ workMinutes: 25 });
    expect(sanitizeSettingsPatch({ completionVolume: 4 })).toEqual({
      completionVolume: 1,
    });
    expect(sanitizeSettingsPatch({ customAccentColor: "red" })).toEqual({
      customAccentColor: "#f5f5f5",
    });
  });

  it("passes valid values through unchanged", () => {
    expect(
      sanitizeSettingsPatch({ workMinutes: 50, customAccentColor: "#123abc" }),
    ).toEqual({ workMinutes: 50, customAccentColor: "#123abc" });
  });
});

describe("sanitizeDeadline", () => {
  it("accepts yyyy-MM-dd dates", () => {
    expect(sanitizeDeadline("2026-07-21")).toBe("2026-07-21");
  });

  it("rejects malformed or impossible dates", () => {
    expect(sanitizeDeadline("tomorrow")).toBeUndefined();
    expect(sanitizeDeadline("2026-13-45")).toBeUndefined();
    expect(sanitizeDeadline("")).toBeUndefined();
    expect(sanitizeDeadline(undefined)).toBeUndefined();
  });
});
