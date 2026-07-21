import { useStatisticsStore } from "../../stores/statisticsStore";

/** Compact 24-hour strip showing focused minutes per hour of today. */
export function HourlyActivity() {
  const hourly = useStatisticsStore((state) => state.hourlyFocusSeconds);
  const currentHour = new Date().getHours();

  const values = Array.from({ length: 24 }, (_, hour) => hourly[String(hour)] ?? 0);
  const max = Math.max(...values, 1);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Activity</span>
      <div className="flex h-14 items-end gap-px" role="img" aria-label="Focus minutes by hour">
        {values.map((seconds, hour) => {
          const minutes = Math.round(seconds / 60);
          const height = seconds > 0 ? Math.max(8, (seconds / max) * 100) : 0;
          return (
            <div
              key={hour}
              className="flex flex-1 flex-col items-center justify-end self-stretch"
              title={`${String(hour).padStart(2, "0")}:00 — ${minutes} min`}
            >
              <div
                className={seconds > 0 ? "w-full rounded-[1px] bg-accent" : "w-full rounded-[1px] bg-edge"}
                style={{ height: seconds > 0 ? `${height}%` : "2px" }}
              />
              <div
                className={`mt-1 h-0.5 w-0.5 rounded-full ${
                  hour === currentHour ? "bg-foreground" : "bg-transparent"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[9px] tabular-nums text-muted">
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
    </div>
  );
}
