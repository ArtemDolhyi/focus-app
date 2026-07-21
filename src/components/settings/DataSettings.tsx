import { useState } from "react";
import { checkDailyReset } from "../../hooks/useDailyReset";
import { clearAllAppStorage } from "../../lib/storage";
import { useSettingsStore } from "../../stores/settingsStore";
import { useStatisticsStore } from "../../stores/statisticsStore";
import { useTaskStore } from "../../stores/taskStore";
import { useTimerStore } from "../../stores/timerStore";
import { ConfirmDialog } from "../common/ConfirmDialog";

type PendingAction = "resetToday" | "restoreDefaults" | "clearAll" | null;

const DESCRIPTIONS: Record<Exclude<PendingAction, null>, { title: string; message: string }> = {
  resetToday: {
    title: "Reset today?",
    message: "Today's tasks, statistics, and timer progress will be cleared. Settings are kept.",
  },
  restoreDefaults: {
    title: "Restore default settings?",
    message: "All settings return to their defaults. Tasks and statistics are kept.",
  },
  clearAll: {
    title: "Clear all data?",
    message: "Everything stored by this app is removed and the page reloads.",
  },
};

export function DataSettings() {
  const [pending, setPending] = useState<PendingAction>(null);

  const run = (action: Exclude<PendingAction, null>) => {
    if (action === "resetToday") {
      useStatisticsStore.getState().resetForToday();
      useTaskStore.getState().resetForToday();
      useTimerStore.getState().resetAll();
      checkDailyReset();
    } else if (action === "restoreDefaults") {
      useSettingsStore.getState().restoreDefaults();
    } else {
      clearAllAppStorage();
      window.location.reload();
    }
    setPending(null);
  };

  const Item = ({
    action,
    label,
    description,
  }: {
    action: Exclude<PendingAction, null>;
    label: string;
    description: string;
  }) => (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="flex flex-col">
        <span className="text-sm">{label}</span>
        <span className="text-xs text-muted">{description}</span>
      </span>
      <button
        type="button"
        onClick={() => setPending(action)}
        className="shrink-0 rounded-md border border-edge px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground hover:text-foreground"
      >
        {label}
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <Item
        action="resetToday"
        label="Reset today"
        description="Clear today's tasks and statistics"
      />
      <Item
        action="restoreDefaults"
        label="Restore defaults"
        description="Reset all settings to defaults"
      />
      <Item
        action="clearAll"
        label="Clear all data"
        description="Remove everything stored locally"
      />
      {pending ? (
        <ConfirmDialog
          open
          title={DESCRIPTIONS[pending].title}
          message={DESCRIPTIONS[pending].message}
          confirmLabel="Confirm"
          onConfirm={() => run(pending)}
          onCancel={() => setPending(null)}
        />
      ) : null}
    </div>
  );
}
