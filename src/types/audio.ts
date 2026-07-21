export type SoundId =
  // focus
  | "deep-focus"
  | "flow"
  | "meditation"
  | "binaural"
  // beats
  | "deep-techno"
  | "techno-2"
  | "techno-3"
  | "techno-4"
  | "techno-5"
  | "techno-6"
  | "techno-7"
  // space
  | "space"
  | "space-2"
  | "space-3"
  // instruments
  | "organ"
  | "violin"
  | "piano"
  | "electric-guitar"
  | "acoustic-guitar"
  // nature
  | "rain"
  | "campfire"
  | "forest"
  | "ocean"
  | "thunderstorm"
  // noise
  | "brown-noise";

export type SoundCategory = "focus" | "beats" | "space" | "instruments" | "nature" | "noise";

export interface SoundDefinition {
  id: SoundId;
  label: string;
  category: SoundCategory;
  /**
   * Optional file in /sounds that overrides the synthesized version when
   * present. Every sound has a procedural fallback, so nothing is required.
   */
  file?: string;
}
