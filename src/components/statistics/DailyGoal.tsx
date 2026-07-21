import { formatMinutes } from "../../lib/dates";
import { useSettingsStore } from "../../stores/settingsStore";
import { useStatisticsStore } from "../../stores/statisticsStore";

export function DailyGoal() {
  const focusedSeconds = useStatisticsStore((state) => state.focusedSeconds);
  const goalMinutes = useSettingsStore((state) => state.dailyGoalMinutes);

  const minutes = formatMinutes(focusedSeconds);
  const percent = goalMinutes > 0 ? Math.min(100, (minutes / goalMinutes) * 100) : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Goal</span>
        <span className="text-xs tabular-nums text-muted">
          {minutes} / {goalMinutes} min · {Math.round(percent)}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Daily focus goal progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-0.5 w-full overflow-hidden rounded-full bg-edge"
      >
        <div
          className="h-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
