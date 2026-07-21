import { useAmbientAudio } from "../hooks/useAmbientAudio";
import { useAppearance } from "../hooks/useAppearance";
import { useDailyReset } from "../hooks/useDailyReset";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import { useTimer } from "../hooks/useTimer";
import { AppLayout } from "./AppLayout";

export function App() {
  useDailyReset();
  useTimer();
  useKeyboardShortcuts();
  useAmbientAudio();
  useAppearance();
  return <AppLayout />;
}
