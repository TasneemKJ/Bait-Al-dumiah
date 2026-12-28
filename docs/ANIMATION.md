# Bait Al-dumiah animation bible
Status: v1.2 · 2026-12-27 · the owner asked for the dolls' breath, swing and head turns (§3, §3b)
Locked: v1.3 · 2026-12-27 · changes need the owner

How the dolls, the visitor and the timed effects move, and how long the authored moments last. Every concrete value
names the file and the constant or function it comes from. Hidden `check:` tags hold exact text in that file. The
dolls' bodies, faces and clothes are [CHARACTERS.md](CHARACTERS.md); camera moves, gesture feel and the full
reduced-motion audit are [MOTION.md](MOTION.md); air and idle life are [ATMOSPHERE.md](ATMOSPHERE.md); sound timing
is [SOUND.md](SOUND.md).

## 1. The rule
Every animation is a pure function of `state.elapsed` (the house's own clock, which stops on pause) plus the doll's
current action; nothing is keyframed in a file and nothing uses wall-clock time inside the world. A doll in the player's
hand (§3b) is the one simulated body: it steps in fixed 1/240 s parts, so it swings the same at any frame rate. Every function
takes a `still` or `motion` flag and has a held pose for reduced motion and pause (`createDolls` update,
`src/render/dolls.js`).
<!-- check: src/render/dolls.js ::    v.sparkles.rotation.y=motion?t*.7:0; -->

## 2. The doll rig
- Parts per doll: body, head, two legs each with a shin and shoe, two arms each with a forearm and a hand, two eyes that
  turn, and Lina's two plaits, hung on the joints of `src/render/doll-measures.js` (`createBody`, `src/render/doll-body.js`).
  The parts themselves come from Blender (CHARACTERS.md §4).
<!-- check: src/render/doll-measures.js :: export const LEG_X=.098,HIP=.40,KNEE=.342,WAIST=.655,NECK=.895; -->
- Arms are posed by a two-link solver in body space (`aimArm`): upper arm 0.158, forearm 0.152, elbow pole out
  and down.
- **Steps that hold** (`src/render/doll-steps.js`, v1.4): a foot has its place on the floor and stays there while the body drifts over it.
  Falls it 0.028 behind the hip, it is lifted 0.02, carried over and set down 0.03 ahead in 0.4 s (0.18 s when she hurries), one foot
  at a time; the leg reaches it by two links, the knee bends forward only, and the sole's lowest point stands on the floor.
<!-- check: src/render/doll-steps.js :: export const STEP=Object.freeze({at:.028,ahead:.03,seconds:.4,lift:.02,bend:.5,blend:.2,calm:.6,still:.006,home:.004, -->

## 3. Idle life of a doll
- **Breath**: one slow breath in 4.8 s (`BREATH`), chest up 1.4 percent, arms following, on the 12 fps clock
  (`stopMotionTime(t, 12)`). Each doll has her own phase (`v.breathAt`), so no two breathe together.
<!-- check: src/render/doll-acting.js :: export const stopMotionTime=(t,fps=12)=>Number.isFinite(t)&&fps>0?Math.floor(t*fps)/fps:0; -->
<!-- check: src/render/doll-acting.js :: BREATH -->
- **Wander**: an idle doll drifts sideways by up to 0.26 (0.10 when sharing a room) on a slow sine (`t*.13`), eased
  with `damp(..., 3, dt)`; she takes a step only when a foot falls behind; body and arms sway with the steps, never with the clock.
- **Round the furniture** (`wayRound`, v1.4): her line is z 0.88; before the sitting room's oval table and the foot of the bed she goes
  round, clear by the reach of her skirt (0.25). A test sweeps whole drifts against every triangle in the house.
<!-- check: src/render/doll-steps.js :: const REACH=.25,TABLE={x:.15,z:.45,wide:.53,deep:.70},BED={x:-.48,front:.73,half:.93}; -->
- **Blink**: once every 4.8 s, 0.18 s long, offset per doll (`blinkOpen`, `src/render/dolls.js`).
<!-- check: src/render/dolls.js ::  if(phase<4.48||phase>4.66)return 1;return Math.max(.1,1-.9*Math.sin((phase-4.48)/.18*Math.PI)**2); -->
- **Head**: a slow sway (0.04 rad); the selected doll turns her head and eyes toward the viewer (clamped to 0.25
  and 0.35).
- **By day, two in a room look at each other** (`dayLook`, `src/render/doll-turning.js`): in each 15 s one starts, the
  other answers half a second to a second later, three times in ten not at all; head only, 0.6 rad, 3.5 to 5.5 s long.
- **After dusk** (`nightLook`): each doll at her own time turns her head towards the house's one closed door, at most
  0.62 rad and never faster than 0.2 rad a second; about four times in ten she then comes round to whoever is watching.
  Between turns the head is quite still. No sound, no change of face, no sudden move: calm, and only then strange.
<!-- check: src/render/doll-turning.js :: export const DAY_LOOK=.6,NIGHT_LOOK=.62,NIGHT_SPEED=.2; -->
- A care, a greeting, being picked or being carried ends a look; the turn eases out from where the head is.
- **Skirt and plaits** hang on springs (`src/render/doll-sway.js`, v1.4): the body's lean, a change of speed, a landing foot and the
  swing in the hand move them; at rest in about a second; at most 0.04 and 0.075 rad; a doll who stands still is still.
<!-- check: src/render/doll-sway.js :: export const SKIRT_LIMIT=.04,PLAIT_LIMIT=.075; -->

## 3b. In the player's hand (`src/render/doll-carry.js`)
- She hangs from the crown of her head (1.34 above her soles, in her own size): a damped pendulum whose pivot is the hand. One swing
  takes 0.85 s and never passes 0.6 rad (34 degrees); feet and arms hang a little behind it, the head stays nearer upright.
<!-- check: src/render/doll-carry.js :: export const MOST=.6; -->
<!-- check: src/render/doll-carry.js :: const DRAG=2.2,PULL=.55; -->
- She comes out of the open front before she may leave her room, so she never passes a wall or a floor; let go, she glides
  before her new place, waits up to 4 s for it to be free, goes in and is set down.
- Reduced motion: no swing and no glide; she stays under the finger and is set down at once.

## 4. Care actions (4 s each)
- A care sets the doll's action for 4 seconds (`care`, `src/simulation.js`), then she returns to idle.
<!-- check: src/simulation.js ::  d.lastCare=s.elapsed;d.action=action;d.actionUntil=s.elapsed+4; -->
- **Tea**: both hands lift the cup in 0.85 s, hold to 2.55 s with a subtle 2.5 s sip cycle (from 0.25 s to 2.75 s: cup lifts to the lips, head bows 0.07 extra, torso leans 0.035), lower over 1.30 s; the head bows 0.06 base, so she looks over the cup and not from under her brow; the cup is
  kept level by `levelCup` so the steam never tilts (`carePose`).
<!-- check: src/render/doll-acting.js ::   const sip=still?0:Math.sin(Math.min(1,Math.max(0,(age-.25)/2.5))*Math.PI)**2*lift; -->
- **Play**: hands clap (gap 0.028 to 0.083 at 3.2 Hz), the body bounces (0.065) and rocks; sparkles turn.
- **Rest**: head tilted 0.23 and 0.16, one hand under the cheek, slow breath; a sleep crescent shows; eyes nearly shut
  (0.12).
- **Soothe**: both hands to the chest, palms in; comfort hearts rise for 2 s (`createComfortHearts`,
  `src/render/resident-effects.js`).
<!-- check: src/render/resident-effects.js :: export function createComfortHearts(parent){ -->
- Faces: a mood from the action or needs (sleepy, delighted, comforted, content, worried) blends the three shapes of the face, `blink`, `smile` and `brow`
  (`express`, `src/render/doll-acting.js`; `wearMood`, `src/render/doll-expression.js`).

## 5. Greetings
- A greeting lasts 1.65 s: a small hop, a head wobble and a wave of the right hand (`greeting`).
<!-- check: src/render/doll-acting.js ::  const age=t-(v.greetedAt??-Infinity);if(age<0||age>1.65)return; -->
- It plays when a doll is selected, and for a returning player the three wave in turn on entry
  (`waveSchedule`, `src/return-greeting.js`; skipped under reduced motion in `src/cmd-home.js`).

## 6. The visitor and the canary
- The sheet visitor bobs 0.10 at 1.25 rad/s, rocks and turns a little, and nods for 2 s when a new whisper is found
  (`createGhost`, `src/render/dolls.js`); it is fixed under reduced motion or pause.
<!-- check: src/render/dolls.js ::   root.position.y=5.38+(reduced?0:Math.sin(t*1.25)*.10)-nod; -->
- The canary sings with a fast head tilt for 1.6 s and shows notes for 2.5 s; it reacts to the visitor at night; under
  its cloth after `CANARY_SLEEP` (`src/render/canary.js`).

## 7. Timed moments
- **The intro**: three beats of 4 s each (approach, reveal, settle), 12 s in all (`INTRO_BEATS`, `src/content.js`).
<!-- check: src/content.js ::  {id:'approach',seconds:4,line:'introApproach',voice:null}, -->
- **The film**: 60 s in seven shots (8, 9, 9, 9, 9, 8, 8 s), each eased with a smoothstep; it draws at 12 frames a
  second (`FILM_SECONDS`, `SHOTS`, `src/render/film-scene.js`; `frame/12` in `src/film-ui.js`). On a slow device or
  under reduced motion it falls back to one held frame per shot.
<!-- check: src/render/film-scene.js :: export const FILM_SECONDS=60; -->
- **Sewing**: the guide bead swells 60 percent and fades over 0.6 s when a section is done (`updateSewingFeedback`,
  `src/render/sewing-play.js`).
- **Curtain stir**: 4 s (ATMOSPHERE.md). **Kettle steam**: one puff cycle every 4.5 s (`time*.22`).

## Recipes

### Recipe: Add a doll action pose
1. Add the pose as a branch of `carePose` in `src/render/doll-acting.js` keyed on `d.action`, using `aimArm` targets
   in body space; never set arm rotations directly once the solver owns them.
2. Write the still pose first (what reduced motion and pause show), then the moving pose as a smooth curve of
   `t - d.lastCare` inside the 4 s window.
3. If the hands hold something, keep it level the way `levelCup` does.
4. Pick the face mood in `express`.
Gate: `npm test` (`tests/art-*-checks.js` are browser checks; run `python scripts/art_check.py`), and review a frame
strip of the whole 4 s, not a still.

### Recipe: Retime a moment
1. Find its one constant: `INTRO_BEATS` (`src/content.js`), `SHOTS` (`film-scene.js`), the care window in `care`
   (`src/simulation.js`), `IDLE` (`src/idle-life.js`).
2. Change the constant only; the sound cues for the intro read the same beats (`src/intro-score.js`), so they move
   with it.
3. Check the reduced-motion version still lands on the same end pose.
Gate: `npm test` (`tests/intro.test.mjs`, `tests/film.test.mjs`, `tests/idle-life.test.mjs`).

## Contradictions found
- `README.md` says "The first Play opens with a 12-second real-house introduction" and the store review notes say
  "a 12-second intro runs" (`ios/store/listing.json`); code agrees (3 x 4 s). `README.md` also calls the film a
  "60-second bilingual live miniature portrait"; code agrees. No conflict.
- `README.md` says residents "wander within their assigned room"; on the rain night and during idle visits they are
  drawn in another room (`shownRoom`, `src/render/dolls.js`) while the save keeps their own room.
<!-- check: src/render/dolls.js :: // Where a doll is drawn: together in the liwan on the rain night, or on a short idle visit; her room is unchanged. -->

## Changelog
- v1.4 · 2026-12-28: the owner asked for skeletal animation, inverse kinematics, secondary motion and collision: steps that hold, springs,
  a way round the furniture (§2, §3).
- v1.3 · 2026-12-27: the dolls from Blender on the same joints and movements; tea and sleep fitted to their arms (§2, §3).
- v1.2 · 2026-12-27: the owner asked for a gentle breath out of step, a swing when dragged, looks between two by day and slow turns to
  the door or the viewer after dusk (§3, §3b). `roommateChemistry` and `nightCuriosity` are gone; breath back to 1.4%.
- v1.1 · 2026-12-19: owner-approved unlock; raised stop-motion idle breath from 1.4% to 2.4% and added a subtle 2.5 s sip cycle during the Tea care hold.
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
