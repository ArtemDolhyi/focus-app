import { useState } from "react";
import { X } from "lucide-react";
import { useUiStore } from "../../stores/uiStore";
import { IconButton } from "../common/IconButton";
import { Modal } from "../common/Modal";
import { AppearanceSettings } from "./AppearanceSettings";
import { DataSettings } from "./DataSettings";
import { ShortcutHelp } from "./ShortcutHelp";
import { TimerSettings } from "./TimerSettings";

const TABS = [
  { id: "timer", label: "Timer", content: <TimerSettings /> },
  { id: "appearance", label: "Appearance", content: <AppearanceSettings /> },
  { id: "data", label: "Data", content: <DataSettings /> },
  { id: "shortcuts", label: "Shortcuts", content: <ShortcutHelp /> },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function SettingsDialog() {
  const open = useUiStore((state) => state.settingsOpen);
  const setOpen = useUiStore((state) => state.setSettingsOpen);
  const [tab, setTab] = useState<TabId>("timer");

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Settings">
      <div className="flex items-center justify-between border-b border-edge px-5 py-3">
        <h2 className="text-sm uppercase tracking-[0.25em] text-muted">Settings</h2>
        <IconButton label="Close settings" onClick={() => setOpen(false)}>
          <X size={16} />
        </IconButton>
      </div>
      <div role="tablist" aria-label="Settings sections" className="flex gap-4 border-b border-edge px-5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`border-b py-2.5 text-xs uppercase tracking-wider transition-colors ${
              tab === item.id
                ? "border-accent text-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {TABS.find((item) => item.id === tab)?.content}
      </div>
    </Modal>
  );
}
