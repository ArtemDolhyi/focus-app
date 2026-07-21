import { BarChart2, ListTodo } from "lucide-react";
import { AmbientSoundBar } from "../components/audio/AmbientSoundBar";
import { Drawer } from "../components/common/Drawer";
import { IconButton } from "../components/common/IconButton";
import { SettingsDialog } from "../components/settings/SettingsDialog";
import { StatisticsPanel } from "../components/statistics/StatisticsPanel";
import { TaskPanel } from "../components/tasks/TaskPanel";
import { Timer } from "../components/timer/Timer";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";

export function AppLayout() {
  const showTaskPanel = useSettingsStore((state) => state.showTaskPanel);
  const showStatsPanel = useSettingsStore((state) => state.showStatsPanel);
  const tasksDrawerOpen = useUiStore((state) => state.tasksDrawerOpen);
  const statsDrawerOpen = useUiStore((state) => state.statsDrawerOpen);
  const setTasksDrawerOpen = useUiStore((state) => state.setTasksDrawerOpen);
  const setStatsDrawerOpen = useUiStore((state) => state.setStatsDrawerOpen);

  return (
    <div className="flex h-dvh flex-col bg-background font-app text-foreground">
      <div className="flex min-h-0 flex-1">
        {showTaskPanel ? (
          <aside className="hidden w-[24%] min-w-60 max-w-sm border-r border-edge lg:block">
            <TaskPanel />
          </aside>
        ) : null}
        <main className="relative flex min-w-0 flex-1 items-center justify-center">
          <div className="absolute left-3 top-3 flex gap-1 lg:hidden">
            {showTaskPanel ? (
              <IconButton label="Open tasks" onClick={() => setTasksDrawerOpen(true)}>
                <ListTodo size={18} />
              </IconButton>
            ) : null}
          </div>
          <div className="absolute right-3 top-3 flex gap-1 lg:hidden">
            {showStatsPanel ? (
              <IconButton label="Open statistics" onClick={() => setStatsDrawerOpen(true)}>
                <BarChart2 size={18} />
              </IconButton>
            ) : null}
          </div>
          <Timer />
        </main>
        {showStatsPanel ? (
          <aside className="hidden w-[24%] min-w-60 max-w-sm border-l border-edge lg:block">
            <StatisticsPanel />
          </aside>
        ) : null}
      </div>
      <AmbientSoundBar />

      <Drawer
        open={tasksDrawerOpen}
        onClose={() => setTasksDrawerOpen(false)}
        side="left"
        title="Tasks"
      >
        <TaskPanel />
      </Drawer>
      <Drawer
        open={statsDrawerOpen}
        onClose={() => setStatsDrawerOpen(false)}
        side="right"
        title="Statistics"
      >
        <StatisticsPanel />
      </Drawer>
      <SettingsDialog />
    </div>
  );
}
