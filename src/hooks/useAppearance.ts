import { useEffect } from "react";
import { ACCENT_PRESETS, FONTS } from "../lib/constants";
import { useSettingsStore } from "../stores/settingsStore";

const FONT_LINK_ID = "app-font-link";

/** Black text stays readable on light accents; white on dark ones. */
function contrastForeground(hex: string): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.45 ? "#000000" : "#ffffff";
}

/** Applies accent, font, density, and background settings to the document. */
export function useAppearance(): void {
  const accent = useSettingsStore((state) => state.accent);
  const customAccentColor = useSettingsStore((state) => state.customAccentColor);
  const font = useSettingsStore((state) => state.font);
  const density = useSettingsStore((state) => state.density);
  const pureBlack = useSettingsStore((state) => state.pureBlackBackground);

  useEffect(() => {
    const root = document.documentElement;
    const color = accent === "custom" ? customAccentColor : ACCENT_PRESETS[accent];
    root.style.setProperty("--accent", color);
    root.style.setProperty("--accent-foreground", contrastForeground(color));
  }, [accent, customAccentColor]);

  useEffect(() => {
    const root = document.documentElement;
    const definition = FONTS.find((item) => item.id === font) ?? FONTS[0];
    root.style.setProperty("--font-app", definition.stack);

    // Load only the selected family; display=swap keeps the system fallback
    // visible if the network request never resolves.
    const existing = document.getElementById(FONT_LINK_ID);
    if (definition.googleFamily) {
      const href = `https://fonts.googleapis.com/css2?family=${definition.googleFamily}&display=swap`;
      if (existing instanceof HTMLLinkElement) {
        if (existing.href !== href) existing.href = href;
      } else {
        const link = document.createElement("link");
        link.id = FONT_LINK_ID;
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      }
    } else {
      existing?.remove();
    }
  }, [font]);

  useEffect(() => {
    document.documentElement.dataset.density = density;
  }, [density]);

  useEffect(() => {
    document.documentElement.dataset.background = pureBlack ? "pure" : "soft";
  }, [pureBlack]);
}
