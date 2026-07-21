import { formatMinutes } from "../../lib/dates";
import { useStatisticsStore } from "../../stores/statisticsStore";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-3xl font-light tabular-nums leading-tight">{value}</span>
      <span className="text-[10px] uppercase tracking-[0.15em] text-muted">{label}</span>
    </div>
  );
}

export function DailySummary() {
  const focusedSeconds = useStatisticsStore((state) => state.focusedSeconds);
  const sessions = useStatisticsStore((state) => state.completedWorkSessions);
  const tasksCompleted = useStatisticsStore((state) => state.completedTaskIds.length);
  const streak = useStatisticsStore((state) => state.currentStreak);

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
      <Stat value={formatMinutes(focusedSeconds)} label="Min focused" />
      <Stat value={sessions} label="Sessions" />
      <Stat value={tasksCompleted} label="Tasks done" />
      <Stat value={streak} label="Session streak" />
    </div>
  );
}
