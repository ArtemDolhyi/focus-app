import { formatClock } from "../../lib/dates";
import { useTimerStore, durationSecondsFor, MODE_LABELS } from "../../stores/timerStore";

export function TimerDisplay() {
  const remainingSeconds = useTimerStore((state) => state.remainingSeconds);
  const mode = useTimerStore((state) => state.mode);
  const status = useTimerStore((state) => state.status);
  const announcement = useTimerStore((state) => state.announcement);

  const duration = durationSecondsFor(mode);
  const progress = duration > 0 ? 1 - remainingSeconds / duration : 0;

  return (
    <div className="flex flex-col items-center">
      <div
        role="timer"
        aria-label={`${MODE_LABELS[mode]} timer, ${formatClock(remainingSeconds)} remaining${
          status === "paused" ? ", paused" : ""
        }`}
        className={`text-[clamp(5rem,12vw,11rem)] font-light leading-none tracking-tight tabular-nums transition-opacity ${
          status === "paused" ? "opacity-50" : ""
        }`}
      >
        {formatClock(remainingSeconds)}
      </div>
      <div
        className="mt-8 h-0.5 w-48 overflow-hidden rounded-full bg-edge sm:w-64"
        role="progressbar"
        aria-label="Session progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div
          className="h-full bg-accent transition-[width] duration-500 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
