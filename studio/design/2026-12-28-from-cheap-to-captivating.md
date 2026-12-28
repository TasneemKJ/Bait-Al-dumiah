# From cheap to captivating: a look study (28 December 2026, revision 2)

Owner's words: "For bait al dumia make a study of how to move a game from cheap looking and visuals to a realistic captivating one, e.g. what rendering techniques, how to direct the game, ... etc".

Study only. Nothing in the game was changed. Trial pictures were made by rewriting render lines in flight in a scratch script; no file in the repo was edited and nothing was built into dist/.

## The answer first

**The three biggest causes, after the trial**
1. **A flat milky veil over the other rooms.** When one room is the subject, the neighbours sit behind a paper-coloured plane at 33 percent opacity (`src/render/room-frame.js` lines 16 to 22, `goal=focus&&id!==focus?.33:0`). In the day kitchen it washes the upper floor and the sides. Trial: taking it away, with the same light, drops the median of the day kitchen from 0.737 to 0.663 and shows the room's own shadows and colour. This is the largest visible fault by day.
2. **Light that fills every shadow.** Per frame the scene sets ambient 0.26, room reflection 0.62, fill 1.25 and key 3.1 by day (`src/render/visual-policy.js` `lighting()`, applied in `world-lighting.js` lines 20 to 21). The key's shadow removes only 78 percent of the key (`world-scene.js`, `key.shadow.intensity=.78`). Trial: a stronger key with a full shadow and a halved ambient light, with the veil taken away, takes the darkest 1 percent in the day kitchen from 0.235 to 0.149 and the median to 0.545. Nothing is clipped: the brightest 1 percent sits at 0.90 in every picture, and no pixel reaches 250.
3. **Nothing is pushed back.** The whole-house view is uncut (the earlier "cut at both edges" was the kitchen focus, not this view). The house fills about 94 percent of the width and sits in the middle band: about 36 percent of the height, with an empty wall above it and an empty wax table below. Nothing in that view is out of focus, so the house reads as an object on a table, not a room seen through a lens.

**Recommended target: A, the same toy lit as a small real room.** Keep the cut-away, the palette and the hand-made surfaces. Change the veil, the light balance, the framing and the contact under the furniture, in that order. It stays inside the game's own style. Targets B and C cross the style line and need the owner to see old beside new first.

**First step.** Step 1 is the veil and the shadow balance, one room, day and night, shown to the owner as the trial sheet (`studio/play/evidence/2026-12-28-look-study/01-trial-old-beside-new-day-and-night-kitchen.jpg`). The lighting and UI bibles are locked (RULES A5), so the owner chooses.

**What the trial did not do.** Night barely changes (kitchen median 0.40 to 0.41). The eye-height cut changed nothing (the orbit limit does not set the home view), so eye height is NOT ASSESSED.

## Corrections to revision 1

- Clipping: none. The brightest 1 percent is 0.90 to 0.96 in day frames, and no pixel reaches 250 (0.0 to 0.08 percent of the pixels in the eight shots). The high median is a fair point (bright and low in contrast); it is not clipping.
- Build values are not the frame values. The 2.3 hemisphere light and 1.8 fill of revision 1 are build-time settings, overwritten each frame. The frame values are in the answer above.
- Ambient occlusion exists. `src/render/surface-shade.js` darkens corners and the foot of fixed furniture (owner, 27 December; `docs/SHADOWS.md` section 3b). Its cost is about 0.12 ms, and it changes 29 percent of the view "seen" and 13.6 percent "clearly" (the bench's own measure, `studio/perf/visual-effects-2026-12-28.md`). It is visible; it is not the problem. Also present: bounce light (`bounce-light.js`), room reflection probes (`reflection-probe.js`), rim light (`rim-light.js`), penumbra for the dolls (`penumbra.js`), window area light (`window-light.js`) and the film curve (`film-curve.js`).
- The whole-house view is uncut; the first-room picture is the kitchen in focus.
- The objective card is cream by day, not dark.
- Camera height as a cue for miniatures is not in the sources I opened; the encyclopedia article does not discuss it (kept as judgement only).
- Eye height: NOT ASSESSED (the cut did nothing; see below).

## Method and limits

- The trial: a scratch script (`study/trial.mjs`, not in the repo) served the game's own `src` through the game's own server on a spare port, rewrote render lines on the way to the browser, and drew three views at 393 by 852 CSS pixels, two pixels per point. Views came from the bench's saved states (`studio/perf/visual-bench/state.json`): the whole house by day, the kitchen by day, the kitchen by night. Variants: now; less fill; strong key; darker rest; veil off; the candidate (darker rest plus veil off); the candidate plus an eye cut.
- Pictures from the canvas carry no interface, so the numbers describe the 3D picture alone.
- Frame strips: the debug build (`BAIT_DEBUG=1`, in the scratch folder) at 100 ms steps, 13 frames each.
- Costs are from the bench (`studio/perf/visual-bench/run.mjs`), a Mac M3 Pro in headless WebKit, not a phone.

## Trial results (one frame each, same moment, same numbers)

| View | Variant | Darkest 1% (p1) | Median (p50) | Brightest 1% (p99) | Share under 0.10 | Share at 0.93 or above |
|---|---|---|---|---|---|---|
| Kitchen, day | now | 0.235 | 0.737 | 0.902 | 0.0% | 0.0% |
| Kitchen, day | less fill | 0.169 | 0.694 | 0.898 | 0.0% | 0.0% |
| Kitchen, day | strong key | 0.176 | 0.690 | 0.902 | 0.1% | 0.0% |
| Kitchen, day | darker rest | 0.169 | 0.686 | 0.902 | 0.1% | 0.0% |
| Kitchen, day | veil off | 0.224 | 0.663 | 0.902 | 0.0% | 0.0% |
| Kitchen, day | candidate (darker rest, veil off) | 0.149 | 0.545 | 0.902 | 0.1% | 0.0% |
| Kitchen, night | now | 0.141 | 0.400 | 0.800 | 0.3% | 0.1% |
| Kitchen, night | candidate | 0.137 | 0.408 | 0.816 | 0.3% | 0.1% |
| Whole house, day | now | 0.200 | 0.663 | 0.886 | 0.0% | 0.0% |
| Whole house, day | candidate | 0.176 | 0.557 | 0.886 | 0.2% | 0.0% |
| Whole house, day | candidate plus eye cut | identical to candidate | | | | |

**Where the candidate works.** The day kitchen reads as a lit room: the upper floor is no longer milky, the lamp-side shadows under the table and chairs are visible, colours hold (rose, mint, lavender), and the figure in the kitchen stands out. Sheet 01, right-hand column.

**Where it fails.** (a) The wax table at the bottom is still a flat, smeared band with no contact or depth; the bench says the table costs almost nothing, so this is a material and reflection fault, not a cost one. (b) The cream walls stay flat, with no shadow falling from the cut-away edges. (c) The far right of the day kitchen (the bedroom door) becomes a dark brown panel. (d) Night hardly changes, and the clouds look like a cut-out painted sky, not a volume. (e) The eye-height cut did nothing, so the framing question is still open.

**What the trial says about the revision 1 plan.** The veil is the first fix, not the light. Less fill alone changes the median by 0.04 and the darks by 0.07; the veil and the darker rest together change the median by 0.19. Step 1 must do both.

## Frame strips (10 frames a second, one second each)

- **Title into the house** (`02-strip-title-into-house-10fps.jpg`): the title is a cream field; the house rises out of a pale wash from about 200 ms, the table fades up from 300 ms, and the caption and its button fade in at 700 ms with a soft glow. The camera does not glide in view; the frame change is a fade (the largest change is 8.8 grey levels per step at 600 ms). Judgement: the caption's glow is the cheap part (C3, V10). The house is already in its final place.
- **Dolls after dusk** (`03-strip-dolls-after-dusk-10fps.jpg`): the frame change is 0.06 to 0.08 grey levels per step; nothing turns in the first 1.2 seconds. Motion of the dolls is NOT ASSESSED: a 5-second strip is needed (RULES Q8).

## Diagnosis by shot (the first five minutes, using existing events)

Shots: `04-whole-house-day-now-uncut.jpg` (the house view), the trial (kitchen day and night), and the earlier moment pictures in the scratch folder (first question, tea table, bear, family picture, sewing room). `night-trail` was not shot in this pass; the kitchen by night stands in for it.

| Shot | Must feel | Eye lands on | Camera and subject size | Light | Moves / still | Sound | UI allowed | Wrong today |
|---|---|---|---|---|---|---|---|---|
| 1. Title into house | a small house waking up | the house, then the lit window | whole house, about 36% of height, 94% of width | day, pale | the house still; the caption fades | rain or quiet (to check) | one line, below the house | the glow on the caption; the empty wall and empty table take two thirds of the height |
| 2. First question (paper with Noor's bear) | a question to answer | the bear in the paper | house behind a card | day, kitchen | still | none | the paper card, low | the card covers the roof and the upper floor |
| 3. Tea table | the first chore | the cups and the pot | close, table at about 70% of height | day, lit from the window | still | cup sounds | none over the picture | the table tops are glossy plastic; the legs have no visible contact on the floor |
| 4. Torn bear | Noor's loss | the bear's open seam | close | front light, soft | still | none | none | the flower pompoms on the wall read as a stock shape; the bed is flat (judgement) |
| 5. Family picture | someone is expected: three are drawn, a fourth chair is empty | the empty chair | close, wall-on | warm, from the side | still | none | none | three flat cut-paper figures on a plain wall |
| 6. Sewing room | a keepsake in the hand | the lamp pools and the figure | medium | lamp and window, the best light in the set | the figure's hand (to check) | none | one line | the floor pattern reads as cut paper at the edges |
| 7. Night (kitchen stands in for the night trail) | the house waits | the lit windows and the lamp | whole house, night | cool moon, warm rooms | lamp breath (as built) | silence | one line | the moon is a flat crescent; the clouds are a painted sky; the lamps do not read as light sources |

## Realism: what would make a viewer believe it is a photographed miniature

| Cue | What our pictures show now | What a photograph of a real miniature shows | Gap | Fix |
|---|---|---|---|---|
| Light source size to object | a warm spot key and a cool fill, with the fill lifting every shadow | one or two large sources (a window, a softbox); two or more lamps soften shadows, bounced light from white paper or mirrors fills the rest (expertphotography guide; the only light rule in the sources) | the fill is too strong and too even | step 1: a stronger key with a full shadow; the fill comes down |
| Shadow softness and contact | soft shadows exist (`soft-shadow.js`); corner shade exists (`surface-shade.js`); legs show little contact by day | the shadow is soft where it is far from the object and crisp where it touches (judgement from photographs) | the contact under legs is weak; shadows fall lightly | step 4: contact under the legs; AO where it is weakest |
| Lens and depth | the house view is sharp everywhere; blur only when a room is the subject | a miniature photo has a narrow band of focus and blur behind and in front (Wikipedia, tilt-shift: "selective focus via tilt is often used to simulate a miniature scene") | the house view has no focus cue | step 5: a light blur on the far wall of the house view, high tier only, after a device run |
| Material response | most surfaces at roughness 0.82; the bear and porcelain read well | glints on glaze and varnish, matte cloth, worn edges (judgement) | the wood and the table are matte-smeared, the walls flat | later: roughness variety on glaze and worn edges |
| Edges and thickness | cut-away walls show thickness; the base is clean | paint edges, bevels, dust on the top edges (judgement) | edges look crisp and new | later: a faint edge highlight and dust in the top edges |
| Dust and wear | dust motes and moths exist; hand-made noise on surfaces | a little dust on everything that is not moved | the dust is in the air, not on the things | later: a dust layer on horizontal tops, only in the house view |
| Imperfect placement | every object square and tidy | things a little off line, a chair pushed in, a cup not centred (judgement) | the set looks laid out | content choice for the owner; not a look change |

**Rethink.** Target A holds, and the list says what it must add: one strong source with a dark side (step 1), contact under things (step 4), a focus cue on the house (step 5), and dust and edges later. Target B (baked light) would fix the contact and the shadow softness in one go, but it changes the material character, so it crosses the style line and needs a trial first.

**What the veil is for.** It tells the player which room is being looked at. With it gone both rooms on the sheet are equally strong, so step 1 is only done when something else says it: the other rooms a little dimmer and softer, as a lamp or a lens would do it. Not tried yet.

## Targets

- **A (recommended): the same toy lit as a small real room.** Cost: values, the veil, the framing, one contact pass; low to medium work, each step a one-room trial. Loses: the flat bright sweetness some players may like. Crosses the style line: no (except step 6).
- **B: a photographed miniature with baked light.** Cost: an offline bake per room, larger files, a new UV set, an iPhone risk (NOT ASSESSED). Loses: the hand-made soft finish. Crosses the style line: yes; owner must see old beside new.
- **C: a dark cinematic diorama.** Cost: a new mood and palette. Loses: the warm daytime and the cute half of the style. Crosses the style line hard. Not recommended.

## Rendering: costs and what to do (bench numbers, Mac, not a phone)

| Technique | Eye gain here | Cost (bench, kitchen by day, ms saved when off) | Risk | Now, later or never |
|---|---|---|---|---|
| Veil over the neighbouring rooms | removes the milky wash | 0 (it is a plane) | none | now (step 1) |
| Light balance (fill, key, shadow share) | a dark side and a lit side | 0 (values) | the locked lighting bible | now (step 1) |
| Ambient occlusion (`surface-shade.js`) | dark corners and under things | 0.12 (seen 29%, clearly 13.6%) | none | keep |
| Soft shadow edges (`soft-shadow.js`) | softer shadows | 1.9 | three.js deprecates PCFSoftShadowMap from r182 (Migration Guide); the custom filter hooks that branch; keep 0.180 pinned | keep; port with the upgrade |
| Shadow map (the big lamp) | the main shadow | 3.3 | none | keep |
| Lens (blur, glow, film curve) | the miniature cue | 4.5 (the largest; high tier only) | cost on a phone NOT ASSESSED | step 5, after a device run |
| Bloom on bright places | a faint glow | 2.2 | the glow can read as cheap (C3) | later, check at step 5 |
| Penumbra for the dolls | soft doll shadows | 2.25 | none | keep |
| Reflection probes | shiny things show the room | 0.5 | none | keep |
| Bounce light | colour bounced | 0.12 (seen 28%, clearly 3.9%) | none | keep |
| Pixel ratio up to 3 | sharpness | 4 to 9 at 2x to 1x | the largest on a phone | keep; never raise the ceiling without a device run |
| Colour curve (ACES to Khronos Neutral) | hue and saturation | not timed | changes the locked palette | step 6, owner's decision |

Sources for the costs: the bench's measurements in `studio/perf/visual-effects-2026-12-28.md` (Apple M3 Pro, headless WebKit, 1179 by 2556 dots; a time compares versions and is not a phone's). The bench also found a faulty steady-30-frame rule for Low Power Mode, which the morning study owns.

## Order of work (six steps at most)

Each step: a one-room trial, old beside new, the same numbers, and the owner's word before it is built into the look. Look check (Q6), 100-issue pass (V8), and a Gemini or agy attack (V9): NOT ASSESSED (no quota).

| Step | What | Done when | Measure before and after | Owner's word |
|---|---|---|---|---|
| 1. Veil and light balance | Take the veil off or replace it with light fall-off; halve the ambient by day; key shadow to full | the day kitchen darkest 1% at or below 0.15 and median at or below 0.56, the brightest 1% unchanged at 0.90 or above, the shot shows the room's own shadows, the owner picks it over now | p1, p50, p99 on the same three views (the table above) | LIGHTS.md and room-frame look (locked) |
| 2. Framing of the house view | The house already fills 94 percent of the width, so on an upright phone it cannot grow without being cut. Give the empty wall and table something to do (light from the window falling on the wall, the house's own shadow on the table) and try the eye height in the pose code (the orbit limit is not the home pose) | the owner picks it over now, side by side; the house is still whole | the same shot, before and after | MOTION.md and WORLD.md (locked) |
| 3. Contact under the furniture | Stronger contact under the table legs, chair feet and the cabinets | a dark contact shows under each leg by day at 1x | dark-pixel count in a fixed crop under each foot, before and after | SHADOWS.md (locked) |
| 4. Table and wax | Matte the wax, add a soft edge and a faint sheen where the house stands | the table reads as wood with varnish, not smeared | a crop of the table, before and after, judged by the critic blind | STYLE.md and UI (locked) |
| 5. Focus on the house | Light blur on the far wall of the house view; first a device run | the owner's blind pair says the house reads as small; the frame time on the owner's iPhone stays inside the governor's band | frame time on the device, with and without (NOT ASSESSED) | device run (owner) |
| 6. Colour curve, only if 1 to 5 leave colours wrong | Test Khronos Neutral against ACES in one room | the six swatches move less than a set colour difference | delta E on rose, mint, gold, cream, lavender, wood | STYLE.md palette (locked) |

## Proof besides our opinion

- **Blind pair test.** Ten pairs of now and new, same moments, left and right swapped at random. Raters: the owner; a blind critic on a fresh build (RULES Q3); the visual reviewer's 100-issue pass. Ask: which looks like a small real room lit by a lamp; which looks cheaper; which looks like an app. Pass: the new wins at least 8 of 10 with the critic, and the owner agrees on two of three. NOT ASSESSED until run.
- **The same numbers on the same frames**, as in the trial table.
- **Frame time on the owner's iPhone.** A fixed 60-second path on the build with the frame log on; the performance analyst reads it with the governor on and off. NOT ASSESSED.
- **Dolls motion.** A 5-second strip, judged frame by frame (RULES Q8). NOT ASSESSED for the dolls' turn.

## Devil's advocate

Attack: the veil is the house's mood, and the owner may want the milky look; darker light turns the game into a moody box; one room tells nothing about the rest. Response: the veil is a flat plane, not light, and the trial shows the room's own colour when it is gone; the step 1 pass mark keeps the bright sweetness (the brightest 1 percent stays at 0.90); the owner picks old beside new, and nothing is built before that; the rest of the house is step 2's job and is judged in a blind pair.

## Needs the owner

1. The trial sheet: choose now or new for step 1 (LIGHTS.md and the veil are locked).
2. Choose target A, B or C.
3. A device run for step 5: the owner's iPhone, the build, a 60-second path with the frame log on.
4. The palette question for step 6, only if needed.

## NOT ASSESSED, and why

- Eye height: the orbit cut did not change the home view, so the trial does not test it; a pose change is needed.
- Night change: the trial barely moves night; no night-specific variant was run.
- The dolls turning: the strip is 1.2 seconds and shows almost no movement.
- Frame time, pixel cost and 3x detail on a phone: no device; costs are the bench's Mac numbers.
- The outside visual verdict (Gemini or agy): no quota.
- The blind pair test: designed, not run.
- Sound with picture: not in this study.

## Sources

Opened and used:
- Three.js Migration Guide (PCFSoftShadowMap deprecated in WebGL from r182, removed for WebGPU in r186): https://github.com/mrdoob/three.js/wiki/Migration-Guide
- Wikipedia, tilt-shift photography (the selective-focus passage; it does not discuss camera height): https://en.wikipedia.org/wiki/Tilt%E2%80%93shift_photography
- Expert Photography, miniature photography (two or more lamps soften shadows; mirrors and white paper bounce light; aperture sets the focus band): https://expertphotography.com/miniature-photography
- N8AO, the ambient occlusion library (a Performance preset with 8 samples for phones and low-end GPUs; no cost figure given): https://github.com/N8python/n8ao
- The matching skill `gamedev:threejs-materials-lighting` (the PCF note and the reflection-build note for r187)

Not opened (cut): the Discourse forum threads on tone mapping, shadow pixelation and mobile performance; the Threepipe SSAO plugin; the WebKit 2021 bug on draw calls; the Apple layout guideline. The Khronos Neutral specification was named but not opened.

## Method notes

/better, /ideal, the devil's advocate and /align-goals were applied by hand. /skills-planner was not run before the work (reported).
