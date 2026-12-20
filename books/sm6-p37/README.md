# Super Minds 6 • Unit 3 • Page 37 — Quantifier Classroom Games

Offline, zero-dependency HTML/CSS/JS game pack for teaching **a lot of / lots of / a few / a little**, built with an **individual student roster** (no teams), custom storybook inline SVGs, and landscape tablet-first layout.

## What's Inside
- `index.html` — Game Hub launcher, active student bar, and vocabulary overview.
- `play.html` — Unified game runner (`?game=blind-point`, `?game=save-jungle`, `?game=memory-match`).
- `gallery.html` — Visual preview of all **16 fresh noun pairs (32 custom vector SVGs)** with one-click `.svg` download.
- `css/styles.css` — Responsive tablet-first styles using `clamp()`, `overflow-x: clip`, explicit 4:3 card grids (preventing collapsed flip cards), and tactile 3D button states.
- `js/config.js` — Unit metadata and optional `apiBase: null` hook for future backend syncing.
- `js/students.js` — Individual student manager (up to 60 names, fair random picker prioritizing fewest turns, streak/accuracy tracking, manual `+1` / `-1` score adjustments, CSV export, `localStorage` persistence). Initial roster loads the shared class list in `../../data/students.js` (25 single-name `username`s sorted A–Z, matching Page 35), with a built-in fallback.
- `js/svgs.js` — 32 bespoke illustrated SVG scenes (`viewBox="0 0 280 210"`) + dynamic 10-tree Jungle Panorama SVG. Automatically prefixes `<defs>` IDs per render so gradients/clipPaths never collide.
- `js/data.js` — 16 fresh contrasting pairs (zero overlap with the textbook's 6 pairs):
  - **Uncountable (`a little` / `a lot of`):** juice, cola, soup, paint, sand, rice, honey, snow
  - **Countable (`a few` / `lots of`):** toys, cookies, pencils, stars, apples, balloons, trees, shells
- `js/audio.js` — Web Audio API sound effects + optional Web Speech TTS pronunciation.
- `js/app.js` — Shared topbar, student switcher bar, roster/leaderboard modal, confetti, toasts.
- `js/game-blind-point.js` — **Game 1: Blind Point & Race** (Activity 3 upgrade).
- `js/game-save-jungle.js` — **Game 2: Save the Jungle!** (countable/uncountable sorter + chant).
- `js/game-memory-match.js` — **Game 3: Memory Match: Big vs. Small Pairs**.

## How to Run / Deploy
1. **Offline (PC or Android tablet):** Extract the ZIP and open `index.html` in Chrome/Edge/Firefox. Works completely offline (no CDNs, no npm, no build step).
2. **GitHub Pages (`gnatho.github.io/echangzhi`):** Drop the folder into `/books/sm6-p37/` inside your repository and push. All asset paths are relative.
