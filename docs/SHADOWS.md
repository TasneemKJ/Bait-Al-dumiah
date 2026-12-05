# Bait Al-dumiah shadows bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1 · 2026-12-04 · changes need the owner

Where shade comes from and how strong it is. Every concrete value names the file and the constant or function it
comes from. Hidden `check:` tags hold exact text in that file. The lights that cast these shadows are in
[LIGHTS.md](LIGHTS.md); palette is in [STYLE.md](STYLE.md); the moving shadow at the window is mood and belongs to
[ATMOSPHERE.md](ATMOSPHERE.md) for its timing, here for its look.

## 1. The rule
Three layers of shade, from cheap to costly: soft blob shadows that are always there, a real shadow map from the
key light only on the high detail tier, and one CSS vignette over the whole screen. Nothing is pure black: shadow
colours are plum and ink.

## 2. The shadow map (high tier only)
- One caster: the key directional light, map 2048 x 2048, PCF soft, camera box left -9, right 9, top 12, bottom -5,
  near 1, far 35; normal bias 0.035, bias -0.0003 (`buildScene`, `src/render/world-scene.js`).
<!-- check: src/render/world-scene.js ::  key.castShadow=true;key.shadow.mapSize.set(2048,2048); -->
- The ground under the house is a `ShadowMaterial` plane at opacity 0.15 at y -0.70: it shows only shade, never a
  floor colour.
<!-- check: src/render/world-scene.js :: new T.ShadowMaterial({opacity:.15}) -->
- The map is on only when the detail tier is "high" (`detail()`, `src/render/visual-policy.js`, `shadows:
  level==='high'`); `renderFrame` turns `renderer.shadowMap.enabled` on or off when the tier changes
  (`src/render/world-frame.js`). Auto picks "low" on any screen whose short side is under 700 px, so a phone on Auto
  draws no shadow map; an iPad on Auto does.
<!-- check: src/render/world-frame.js :: renderer.setPixelRatio(budget.pixelRatio);renderer.shadowMap.enabled=budget.shadows;resize()} -->
- What casts: every mesh made by `primitives.js` `mesh()` casts and receives by default; doll parts and fingers cast.
  Opted out to keep the budget: music-box small parts ("Small parts cast no shadow", `src/render/music-boxes.js`),
  the mischief things (`src/render/mischief-art.js`), restoration shelf pieces (receive only,
  `src/render/restoration.js`).
<!-- check: src/render/restoration.js ::   // out of the shadow pass leaves the full house within its geometry budget. -->
- Doll portraits are rendered with the shadow map turned off and then restored (`src/render/doll-portraits.js`).

## 3. Blob and contact shadows (every tier)
- Under each doll: a 0.90 x 0.66 soft-mask quad, plum `0x453041`, opacity 0.35, just above the floor
  (`src/render/dolls.js`).
<!-- check: src/render/dolls.js ::    new T.MeshBasicMaterial({map:softTexture(),color:0x453041,transparent:true,opacity:.35, -->
- Under each room's furniture group: a 3.7 x 2.75 glow-mask quad `0x422535` at 0.17, with the comment "Contact shadows
  remain available even in battery-friendly shadowless mode" (`src/render/ornaments.js`).
<!-- check: src/render/ornaments.js ::   // Contact shadows remain available even in battery-friendly shadowless mode. -->
- The film has its own contact helper (`contact()` in `src/render/film-scene.js`) for cups, the tea pot and dolls.
- Placed keepsakes, the canary and story props: no blob of their own; on the low tier they read only through the
  room's plinth shade. OBJECTS.md lists them.

## 4. Moving shade
- **The passing shadow**: a blurred lattice and jasmine shape (`passingShadow`, `src/render/levantine-setting.js`),
  ink blue `0x172031`, crossing the studio shutter once every 72 s of night at up to 0.18 opacity ("enough movement to
  suggest a presence without drawing a person"). Timing is `nightFrame` in `src/night-score.js` (ATMOSPHERE.md); it is
  0 under reduced motion.
<!-- check: src/night-score.js ::   shadow: reducedMotion ? 0 : night*.18*passage, -->
- **Room veils**: when one room is focused the others dim behind a veil to 0.33, tinted from day to night colour
  (`tint`, `src/render/room-frame.js`).

## 5. The vignette and grain
- One CSS layer, `#app::after`, between the canvas and the HUD: a radial darkening to `#4a32301f` at the edge plus
  an SVG fractal-noise paper grain, opacity 0.5; it takes no touches (`src/visual-upgrade.css`).
<!-- check: src/visual-upgrade.css :: #app::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none; -->
- At night it rises to 0.64 (`.night #app::after`), and it is hidden for players who ask for more contrast or less
  transparency. `tests/vignette-layer.test.mjs` guards all three.
- The first-launch intro has its own paper vignette (`src/intro.css`).

## 6. Not decided in code
- A shadow direction rule for code-drawn props (all shade comes from the one key light, so it is consistent by
  construction, but nothing checks it).
- Whether phones should get the shadow map; today they never do on Auto (see Contradictions).

## Recipes

### Recipe: Give a new object a shadow
1. Build it with `primitives.js` helpers; they cast and receive by default. For tiny parts set `castShadow=false`
   to save the budget, as music boxes do.
2. If it stands on a floor and must read on phones (low tier), add a soft-mask blob: a plane with `softTexture()`,
   plum `0x453041` or `0x422535`, opacity 0.17 to 0.35, `depthWrite:false`, rotated flat a hair above the floor.
3. Mark the blob `userData.noBatch=true` if it moves with the object.
Gate: `npm test` (architecture and triangle budget in `tests/`), then `python scripts/perf_check.py` (under 400k
triangles, 388 draw calls) and `python scripts/art_check.py` on Low and High.

### Recipe: Change shadow strength for the whole house
1. Shadow-map shade: the ground plane `ShadowMaterial` opacity (0.15) and the key light intensity in
   `lighting()` (LIGHTS.md).
2. Blob shade: the dolls' 0.35 and the plinths' 0.17 together, so dolls stay darker than furniture.
3. Screen shade: `#app::after` opacity 0.5 by day and 0.64 at night.
Gate: `npm test` (`tests/vignette-layer.test.mjs` pins the night value), then compare screenshots on Low and High.

## Contradictions found
- The Settings help says Auto "reduces shadows ... on small screens" (`qualityHelp`, `src/locale-house.js`). In
  fact Auto removes the shadow map entirely below a 700 px short side, so every iPhone on Auto sees blob shade only.
  The store shots and the 1.4 iPad build show real shadows; the phone does not.
- `DESIGN_RULES.md` rule 10 says "degrade detail before frame rate"; the shadow map is the first detail dropped, but
  the drop is by screen size, not by measured frame rate (the pixel governor handles only pixel ratio).
<!-- check: DESIGN_RULES.md :: 10. **Performance on phones.** Fit the triangle and draw-call budget; degrade detail before frame rate. -->

## Changelog
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
