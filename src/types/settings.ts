export type AccentId =
  | "monochrome"
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "cyan"
  | "custom";

export type FontId =
  | "system"
  | "inter"
  | "geist"
  | "ibm-plex-mono"
  | "jetbrains-mono"
  | "space-grotesk"
  | "manrope";

export type Density = "comfortable" | "compact";

export interface SettingsValues {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  notificationsEnabled: boolean;
  completionSoundEnabled: boolean;
  /** 0..1 */
  completionVolume: number;
  dailyGoalMinutes: number;
  font: FontId;
  accent: AccentId;
  /** Hex color used when accent is "custom". */
  customAccentColor: string;
  density: Density;
  showTaskPanel: boolean;
  showStatsPanel: boolean;
  pureBlackBackground: boolean;
}
