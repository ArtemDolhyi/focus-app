import type { AccentId, FontId, SettingsValues } from "../types/settings";
import type { SoundDefinition } from "../types/audio";

export const STORAGE_PREFIX = "minimal-focus-app:v1:";
export const STORAGE_VERSION = 1;

export const storageKey = (slice: string): string => `${STORAGE_PREFIX}${slice}`;

export const LIMITS = {
  workMinutes: { min: 1, max: 180 },
  shortBreakMinutes: { min: 1, max: 60 },
  longBreakMinutes: { min: 1, max: 120 },
  sessionsBeforeLongBreak: { min: 1, max: 12 },
  dailyGoalMinutes: { min: 5, max: 1440 },
  estimatedSessions: { min: 1, max: 24 },
} as const;

export const DEFAULT_SETTINGS: SettingsValues = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartWork: false,
  notificationsEnabled: false,
  completionSoundEnabled: true,
  completionVolume: 0.5,
  dailyGoalMinutes: 120,
  font: "system",
  accent: "monochrome",
  customAccentColor: "#f5f5f5",
  density: "comfortable",
  showTaskPanel: true,
  showStatsPanel: true,
  pureBlackBackground: true,
};

export const ACCENT_PRESETS: Record<Exclude<AccentId, "custom">, string> = {
  monochrome: "#f5f5f5",
  blue: "#60a5fa",
  green: "#4ade80",
  orange: "#fb923c",
  purple: "#a78bfa",
  red: "#f87171",
  cyan: "#22d3ee",
};

export interface FontDefinition {
  id: FontId;
  label: string;
  stack: string;
  /** Google Fonts family spec, or null for local/system fonts. */
  googleFamily: string | null;
}

export const FONTS: FontDefinition[] = [
  {
    id: "system",
    label: "System UI",
    stack: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    googleFamily: null,
  },
  {
    id: "inter",
    label: "Inter",
    stack: '"Inter", system-ui, sans-serif',
    googleFamily: "Inter:wght@200..700",
  },
  {
    id: "geist",
    label: "Geist",
    stack: '"Geist", system-ui, sans-serif',
    googleFamily: "Geist:wght@200..700",
  },
  {
    id: "ibm-plex-mono",
    label: "IBM Plex Mono",
    stack: '"IBM Plex Mono", ui-monospace, monospace',
    googleFamily: "IBM+Plex+Mono:wght@200;300;400;500;600",
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    stack: '"JetBrains Mono", ui-monospace, monospace',
    googleFamily: "JetBrains+Mono:wght@200..700",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    stack: '"Space Grotesk", system-ui, sans-serif',
    googleFamily: "Space+Grotesk:wght@300..700",
  },
  {
    id: "manrope",
    label: "Manrope",
    stack: '"Manrope", system-ui, sans-serif',
    googleFamily: "Manrope:wght@200..700",
  },
];

export const SOUNDS: SoundDefinition[] = [
  { id: "deep-focus", label: "Deep Focus", category: "focus", file: "deep-focus.mp3" },
  { id: "flow", label: "Flow", category: "focus", file: "flow.mp3" },
  { id: "meditation", label: "Meditation", category: "focus", file: "meditation.mp3" },
  { id: "binaural", label: "Binaural", category: "focus", file: "binaural.mp3" },
  { id: "deep-techno", label: "Melodic", category: "beats", file: "deep-techno.mp3" },
  { id: "techno-2", label: "Driving", category: "beats", file: "techno-2.mp3" },
  { id: "techno-3", label: "Nightdrive", category: "beats", file: "techno-3.mp3" },
  { id: "techno-4", label: "Echo", category: "beats", file: "techno-4.mp3" },
  { id: "techno-5", label: "Veiled", category: "beats", file: "techno-5.mp3" },
  { id: "techno-6", label: "Ritual", category: "beats", file: "techno-6.mp3" },
  { id: "techno-7", label: "Anomaly", category: "beats", file: "techno-7.mp3" },
  { id: "space", label: "Deep Space", category: "space", file: "space.mp3" },
  { id: "space-2", label: "Nebula", category: "space", file: "space-2.mp3" },
  { id: "space-3", label: "Orbit", category: "space", file: "space-3.mp3" },
  { id: "organ", label: "Organ", category: "instruments", file: "organ.mp3" },
  { id: "violin", label: "Violin", category: "instruments", file: "violin.mp3" },
  { id: "piano", label: "Piano", category: "instruments", file: "piano.mp3" },
  { id: "electric-guitar", label: "Electric Guitar", category: "instruments", file: "electric-guitar.mp3" },
  { id: "acoustic-guitar", label: "Acoustic Guitar", category: "instruments", file: "acoustic-guitar.mp3" },
  { id: "rain", label: "Rain", category: "nature", file: "rain.mp3" },
  { id: "campfire", label: "Campfire", category: "nature", file: "campfire.mp3" },
  { id: "forest", label: "Forest", category: "nature", file: "forest.mp3" },
  { id: "ocean", label: "Ocean", category: "nature", file: "ocean.mp3" },
  { id: "thunderstorm", label: "Thunderstorm", category: "nature", file: "thunderstorm.mp3" },
  { id: "brown-noise", label: "Brown noise", category: "noise", file: "brown-noise.mp3" },
];
