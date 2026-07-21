import { useState } from "react";
import { LIMITS } from "../../lib/constants";
import { playCompletionChime } from "../../lib/completionSound";
import {
  notificationPermission,
  requestNotificationPermission,
} from "../../lib/notifications";
import { useSettingsStore } from "../../stores/settingsStore";
import { Toggle } from "../common/Toggle";
import type { SettingsValues } from "../../types/settings";

type NumericField =
  | "workMinutes"
  | "shortBreakMinutes"
  | "longBreakMinutes"
  | "sessionsBeforeLongBreak"
  | "dailyGoalMinutes";

function NumberField({
  label,
  field,
  min,
  max,
  suffix,
}: {
  label: string;
  field: NumericField;
  min: number;
  max: number;
  suffix?: string;
}) {
  const value = useSettingsStore((state) => state[field]);
  const update = useSettingsStore((state) => state.update);
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <label className="flex items-center justify-between gap-4 py-1">
      <span className="text-sm">{label}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <input
          type="number"
          min={min}
          max={max}
          value={draft ?? value}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (draft !== null) {
              update({ [field]: Number(draft) } as Partial<SettingsValues>);
              setDraft(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          aria-label={label}
          className="w-16 rounded-md border border-edge bg-transparent px-2 py-1.5 text-right text-sm text-foreground focus:outline-none focus-visible:border-foreground"
        />
        {suffix}
      </span>
    </label>
  );
}

export function TimerSettings() {
  const settings = useSettingsStore();
  const [permissionNote, setPermissionNote] = useState<string | null>(null);

  const onToggleNotifications = async (enabled: boolean) => {
    if (!enabled) {
      settings.update({ notificationsEnabled: false });
      setPermissionNote(null);
      return;
    }
    const granted = await requestNotificationPermission();
    settings.update({ notificationsEnabled: granted });
    if (!granted) {
      setPermissionNote(
        notificationPermission() === "unsupported"
          ? "Notifications are not supported in this browser."
          : "Notifications are blocked by the browser.",
      );
    } else {
      setPermissionNote(null);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <NumberField
        label="Work session"
        field="workMinutes"
        min={LIMITS.workMinutes.min}
        max={LIMITS.workMinutes.max}
        suffix="min"
      />
      <NumberField
        label="Short break"
        field="shortBreakMinutes"
        min={LIMITS.shortBreakMinutes.min}
        max={LIMITS.shortBreakMinutes.max}
        suffix="min"
      />
      <NumberField
        label="Long break"
        field="longBreakMinutes"
        min={LIMITS.longBreakMinutes.min}
        max={LIMITS.longBreakMinutes.max}
        suffix="min"
      />
      <NumberField
        label="Sessions before long break"
        field="sessionsBeforeLongBreak"
        min={LIMITS.sessionsBeforeLongBreak.min}
        max={LIMITS.sessionsBeforeLongBreak.max}
      />
      <NumberField
        label="Daily focus goal"
        field="dailyGoalMinutes"
        min={LIMITS.dailyGoalMinutes.min}
        max={LIMITS.dailyGoalMinutes.max}
        suffix="min"
      />
      <div className="my-2 border-t border-edge" />
      <Toggle
        label="Auto-start breaks"
        checked={settings.autoStartBreaks}
        onChange={(checked) => settings.update({ autoStartBreaks: checked })}
      />
      <Toggle
        label="Auto-start work sessions"
        checked={settings.autoStartWork}
        onChange={(checked) => settings.update({ autoStartWork: checked })}
      />
      <Toggle
        label="Browser notifications"
        checked={settings.notificationsEnabled}
        onChange={(checked) => void onToggleNotifications(checked)}
      />
      {permissionNote ? <p className="text-xs text-muted">{permissionNote}</p> : null}
      <div className="my-2 border-t border-edge" />
      <Toggle
        label="Completion sound"
        checked={settings.completionSoundEnabled}
        onChange={(checked) => settings.update({ completionSoundEnabled: checked })}
      />
      <label className="flex items-center justify-between gap-4 py-1">
        <span className="text-sm">Completion volume</span>
        <span className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.completionVolume}
            onChange={(event) =>
              settings.update({ completionVolume: Number(event.target.value) })
            }
            aria-label="Completion sound volume"
            className="w-24"
          />
          <button
            type="button"
            onClick={() => playCompletionChime(settings.completionVolume)}
            className="rounded-md border border-edge px-2 py-1 text-xs text-muted transition-colors hover:text-foreground"
          >
            Test
          </button>
        </span>
      </label>
    </div>
  );
}
