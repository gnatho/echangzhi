PAST PASSIVE STUDIO — Classroom Tablet Game Pack
=================================================

HOW TO RUN
----------
1. Unzip the entire "past-passive-games" folder.
2. Open "index.html" in any modern browser (Chrome, Safari, Edge), OR upload
   the whole folder to your website / GitHub Pages (e.g. /past-passive/).
3. Zero external CDNs, npm packages, or internet required! All sound effects
   use the Web Audio API, Read Aloud uses built-in browser TTS, and scores save
   automatically in localStorage.

WHAT'S INCLUDED
---------------
- index.html               Main launcher and all 3 tap-only tablet games
- css/styles.css           11-inch landscape tablet layout, oversized touch buttons
- js/audio.js              Web Audio API SFX + Read Aloud (speechSynthesis)
- js/data.js               Editable data for all 3 games:
                             * 12 verified logic mysteries (4 shuffled suspects each)
                             * 5 Monkey Builders scenes (30 total defects)
                             * 50 Sentence Surgeon examples (4 categories)
- js/app.js                Complete SPA engine + player turn/score tracker
- assets/images/*.svg      5 built-in 4:3 cartoon vector scenes:
                             * treehouse.svg
                             * school.svg
                             * bakery.svg
                             * pyramid.svg
                             * garage.svg

USING THE 5 AI-GENERATED RASTER IMAGES (OPTIONAL)
-------------------------------------------------
The built-in SVG scenes work offline out of the box with zero missing files.
If you want to swap in the 5 illustrated raster images shown in chat:
1. Save them into assets/images/ using these exact filenames:
     treehouse.jpg
     school.jpg
     bakery.jpg
     pyramid.jpg
     garage.jpg
2. On the Home screen, tap "Art: Built-in SVGs" to switch it to
   "Art: Custom JPG/PNG" (or set useRasterImagesDefault: true in js/data.js).
   All hotspot pins (x%, y%) are pre-aligned for BOTH image sets!
   (If a .jpg file is missing, the game falls back cleanly to the .svg.)
