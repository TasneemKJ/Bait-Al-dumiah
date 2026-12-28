# Architecture

Static site, no bundler at runtime: `scripts/build.mjs` copies `index.html`, `src/` and `public/` into `dist/` with local Three.js (`dist/vendor`). WebGL2 required; a recovery screen appears if graphics fail.

## Layers
- `src/content.js`, `src/locale-data.js`, `src/i18n.js`: data and bilingual copy (`SAVE_KEY` lives in content.js). `locale-data.js` merges the copy tables split by domain: `locale-rituals.js`, `locale-story.js`, `locale-house.js`, `locale-keepsakes.js`.
- `src/simulation.js`: all state and rules (`createState`, `step`, `care`, `place`, rituals, story, `restore`). Pure data, no DOM, no WebGL. Helper pure modules: `stitch-path.js`, `lullaby-score.js`, `night-score.js`, input adapters (`tea-input.js`, `stitch-input.js`, `chime-input.js`, `carry-gesture.js`).
- `src/render/`: Three.js world (`world.js`, `house.js`, dolls, props, cameras, `visual-policy.js` for lighting, detail and framing). Reads state, never mutates it.
- `src/ui.js`, `*-ui.js`, `object-controls.js`, `room-views.js`, `resident-label.js`: DOM shell, panels, ribbons, ritual overlays. Styles in `src/*.css`.
- `src/home-session.js`: cold-entry and safe persistence boundary; `src/home-ui.js`/`home.css`: inactive Home and flat preferences.
- `src/intro-ui.js` (overlay, skip, grab), `src/intro-sound.js` (score player) with `src/intro-score.js` (pure cue table) and `src/render/intro-camera.js` (path, veil, velocity): the first-launch intro. While it plays the loop renders without stepping the simulation; the settle beat and every skip hand off to the play camera spring in `src/render/camera-motion.js`.
- `src/main.js`: runs the gated loop and wires everything; `?debug=1` exposes `window.dollhouse`.

## Rules
1. State changes only in `simulation.js` functions; UI calls them then re-renders. Tell, don't ask: the UI reads a command's result (`replayActivity`, `endActivity().storyResult`, `useDecor().room`, `mendDoor().opened`) or a named query (`physicalActivity`, `dollRoom`, `PHYSICAL_ACTIVITIES`) instead of inspecting raw state to re-derive a rule.
2. Saves: key `bait-al-dumiah.v1`, version 1. `restore()` whitelists, clamps and defaults every field; no saved HTML, renderer objects or wall-clock catch-up. Events are transient. Saved sound intent is retained; audio remains disabled until a Play or Sound gesture.
3. All copy has English and Arabic entries; direction switches with language.
4. No remote assets or analytics.
5. Budgets (phone profile 390x844, dpr 3, 4x CPU throttle, measured by `scripts/perf_check.py`, weekly in `full-suite.yml`): dist at most 7.5 MB, of which the three dolls take 5.1 MB (raised from 2 MB on 2026-12-27, when they came from Blender); ready in at most 25 s under software WebGL; under 400k triangles and 388 draw calls; median CPU time of one animation-frame callback at most 33 ms under 4x throttle (30 fps headroom; measured 27.1 ms, p90 43 ms, on 2026-10-05). Main-thread task time and SwiftShader wall-clock frame time are reported only: they measure the software GPU, not a phone. `play_check.py` also enforces the triangle and call ceilings. Both count the frame itself, not the two mirrors (`src/render/mirror.js`), which draw the house again without its small parts: the table's about 235 calls, the water's about 65. At rest each is drawn every third frame, never both in one; while the camera moves the table's is drawn on every frame. A mirror never takes the shadow map, because things are missing from it. The net of light in the basin (`src/render/caustics.js`) is one drawing of 14,400 points into a 192 px picture, every other frame while the basin is in view: no triangles.
6. Saves: `SAVE_VERSION` and `migrate()` in `simulation.js`; `readSave()` reports unreadable or newer saves, and `home-session.js` keeps them under `bait-al-dumiah.v1.backup` after Play and before a fresh house is saved; backup failure blocks canonical replacement. Export/import in Settings uses the same validation.
7. Hidden tabs pause; held tea, needle and chimes release safely.

## Tests
`tests/*.test.mjs` (node:test) cover simulation, content copy, gestures and CSS policy; `tests/architecture.test.mjs` enforces the layers, no import cycles, and with no exceptions 500 lines and 40 kB per module, 120 characters per line and 60 lines per top-level function; `tests/art-*-checks.js` are run in the browser by `scripts/art_check.py`. Browser scripts in `scripts/` drive the built game with Playwright.

## Cold-entry boundary
The first frame only sets the house in place; its shaders are then built a few at a time (`src/render/warm-start.js`) and `onReady` offers Play over a drawn house. Home renders the native house with zero delta and hides/inerts all gameplay UI. It never calls simulation step or writes `bait-al-dumiah.v1`. One Play/Continue activation starts normal play. A separate `bait-al-dumiah.v1.preferences` record stores whitelisted Home settings with their canonical-settings base; a newer canonical save wins over a stale record. Entry re-reads the exact canonical bytes and refuses changed, deleted or unreadable identity without changing the existing state/renderer binding. The same entry slot becomes explicit Reload recovery. Writes repeat that identity check; only successful owned saves advance the expected bytes. Home is the first simplification slice; current gameplay remains dense.

## Pinned-main integration boundary
Main 211c1f02 adds Larger text, save migration/import/export, PWA assets, wider portrait whole-house framing and resident wish glow. The Home feature keeps its measured room/selection/rotation controller; `houseFraming` passes room insets through unchanged while widening only the whole-house view. The existing accessible fold owns the unread-clue marker. Return greetings wait until entry, and native performance measurement enters the actual game once before sampling. All integrated native geometry, performance and interaction claims require fresh exact-source evidence.

## Optional cinema
`film-ui.js` owns one native modal and its transient clock/focus/visibility state; `film-sound.js` owns gesture-only audio and disposal. `render/film-scene.js` builds a separate read-only miniature, batches its held resident poses, and authors camera/captions. It never steps or saves canonical simulation. The main loop retires rendering while this screening is active. All visible copy stays in `i18n.js`. Standalone videos and production WAVs live under `film/`, outside `dist/`; instructions are in `film/README.md`.
