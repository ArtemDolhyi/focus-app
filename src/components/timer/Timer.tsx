import { CurrentFocusTask } from "./CurrentFocusTask";
import { TimerControls } from "./TimerControls";
import { TimerDisplay } from "./TimerDisplay";
import { TimerModeSelector } from "./TimerModeSelector";

export function Timer() {
  return (
    <div className="flex flex-col items-center gap-10">
      <TimerModeSelector />
      <TimerDisplay />
      <TimerControls />
      <CurrentFocusTask />
    </div>
  );
}
