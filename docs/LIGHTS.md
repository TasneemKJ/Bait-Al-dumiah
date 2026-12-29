# Bait Al-dumiah lights bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v4.4 · 2026-12-29 · changes need the owner

Where light comes from, its colour and how it changes through the day. Every concrete value names the file and the
constant or function it comes from. Hidden `check:` tags hold exact text in that file. Shade, blob shadows and the
vignette are in [SHADOWS.md](SHADOWS.md); dust, moths, rain and steam are in [ATMOSPHERE.md](ATMOSPHERE.md); palette
and materials are in [STYLE.md](STYLE.md); lit objects (lamps, sconces, the canary's cage) are listed in
[OBJECTS.md](OBJECTS.md). How fast the light changes under reduced motion is in [MOTION.md](MOTION.md).

## 1. The light in one line
A miniature on a stage: warm interior light by day, a short golden hour, then cool moonlight with warm room lamps at
night (`DESIGN.md` "Visual language"). All light is set each frame by one function, `applyLighting` in
`src/render/world-lighting.js`, from pure values in `src/render/visual-policy.js`.
<!-- check: src/render/world-lighting.js :: // Sets every light, the fog and the window glow from the blend between day and night. -->

## 2. The rig
- Built in `buildScene` (`src/render/world-scene.js`): one hemisphere light (`0xffecde` over `0x816a7b`), one warm
  key lamp, 45 degrees up and 45 to the left and far enough off to reach every room alike, that casts the shadow map, one
  cool fill directional from the back-right at (7, 6, -6). Exponential fog `0xe7d8c8` at density 0.0012.
<!-- check: src/render/world-scene.js :: const key=new T.SpotLight(0xffe2bd,3.5,0,KEY_CONE,1,0); -->
- **The warm room** (v3, `src/render/warm-studio.js`): a small painted room with a soft window up on the left is drawn once and
  lights every surface a little from all round; it is what bisque, glass eyes and brass reflect. It gives most of the soft
  light by day, the hemisphere the rest.
<!-- check: src/render/world-scene.js ::  scene.environment=warmStudio(renderer); -->
- **The lens** (v3, `src/render/miniature-lens.js`): while a doll is looked at, what stands behind her goes softly out of focus.
  The whole house, an open room and the tables are sharp (an open room since 2026-12-29: the blur hid the cloths); the brightest places
  glow a very little (0.15), the film curve comes last. Nothing in front of the dolls is blurred. The painted wall and sky keep
  their own colours through it (`src/render/film-curve.js`) and never glow. Low goes without the lens; a phone on Auto
  has no glow, and a device that cannot keep up has neither glow nor blur (STYLE.md §6).
<!-- check: src/render/world-frame.js :: export const softBehind=(st,busy)=>!busy&&!st.lean&&!st.placement&&!st.homeStage&&st.focusedDoll?DEPTH.doll:0; -->
<!-- check: src/render/miniature-lens.js :: export const GLOW={strength:.15,radius:.45,threshold:.72}; -->
<!-- check: src/render/atmosphere.js :: unfilm(c,film) -->
- Room practicals: one point light per room, found by its `userData.room` tag, never by list position
  (`practicalLight`).
- A dim face fill (`caretaker-face-fill`, `0xffdfbe`, 0.18 rising to 0.66 at night) points at the dolls from the
  front (`createRoomEffects`, `src/render/room-effects.js`).
<!-- check: src/render/room-effects.js ::  const faceFill=new T.DirectionalLight(0xffdfbe,.18);faceFill.name='caretaker-face-fill'; -->

## 3. Day and night
- The house clock runs 0 to 240 seconds; night is clock 120 or later (`isNight`, `src/sim-queries.js`), so a day is
  two minutes of light and two of dark (`README.md`: "A day and a night that wait for the lamp").
- `nightMix` eases toward 0 or 1 with `damp(..., 2.2, dt)`; under reduced motion it switches at once
  (`renderFrame`, `src/render/world-frame.js`).
<!-- check: src/render/world-frame.js ::  else st.nightMix=state.settings.reducedMotion?Number(night):T.MathUtils.damp(st.nightMix,Number(night),2.2,dt); -->
- `lighting(mix)` lerps day to night: ambient 0.26 to 0.30, the warm room 0.62 to 0.20, key 3.1 to 0.50, rim
  (fill) 1.25 to 1.70, lamp energy to 8.4 at night, exposure 1.05 (the owner's number).
<!-- check: src/render/visual-policy.js :: return {ambient:lerp(.26,.30),room:lerp(.62,.20),key:lerp(3.1,.50),rim:lerp(1.25,1.70), -->
- Colours: the hemisphere goes from `0xe9e0d5` to moon blue `0x849bc9`; the key from `0xffe5c2` through dusk amber
  `0xffa860` to `0xb8caff`; the fill from `0xb8cbd5` to `0x829bdb` (`applyLighting`).
- Fog thickens from 0.0012 to 0.0105 and turns from `0xe7d8c8` to `0x252943` (`fog`, `visual-policy.js`).
- The night sky is linear-converted from sRGB swatches so midnight blue does not turn grey (`nightSky`).
<!-- check: src/render/visual-policy.js :: // Explicit conversion prevents an intended midnight blue becoming pale gray. -->

- **The windows at night** (`lightGlass`, `src/render/window-view.js`, v4.4): the pane goes from `0xb9cacc` to `0x1a2340`, its sky from
  `0x8baaca` to `0x5a78bc`, and the garden's bushes stand dark at its foot (`gardenView`, one small picture for every window). By day
  the glass is as it was. A window is never the brightest thing in a room at night: the lamps are.
<!-- check: src/render/window-view.js :: export const NIGHT_GLASS={pane:0x1a2340,sky:0x5a78bc,glow:.62}; -->

## 4. Golden hour
- `duskGlow(clock)` rises from clock 96 to 110, holds, and falls away from 118 to 126; 0 the rest of the day.
<!-- check: src/render/visual-policy.js ::  return ramp((c-96)/14)*(1-ramp((c-118)/8)); -->
- It lowers the ambient light by up to 20 percent, so lamps and the hearth read; warms the key toward `0xffa860` and lifts it up to 12 percent, turns the window glass from `0x8baaca` toward
  `0xffc27d`, adds a peach sunset band to the sky shader (`src/render/atmosphere.js`), warms the floor pools and the
  sunbeams.

## 5. Practical lights
- `ROOM_LIGHTS` (`visual-policy.js`): kitchen `0xffc27d` night 2.72 reach 4.8; parlor `0xffa88f` 2.38 reach 5.1;
  studio `0xf2c48f` 2.55 reach 4.4; bedroom `0xffd9a8` 2.26 reach 5.5. Each lamp takes 22 percent of the global lamp
  energy plus its own curve (`PRACTICAL_SHARE`).
<!-- check: src/render/visual-policy.js ::  kitchen:{color:0xffc27d,night:2.72,distance:4.8}, -->
- A focused room's lamp lifts 12 percent, eased with `damp(..., 3, dt)` so landing in a room never jumps
  (`focusWeight`; `world-frame.js`).
- **Floor pools** (`createLampPool`, `src/render/lamp-pool.js`): one additive quad with the soft mask under each
  room lamp, "no new light"; opacity 0.05 plus 0.55 times the level (`poolOpacity`). Their colour and level come from
  `roomPoolLook`: 0.15 by day, rising with night or 65 percent of the golden hour.
<!-- check: src/render/lamp-pool.js :: export const poolOpacity=level=>{const l=Number.isFinite(level)?Math.max(0,Math.min(1,level)):0;return .05+.55*l}; -->
- **Sunbeams and window patches** (`room-effects.js`): three slanted additive ribbons and three arched-lattice floor
  patches at the kitchen, studio and bedroom windows. Opacity at most 0.16 (`sunbeamLook`): cream by day, apricot at
  dusk, moon blue `0x9cb8ec` at night, dimmed 65 percent in rain.
- **Placed keepsake lamps** carry their own light, 0.25 plus 2.15 times night (`decor-sync.js`).
- **Light through cloth** (`src/render/translucent.js`, v2). A lampshade is lit by the bulb inside it: brightest beside the bulb,
  dimmer and warmer towards the hems. It follows the room lamps (night, dips, focus); a placed keepsake lamp that is put out
  has a dark shade. A curtain is lit by the window: its edge before the glass is brighter than its far edge, by day a little,
  less in rain. Never brighter by much than the glass itself. The cloth is sheer (STYLE.md §4): a second, plain view of the window
  comes through it, and it casts no shadow.
<!-- check: src/render/translucent.js :: export const GLOW=.20; -->
<!-- check: src/render/translucent.js :: export const SKY=.22; -->
<!-- check: src/render/world-lighting.js ::  lightBehind(house,key); -->
- **The closed door** lets warm light `0xf0ae5d` under it at night, and by day too once mended (`doorGlow`,
  `src/render/levantine-setting.js`).
- **The two garden lanterns are the house's lamp** (`lantern`, `src/render/ornaments.js`; glass `0xd9b76b`, light `0xffb55c`,
  halo `0xffc27d`): dark by day, 1.5 at night, and breathing between 0.5 and 2.2 over 3.6 s only while the house waits at the
  edge of evening or morning (`lanternGlow`); steady at 1.5 under reduced motion. Touching either one is touching the lamp.
<!-- check: src/render/visual-policy.js ::  if(waits)return reduced?1.5:1.35+.85*Math.sin(seconds*Math.PI*2/3.6); -->
- **The visitor hush** (`visitorHush`): from clock 124 to 142, when a whisper still waits today and the house is cozy
  enough, lamps and pools dip by up to 8 percent; sunbeams and patches dim more.
<!-- check: src/render/visual-policy.js :: // lamps and floor pools dip gently by up to 8% as the shy visitor approaches the doorstep. -->

## 6. Glows that mean something
- **Wish glow** (`src/wish-glow.js`): a gold floor ring `0xe8b25a` under an idle doll whose wish is unspoken. Full
  strength days 1 to 3; later half strength, daylight only, after 75 s with no care. It breathes at 0.30 to 0.50
  opacity, or holds 0.45 under reduced motion (`wishGlowOpacity`).
<!-- check: src/wish-glow.js :: export const WISH_GLOW_IDLE_SECONDS=75; -->
- The selection halo is a smaller warm ring `0xe5b471` (`src/render/dolls.js`); the visitor's things glow lavender
  (STYLE.md §3).
- Rain night: the whole rig leans toward slate `0x6f86b0` (ambient down 22 percent, key down 38 percent, fog up 70
  percent) but "the room lamps stay warm" (`rainLook`).
<!-- check: src/render/visual-policy.js :: // The rain night (src/sim-arc.js): cooler and dimmer daylight-sky, more haze; the room lamps stay warm. -->

## 6a. The edge of light on the dolls
- **Fresnel rim light** (`src/render/rim-light.js`, v3.2): where a doll's surface turns away from the eye it catches the cool light that
  stands at the back of the house, high on the right. A thin edge on that side only: hair, cheek, ear, sleeve, hem.
<!-- check: src/render/world-scene.js :: export const BACK_FROM=new T.Vector3(7,6,-6); -->
- One light makes it, never a lamp of a room: with all of them she was lit from both sides, through walls, and it read as an outline.
- Whole at night, 40 percent by day, for a light behind one hardly shows in a sunny room; it comes up with the evening.
<!-- check: src/render/rim-light.js :: export const RIM_DAY=.40,RIM_NOW={value:1}; -->
- With the house turned fully to the right and raised, that light is no longer behind the dolls, and the edge fades away.
- Skin and cloth are whitened by about a quarter at the edge, hair by a seventh, so brown stays brown. The hairs on a head take the round of the
  head. Eyes, brass, thread, lashes and loose hairs have no edge, nor has anything a pixel or two wide: it would glitter.
- Only the dolls have it: not the ghost, the furniture, the small portraits or the film, which has a back light of its own.

## 6b. Light in the water
- **Water caustics** (`src/render/caustics.js`, v3.1): the lamp's light bends where it enters the courtyard basin and gathers in a
  slow net on the basin's floor and on the far wall under the water. It is no painted pattern: 14,400 points of light fall through a
  moving swell, and where many land it is bright. So it never repeats and never slides as one sheet.
- The light goes in at 45 degrees and on at 32; the eye's own ray bends too. Only what the lamp reaches has a net: the rim on the
  lamp's side and the brass spout keep their shade, and the water dims there by at most 45 percent.
<!-- check: src/render/caustics.js :: const SHADE=.45; // what the water loses where no light of the lamp reaches the floor -->
- Its colour is the lamp's: warm by day, pale silver by night, slate on the rain night. The moon's share is lifted 2.5 times, as an eye
  used to the dark would; it stays under half of the sun's and is never gold or lavender, so it is no clue.
<!-- check: src/render/caustics.js :: export const MOON=2.5;                              // the moon is weak, but an eye used to the dark finds its net -->
- The swell is read about twice as steep as true, or so shallow a floor would show blots and no lines. The drawn water stays flat.
- No net outside the water. Of the light, some 2 percent bounces off, and about nine tenths of that lands on the kitchen's ceiling,
  which the player never sees; none on the wooden step behind the basin.
- Measured on one day picture (iPad, left half of the water, 27 December): water #88785e to #8a836d, lines #ada58a, brightest #e3d4c0.
- Low has none and keeps the water as it was. Reduced motion holds one still net. Nothing is drawn while the basin is out of view.

## 6c. Reflections in the rooms
The owner asked for a reflection probe (2026-12-27): the shiny things of a room should reflect that room, not one warm studio.
- **Room pictures** (`src/render/reflection-probe.js`, `src/render/reflection-room.js`): each room has one picture of what is
  around it, a cube render of the real house from the room's own point, with the dolls, the dust, the labels and the moving marks left
  out. The open front shows the warm studio (§2) and, by day, the tall window of the room the house stands in (`tableWindow`, two
  panes by three, just outside the front): it is in the scene only while a picture is taken. One picture by day and one by night; a light is taken when it first settles, and
  again when the house changes, at most every 3 seconds, one face per frame.
<!-- check: src/render/reflection-room.js :: export const TILE=128,COLS=ROOMS.length,ROWS=2; -->
<!-- check: src/render/reflection-room.js :: export const BAKE_COOL=3; -->
- **Which surface takes its room**: brass, glaze, glass eyes and window glass (roughness 0.42 or less, or the polished kinds in
  `tuneFor`) read their room with a sharper look (roughness 0.27); waxed wood gets a soft hint (0.28); matt surfaces keep the studio.
<!-- check: src/render/reflection-room.js :: export const shineWeight=r=>1-smooth(.42,.60,r); -->
- **The shape, not the level**: the picture's difference from its room's own mean (its last mip) is added to the studio light with
  a gain of 3 (3.2 polished, 1.2 wood), and the result stays between 40 and 250 percent of the studio light
  (`liftClamp`). The mean of a surface is kept as it is.
- **Light in the picture**: the window glass, the bulbs and the moon are drawn with their real strength (`BRIGHT`); the part above
  the picture's range is kept beside the colour and added as a glint over the limits, so a cup or a brass lid shows the window.
<!-- check: src/render/reflection-probe.js :: export const BRIGHT={sky:9,moon:3,bulb:7,table:8}; -->
- **Packing**: a room's place in the atlas is set on the atlas itself (`tileView`), never with the renderer's setViewport, which is
  multiplied by the screen's pixel ratio.
<!-- check: src/render/reflection-room.js :: export const CONTRAST=3,POLISH={look:.27,k:3.2},WOOD={look:.28,k:1.2,shine:.5},LIFT_MIN=.4,LIFT_MAX=2.5; -->
- **Place**: the reflected ray is projected onto the room's own walls (box projection). The room is picked by the surface's place in the
  house: a doll walking from one room to the next blends over 0.35 units (`BAND`), so her eyes never jump. Dolls are not in any picture.
<!-- check: src/render/reflection-room.js :: export const BAND=.35; -->
- **Measured (bench, 393 wide at 2x, 27 December)**: kitchen counter and table by day, points at least 20 levels brighter than without it:
  1,259 (61 darker), on the kettle's brass, the tap, the tin, the sink, the cups and the table's edge. By night 195 (134 darker): the
  room lamp gives little to reflect, so the night stays quiet. NOT ASSESSED on a phone.
- **Cost**: no extra draw call in a steady frame; a shiny pixel reads up to four atlas tiles (picture and mean, day and night) in
  addition to the studio map. Texture units on the busiest surface: 9 of 16, counted from source.
- Planar reflection (`mirror.js`, §4 of STYLE.md) is not changed.

## 6d. Area light from the windows
Decided 2026-12-27 (owner: "area light"). The glass of each window is a sheet with a size: it lights the sill, the
counter and the floor in front, wide near the glass and fading into the room (`src/render/window-light.js`).
- **Shape.** The analytic diffuse light of the glass rectangle (its four edges, Lambert). No texture, no shadow map and no
  new draw call. Three windows: the kitchen, the studio and the bedroom (the sitting room has none). Each lights only the box
  of the room it is in, so no light comes through a wall.
- **Colour.** By day a low sun (`DAY_TOP`), at golden hour the sunset band (`SUNSET`): the backdrop's own sky, added to the pale
  paint, came out bluer than the room. By night the night sky's top, its hue kept and its brightness given by the gain.
- **Strength.** `DAY_GAIN` 12 and `NIGHT_GAIN` 4, times each window's share: the kitchen and the studio 1 and 1, the bedroom
  2.3 by day and 5.5 at night (its bed and curtains take more of the sky). Off where the shadows are off (Low): zero.
- **Held back beside the glass** (`softNear`): there the sheet fills the view and a white sill burnt out; the far floor keeps its light.
- **Measured** on the phone picture (393 wide at 2x, 27 December): the counter under the kitchen window +8.2 percent by day and
  +2.2 by night; the bed's pillows +11.5 by day and +2.5 by night. Frame time on a phone: NOT ASSESSED.
<!-- check: src/render/window-light.js :: export const softNear=f=>f/(1+6*f); -->
<!-- check: src/render/window-light.js :: export const DAY_GAIN=12,NIGHT_GAIN=4; -->
<!-- check: src/render/window-light.js :: const BOX={half:2.38,y0:0,y1:3.2,z0:-1.675,z1:1.7}; -->
<!-- check: src/render/window-light.js :: {room:'bedroom',x:.5,y:1.315,day:2.3,night:5.5}]; -->
<!-- check: src/render/window-light.js :: if(!T.ShaderChunk.lights_fragment_end.includes('wlP=transpose('))T.ShaderChunk.lights_fragment_end+=TERM; -->
<!-- check: src/render/world-lighting.js :: windowLook(nightMix,state.clock,renderer.shadowMap?.enabled); -->

## 6e. Light that bounces (v4.2, the owner's "global illumination")
- A lit thing gives some of its colour to what stands beside it: the rug to the table's legs, the cupboards to the counter, the bed
  to the floor. Worked out once, at load (`src/render/bounce-light.js`), from the finished house: the studio lamp and the windows by
  day, the room lamps by night. While playing it costs two reads of one small texture for each dressed surface, no pass and no draw call.
<!-- check: src/render/bounce-light.js :: export const BOUNCE={step:.2,far:1.2,level:.12,out:.16,most:.045,day:26,night:16}; -->
- Only how a place differs from its room's own mean is laid on, so a room is as bright and as warm as before (within 1 in 100). The
  strongest spots are held back (`most`). Colour stays in its own room: none goes through a wall or a floor.
- The dolls neither give nor take it. "Gentle on battery" goes without.

## 7. Not decided in code
- A rule for how many glows may share one view, and a measured brightness ceiling for HUD over the scene.
- The film (`src/render/film-scene.js`) has its own fixed rig (hemisphere, key `0xffdec0` 3.2, rim `0x9ebbd8` 2.8)
  that does not follow `lighting()`.

## Recipes

### Recipe: Add a glow
1. Decide what it means first: gold is a wish or reward, lavender is the visitor, lamp colours belong to a room. Do
   not add a new meaning colour without a line here.
2. Use the shared `softTexture()` mask on an additive quad or sprite with `depthWrite:false`; add no real light
   unless a surface must be lit (the budget is the draw call list in `ARCHITECTURE.md`).
3. Drive its opacity from a pure function in `src/render/visual-policy.js` (or its own module) that takes the night
   mix and clock, so it is testable, and hold it steady under reduced motion.
4. If it should dip for the visitor, multiply by `1 - visitorHush(state)`.
Gate: `npm test` (`tests/lamp-pool.test.mjs`, `tests/wish-glow.test.mjs` as models), then `python
scripts/atmosphere_check.py` and view day, dusk and night screenshots.

### Recipe: Retune the edge on the dolls
1. `RIM` holds, for each stuff, how strong, how thin and how pale. Look at one doll large, by day and at night, old beside new.
2. If it reads as an outline, first count the lights that make it, then lower it.
Gate: `npm test` (`tests/fresnel-rim-2026-12-27.test.mjs`).

### Recipe: Retune a sheer curtain
1. `VEIL` is how much is thread on a pleat's crest; the sides follow from the depth and number of pleats (`PLEAT`). Keep it .3 to .45:
   under that it reads as plastic film, over that as board. Set `PLEATED` to the new average; the test names it.
2. Look at the kitchen window by day and an upper one at night, enlarged, left and right curtain alike.
Gate: `npm test` (`tests/sheer-curtains-2026-12-27.test.mjs`).

### Recipe: Retune the net in the water
1. Strength is `GLOW` (day) and `MOON` (night); softness is `SOFT`; how far the light gathers is `LENS`; cells and pace are `WAVES`.
2. Film four moments 0.9 s apart by day and by night, enlarged, and at phone size: three or four broad cells, thin lines, no pool.
Gate: `npm test` (`tests/water-caustics-2026-12-27.test.mjs`).

### Recipe: Retune a room's lamp
1. Change only that room's row in `ROOM_LIGHTS` (`visual-policy.js`): colour, night level, reach.
2. The floor pool follows automatically through `roomPoolLook`; check the pool colour still matches the lamp.
3. Check the room at night with and without focus (12 percent lift) and on the rain night.
Gate: `npm test` (`tests/visual-policy.test.mjs`), then `python scripts/art_check.py` at night.

## Contradictions found
- `DESIGN.md` "Golden hour" says clock 96 to 126, "peaking near clock 112". In code the glow reaches full at 110 and
  holds full until 118, so there is a plateau, not a peak at 112. The dusk music phrase uses a different window, clock
  96 to 120 (`src/app-loop.js`), so sound turns to night 6 seconds before the light does.
<!-- check: src/app-loop.js :: sim.raining(app.state),app.state.clock>=96&&app.state.clock<120,visitorHush(app.state)); -->
- `DESIGN.md` "Four-room floor lamp pools" says all four rooms carry a static floor pool; `createRoomEffects` makes
  three (kitchen, studio, bedroom) and the parlor's is made in `src/render/house.js`. The result matches; the doc
  points at the wrong single file.
- The store says "four lit rooms" (`ios/store/listing.json` description); the code agrees (four practicals).

## Changelog
- v4.4 · 2026-12-29: the owner's "Do the visual work": the windows are dark at night (§3). The fire lights its bricks and the floor without a new lamp (ATMOSPHERE §4).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v1.1 · 2026-12-24: owner-delegated unlock (2026-12-21); the garden lanterns are the lamp (§5), the golden hour is an evening (§4).
- v2 · 2026-12-27: the owner asked for subsurface scattering: light through lampshades and curtains (§5).
- v3 · 2026-12-27: the owner asked for a 45 degree studio light, a warm room, a lens and ACES at 1.05 (§2, §3).
- v3.1 · 2026-12-27: the owner asked for water caustics: a net of light in the basin (§6b).
- v3.2 · 2026-12-27: the owner asked for sheer curtains (§5) and a fresnel rim light on the dolls (§6a).
- v4 · 2026-12-27: the owner asked for a reflection probe: the shiny things of each room reflect that room, by day with the window of the room outside (§6c).
- v4.1 · 2026-12-27: the owner asked for area light: the sky through each window lights its room by the size of the glass (§6d).
- v4.2 · 2026-12-27: the owner asked for global illumination: a lit thing gives some of its colour to what stands beside it (§6e).
- v4.3 · 2026-12-29: the owner's yes to "remove the blur when a room is open" ("do what u recommend"): an open room is sharp, a doll seen close keeps her soft background (§2). The window light ends inside the side walls, not on their faces: that left dark specks (§6d).
