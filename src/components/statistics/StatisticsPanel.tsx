import { format } from "date-fns";
import { DailyGoal } from "./DailyGoal";
import { DailySummary } from "./DailySummary";
import { HourlyActivity } from "./HourlyActivity";

export function StatisticsPanel() {
  return (
    <section
      aria-label="Daily statistics"
      className="flex h-full w-full flex-col gap-8 overflow-y-auto p-[var(--panel-pad)]"
    >
      <header className="flex items-baseline justify-between">
        <h2 className="text-xs uppercase tracking-[0.25em] text-muted">Today</h2>
        <span className="text-xs text-muted">{format(new Date(), "MMM d")}</span>
      </header>
      <DailySummary />
      <DailyGoal />
      <HourlyActivity />
    </section>
  );
}
