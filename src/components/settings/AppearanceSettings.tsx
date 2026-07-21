import { ACCENT_PRESETS, FONTS } from "../../lib/constants";
import { useSettingsStore } from "../../stores/settingsStore";
import { Toggle } from "../common/Toggle";
import type { AccentId, Density, FontId } from "../../types/settings";

const ACCENTS = [...(Object.keys(ACCENT_PRESETS) as (keyof typeof ACCENT_PRESETS)[])];
const DENSITIES: Density[] = ["comfortable", "compact"];

export function AppearanceSettings() {
  const settings = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center justify-between gap-4">
        <span className="text-sm">Font</span>
        <select
          value={settings.font}
          onChange={(event) => settings.update({ font: event.target.value as FontId })}
          aria-label="Interface font"
          className="rounded-md border border-edge bg-background px-2 py-1.5 text-sm focus:outline-none focus-visible:border-foreground"
        >
          {FONTS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm">Accent</span>
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Accent color">
          {ACCENTS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={settings.accent === id}
              aria-label={`${id} accent`}
              title={id}
              onClick={() => settings.update({ accent: id as AccentId })}
              className={`h-5 w-5 rounded-full border transition-transform ${
                settings.accent === id
                  ? "scale-110 border-foreground"
                  : "border-edge hover:scale-105"
              }`}
              style={{ background: ACCENT_PRESETS[id] }}
            />
          ))}
          <input
            type="color"
            value={settings.customAccentColor}
            onClick={() => settings.update({ accent: "custom" })}
            onChange={(event) =>
              settings.update({ accent: "custom", customAccentColor: event.target.value })
            }
            aria-label="Custom accent color"
            title="Custom"
            className={`h-5 w-5 cursor-pointer rounded-full border bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none ${
              settings.accent === "custom" ? "scale-110 border-foreground" : "border-edge"
            }`}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm">Density</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Interface density">
          {DENSITIES.map((density) => (
            <button
              key={density}
              type="button"
              role="radio"
              aria-checked={settings.density === density}
              onClick={() => settings.update({ density })}
              className={`rounded-md px-2.5 py-1 text-xs capitalize transition-colors ${
                settings.density === density
                  ? "bg-foreground text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {density}
            </button>
          ))}
        </div>
      </div>

      <div className="my-1 border-t border-edge" />
      <Toggle
        label="Pure black background"
        description="Off uses a slightly softer dark gray"
        checked={settings.pureBlackBackground}
        onChange={(checked) => settings.update({ pureBlackBackground: checked })}
      />
      <Toggle
        label="Show task panel"
        checked={settings.showTaskPanel}
        onChange={(checked) => settings.update({ showTaskPanel: checked })}
      />
      <Toggle
        label="Show statistics panel"
        checked={settings.showStatsPanel}
        onChange={(checked) => settings.update({ showStatsPanel: checked })}
      />
    </div>
  );
}
