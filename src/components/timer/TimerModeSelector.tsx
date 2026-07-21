import { MODE_LABELS, useTimerStore } from "../../stores/timerStore";
import { useSettingsStore } from "../../stores/settingsStore";
import type { TimerMode } from "../../types/timer";

const MODES: TimerMode[] = ["work", "shortBreak", "longBreak"];

export function TimerModeSelector() {
  const mode = useTimerStore((state) => state.mode);
  const cycleCount = useTimerStore((state) => state.cycleCount);
  const setMode = useTimerStore((state) => state.setMode);
  const sessionsBeforeLongBreak = useSettingsStore(
    (state) => state.sessionsBeforeLongBreak,
  );

  return (
    <div className="flex flex-col items-center gap-5">
      <div role="tablist" aria-label="Session type" className="flex gap-6 sm:gap-8">
        {MODES.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={mode === item}
            onClick={() => setMode(item)}
            className={`border-b pb-1 text-xs uppercase tracking-[0.2em] transition-colors sm:text-sm ${
              mode === item
                ? "border-accent text-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {MODE_LABELS[item]}
          </button>
        ))}
      </div>
      <div
        className="flex gap-2"
        aria-label={`${cycleCount} of ${sessionsBeforeLongBreak} work sessions until long break`}
        role="img"
      >
        {Array.from({ length: sessionsBeforeLongBreak }, (_, index) => (
          <span
            key={index}
            className={`h-1 w-1 rounded-full ${
              index < cycleCount ? "bg-accent" : "bg-edge"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
