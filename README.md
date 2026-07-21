# Focus

A minimal, local-only focus app: Pomodoro timer, daily task list, ambient
sounds, and today-only statistics on a pure black interface.

Everything runs in the browser — **no login, no backend, no cloud, no
tracking**. State lives in `localStorage` and resets each day (settings are
preserved).

## Quick start

Requires [Node.js](https://nodejs.org) 20+.

```bash
git clone https://github.com/ArtemDolhyi/focus-app.git
cd focus-app
npm install
npm run dev
```

Then open the URL Vite prints (usually <http://localhost:5173>).

### Other commands

```bash
npm run build    # type-check + production build
npm run preview  # serve the production build locally
npm run test     # run the Vitest suite
npm run lint     # ESLint
```

## Features

- **Pomodoro timer** — work / short break / long break, fully customizable
  durations, automatic cycling with a long break every N sessions, and
  optional auto-start for breaks and work sessions.
- **Tasks** — add, edit, reorder (drag & drop), prioritize, complete, restore,
  and delete. Pick one task as the current focus; it earns a session each time
  a work session finishes. Optional deadlines and session estimates stay
  hidden until you add them.
- **Statistics** — today's focused minutes, sessions, completed tasks, streak,
  daily goal progress, and a 24-hour activity strip. No history is retained.
- **Ambient sound** — one sound at a time across six categories: Focus, Beats,
  Space, Instruments, Nature and Noise.
- **Appearance** — pure-black or softer dark, seven fonts, accent colors
  (monochrome by default), comfortable/compact density, and toggleable panels.
- **Keyboard shortcuts** — `Space` start/pause · `R` reset · `S` skip ·
  `N` new task · `1`/`2`/`3` session type · `M` mute · `Esc` close.
  Also listed in Settings → Shortcuts.

## Audio

Ambient sounds work out of the box: every sound has a **Web Audio synthesis
fallback**, so the app is fully functional with no audio files present.

The bundled MP3s are **not committed** to this repo — they come from
[Pixabay](https://pixabay.com/), whose license permits use inside an
application but not redistribution as standalone audio files. To use real
recordings instead of the synthesized ones, drop MP3s into `public/sounds/`
using the filenames listed in [`public/sounds/README.md`](public/sounds/README.md);
each file automatically overrides its synthesized counterpart.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Zustand (persisted stores) ·
dnd-kit · date-fns · lucide-react · Vitest + Testing Library

## Notes

- **Timer accuracy** — the timer is timestamp-based (start/end epoch ms), so it
  stays correct through tab throttling, sleep, and page refreshes. Sessions
  that elapse while the page is closed are completed on load, exactly once.
- **Daily reset** — the first load on a new local date clears tasks,
  statistics, and timer state while preserving all settings.
- **Resilience** — corrupted or unreadable `localStorage` falls back to
  defaults rather than crashing, and denied notification permission is handled
  gracefully.

## License

Application code is MIT licensed (see [LICENSE](LICENSE)). Audio files are not
included in this repository; any tracks you add carry their own licenses.
