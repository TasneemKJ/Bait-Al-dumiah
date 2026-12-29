# READ FIRST: checked by the producer (29 December 2026)
- The hearth is six meshes (three flames of two), not three (`src/render/room-effects.js:21-32`); the new fire replaces them, so the count falls.
- The order changes: fire with its light first (seen every day), wet stones last (rain comes on one night only, `src/sim-arc.js`).
- Studied for the fire: measured small flames puff fast and unevenly, about 10 times a second for the smallest and slower with size (NIST, https://www.nist.gov/node/1590111; https://arxiv.org/pdf/2112.07240), no figure found for a wood fire; a cheap drawn fire is one shape torn by moving noise in two colours (https://godotshaders.com/shader/stylized-fire-3d/). Taken: the edge tears fast, the light on the room changes slowly.
- One list for this and the 21 ideas stands at the top of `2026-12-29-twenty-one-ideas.md`.

---

# Ten techniques: what fits this house (29 December 2026)

Owner: "study and apply: turn the basic game into a polished 3D chase scene" was narrowed to: only what FITS this game.
Read only. No code, no build, no test, no git change. Every row below was checked against `src/render` and the locked bibles.

## In one line
Most of the ten already live in the house in a quiet form, or do not fit a still dollhouse at all. Three small looks fit and are missing:
wet courtyard stones on the rain night, a fire with real depth in the sitting-room hearth, and the room lamp and hearth light that move on the walls.

## Studied
What was studied: this game's own code and bibles (`src/render`, `docs/LIGHTS.md`, `docs/STYLE.md`, `docs/MOTION.md`,
`docs/SHADOWS.md`, `docs/ATMOSPHERE.md`), its performance ceilings (`studio/perf/ceilings.md`), and three.js r180's addon list.
What is taken: motion driven by a uniform or a light intensity with a source (the hearth, the rain), never a new pass.
Not studied: photographs of real dollhouse fires or lamp-lit rooms: NOT ASSESSED (no outside sources were fetched for this file).

## Table

| # | Technique | In the game now | Verdict for this house |
|---|---|---|---|
| 1 | Hard-surface modelling | Rounded boxes exist (`primitives.js:35-37`, `box(..., rounded)`); bevels on sofa, house, sign props | Partly in game. A superbike does not fit. Close-up objects are a content job (`found-things-are-models`). |
| 2 | Inverse kinematics | Two-link arm solver `aimArm` (`doll-acting.js:36-50`), hands follow the cup; hair and head secondary motion (`doll-acting.js:117-118`); carry swing (`doll-carry.js:17`) | Already in game. Torso lean when carried: only the legs lean (`doll-carry.js:72`). Optional, not recommended now. |
| 3 | Procedural architecture | Roof tiles and courses built by code, each tile tilted and fired differently (`architecture.js:13-32`) | Already in game. A neon city does not fit. |
| 4 | Traffic simulation | Dolls step out of the picture when a thing is looked at close (`dolls.js:49-52`, `STEP_CLEAR=.76`); dolls keep spacing in a room (`dolls.js:90-91`) | Already in game ("dolls stepping aside"). Cars do not fit. |
| 5 | Wet-surface shading | Rain night tints the light and the glass (`world-lighting.js:43-47`, `visual-policy.js:11`); planar mirror on the table and the basin (`mirror.js:1-12`); caustics in the basin (`caustics.js`) | Partly in game. Courtyard stones do not change on rain: no gloss (see A below). |
| 6 | Dynamic lights (police red and blue) | Room lamps are `PointLight`s (`house.js:178`, intensity 1.7, distance 5); the night lamp waver (`levantine-setting.js:138`, `night-score.js`); hearth flicker in height (`ATMOSPHERE.md:52`) | Red and blue do not fit (a quiet warm house). Lamp and hearth light moving on walls: missing (see C below). |
| 7 | Fracture physics | None. The story has no breaking thing; the one line about broken things is a repair ("broken things become themselves again", `locale-story.js:65`) | Does not fit now. A breaking event is a new story act: the owner's call (A2, A9). |
| 8 | Volumetric fire | Three flat flame shapes with a height pulse (`room-effects.js:21-32`, `:56`), listed as "three flat flame shapes" in `ATMOSPHERE.md:52` | Partly in game. Real depth is missing (see B below). |
| 9 | Motion blur (200 km/h) | Depth blur exists only as the macro lens (`miniature-lens.js:4,20`, `BokehPass`); the house is still | Does not fit. Nothing moves at speed; the lens is the focus cue already. |
| 10 | Game HUD (speed, mini-map, mission, wanted) | HUD and objective card exist (`hud.css`, `hud-sync.js`, `objective-ui.js`, `quiet-hud.js`) | Mission text is in game. Speed, mini-map and wanted stars do not fit: RULES G11 says no game may look like an app or dashboard. |

## Paragraphs

**1. Hard-surface.** The house is built from boxes and bevels by code. A superbike would be a new object with a new look, which the style bible does not allow (`docs/STYLE.md` section 2: code and three dolls made by a script). Close-up things are modelled from references and shown whole (rule "found things are models"). Not for this job.

**2. Inverse kinematics.** Already here. `aimArm` in `src/render/doll-acting.js` is a two-link solver (shoulder, elbow, wrist) with a pole vector, and it runs on each hand. Three.js r180 also ships `CCDIKSolver` in `examples/jsm/animation` (https://github.com/mrdoob/three.js/tree/r180/examples/jsm/animation), which we do not need. The only gap is a torso tilt for a carried doll; the carry already swings (`doll-carry.js:17`). Not recommended now.

**3. Procedural architecture.** Already here. `src/render/architecture.js` lays out roof courses with a random tilt and firing per tile (lines 13-32). A neon city is a different game; it does not fit.

**4. Traffic.** The equivalent is the doll stepping aside when the player looks close at a thing (`src/render/dolls.js:49-52`). The rest is a room of dolls keeping their places (`dolls.js:90-91`). It is already in the game.

**5. Wet surface.** Partly here. On the rain night the house's palette goes slate and the glass takes the tint (`world-lighting.js:43-47`, locked in `docs/ATMOSPHERE.md` section 6). The table and the basin are mirrors (`src/render/mirror.js`, planar, from Three.js's own idea of Reflector: https://github.com/mrdoob/three.js/tree/r180/examples/jsm/objects). What is missing is gloss on the courtyard stones when it rains. The stone shader has a roughness factor already (`src/render/surface-noise.js:143-144`), so a rain term can lower it. Gloss is one uniform; there is no new pass.

**6. Dynamic lights.** Red and blue police lights would break the warm, quiet look (`docs/LIGHTS.md` sections 1 and 5). A lamp or hearth that moves on the walls is a fit, and it has a source in the scene, so it is not a cheap flicker (rule V10). Three.js `PointLight` (https://threejs.org/docs/pages/PointLight.html) gives distance and decay; its cost per light on a phone is NOT ASSESSED, so no new light is added: only the intensity of existing ones moves.

**7. Fracture.** No breaking thing exists in the story. The repair line (`locale-story.js:65`) says the opposite. A roadblock-style break is a new event: the owner decides it (A2, and A9: not built unasked).

**8. Volumetric fire.** The hearth is three flat flame shapes (`src/render/room-effects.js:21-32`) that pulse in height (`:56`). That reads as cut paper, which the style allows. Depth would come from two or three soft nested layers with noise in the fragment shader, in the same three draw calls, so the count does not rise. The ceiling file says the phone day count is 488 of 500 draw orders (`studio/perf/ceilings.md`), so the change must replace, not add.

**9. Motion blur.** Nothing in the house moves at speed. The lens is already the one depth cue (`miniature-lens.js`, `BokehPass`). Three.js r180's postprocessing folder lists no file named for motion blur in the part I could read (https://github.com/mrdoob/three.js/tree/r180/examples/jsm/postprocessing; the list was cut off): NOT ASSESSED for that addon. Not needed here.

**10. HUD.** The objective card and the quiet HUD exist. Speed, a mini-map and wanted stars would make the game look like an app (RULES G11, `/Users/tasnimkhaled/Projects/tas-games-studio/RULES.md`). They do not fit.

## Three that fit and are missing

**A. Wet courtyard stones on the rain night (technique 5).**
- What the player sees: after the first rain, the courtyard stones take a soft gloss and hold the lamp light; the puddle-like sheen fades when it stops.
- Where: `src/render/surface-noise.js:143-144` (roughness term on the stone shader), driven by `rainMix` from `src/render/world-lighting.js:37`; the stones are `src/render/displacement.js` (`STONE`, line 8).
- How in r180: a uniform for rain, added into `roughnessFactor` (lower roughness when wet). Only if a glint is needed: `MeshPhysicalMaterial` `clearcoat` and `clearcoatRoughness` exist (https://threejs.org/docs/pages/MeshPhysicalMaterial.html), but a clearcoat is a new shader branch; not the cheap version.
- Cheap version: roughness only, no clearcoat, no reflection of the window.
- Cost: no new draw order and no new light (draw count stays at the ceiling number). Measure with `studio/perf/visual-bench/run.mjs time` on a Mac; a phone number is NOT ASSESSED. Budget file: `studio/perf/ceilings.md`, test `tests/speed-ceiling-2026-12-28.test.mjs`.
- Locked: `docs/STYLE.md` v2.2 section 4 "Materials and texture" and `docs/ATMOSPHERE.md` v1.5 section 6 "The first week's air". Locks say changes need the owner: old beside new first.
- Gate that fails today: a test that the stone roughness at rain 1 is lower than at rain 0. Today both are equal, so it fails.
- Goes wrong: a white streak looks like plastic (rule C3, V10). Check: a frame strip at 10 frames a second on the rain night; the gloss must follow the lamp, not sit as a shine.

**B. A hearth with depth (technique 8).**
- What the player sees: the sitting-room fire has a bright core and a darker outer flame that rise and tear at the edges, not a pulse of three flat shapes.
- Where: `src/render/room-effects.js:21-32` (flame shapes) and `:56` (height pulse); `docs/ATMOSPHERE.md:52` describes the current flames.
- How in r180: keep the three planes (same draw count) and give each a fragment-shader noise that moves the edge, two layers as now. A true raymarched volume is too costly for the budget; NOT recommended.
- Cheap version: the noise edge on the existing three planes.
- Cost: draw orders unchanged (3 meshes). Shader count must stay under 80 (`ceilings.md`: 73 on phone day). Measure with the bench; phone NOT ASSESSED.
- Locked: `docs/ATMOSPHERE.md` v1.5 line 52 (hearth flames) and the palette in `docs/STYLE.md` section 3. Owner decides.
- Gate that fails today: a test that the hearth flame material uses a noise term (`uniform` or the fragment source) and that the draw count of the hearth stays at three. Fails today: no noise term exists.
- Goes wrong: a soft halo makes it look like a glow that hides weak drawing (C3). Check: frame strip at 10 frames a second; the edge must change shape in less than 0.3 s, not follow one sine.

**C. Lamp and hearth light that moves on the walls (technique 6).**
- What the player sees: the room lamp and the hearth light on the wall and the doll's cheek breathe with the fire, slightly out of step between rooms.
- Where: room lamps `src/render/house.js:178` (`PointLight` 0xffd4a0, intensity 1.7, distance 5); night lamp waver `src/render/levantine-setting.js:138` (`nightFrame`); hearth in `room-effects.js`.
- How in r180: animate the intensity of the existing `PointLight`s with a smooth noise of `state.elapsed` (never a wall-clock timer, `docs/ATMOSPHERE.md` recipe), within about plus or minus 8 percent. No new light (per-light cost NOT ASSESSED).
- Cheap version: one noise value shared by all lamps, with a small offset per room.
- Cost: zero new lights, zero new draw orders. Reduced motion holds steady (existing rule, `docs/MOTION.md` section 4).
- Locked: `docs/LIGHTS.md` v4.2 section 5 "Practical lights" and section 6 "Glows that mean something". Owner decides.
- Gate that fails today: a test that a room lamp's intensity changes over 5 seconds of `state.elapsed` and stays within 8 percent. Fails today: the intensity is set per frame by the night mix, not by a noise.
- Goes wrong: a fast flicker reads as a strobe or a faulty lamp (V10). Check: a 5-second frame strip, and the brightness curve of the wall at the lamp: slow, irregular, never a regular blink.

## Order and what to leave out

Order: A first (cheapest, one function, rain night only), then C (no new objects; affects every night), then B (needs a shader). Each is one small job, one locked-bible change approved by the owner, one before-and-after on the same frame.

Leave out on a phone: volumetric raymarched fire (too costly for the 500-draw ceiling; NOT ASSESSED), motion blur, the HUD items, fracture, police colours, the superbike and the neon city.

## Libraries
None is needed. Three.js is already the engine; its licence is MIT (https://github.com/mrdoob/three.js/blob/dev/LICENSE; NOT ASSESSED for the exact URL: checked from memory, not fetched). Nothing new is downloaded.

## /better (one line each)
- What a pro would do: light a small set with one moving fire and one soft pool of lamp light, and let stone and wood react to it.
- Raw material: the rain tint, the hearth flame shapes, the room lamps and the stone roughness that already exist in the code.
- Methods: a uniform or intensity driven by `state.elapsed`; no new pass; frame strips at 10 frames a second.
- What else shows it is right: a stranger, blind, picks the version with the moving fire as "the lit room" in a before and after pair; the draw count stays at or under 500.

## IDEAL (one line each)
- Identify: the rooms are still at night and in rain; light and stone do not respond.
- Define: a source-driven change, measured on the same frame.
- Explore: the ten techniques, the table above.
- Act: the three in order A, C, B; each waits for the owner's yes on its locked bible.
- Look back: before and after frame strips and the draw count, reported with each job.

## 5w2h
- What: three small looks: wet stones, lamp and hearth light that moves, a hearth with depth.
- Who: an engineer with the art director's review and the owner's yes on each lock.
- When: after the owner's yes; one job at a time (W3).
- Where: `src/render/surface-noise.js`, `room-effects.js`, `house.js`, `levantine-setting.js`.
- Why: the rain and night rooms are still; the light does not respond to the fire or the weather.
- How: uniforms and intensities driven by the game clock; no new pass, no new light.
- How much: about zero extra draw orders; cost to be measured, not estimated.
- How long: one job each; NOT ASSESSED until the first bench run.

## Devil's advocate
The strongest attack: all three touch locked looks (`STYLE` v2.2, `LIGHTS` v4.2, `ATMOSPHERE` v1.5), so the owner may say no to each, and a wet-stone gloss could look like plastic; the rain happens once in the first week, so few players would see A at all. The answer: the three are small, each has a gate and a frame strip, and each is shown old beside new before it is built. If the owner says no to any of them, the file says so and nothing is built (A9). The honest cost: the moving fire may still look like cut paper, and that is a judgement call for the art director.

## NOT ASSESSED
- Phone cost of every technique: only the bench on a Mac (`studio/perf/visual-bench/run.mjs`) and the draw counts in `ceilings.md` exist.
- Whether the three.js r180 postprocessing folder has a motion blur addon: the listing was cut off.
- The licence URL for three.js (checked from memory).
- Real photographs of fires or lamp-lit rooms as references: not fetched.
- Per-light cost of a `PointLight` on iPhone: not measured.
