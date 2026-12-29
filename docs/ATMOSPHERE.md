# Bait Al-dumiah atmosphere bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.6 · 2026-12-29 · changes need the owner

The air of the house: what drifts, breathes and stirs when nobody is doing anything, and how the mood turns at
night, in the rain and around the visitor. Every concrete value names the file and the constant or function it comes
from. Hidden `check:` tags hold exact text in that file. Light values are in [LIGHTS.md](LIGHTS.md); shade in
[SHADOWS.md](SHADOWS.md); doll and visitor movement in [ANIMATION.md](ANIMATION.md); the reduced-motion audit in
[MOTION.md](MOTION.md); the rooms and the first-week story in [WORLD.md](WORLD.md) and [STORY.md](STORY.md).

## 1. The mood in one line
"Unease is atmosphere, never a fail state" (`DESIGN_RULES.md` rule 1): a warm house that feels watched after dark,
made of small signs (a shadow at the shutter, light under a door, a dipped lamp) and never a scare.
<!-- check: DESIGN_RULES.md :: Unease is atmosphere, never a fail state. -->

## 2. The sky and the backdrop
- One shader plane behind the house (`createAtmosphere`, `src/render/atmosphere.js`): a warm stage gradient by day,
  a midnight blue gradient with a halo at night, a real sunset at the golden hour (mauve above, apricot below,
  mixed in at up to 62 percent, never added on top of the cream: added, it only turned white). In front of it stands the
  room of WORLD.md §5; the sky is seen in play as night comes.
<!-- check: src/render/home-backdrop.js ::  if(wall)room=mix(mix(room,evening,open*dusk*.78*(1.-night)),play,open*night); -->
<!-- check: src/render/atmosphere.js ::  c=mix(c,sunset,.62*dusk*(1.-night)); -->
- 140 star points `0xffe1b2` up to 0.78 opacity at night; a crescent moon `0xf0d5b0` with a soft halo, shown when
  night passes 0.05.

- Thin cloud crosses the night sky, two slow readings of the house's one noise tile; it holds still under reduced motion and
  pause. No mist lies on the ground: the owner left it out (2026-12-27).
<!-- check: src/render/atmosphere.js ::  c+=night*smoothstep(-.15,.75,far*.7+near*.5)*vec3(.030,.034,.060); -->

- **Clouds with depth** (owner, 2026-12-27: "volumetric clouds"; `src/render/cloud-layer.js`): seven heaps of carded wool in the night
  sky, lit from the moon's side, dark under their flat base. The volume is ray-marched once at load, a strip a frame, into one
  picture; after that two readings of it drift past, the far one at half the pace, 5 units in 100 seconds. Behind the moon and the
  house, before the stars. Night only: by day the house stands before the paper wall. Still under reduced motion and pause.
  Always darker than the moon, a warm edge only where its light falls, fibres that fray the outline; one bank passes behind the roof.
<!-- check: src/render/cloud-layer.js :: export const NIGHT_WOOL={lit:0x6a6687,shade:0x37334f,edge:0xe6c79a}; -->

## 3. Dust, moths and air
- Two dust layers: 56 far motes (`atmosphere-dust-far`) at about 0.36 opacity and 28 near motes
  (`atmosphere-dust-near`) at 0.26, counter-drifting very slowly (0.007 and -0.005 rad/s) and a little brighter at
  dusk. Both are hidden under reduced motion; the near layer is hidden on the low tier.
<!-- check: src/render/atmosphere.js ::  dust.name='atmosphere-dust-far';scene.add(dust); -->
- Five moths (`lantern-firefly`) circle the two house lamps at night once night passes 0.5; three on the low tier;
  none under reduced motion. "they are never full-screen flashes".
<!-- check: src/render/atmosphere.js ::  // A few night moths gather near the house; they are never full-screen flashes. -->

## 4. The rooms breathe
- **Kettle steam** (`src/render/kettle-steam.js`): four soft puffs `0xa9b4c4` rise over the kitchen kettle while
  Lina is idle; fixed in place under reduced motion or pause.
<!-- check: src/render/kettle-steam.js :: export const PUFFS=4; -->
- **Curtains** sway a little (about 0.014 rad) all the time; an idle stir lifts one window's pair over four seconds
  (`stirOf`, `src/render/room-effects.js`). Held still under reduced motion.
- **Hearth fire** (`src/render/hearth.js`, v1.6): three sheets one behind the other inside the bricks, each torn by the
  house's noise tile as it rises. Red `0xb8431f` at the torn edge, orange `0xe98a35`, straw `0xffd483` at the core; no
  sparks, no halo of its own. `fireSwell` lifts and sinks it, its bricks and the glow on the floor before it together, by
  14 percent at most, on four slow waves that never fall into step: no blink. It runs on the game clock only, is held
  under reduced motion, and sinks with the visitor hush. By day it burns lower and lights the floor less.
<!-- check: src/render/hearth.js :: export const FIRE=Object.freeze({wide:.46,high:.62,z:[-1.40,-1.33,-1.26] -->
<!-- check: src/render/hearth.js :: deep:{value:new T.Color(0xb8431f)},warm:{value:new T.Color(0xe98a35)},core:{value:new T.Color(0xffd483)} -->
- **Wet paving** (`wetStones`, `src/render/surface-noise.js`, v1.6): in the rain the courtyard's stones are up to 42
  percent darker and shine, most where the water stands, and the lit rooms stand in them as soft patches, kitchen pale and
  sitting room rose. It comes and goes with the rain (`rainMix`). The floors inside stay dry.
<!-- check: src/render/surface-noise.js :: v-=.42*pool;rough-=.44*pool; -->
- **Idle life** (`src/idle-life.js`): after 25 s with no input one doll goes to sit in another room for 16 s, then
  40 s of rest before the next (`IDLE`); a curtain stirs as she goes. Nobody goes while the first mystery
  is open. Cosmetic only: "no buttons, comfort, bond or
  save change. Held still under reduced motion." With the canary, it also sings that doll's unsaid line by day.
<!-- check: src/idle-life.js :: export const IDLE=Object.freeze({after:25,stay:16,rest:40,lines:3}); -->

## 5. Night signs
- `nightFrame` (`src/night-score.js`) is a pure "visual score" on a 72 s loop: the passing shadow at the studio
  shutter (SHADOWS.md), the closed door's breathing glow (0.10 to 0.24 times night), a 2 to 4 percent lamp waver, and
  the courtyard fountain ripple. Under reduced motion the shadow is 0, the ripple is still and the door holds mid
  breath.
<!-- check: src/night-score.js :: // Pure visual score: no saved state, random timers, or cumulative transforms. -->
- The visitor hush (LIGHTS.md §5) dips lamps before the visitor comes; the audio plays two soft wood taps once when
  the hush begins (SOUND.md).
- The midnight visitor's mischief (`src/render/mischief.js`): a missing thing leaves its ghost in lavender at its
  keeping place, small floury footprints cross the floor of the room it hid in, the slate by the empty place carries its
  mark (OBJECTS.md §5), and its owner glances at the empty place. "Everything here is drawn
  from saved state, so a reload shows the same house."
<!-- check: src/render/mischief.js :: // out and carries it home. Everything here is drawn from saved state, so a reload shows the same house. -->

## 6. The first week's air
- Counted in the player's own visit days, not in-game dawns (`src/sim-arc.js`): rain on the fifth visit's night,
  jasmine thread strands in the liwan from then on, Noor's ribbon on the seventh (`ARC`).
- Rain (`createFirstWeek`, `src/render/first-week.js`): 28 beads run down each of three window panes and 150 streaks
  fall past the house at 0.42 opacity; the rain fades in with `damp(..., 1.4, dt)`. Under reduced motion the rain
  shows at once and holds still. Lights lean slate (LIGHTS.md §6); the window floor patches shimmer with a slow
  caustic (`rainCausticPulse`), off under reduced motion. The three dolls keep together in the liwan that night.
<!-- check: src/render/first-week.js :: const BEADS=28,STREAKS=150; -->

## 7. Not decided in code
- A cap on how many moving signs may be on screen at once at night (moths, dust, shadow, door, ripple, canary, rain
  can all coincide on the rain night).
- Seasonal or weather variety beyond the one rain night.

## Recipes

### Recipe: Add a piece of idle life
1. Make it cosmetic: it reads state, never writes it (the render layer rule in `ARCHITECTURE.md`).
2. Drive it from `state.elapsed` and the night mix, never wall-clock time or a random timer, so a paused game holds
   it and a reload shows the same thing (`night-score.js` is the model).
3. Give it a still pose for reduced motion and for pause (`state.settings.reducedMotion||state.paused`), and decide
   whether the low tier keeps it.
4. Use the shared soft mask and additive blending for anything airy; no new lights.
5. Add a line to `tests/idle-life.test.mjs` or a new pure test that fails if it moves when still.
Gate: `npm test`, then `python scripts/atmosphere_check.py` and a frame strip of the moment (not a still).

### Recipe: Change the night mood
1. Timing of the night signs: `nightFrame` in `src/night-score.js` (one 72 s loop; keep `reducedMotion` branches).
2. Light side: `lighting()`, `fog()`, `visitorHush()` in `src/render/visual-policy.js` (LIGHTS.md).
3. Sound side: the lullaby's night beats and the knocks in `src/audio.js` (SOUND.md).
4. Keep it implied: no figure, no sudden cut, no full-screen flash (`DESIGN_RULES.md` rule 2).
Gate: `npm test` (`tests/night-score.test.mjs`), then night screenshots and a 72 s capture.

## Contradictions found
- The store says "After dark a shy visitor peeks out from under a sheet" (`ios/store/listing.json`), and the code's
  ghost shows whenever it is night (`createGhost` update, `src/render/dolls.js`). `README.md` says "From the third
  whisper on, the visitor waits for a cozier house (45% to 68%)": the ghost is still drawn every night; only the
  whisper waits. Not a conflict, but "peeks out" reads as occasional.
- `DESIGN.md` "Two-depth dust motes" says the near layer is "hidden under reduced motion or low quality"; code agrees.
  The far layer is also hidden under reduced motion, which DESIGN.md does not say, so a reduced-motion house has no
  dust at all (the Settings help line does say "Still dolls and dust", which is softer than "no dust").
<!-- check: src/locale-house.js :: "motionHelp":"Still dolls and dust, instant lighting changes." -->

## Changelog
- v1.6 · 2026-12-29: the owner's "Do the visual work": the fire burns in a real hearth (§4) and the paving is wet in the rain.
- v1.5 · 2026-12-27: the owner asked for volumetric clouds (§2).
- v1.4 · 2026-12-27: owner's yes to the first-minutes fixes; no idle visit while the first mystery is open (§4).
- v1.3 · 2026-12-27: thin cloud at night (§2), part of the owner's yes to look A.
- v1.2 · 2026-12-24: studio decision under the owner's word of 2026-12-21; the room stays in play, and the night opens it (§2).
- v1.1 · 2026-12-22: owner-delegated unlock (2026-12-21); the visitor's footprints lie in the hiding room, floury and pale.
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
