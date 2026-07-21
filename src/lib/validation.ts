import { DEFAULT_SETTINGS, LIMITS } from "./constants";
import type { SettingsValues } from "../types/settings";

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function clampFraction(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(1, Math.max(0, n));
}

const NUMERIC_LIMITS: Partial<
  Record<keyof SettingsValues, { min: number; max: number }>
> = {
  workMinutes: LIMITS.workMinutes,
  shortBreakMinutes: LIMITS.shortBreakMinutes,
  longBreakMinutes: LIMITS.longBreakMinutes,
  sessionsBeforeLongBreak: LIMITS.sessionsBeforeLongBreak,
  dailyGoalMinutes: LIMITS.dailyGoalMinutes,
};

/** Clamps numeric settings into their allowed ranges, replacing invalid values. */
export function sanitizeSettingsPatch(
  patch: Partial<SettingsValues>,
): Partial<SettingsValues> {
  const result: Partial<SettingsValues> = { ...patch };
  for (const [key, limits] of Object.entries(NUMERIC_LIMITS)) {
    const field = key as keyof SettingsValues;
    if (field in result) {
      (result as Record<string, unknown>)[field] = clampInt(
        result[field],
        limits.min,
        limits.max,
        DEFAULT_SETTINGS[field] as number,
      );
    }
  }
  if ("completionVolume" in result) {
    result.completionVolume = clampFraction(
      result.completionVolume,
      DEFAULT_SETTINGS.completionVolume,
    );
  }
  if ("customAccentColor" in result) {
    const hex = String(result.customAccentColor ?? "");
    result.customAccentColor = /^#[0-9a-fA-F]{6}$/.test(hex)
      ? hex
      : DEFAULT_SETTINGS.customAccentColor;
  }
  return result;
}

/** Parses a "yyyy-MM-dd" deadline; returns undefined for invalid input. */
export function sanitizeDeadline(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : value;
}
