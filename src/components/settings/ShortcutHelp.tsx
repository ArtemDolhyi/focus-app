const SHORTCUTS: [string, string][] = [
  ["Space", "Start or pause the timer"],
  ["R", "Reset the timer"],
  ["S", "Skip the current session"],
  ["N", "Focus the new-task input"],
  ["1", "Select work session"],
  ["2", "Select short break"],
  ["3", "Select long break"],
  ["M", "Mute or unmute ambient sound"],
  ["Esc", "Close dialogs and panels"],
];

export function ShortcutHelp() {
  return (
    <dl className="flex flex-col gap-2">
      {SHORTCUTS.map(([key, description]) => (
        <div key={key} className="flex items-center justify-between gap-4">
          <dt>
            <kbd className="inline-block min-w-8 rounded-md border border-edge px-1.5 py-0.5 text-center text-xs text-muted">
              {key}
            </kbd>
          </dt>
          <dd className="text-sm text-muted">{description}</dd>
        </div>
      ))}
    </dl>
  );
}
