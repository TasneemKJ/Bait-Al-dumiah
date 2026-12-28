# Bait Al-dumiah shadows bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v3.5 · 2026-12-28 · changes need the owner

Where shade comes from and how strong it is. Every concrete value names the file and the constant or function it
comes from. Hidden `check:` tags hold exact text in that file. The lights that cast these shadows are in
[LIGHTS.md](LIGHTS.md); palette is in [STYLE.md](STYLE.md); the moving shadow at the window is mood and belongs to
[ATMOSPHERE.md](ATMOSPHERE.md) for its timing, here for its look.

## 1. The rule
Five layers of shade: soft blob shadows that are always there, a thin contact shadow where a thing meets the floor (every
tier, §3a), ambient occlusion in the house's corners and under its fixed
things (every tier, §3b), soft shadows from the key light (every tier but the player's own Low, §2), and one CSS vignette over
the whole screen. Nothing is pure black: shadow colours are plum and ink.

## 2. The shadow map: soft directional shadows (every tier but the player's own Low, v3)
- One caster: the key lamp, up at the front left (LIGHTS.md), map 2048 x 2048 fitted to the house, near 14, far 46;
  normal bias 0, bias -0.0003, strength 0.92 (`buildScene`, `src/render/world-scene.js`).
<!-- check: src/render/world-scene.js ::  key.castShadow=true;key.shadow.mapSize.set(2048,2048); -->
<!-- check: src/render/world-scene.js ::  key.shadow.normalBias=0;key.shadow.bias=-.0003;key.shadow.intensity=.92; -->
- The edge is crisp where a thing touches and widens by 0.075 each way for every unit the shadow falls, never past 0.34
  (`src/render/soft-shadow.js`, in place of three.js's own soft filter, so every surface has it).
<!-- check: src/render/soft-shadow.js :: export const SUN=.075 -->
- Lamps and the fill light are in no shadow map; what a doll does to the lamps and the windows is §2b.
- `detail()` (`src/render/visual-policy.js`) gives the map to phones and tablets alike; "Gentle on battery" (Low) goes
  without. `setShadows` rebuilds the surfaces when that changes, so nothing keeps an old shadow.
<!-- check: src/render/world-frame.js ::  setShadows(renderer.shadowMap,scene,budget.shadows); -->
- The map is drawn again every other frame, for half the cost (`renderFrame`, `src/render/world-frame.js`).
<!-- check: src/render/world-frame.js ::  st.shadeTurn=!st.shadeTurn;renderer.shadowMap.needsUpdate=st.shadeTurn||densityChanged; -->
- What casts: every mesh made by `primitives.js` `mesh()` casts and receives by default; doll parts cast, their loose hairs do not.
  The things of the tea and sewing tables cast too; the tea itself, glows and painted shade do not. Opted out to keep the budget: music-box small parts ("Small parts cast no shadow", `src/render/music-boxes.js`),
  the mischief things (`src/render/mischief-art.js`), restoration shelf pieces (receive only,
  `src/render/restoration.js`).
<!-- check: src/render/restoration.js ::   // out of the shadow pass leaves the full house within its geometry budget. -->
- Doll portraits are rendered with the shadow map turned off and then restored (`src/render/doll-portraits.js`).

## 2b. Penumbra: the dolls before the lamps and the windows (every tier but Low, v3.4)
- A light with a size throws a dark core and a half-lit border that widens the farther the shadow falls. A doll stands in the way
  as four balls (`BALLS`, `src/render/penumbra.js`): by day her shadow falls away from the window, at night away from each lamp
  that reaches the place. No shadow map, nothing drawn twice.
<!-- check: src/render/penumbra.js :: export const LAMP_SIZE=.16,WINDOW_SIZE=.46; -->
- The core keeps 0.20, 0.14, 0.20 of the light it blocks (plum), the border leans warm, and the room's soft light is held back
  with it, or it would fill the core again. A faint light throws a faint shadow (`REACH`).
<!-- check: src/render/penumbra.js :: export const CORE=[.20,.14,.20]; -->
<!-- check: src/render/penumbra.js :: export const SOFT=[.26,.19,.28]; -->
- The dolls take none of it on themselves. Furniture throws none from these lights: balls do not fit a table; it has §2, §3a, §3b.
- Measured on the pictures (27 December): the core on the kitchen floor 18 percent darker at night, 7 by day, where the key lamp
  lights the same floor. The rest of the room keeps its light. Frame time on a phone: NOT ASSESSED.

## 3. Blob and contact shadows (every tier)
- Under each doll (v3.1): a 0.90 x 0.66 quad, plum `0x453041`, dark and close under each shoe inside a wide faint one
  (`footShade`), strength 0.94, as the furniture's own line (at 0.7 a sunlit floor stayed white round the shoes). When she is lifted it stays on the floor, wider and fainter, and is gone once she hangs
  before the house (`layContact`, `src/render/doll-carry.js`).
<!-- check: src/render/doll-carry.js :: export const SHADE=.94; -->
- Under each room's furniture group: a 3.7 x 2.75 glow-mask quad `0x422535` at 0.17, with the comment "Contact shadows
  remain available even in battery-friendly shadowless mode" (`src/render/ornaments.js`).
<!-- check: src/render/ornaments.js ::   // Contact shadows remain available even in battery-friendly shadowless mode. -->
- The film has its own contact helper (`contact()` in `src/render/film-scene.js`) for cups, the tea pot and dolls.
- Placed keepsakes, the canary and story props: no blob of their own; on the low tier they read only through the
  room's plinth shade. OBJECTS.md lists them.

## 3a. Contact shadow at the feet (every tier, v3.3)
- The thin dark line all round a leg, a basket or a chest where it meets the floor (`createGroundContact`,
  `src/render/ground-contact.js`). Each room is looked at once from under its own floor; what stands lower than 0.16 darkens the
  boards round it, the more the nearer, and it is gone a hand's width away. Plum `0x3a2430`, never black.
<!-- check: src/render/ground-contact.js :: export const CONTACT={reach:.16,fall:.045,wide:[4.72,3.44],floor:.1185,spread:.085,dark:.96,color:0x3a2430, -->
- What casts it: everything with a body that stands still, the player's own things too. It is made again when something is put
  down, turned or taken away, one room a frame. Glass, strings and glows cast none; the dolls bring their own (§3).
- It never lies on the foot itself (a flat brass foot is lower than the carpet), nor beyond the sill.
- Floors only. A cup on a table has none of this kind.

## 3b. Ambient occlusion (every tier, v2)
- At load, once, the fixed house is measured (`shadeFrom`, `src/render/surface-shade.js`): a block of cells 0.10 apart holds how
  far each place is from the nearest surface, up to 0.72. Every dressed surface (STYLE.md §4, "Made by hand") looks out from
  itself at 0.14, 0.34 and 0.70; where something is nearer than that, the place is closed in.
<!-- check: src/render/surface-shade.js :: export const NEAR=[[.14,.45],[.34,.40],[.70,.30]]; -->
- It holds back the soft light of the room in full, and the sun and lamps by 0.45 of that, because nothing
  else stops the lamps and the fill light. A fully closed place keeps about a third of the soft light, tinted plum, never black.
<!-- check: src/render/surface-shade.js :: export const DARK=[.40,.32,.36]; -->
- What casts it: the house, its fixed furniture and the courtyard. What can be taken away, moves or is hidden casts none (cups,
  thread jars, the dolls, placed keepsakes, and the sewing chair and upper ceiling, which are hidden while sewing), so nothing
  leaves its shade behind. The dolls and glazed things do not receive it.
<!-- check: src/render/surface-shade.js :: const still=[house.staticRoot,courtyard.staticRoot]; -->
<!-- check: src/render/world-scene.js ::  shadeFrom(house,courtyard); -->
- Never a screen effect: that needs a second pass over the whole picture, every frame, on a phone.

## 4. Moving shade
- **The passing shadow**: a blurred lattice and jasmine shape (`passingShadow`, `src/render/levantine-setting.js`),
  ink blue `0x172031`, crossing the studio shutter once every 72 s of night at up to 0.18 opacity ("enough movement to
  suggest a presence without drawing a person"). Timing is `nightFrame` in `src/night-score.js` (ATMOSPHERE.md); it is
  0 under reduced motion.
<!-- check: src/night-score.js ::   shadow: reducedMotion ? 0 : night*.18*passage, -->
- **The other rooms dim**: when one room is focused the others keep about 57 of every 100 parts of their light by day and 44 by
  night, a little bluer (`tint`, `src/render/room-frame.js`). What stands there is multiplied, never painted over (v3.6).
<!-- check: src/render/room-frame.js :: export const DIM={day:new T.Color().setRGB(.58,.55,.57),night:new T.Color().setRGB(.42,.40,.50)}; -->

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

## Recipes

### Recipe: Give a new object a shadow
1. Build it with `primitives.js` helpers; they cast and receive by default. For tiny parts set `castShadow=false`
   to save the budget, as music boxes do.
2. If it stands on a floor and must read on Low, where there is no shadow map, add a soft-mask blob: a plane with `softTexture()`,
   plum `0x453041` or `0x422535`, opacity 0.17 to 0.35, `depthWrite:false`, rotated flat a hair above the floor.
3. Mark the blob `userData.noBatch=true` if it moves with the object.
Gate: `npm test` (architecture and triangle budget in `tests/`), then `python scripts/perf_check.py` (under 400k
triangles, 388 draw calls) and `python scripts/art_check.py` on Low and High.

### Recipe: Change shadow strength for the whole house
1. Shadow-map shade: `key.shadow.intensity` (0.92 since v3.6, 0.78 under the one warm lamp of v3.2; under the old sun three blind readers chose 0.6) and the key light
   intensity in `lighting()` (LIGHTS.md). Softness: `SUN` in `src/render/soft-shadow.js`.
2. Blob shade: the dolls' `SHADE` (0.94, `doll-carry.js`) and the plinths' 0.17 together, so dolls stay darker than furniture.
3. Screen shade: `#app::after` opacity 0.5 by day and 0.64 at night.
Gate: `npm test` (`tests/vignette-layer.test.mjs` pins the night value), then compare screenshots on Low and High.

## Contradictions found
- `DESIGN_RULES.md` rule 10 says "degrade detail before frame rate"; only the pixel ratio
  is dropped by measured frame rate (the pixel governor); the shadow map goes only when the player picks Low.
<!-- check: DESIGN_RULES.md :: 10. **Performance on phones.** Fit the triangle and draw-call budget; degrade detail before frame rate. -->

## Changelog
- v3.6 · 2026-12-28: the owner asked for what the look study recommends: deeper shadow (§2), the other rooms dim instead of a veil (§4).
- v3.5 · 2026-12-28: the dolls' own contact shadow is as strong as the furniture's (§3; the owner's dolls, pass 39).
- v3.4 · 2026-12-27: the dolls' soft shadows from lamps and windows (§2b; owner: "penumbra").
- v3.3 · 2026-12-27: contact shadows at the feet of all that stands on a floor (§3a; owner: "contact shadows").
- v3.2 · 2026-12-27: the shadow of the owner's studio light (§2); loose hairs cast none.
- v3.1 · 2026-12-27: the owner asked for a soft contact shadow under the dolls' feet (§3).
- v3 · 2026-12-27: the owner asked for soft directional shadows (§1, §2). Phones have them too; the invisible ground plane is
  gone, because it only drew a false patch on the wallpaper; the Settings help line now says what Low does.
- v2 · 2026-12-27: the owner asked for ambient occlusion (§1, §3b).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
