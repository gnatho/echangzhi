# Project Context Summary

## Project Identity

- **Name**: Phonics Game / Word Grid Game
- **Core Purpose**: Educational HTML5 web application for teaching phonics, vocabulary, spelling, and grammar to children
- **Tech Stack**: Plain HTML5, CSS3, Vanilla JavaScript (no frameworks, no build system)

---

## Target Device & Performance Profile

All pages and games must run smoothly on the classroom tablet:

| Spec | Value |
|------|-------|
| Screen | 11" IPS LCD, **1920 × 1200**, landscape |
| Chipset | Qualcomm **Snapdragon 685** (Adreno 610 GPU) |
| Memory | 8 GB RAM |
| Input | Touch only (no hover, no mouse assumptions) |

### Performance rules (mandatory for new games/pages)

1. **Link `static/performance.css` last** in `<head>`, after the page's own
   stylesheet. It removes GPU-heavy decoration automatically on touch
   devices while leaving desktop rendering unchanged.
2. **Never animate `background-position`/gradients** full-screen. Static
   gradients only.
3. **No `backdrop-filter`** on large panels. Use a solid or lightly
   translucent background instead.
4. **No full-screen blurred decorative layers** (large `filter: blur()`
   blobs). Decorative layers belong in `.bg-decor` / `.bg-blobs`, which the
   performance profile hides on touch devices.
5. **Animate only `transform` and `opacity`.** Avoid animating `box-shadow`,
   `left`/`top`, SVG `stroke-dashoffset`, or layout properties.
6. **Cap canvas backing stores at `1.5 × devicePixelRatio`** (Snakes uses
   this for its win confetti).
7. Avoid infinite ambient animations on large elements; finite feedback
   animations (dice, token hop, correct/incorrect) are fine.
8. Test at **1920 × 1200 landscape**; use `dvh` units and `clamp()` so the
   layout fills the 16:10 screen without clipping.

---

## Architecture Map

```
PHONICS GAME/
├── index.html              # Main Word Grid Game entry point
├── script.js               # Main game logic (1420 lines)
├── data.js                 # Word data, phoneme sets, grammar units
├── styles.css              # All styling (1101 lines)
├── keys.html               # Keyboard helper page
├── words_data.json         # Word vocabulary data
├── amity.db               # SQLite database (likely for progress tracking)
├── games/                  # Additional mini-games
│   ├── index.html          # Game chooser/launcher
│   ├── chooser/            # Grammar word-choosing game (2-player)
│   ├── memory/             # Memory matching game
│   ├── shooter/            # Target shooting game
│   ├── snakes/             # Snakes & Ladders board game
│   └── bomberman/          # Bomberman-style game (WIP)
└── static/
    ├── audio/              # MP3 audio files for words
    ├── imgs/               # Image assets (words/)
    └── performance.css     # Shared tablet GPU/performance profile
```

### Key Files
| File | Purpose |
|------|---------|
| `script.js:1-82` | Audio synthesizer (Web Audio API) |
| `script.js:85-117` | Word formatting, grid layout calculation |
| `script.js:230-325` | Word grid generation and cell click handling |
| `script.js:329-508` | Spin wheel feature |
| `script.js:510-908` | Grammar activities (reorder, fill-in-blank) |
| `script.js:910-1420` | Spelling activity with keyboard |
| `data.js:2-110` | Phoneme sets (short vowels, long vowels, digraphs, blends, etc.) |
| `data.js:112-197` | Level-based vocabulary units (levels 0-6) |
| `data.js:202-386` | Grammar units with sentence reorder/fill activities |

---

## Coding Standards

### Pattern Preferences
- **Vanilla JS only** - No frameworks, no build tools
- **ES6+ features** - Classes in bomberman game use `import`/`export`
- **DOM-first** - Direct DOM manipulation via `document.getElementById`, `createElement`
- **Event-driven** - Click handlers, addEventListener patterns
- **CSS Grid/Flexbox** - Responsive layouts, no external CSS frameworks

### Error Handling Style
- Minimal error handling - graceful degradation for missing audio/images
- `try/catch` rarely used; failures handled via `.catch()` on Promises
- Audio fallback: `speechSynthesis` TTS if audio file missing

### Styling Conventions
- Force light mode (dark mode override in CSS)
- Mobile-first responsive design
- Touch-friendly (large tap targets, `touch-action: manipulation`)
- Portrait lock via CSS transform for landscape-only games
- CSS custom properties NOT used - hardcoded colors throughout

### Audio System
- Web Audio API for synthesized sounds (tones, arpeggios)
- HTML5 Audio for word pronunciation MP3s
- Speech Synthesis fallback for spelling words

---

## Current Status

### Fully Functional
- ✅ **Main Word Grid Game** - Core phonics game with modes: Phonics, Levels, Grammar
- ✅ **Spin Wheel** - Reward/spin mechanic with animations
- ✅ **Grammar Activities**:
  - Sentence reordering (drag words to form sentences)
  - Fill-in-the-blank (multiple choice)
  - Spelling activity with picture hints and audio
- ✅ **Audio System** - Synthesized effects + word pronunciation
- ✅ **Responsive UI** - Works on tablets/mobile
- ✅ **Game Chooser** - Launcher for mini-games

### Work-In-Progress
- 🔄 **Bomberman game** - ES6 module structure started (`map.js` visible in editor)
- 🔄 **Additional mini-games** - Memory, shooter, snakes mostly complete

---

### Town Game (`games/town/`)

- `index.html`, `town.js`, and `town.css` implement the town builder and place-question activity. Street generation randomly shows five to seven of the ten places; automatic mode asks about all ten in shuffled order.
- Correct automatic answers award one point. Incorrect answers and timeouts award no point. The compact time-limit selector offers 5, 8, 10, 15, or 20 seconds and remembers the choice in local storage.
- Question MP3s are preloaded from `games/town/data/audio/{place-id}.mp3`. Browser speech synthesis is the fallback when a clip is unavailable.
- To generate or refresh the ten clips, set `INWORLD_API_KEY` to the Basic credential from the Inworld portal and run `python games/town/data/generate_questions.py`. The generator uses Inworld TTS-2 with Nate, English (`en-US`), speed `0.9`, stable delivery, and MP3 audio at 22.05 kHz. It writes the MP3s and `games/town/data/questions.json`; pass `--force` to regenerate existing clips. Keep API keys out of the repository.

### Comparatives & Superlatives (`games/comparatives/`)

- Six teacher-operated grammar games for Grade 3–4 on the shared landscape tablet: Comparison Challenge, True or False?, Fix the Sentence, The Ranking Game, Superlative Quiz Show, and Comparative or Superlative?. Students answer aloud; the teacher only taps REVEAL / PREVIOUS / NEXT / RESTART / MENU — no scoring, timers, TTS or audio.
- One page serves all six as a single hub entry: `index.html` (internal menu + game screens, optional `?game=<id>` deep links), `comparatives.js` (shared engine), `data.js` (question banks, 14–15 per game, kept separate from presentation), `comparatives.css` (linked before `static/performance.css`). Exactly one tile ("Comparatives & Superlatives") at the top of `games/index.html` opens the internal menu — do not add six separate hub tiles.
- Landscape only: a portrait rotate-warning overlay covers the page. Emoji visual size (`--s` scale per item, baseline-aligned, container-height capped) makes size/height differences answerable from the pictures; price tags (£) make expensive/cheaper objective. Ranking order questions reveal letter sequences and number badges (no drag-and-drop); Quiz Show opinion questions show a sample "I think …" sentence and mark nothing wrong.
- Registered in `sw.js` precache (version bumped), `version-registry.json`, and `version-display.js` as `comparatives-games`.

### Super Minds 2 · Page 47 — Food Games (`books/sm2-p47/`)

- Two teacher-operated food games for Grade 3–4, reached from **Books → Super Minds 2 → Page 47** (`Would You Like…?` tile in `books/index.html`). They intentionally do **not** appear in the Games hub (`games/index.html`).
- `index.html` is the Page 47 landing page with both games; `picnic.html` is **Build Your Picnic Basket** (20 foods in row-major order, YES PLEASE / NO THANK YOU, flying-food animation into the basket, end-of-picnic overview); `articles.html` is **A, AN or SOME?** (20 foods in the fixed mixed order `FOOD_ARTICLE_ORDER`, pick A/AN/SOME, REVEAL ANSWER, full question speech bubble, short “Use AN before apple.” explanation, finish screen with the three rules).
- Shared files: `food-common.css` (top bar, buttons, speech bubbles, FoodSprite, rotate warning, static picnic scene), `food-data.js` (20-food data with article/category/emoji/row/col plus `createFoodSprite`), and `assets/food/food-spritesheet.png` (the supplied 5×4 sheet, used by both games as the primary illustration source).
- To replace the graphics later, overwrite `assets/food/food-spritesheet.png` with another 5×4 sheet in the documented row-major order. `FoodSprite` crops each cell with CSS and shows the food emoji as a fallback if the image fails to load.
- Landscape only with a portrait rotate warning; no TTS/audio, scoring, points, timers or student accounts. Teacher taps the controls; students discuss and answer aloud.
- Registered in `sw.js` precache (bump `VERSION`), `version-registry.json`, and `version-display.js` as `sm2-p47-games`; `books` version bumped to 1.0.2.

### Super Minds 5 · Page 35 — BE GOING TO Adventure Games (`books/sm5-p35/`)

- Three teacher-operated adventure games for ages 12–14, reached from **Books → Super Minds 5 → Be Going To — Adventure Games** (`books/index.html`). They intentionally do **not** appear in the Games hub (`games/index.html`).
- `index.html` (with `going-hub.css`) is the landing page with three hero cards: **The Mystery Mission** (purple + jungle green), **Survive the Island** (tropical blue + green) and **The Travel Challenge** (orange + sky blue). All three run through the single `play.html?game=mystery|island|travel` shell.
- Shared files: `going-common.css` (theme palettes, shells, rotate warning, top bar, teacher buttons, reduced motion), `going-play.css` (question layout, clue widgets, finish screens), `going-to-data.js` (42 questions: 3 games × 14, four stages each — Recognition, Understanding, Application, Challenge — plus finish metadata), `goingToAssets.js` (central asset manifest + `get`/`createImage` helpers), `going-to-engine.js` (presentation state machine: question rendering, pick/reveal/prev/next/restart, widget builders, finish screens).
- Controls on every question: `PREVIOUS`, `NEXT`, `REVEAL ANSWER`, `RESTART`, `BACK TO MENU`. Before reveal nothing marks the correct option. After reveal the correct choice turns green (`✓ Correct`), a wrong pick is flagged, other options dim, a concise explanation appears, and the illustration + question stay visible. No auto-advance. No TTS/audio, scoring, points, timers or accounts.
- Clue widgets rendered from data: `teamBar`, `routeMap`, `clueCard`, `brokenSentence`, `wordTiles` (seeded deterministic shuffle that never matches the authored order), `itemGrid` (uses `items` or `travelItems` sprites), `islandMap`, `destinations` (city emoji fallback), `itinerary`. Markup is plain DOM built by the engine.
- Finish screens: Mystery = `mysteryTempleDetail` + inline SVG golden chest/treasure badge; Island = `islandSettingDetail` + safe-camp badge; Travel = boarding-pass style trip board built from `finish.trip` (5 stops, 3 legs) with travel-document sprites, plus three speaking prompts in `finish.prompts`.
- Graphics: sliced from `assets/source/going-to/be-going-to-master-sheet.jpg` (2000×1333, not served/precached) by `scripts/slice_going_to_assets.py` into 11 borderless panels (`assets/images/going-to/*.png`) and 16 `--split-items` sprites (`items/` ×9, `travel-items/` ×7). `scripts/preview_crops.png` is the labelled verification contact sheet. To upgrade artwork later, replace the PNGs or edit `books/sm5-p35/goingToAssets.js`; `travelFinish`, `destinations.*` and `mysteryTreasureReveal` are optional high-res swap slots with graceful fallbacks.
- Landscape-first; portrait shows a rotate-device warning via CSS media query (no orientation-lock APIs). `static/performance.css` is linked last on `index.html` and `play.html`; animations are finite `transform`/`opacity` only.
- Registered in `sw.js` precache (`VERSION` bumped to 1.3.18), `version-registry.json`, and `version-display.js` as `sm5-p35-games`; `books` version bumped to 1.0.3.

### Super Minds 6 · Page 35 — Past Passive Studio (`books/sm6-p35/`)

- Three tap-only tablet games for shared landscape play, reached from **Books → Super Minds 6 → Past Passive Studio** (`books/index.html`). They intentionally do **not** appear in the Games hub (`games/index.html`).
- `index.html` is a single-page shell with three views: **Who Was It Framed By?** (12 logic mysteries with shuffled suspects and Past Passive clues), **Monkey Builders** (5 illustrated scenes, 30 defects to fix) and **Sentence Surgeon** (50 tap-to-fix sentences in 4 categories).
- Shared files: `css/styles.css` (landscape tablet layout, oversized touch targets), `js/audio.js` (Web Audio SFX + Read Aloud via `speechSynthesis`), `js/data.js` (all editable content: mysteries, builder scenes, surgeon sentences, `useRasterImagesDefault`, and `presetNames` — the Main Menu "Edit Student Names" quick-tap chips, set to the class roster `username`s sorted A–Z), `js/app.js` (SPA engine, player turn/score tracker, localStorage progress).
- Art: five built-in 4:3 SVG scenes in `assets/images/` (`treehouse`, `school`, `bakery`, `pyramid`, `garage`) work offline by default. Optional 5 illustrated JPGs with the same filenames can be dropped in and enabled with the in-game `Art:` toggle or `useRasterImagesDefault: true`; hotspot pins are pre-aligned for both sets and missing JPGs fall back to the SVGs. The JPGs are not precached (about 12 MB) — only the SVGs are.
- No external CDNs or network calls; TTS uses built-in browser voices and scores save in localStorage.
- Integration: `Books` link in the top bar returns to `books/index.html`; `static/performance.css` is linked last; `data-component="sm6-p35-games"` drives the version badge via `version-display.js`.
- Registered in `sw.js` precache (`VERSION` bumped to 1.3.20), `version-registry.json`, and `version-display.js` as `sm6-p35-games`; `books` version bumped to 1.0.4.

### Super Minds 6 · Page 37 — Quantifier Games (`books/sm6-p37/`)

- Three individual-student tablet games for `a lot of / lots of / a few / a little`, reached from **Books → Super Minds 6 → Quantifier Games** (`books/index.html`). They do not appear in the Games hub.
- `index.html` is the game hub and vocabulary overview; `play.html` is the unified runner (`?game=blind-point`, `?game=save-jungle`, `?game=memory-match`); `gallery.html` previews all 16 noun pairs (32 inline SVGs) with per-card `.svg` download.
- Shared files: `css/styles.css` (landscape tablet layout, `overflow-x: clip`, `clamp()`), `js/config.js` (`unitId: 'sm6-p37'`, `storagePrefix: 'sm6_p37_'`), `js/audio.js` (Web Audio SFX + optional TTS), `js/students.js` (individual roster, fair random picker, streaks/accuracy, CSV export, localStorage), `js/svgs.js`, `js/data.js` (16 countable/uncountable noun pairs), `js/app.js` (topbar, student bar, roster modal, toasts, confetti) and `js/game-*.js` (Blind Point & Race, Save the Jungle!, Memory Match).
- Initial roster loads the shared `data/students.js` class list (25 single-name `username`s sorted A–Z, matching Page 35), keeping `DEFAULT_NAMES` as a fallback; player names are saved in `localStorage`.
- No external CDNs or network calls; all art is inline SVG.
- Integration: `📚 Books` link in the topbar returns to `../index.html` on all three pages; `static/performance.css` is linked last; `data-component="sm6-p37-games"` drives the version badge via `../../version-display.js`.
- Short-landscape fit (e.g. 1280×800 browser window): a `(orientation: landscape) and (min-width: 900px) and (max-height: 900px)` block in `css/styles.css` compacts the shared chrome and caps the 4:3 boards (`.bp-grid`, `.mm-grid`) from viewport height so every Memory Match row (3 or 4 rows) and Blind Point board stays fully on screen without scrolling; Save the Jungle panorama/card zone is compacted the same way.
- Topbar has a `⛶` fullscreen toggle (`#fs-toggle`) on all three pages (`AppUI.mountFullscreenButton` in `js/app.js`, supports `webkit` prefixed APIs, reflects state with `.on`).
- Registered in `sw.js` precache (`VERSION` bumped to 1.3.23, also precaching `data/students.js`), `version-registry.json`, and `version-display.js` as `sm6-p37-games`; `books` version bumped to 1.0.5.

### Reading Explorer (`reading_explorer/`)

- Reached from the main hub (`index.html`) via the **🧩 Extras** button, which opens an Extras screen with two tiles: **🎓 Uni** and **📚 Reading Explorer** (add future extras as more tiles on that screen). Live URL: `https://gnatho.github.io/echangzhi/reading_explorer/`
- `reading_explorer/index.html` is the bookshelf hub (five level cards, Levels 1–5) and `reading_explorer/reading-explorer.css` is the one shared stylesheet for the hub and every level page. Each level page sets an accent class (`lv1`…`lv5`) on `<body>`; `static/performance.css` is linked last on all of them.
- Level template pages: `reading_explorer/level-{1..5}/index.html` — identical template per level (breadcrumb, level hero, units list, prev/next level nav). Levels with no units yet show a "No units yet" empty state.
- Current content: **Level 1 → Unit 1B "What Makes an Olympic Champion?"** at `reading_explorer/level-1/unit-1b/index.html`, **Level 3 → Unit 12A "Defying Gravity"** at `reading_explorer/level-3/unit-12a/index.html`, and **Level 4 → Unit 1A "The Visual Village"** at `reading_explorer/level-4/unit-1a/index.html` (interactive readers with Reading / Comprehension / Reading Skill / Vocabulary tabs, tap-a-word vocab popovers and scoring). Unit 1B is vanilla CSS/JS with no external dependencies; Units 12A and 1A keep the provided Tailwind-CDN + Google Fonts setup because their markup and JS toggle Tailwind classes at runtime. All use `overflow-x: clip` on `html, body` — do not change this to `hidden`: with `static/performance.css` linked (`overscroll-behavior: none` on `body`), `overflow-x: hidden` traps wheel/touch scrolling in `body` (see commit `08619f6`).
- Unit 1A is config-driven: the backend definition is `scripts/unit12a-teacher-admin/units/re-l4-u1a.json` (35 graded items across seven sections plus three unscored `open_text` keys), deployed to `/var/www/unit12a/units/`; the page posts to `/api/units/re-l4-u1a/submissions` and supports `?session=<lowercase-slug>` with the default 60-student cap. No per-unit backend code is used.
- To add a unit: copy an existing unit folder under its level (e.g. `reading_explorer/level-3/unit-12b/index.html`), add a unit card to that level page following the Unit 12A card markup, update the hub card text/counts if the level becomes available, and register the new files in `sw.js` (precache list) and `version-registry.json` / `version-display.js` (`reading-explorer` component).

### Uni (`extras/uni/`)

- University teaching tools, reached from **🧩 Extras → 🎓 Uni** (`extras/uni/index.html`). Extras lives inside `index.html`; `index.html?screen=extras` deep-links straight back to that screen (used by the Uni back links).
- `pairs.html` is the former root `uni.html` (split-screen random pair picker + 3:00 countdown). The root `uni.html` is now a tiny redirect to `extras/uni/`, so the production URL `https://gnatho.github.io/echangzhi/uni` keeps working.
- `countdown.html` + `countdown.js` is a standalone classroom countdown (1/2/3/5/10/15 min presets, ±30 s, ring depletes, soft two-tone chime with a mute toggle, last duration remembered in `localStorage`). This is the only Uni page with sound.
- `story-exam.html` + `story-exam.css` + `story-exam.js` is the oral exam. The cover is a **story picker**: 43 numbered buttons arranged clockwise from 12 o'clock evenly by arc length around a central gold **Random** button (a single ellipse on tablet/desktop; two concentric rings on narrow screens, both laid out in JS by `layoutOrbit()`). Students pick a number or press Random; the picker stays on screen with a **Loading** spinner over the Random button while the chosen image is preloaded and decoded, and the exam is only revealed once the new picture is ready (so a slow connection never shows the previous story). The chosen story unfolds, prep countdown starts (default 15 s) → **Start speaking** appears when it reaches 0 (waiting longer is fine, or use *Skip prep*) → speaking counts **up** in seconds with a ring that fills to the target (default 60 s) and a real `m:ss` timer below; past the target it turns gold and keeps counting with `+N s past target` — **no sound at all**. **Finish** returns to the picker with the last result shown and the used number disabled (slashed). If an image fails to load, the story is not marked used and the picker shows a retry message.
- Numbers map to story files through a shuffled permutation created once per **browser session** in `sessionStorage` (`uni.storyExam.session.v1`, alongside the used pool), so the number-to-picture order stays fixed for the whole exam (including page reloads in the same tab) and gets a fresh random order after the browser is closed/reopened. Each story can be picked only once per session; when all 43 are used, Random starts a new round with a fresh shuffle and empty pool (never repeating the story just shown).
- Settings (gear on the cover only): prep 10/15/20/30/45 s and speaking target 30/45/60/90/120/180 s, persisted in `localStorage`; the deck row shows *N of 43 used this session* and **Reset & shuffle…**. The discreet **↺** button in the top bar (visible on the cover, hidden during an exam) and the settings button both open a **confirmation dialog**; confirming clears the used pool, shuffles the numbers again, clears the last-student result and shows *All 43 stories reset* on the cover. The old cross-day `localStorage` pool (`uni.storyExam.pool.v1`) is removed on load. `story-list.js` is the generated manifest (`window.STORY_IMAGES`).
- Story images: `extras/uni/story-images/story-01.jpg` … `story-43.jpg`, square 800×800 progressive JPEG q80 (~6 MB total, precached by `sw.js`). The 2K originals stay in `data/images/story-telling-exam/RAW_DO_NOT_UPLOAD_TO_GITHUB/` and are **gitignored** — never commit them. After adding/changing originals, run `python scripts/compress_story_images.py` to regenerate the images and `story-list.js`.
- Registered in `sw.js` precache (`VERSION` bumped to 1.3.26), `version-registry.json`, and `version-display.js` as `uni-hub`, `uni-countdown`, `uni-story-exam` (1.0.2), and `pair-selector-uni`; `hub` bumped to 1.0.5.

## Entry Points

### Run the Main App
```
# Open directly in browser (no server needed)
index.html
```

### Run Game Chooser
```
games/index.html
```

### Testing/Development
- No build commands required
- No npm install or test runners
- Simply open HTML files in modern browser (Chrome, Firefox, Edge)
- For ES6 module games (bomberman), may need local server:
  ```bash
  python -m http.server 8000
  # or
  npx serve
  ```

### Key Features to Test
1. Select phonics mode → choose vowel/digraph/blend set → tap words for scores
2. Spin wheel → random reward (+1 to +3, 0, -1)
3. Grammar mode → sentence reorder OR fill-in-blank OR spelling
4. Spelling with picture toggle and audio playback

---

## Notes for Future Sessions

- Active development appears to be on the bomberman game (ES6 modules)
- Main game is stable but could benefit from refactoring (1400+ line script.js)
- Audio files stored as `static/audio/{word}.mp3`
- Word images expected at `static/imgs/words/{word}.jpg`
