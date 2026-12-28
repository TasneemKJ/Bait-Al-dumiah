# Bait Al-dumiah motion bible
Status: draft v1.1 · 2026-12-19 · owner-approved unlock over v1 (2026-11-29)
Locked: v1.4 · 2026-12-27 · changes need the owner

How the camera moves, how a gesture feels under the finger, and how reduced motion is decided and applied. Every
concrete value names the file and the constant or function it comes from. Hidden `check:` tags hold exact text in
that file. What the dolls do is [ANIMATION.md](ANIMATION.md); the air is [ATMOSPHERE.md](ATMOSPHERE.md); screens and
HUD are [UI.md](UI.md); sound under the finger is [SOUND.md](SOUND.md).

## 1. The rule
The camera is presentation, not time: it never changes the save, it finishes a glide even while a sheet pauses the
house, and any direct camera input cancels a glide at once (`renderFrame`, `src/render/world-frame.js`;
`createCameraMove`, `src/render/camera-motion.js`).
<!-- check: src/render/world-frame.js ::  // The camera is presentation, not time: a glide finishes even while a sheet pauses the game (round 7: a glide -->

## 2. The camera
- An orthographic camera on `OrbitControls`: damping 0.10, azimuth ±0.48 rad, polar 1.10 to 1.50, zoom 0.8
  to 3.5; wide viewports keep pan off and one finger turns, while narrow phone viewports (< 700 px) enable bounded
  horizontal pan (`screenSpacePanning=false`, `target.x` clamped to `±2.0` on the whole house and `±3.2` when zoomed
  or focused on a room with `y`/`z` locked) so side rooms are inspectable without losing the house; two fingers pinch
  and turn (`buildScene`, `src/render/world-scene.js`; `clampHorizontalPan`, `src/render/camera-motion.js`;
  `renderFrame`, `src/render/world-frame.js`).
<!-- check: src/render/world-scene.js ::  controls.minAzimuthAngle=-.48;controls.maxAzimuthAngle=.48;controls.minPolarAngle=1.10; -->
<!-- check: src/render/camera-motion.js :: export const PHONE_PAN_WIDTH=700,HOUSE_PAN_MAX_X=2,ROOM_PAN_MAX_X=3.2; -->
- **Room glides** ride an exact critically damped spring over eight channels (target, eye, zoom, height), response
  0.45 s (`ROOM_RESPONSE`), with its pull eased in over the first 30 percent so a glide from rest gathers speed; a
  new destination inherits the live velocity, capped so it never overshoots. The whole-house reset is instant.
<!-- check: src/render/camera-motion.js :: export const ROOM_RESPONSE=.45; -->
- **Work cameras** for tea, sewing and chimes are fixed framings (`teaFraming`, `stitchFraming`, `chimeFraming`);
  entering or leaving a ritual cuts to them and locks orbiting (`applyWorkActivity`, `src/render/world-work.js`).
  The bear's seam has a nearer one (2026-12-28): only its hoop and the red spool, set beside it, so the line is long enough for a finger.
<!-- check: src/render/stitch-camera.js :: export const MEND_VIEW=Object.freeze({width:1.24,x:.10,spool:[.50,0,.39]}); -->
- **Portrait framing** for a selected doll keeps her inside the free playfield, not the whole screen
  (`src/render/doll-camera.js`).
- **Intro camera**: four keys (low and far, the whole house, the upper rooms, the kitchen as play frames it) along
  one path; the settle beat hands into the play spring with response 2 s; a skip goes there in 0.9 s
  (`SETTLE_RESPONSE`, `SKIP_RESPONSE`, `src/render/intro-camera.js`). A grab during the intro can fling the house with
  the finger's spin (`src/intro-ui.js`).
<!-- check: src/render/intro-camera.js :: export const SETTLE_RESPONSE=2,SKIP_RESPONSE=.9; -->
- Keyboard: arrows turn 0.09 rad, `+` and `-` zoom, `H` resets (`src/app-loop.js`).

- **Looking close** (2026-12-22): a chosen thing fills the picture (`leanFraming`), and for a thing on the back wall the
  front of the house opens: the near plane slides past the front drape and pillar and back (`openNear`, damped at 5; at
  once under reduced motion).
<!-- check: src/render/lean-camera.js :: export const OPEN_ROOM=1.35; -->
- **Sewing:** the roof edge steps out of the view the same way while the cloth is on the table.
- **Placing:** the floor of the open room fills the width (`floorFraming`); at once under reduced motion.
<!-- check: src/render/lean-camera.js :: export const FLOOR=[4.3,2.2,1]; -->

## 3. Gesture feel
- **A tap** is a primary pointer that moved no more than 12 px ("a fingertip on a phone wobbles more than 7px in an
  ordinary tap", `createTapGesture`, `src/pointer-gesture.js`).
<!-- check: src/pointer-gesture.js :: export function createTapGesture(threshold=12){ -->
- **A carry** (dragging a held story item) starts after 8 px on one primary pointer (`src/carry-gesture.js`).
- **Tea**: drag threshold 8 px, tilt dead zone 8 px, full tilt at 80 px; while tilting, the spout glides onto the
  nearest cup within 0.6 aim units (`TEA_INPUT`, `POUR_ASSIST`, `src/tea-input.js`), added after the owner could not
  pour on a phone.
<!-- check: src/tea-input.js ::  dragThreshold:8,tiltDeadzone:8,tiltDistance:80,keyboardAimSpeed:.9,keyboardTilt:.64, -->
- **Sewing**: drag threshold 8 px (`STITCH_INPUT`, `src/stitch-input.js`). **Chimes**: pull and release one charm; a
  tap alone plays nothing (`createChimeGesture`, `src/chime-input.js`).
- **Press answer**: every button press plays a soft wood tap and one 8 ms vibration, which the app turns into a light
  Taptic tap, unless haptics are off in Settings (`pressFeedback`, `src/app-touch.js`).
<!-- check: src/app-touch.js ::   try{globalThis.webkit?.messageHandlers?.app?.postMessage?.({type:'haptic',style:'light'})}catch{/* web */} -->
- Key ring and bell buttons press down with a 0.08 s transform (`src/hud.css`).

## 3b. A touched thing (2026-12-24)
- A small thing that belongs to no story (yarn basket, thread jars, hoop, flowers, lavender) rocks once about its foot or
  its nail and comes to rest in 1.1 s; the first swing is the largest. A light one hops a little, so it is seen on a phone.
  Its sound is its own. A closed music box rattles. Reduced motion: the sound alone.
<!-- check: src/render/house-things.js :: export const NUDGE=Object.freeze({seconds:1.1,rate:15,decay:4.2,delay:.07}); -->
- The teapot stands on the table until a hand holds it: up in 0.11 s, down in 0.22 s.
<!-- check: src/render/tea-table.js :: export const POT_REST=Object.freeze({x:0,y:.13,back:-.17,seconds:.22}); -->
- **What hangs swings** (v1.6, `src/render/hanging.js`): the hoop on its nail when it is touched; the canary's cage on its cord and the
  bedroom's moons when a doll is set down in their room. It is the carried doll's pendulum with the thing's own length, so a short
  thing swings quicker; at rest in about 3 s. Nothing hangs restless by itself. Reduced motion: still.
<!-- check: src/render/hanging.js :: export const hangingPeriod=length=>2*Math.PI/Math.sqrt(pull(length)); -->

## 3c. A doll in the hand (2026-12-27)
- A finger that goes down on a doll and moves more than 12 px lifts her; less than that is still a tap and picks her. The
  camera holds still while she is touched (`dollCarry`, `src/render/world-pointers.js`). A second finger does not lift.
<!-- check: src/render/world-pointers.js :: const PICK_UP=12; -->
- Let go over a room, she lives there from then on, the same as choosing it in her sheet, which stays the way in for
  VoiceOver and keyboards. Let go anywhere else, on the rain night, or when the touch is broken off, she goes back.
- How she swings is ANIMATION.md §3b. Reduced motion: no swing, no glide.

## 4. Reduced motion: how it is decided
- One saved setting, `settings.reducedMotion`, default false (`src/sim-state.js`), toggled in Settings as "Reduced
  motion" («خفّف الحركة», `src/locale-house.js`).
- The OS preference feeds it only once: `matchMedia('(prefers-reduced-motion: reduce)')` is passed to the Home session
  (`src/main.js`) and written into the setting only when there is no valid save (the `valid` check,
  `src/home-session.js`). A player with a save who later turns on Reduce Motion in iOS keeps the game's own setting.
<!-- check: src/home-session.js :: export function createHomeSession({storage,reducedMotion=false,deviceLocale=''}={}){ -->
- The setting puts `.reduced-motion` on `body` (`applyDocumentState`, `src/hud-sync.js`), and one CSS rule then
  removes every transition and animation in the page (`src/styles.css`).
<!-- check: src/styles.css :: .reduced-motion *,.reduced-motion *:before,.reduced-motion *:after{transition:none -->
- A few CSS rules also answer the OS media query directly, whatever the setting says: scroll behaviour and the
  `#app`, button and toast transitions (`styles.css`), the mischief line, the ringing bell (an outline in place of the
  swing) and the key ring presses (`hud.css`), the carried-item ghost (`story.css`); the gift glow runs only with
  `no-preference` and no `.reduced-motion` class (`gameplay.css`).

## 5. Reduced motion: audit at 37e869a
Branches on the setting (held or instant under reduced motion):
- Camera: every room glide becomes instant (`moveTo(..., st.reducedMotion)`, `src/render/world-camera.js`,
  `src/render/world.js`); OrbitControls damping is off (`world-frame.js`).
- Light: night and room-focus changes switch at once (`world-frame.js`); the wish glow holds 0.45.
- Dolls: wander, steps, breath, blink, head sway, gaze, greeting, curiosity, roommates, hair, cloth, care bounces
  (`src/render/dolls.js`, `src/render/doll-acting.js`); the return wave is skipped (`src/cmd-home.js`).
- Visitor, canary, music boxes, moon chimes, story props, mischief, placed keepsakes, room veils, kettle steam, tea
  steam, comfort hearts, sleep crescent, curtains, hearth flames, dust (hidden), moths (hidden), rain (shown still),
  window caustic (off), passing shadow (off), fountain ripple (still), the net of light in the basin (still), door glow (held), tea ripple, sewing bead.
- **The fountain, touched** (2026-12-28): one ring runs to the rim in 1.6 s; under reduced motion it stands and fades.
<!-- check: src/render/levantine-setting.js :: export const STIR=1.6; -->
- Idle life: no visits under reduced motion (`src/idle-life.js`).
- Intro and film: a still version (captions without lift, held frames) (`src/intro-ui.js`, `src/film-ui.js`); the
  intro score still plays ("Reduced motion does not mute it", `src/intro-sound.js`).
<!-- check: src/intro-sound.js :: // than replayed as a burst. Reduced motion does not mute it. -->

Gaps (animates with no reduced-motion branch, or only partly):
1. The OS preference is read only for a new or unreadable save (§4). This is the largest gap.
2. Ritual entry and exit cut the camera instantly in every mode, which is fine, but the intro "grab" fling keeps the
   finger's spin unless the intro is in its still version (`s.spin` is kept only when not still, `src/intro-ui.js`).
3. The night lamp waver in `nightFrame` keeps a fixed 2 percent dip under reduced motion instead of none
   (`src/night-score.js`): not motion, but a constant offset.
4. The Home preview keeps rendering at 15 fps (`HOME_FRAME_MS`, `src/app-loop.js`) with no motion check; the Home
   title's subtle warm lamp/curtain pulse (`homeLampPulse`, `homeCurtainBreathe`, `src/home.css`) runs only under
   `@media(prefers-reduced-motion:no-preference)` and `body:not(.reduced-motion)`.
<!-- check: src/home.css :: @keyframes homeLampPulse{ -->
5. Play sparkles stay visible during a play action (only their spin stops) (`src/render/dolls.js`).
6. CSS that answers only the class: if the class is not yet applied (before the first UI render), the
   `#home button` transform transition (`src/home.css`) and the `#ui[inert]` fade run; the OS media rules in
   `styles.css` cover buttons but not `#home button`'s own transition.
No JS animator was found that moves with no branch at all: every moving render module reads the setting or a
`still` flag.

## Recipes

### Recipe: Add a camera move
1. Express it as a pose (`target`, `zoom`, optional `height` and `eyeOffset`) and call `cameraMove.moveTo(pose,
   {response})`; never set the camera directly.
2. Pass `st.reducedMotion` (or `instant:true`) so reduced motion jumps.
3. Keep the azimuth and polar inside the OrbitControls limits so `controls.update()` never clamps mid-glide.
Gate: `npm test` (`tests/camera-glide.test.mjs`, `tests/room-framing.test.mjs`), then a frame strip of the glide
start and stop at 390x844.

### Recipe: Make a new animation respect reduced motion
1. Read `state.settings.reducedMotion` (or the `still` flag passed down) in the same function that animates.
2. Pick a held pose that still says what happens (a still heart, a fixed puff), not an empty frame.
3. For CSS, add nothing: `.reduced-motion *` already removes it; if it must also answer the OS directly, add an
   `@media(prefers-reduced-motion:reduce)` rule like the bell's.
4. Add a pure test that the value does not change with time when still.
Gate: `npm test` (`tests/visual-policy.test.mjs`, `tests/idle-life.test.mjs` as models), and a run with Reduced
motion on in Settings.

## Contradictions found
- The Settings help says reduced motion gives "Still dolls and dust, instant lighting changes"
  (`motionHelp`, `src/locale-house.js`); the dust is hidden, not still, and the camera glides also become cuts,
  which the line does not mention.
- `CLAUDE.md` and `AGENTS.md` say "reduced motion respected"; with an existing save the iOS setting is ignored
  (§4), so the promise holds only for the in-game toggle.
- `README.md` says "Reduced motion holds the camera and residents still" during the film; code holds the film on
  one frame per shot (`still:settings.reducedMotion`, `src/film-ui.js`), which agrees.

## Changelog
- v1.6 · 2026-12-28: the owner asked for physics: what hangs swings as a pendulum of its own length (§3b).
- v1.5 · 2026-12-28: the owner's word of that day (first five minutes, fix what is found); a nearer view of the bear's seam (§2).
- v1.4 · 2026-12-27: the owner asked for dolls that swing when dragged (§3c).
- v1.3 · 2026-12-24: studio decision under the owner's word of 2026-12-21; a touched thing, and the pot at rest (§3b).
- v1.1 · 2026-12-19: owner-approved unlock; bounded horizontal room pan on narrow phone viewports (< 700 px) and subtle warm lamp/curtain ambient pulse on the Home title when reduced motion is off.
- 2026-12-19 (owner-approved juice pass): tactile stitch/pin snap (`1.08 -> 1.0` back-out, `stitchSnapScale` in `src/render/sewing-play.js`), subtle eerie lamp-dip + `1.5 px` damped tremor on story reveals (`revealLampDip`, `revealTremorPx` in `src/render/world-lighting.js` / `src/render/world-frame.js`), and weighted panel settle easing (`src/sheet-settle.js`), all gated to zero/rest under `reducedMotion`.
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v1.2 · 2026-12-22: owner-delegated unlock (2026-12-21); looking close and the opening front (§2).
