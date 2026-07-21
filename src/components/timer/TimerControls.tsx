import { RotateCcw, SkipForward } from "lucide-react";
import { IconButton } from "../common/IconButton";
import { useTimerStore } from "../../stores/timerStore";

export function TimerControls() {
  const status = useTimerStore((state) => state.status);
  const start = useTimerStore((state) => state.start);
  const pause = useTimerStore((state) => state.pause);
  const reset = useTimerStore((state) => state.reset);
  const skip = useTimerStore((state) => state.skip);

  const primaryLabel =
    status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start";

  return (
    <div className="flex items-center gap-[var(--control-gap)]">
      <IconButton label="Reset timer" onClick={reset}>
        <RotateCcw size={18} />
      </IconButton>
      <button
        type="button"
        onClick={status === "running" ? pause : start}
        className="min-w-36 rounded-lg border border-edge px-8 py-3 text-sm uppercase tracking-[0.25em] transition-colors hover:border-foreground"
      >
        {primaryLabel}
      </button>
      <IconButton label="Skip session" onClick={skip}>
        <SkipForward size={18} />
      </IconButton>
    </div>
  );
}
