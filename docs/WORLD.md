# Bait Al-dumiah world bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v2.5 · 2026-12-27 · changes need the owner

Where the game happens: the house, its rooms, its clock and its calendar. Hidden `check:` tags hold the exact text
in the named file; they were checked against HEAD with a tag checker when this was written (there is no bibles test
in this repo). Neighbours: who lives where in [CHARACTERS.md](CHARACTERS.md), what is in each room in
[OBJECTS.md](OBJECTS.md), the light of each hour in [LIGHTS.md](LIGHTS.md), the air (rain, steam, idle life) in
[ATMOSPHERE.md](ATMOSPHERE.md), the camera in [MOTION.md](MOTION.md), the screens around the house in
[UI.md](UI.md).

## 1. The place in one line
A tiny Levantine house cut away at the front, standing as a miniature in a fictional courtyard: four rooms on two
floors, a closed walnut door between the ground-floor rooms, and nothing outside it but its own small setting
(`README.md`; `src/render/levantine-setting.js` "A fictional courtyard miniature: polychrome stone, walnut joinery
and water").
<!-- check: src/render/levantine-setting.js :: // A fictional courtyard miniature: polychrome stone, walnut joinery and water. -->
- The geometry is original; "no cultural collection imagery is shipped as an asset" (same file).
- It is a home, not a dungeon: no death, gore, jump scares or offline need decay (`DESIGN_RULES.md` rule 1).

## 2. The four rooms
`ROOMS` in `src/content.js`: an x/y grid (x left or right, y ground floor 0 or upper floor 3.2) and a wall tint.

| id | where | tint | English name | Arabic name | who lives there | ritual |
|---|---|---|---|---|---|---|
| kitchen | ground, left | `0xbdd9ca` | The tea kitchen | مطبخ الشاي | Lina | tea |
| parlor | ground, right | `0xe5b9bb` | The jasmine sitting room | غرفة جلوس الياسمين | (nobody) | (play on the sofa) |
| studio | upper, left | `0xcebddd` | The embroidery room | غرفة التطريز | Sami | sewing |
| bedroom | upper, right | `0xe6cfaa` | The moon bedroom | غرفة القمر | Noor | moon chimes |
<!-- check: src/content.js ::  {id:'parlor',x:2.4,y:0,tint:0xe5b9bb}, -->
<!-- check: src/locale-house.js :: "parlor":"The jasmine sitting room", -->
<!-- check: src/locale-house.js :: "bedroom":"غرفة القمر", -->
- Short room words used in sentences ("in the kitchen") are separate keys (`kitchenIn` … in `src/i18n.js`) and
  carry their own Arabic preposition (`tests/arabic-agreement.test.mjs`).
- Each doll lives in its own room and there is no stair walk; a move is "a gentle relocation, not stair navigation"
  (`README.md`). `README.md` also says residents wander only within their room, which is out of date: on the rain
  night the dolls gather in the parlor (`gatherRoom`, `src/sim-arc.js`, §4) and idle visits draw a doll in another
  room (ANIMATION.md).
- **The fifth room** exists only in words: the journal entry "Open the fifth room" (`door_openTitle`,
  `src/locale-keepsakes.js`) and the gifts. No mesh in `src/render/` draws a fifth room; what changes on screen is
  the light line under the closed door, which grows with each mending (`levantine-setting.js`, `update`).
<!-- check: src/render/levantine-setting.js ::   const ajar=state.door>0?.14+.04*state.door:0,glow=Math.max(f.door,ajar); -->

**Left here** (owner, 2026-12-27: "world dressing"; `src/render/world-dressing.js`). In every room lies what its doll put down a
moment ago: Lina's basket of lemons in the kitchen, her half-knitted scarf on the sofa; Sami's rolls of cloth in the corner and
his folded pile with the shears and the tape; Noor's picture book stood half open at the foot of the bed, clear of the bear, and a paper boat under her
lamp. Off the dolls' lane, off the places of the player's own and earned things, nothing to tap, no words, no glow.
<!-- check: src/render/world-dressing.js :: export const LANE={x:[-1.45,1.75],z:[.55,1.25]}; // dolls.js -->

## 3. The clock: the house waits for the lamp
- The house clock runs from 0 to 120 by day and from 120 to 240 by night, and stands still at the edge of each
  (`lightEdge`, `houseWaits`). Only the lamp goes on: nothing in the house moves until the player moves it. While it
  waits no one grows hungry, tired or uneasy, and nothing is sewn (`step`, `src/simulation.js`). Night is clock 120 and up
  (`isNight`, `src/sim-queries.js`); the shown hour is `8+clock/10`, so a day starts at 08:00 and night falls at
  20:00. Midnight is clock 160 (`MUSIC_MIDNIGHT`).
<!-- check: src/sim-queries.js :: export const lightEdge=s=>(isNight(s)?240:120)-EDGE; -->
<!-- check: src/sim-queries.js :: export const houseWaits=s=>s.clock>=lightEdge(s); -->
<!-- check: src/sim-queries.js :: export const isNight=s=>s.clock>=120; -->
<!-- check: src/sim-queries.js :: export const hour=s=>(8+s.clock/10)%24; -->
- **Day one:** the light stands at 40 (mid-morning) until the first mystery is solved (`lightStands`), so evening never comes in
  the middle of the first question; about 80 s after it is solved the first evening waits. The lamp still ends the day at
  any time. «Nothing is urgent» (`calmDayOne`) is not said before that either.
<!-- check: src/sim-queries.js :: export const lightStands=s=>s.day===1&&!isNight(s)&&firstMystery(s); -->
- The player ends the evening and the night with the lamp (`changeLight`: at night it starts a new day; by day it
  jumps to clock 120). With a thing still missing, the lamp says so first and is touched again (`lampAsk`). The light control is the `light-button` in the shell.
<!-- check: src/simulation.js :: export function changeLight(s){if(isNight(s)){s.clock=0;newDay(s)}else{s.clock=120}return {ok:true}} -->
- Time stops when the game is paused or hidden, and there is no catch-up from the wall clock (`ARCHITECTURE.md`
  rule 2, "no ... wall-clock catch-up").
- Dusk (golden hour) begins at clock 96 (`CANARY_DUSK`); LIGHTS.md owns its colour.

## 4. The calendar: the player's own days
Two counters run side by side:
- **House days** (`s.day`), one each time the lamp lets the morning in. Wishes, the sewing cap, one whisper a night, one gift a night
  and the visitor's mischief count these.
- **Visit days** (`src/sim-arc.js`): "counted in the player's own visit days (distinct calendar dates the house was
  opened), never in hurried in-game dawns". On the fifth visit it rains at night and the dolls gather in the
  parlor; on the seventh visit it is Noor's day (`ARC`). The date comes from the caller; "the simulation never reads
  a clock".
<!-- check: src/sim-arc.js :: export const ARC=Object.freeze({rain:5,day:7,soul:'noor',room:'parlor',keepsake:'jasmine-ribbon'}); -->

## 5. Home: the room around the house
Before play, Home shows the same dollhouse standing "on a rosewood table against a papered wall, lit by a warm lamp
pool behind the roof", drawn in one backdrop shader in the house palette (`src/render/home-backdrop.js`). The table
and the paper stay in play (2026-12-24: an outside judge saw "a pink void" there): paper and planks grow with the house,
the evening colours the wall mauve above and apricot at the table, and at night the wall opens into the sky with its moon.
The room never steps the simulation (`ARCHITECTURE.md` "Cold-entry boundary").
The wood is waxed: the house stands mirrored in it, and at night its lamps and windows glow there (STYLE.md §4).
The planks have a grain of their own, one shade each, and the paper its fibres (STYLE.md §4, one noise tile).
<!-- check: src/render/home-backdrop.js ::  c*=1.+w*.25+own*.10+cloud*.09;c*=vec3(1.+w*.04,1.,1.-w*.04); -->
<!-- check: src/render/home-backdrop.js :: // Home's room around the dollhouse (2026-11-24 redesign): the miniature stands on a rosewood table against a -->

## Recipes

### Recipe: Add a place inside a room
1. Decide the room and whether the place is a keepsake slot, a story prop or a hiding place (OBJECTS.md §1); a new
   kind of place needs a design note in `DESIGN.md` first (`AGENTS.md` workflow step 3).
2. Give it a room-local position inside the room box (x about -1.8 to 1.8, back wall at z about -1.4) next to its
   neighbours in `src/content.js`, and draw it in the matching `src/render/` file.
3. Check it stays inside the room framing at phone width (`src/render/house-framing.js`, `room-views.js`).
Gate: `npm test` (`tests/room-framing.test.mjs`, `tests/playfield-composition.test.mjs`), then
`npm run build:debug && python3 scripts/world_ui_check.py` at 390x844 in English and Arabic.

### Recipe: Retime the day
1. Change the clock only in `src/simulation.js` (`step`, the 240 boundary) and `src/sim-queries.js` (`isNight`,
   `hour`); everything else reads these.
2. Move the dependent marks together: `CANARY_DUSK`, `CANARY_SLEEP`, `MUSIC_MIDNIGHT`, `MISCHIEF_GRACE` and the
   night score (`src/night-score.js`, LIGHTS.md).
3. Update `README.md` ("A day and a night that wait for the lamp") and §3 here.
Gate: `npm test` (`tests/simulation.test.mjs`, `tests/canary-silence.test.mjs`, `tests/music-box.test.mjs`,
`tests/pacing-contract.test.mjs`).

## Contradictions found
- The store sells "the fifth room" (`ios/store/listing.json`: "Then the fifth room and the rest of the visitor's
  eight gifts") and `BaitConfig.swift` says the purchase is "the closed door, the room behind it and the visitor's
  gifts"; the code draws no fifth room (§2). The room is a journal text and a door light.
- The parlor has three names: "The jasmine sitting room" (shown), "Sitting room" (`parlorIn`), and "the liwan" in
  the store's product descriptions, `BaitConfig.swift`, `src/render/canary.js` and `src/sim-arc.js` comments.
- The studio is "The embroidery room" «غرفة التطريز» in titles but "Studio" in the English `studioIn`; the Arabic
  `studioIn` says «في غرفة التطريز». The bedroom is "The moon bedroom" but «غرفة القمر» (the moon room) as a title
  and «في غرفة النوم» in `bedroomIn`.
- `README.md` "The first playable" says "Four furnished cutaway rooms" and also "Once the fifth room is open"; both
  are true of the code only if the fifth room is read as story, not place.

## Changelog
- v2.5 · 2026-12-27: the owner asked for world dressing: what each doll left in its room (§2).
- v2.4 · 2026-12-27: the owner asked for planar reflection; the table is waxed and holds the house (§5).
- v2.3 · 2026-12-27: owner's yes to the first-minutes fixes; day one's light stands until the first mystery is solved (§3).
- v2.2 · 2026-12-27: grain on the table's planks, fibres in the paper (§5), part of the owner's yes to look A.
- v2.1 · 2026-12-24: studio decision under the owner's word of 2026-12-21; the table and the paper stay in play (§5).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v2 · 2026-12-24: the day and the night no longer pass by themselves (§3). Cause: day, night, task and view changed on
  their own four times in nine minutes, and Interface stayed at 4 through nine blind plays. Decided by the studio under the
  owner's word of 2026-12-21 (creative calls and locks).
