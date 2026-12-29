# Bait Al-dumiah interface bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.10 · 2026-12-29 · changes need the owner

The DOM around the 3D house: Home, the in-play HUD, sheets, the iPhone store card, type and touch rules. Hidden
`check:` tags hold the exact text in the named file; they were checked against HEAD with a tag checker when this was
written (there is no bibles test in this repo). Neighbours: the colour tokens as palette in [STYLE.md](STYLE.md)
(this doc owns where they are used), words in [STORY.md](STORY.md) and [LANGUAGE.md](LANGUAGE.md), camera and
reduced motion in [MOTION.md](MOTION.md), the house under the HUD in [WORLD.md](WORLD.md). Rules come from
`DESIGN_RULES.md` (5: low chrome, 6: touch first, 8: accessible) and `AGENTS.md`.

## 1. Layers of the page
`index.html` holds four roots: `#home` (cold entry), `#world` (the WebGL canvas), `#ui` (play HUD and sheets) and
`#loading`. `src/shell-markup.js` writes the HUD: the objective clue (`#objective-copy`, `#objective-action`), the
light button, zoom, the visitor hint, the scene caption, the toast and one `#sheet`.
<!-- check: index.html :: id="home" -->
- Home "owns only entry and preferences. Gameplay HUD and commands stay separate." (`src/home-ui.js`). It shows both
  names, one promise line, Play or Continue, and a flat Sound / Language / Back surface.
<!-- check: src/home-ui.js :: // Home owns only entry and preferences. Gameplay HUD and commands stay separate. -->

- **The loading card** (v1.9, owner: "Add a loading screen so the game doesn't look stuck"): the game's own house in the evening on the page
  colour, no visitor in it. Four pieces of work, four rooms: the game and dolls are read (kitchen), the house is built (sitting room), its shaders are
  built (embroidery room), each surface is drawn once (moon bedroom). The room in hand glows, a done room stays lit (`src/loading-step.js`). The glow is
  opacity alone, so it goes on while the page itself stands still, and the card is on the screen before the long work begins (`painted`). Reduced
  motion: no glow, the room in hand half lit; the steps still show. Its two words of each language are unchanged.
  On the iPhone and iPad the same dark house is the launch picture and stands behind the page until it draws (`LaunchHouse`, `HouseScreen`): its
  middle is the middle of the screen, 336 points wide on a phone, 560 on an iPad, the same in `src/loading.css`; the test compares them.
<!-- check: ios/BaitAlDumiah/BaitAlDumiahApp.swift :: Image("LaunchHouse") -->
<!-- check: src/loading.css :: @keyframes loadingLamp{from{opacity:.12}to{opacity:.85}} -->
<!-- check: src/loading-gate.js :: await painted(); -->
  *Recipe, when the look of the house changes:* `PORT=4392 node scripts/serve.mjs`, then `node scripts/loading_pictures.mjs <folder>` and
  `python3 scripts/loading_cut.py <folder>`: the title's own pose, lamps out and lit, two pictures of at most 90 KB in `public/loading/` and the launch pictures of the app.

## 2. Navigation: the key ring and the porter's bell
- There is no bottom bar. A brass key ring hangs by the door (`src/key-ring.js`): House (back to the whole house),
  Settings (the fuse box: sound, pause, preferences), Keepsakes (the drawer), Album (journal) and, in the app from
  day 2, Fifth room (the store card). A key appears "only when the house first needs it, so a first evening meets
  two keys, never nine choices".
<!-- check: src/key-ring.js :: {id:'fifth',action:'panel-store',has:(s,o)=>Boolean(o.store)&&(s.day>=2||s.door>0)}, -->
- Rooms are entered by touching the room itself.
- The porter's bell rings when someone waits: the visitor's night first, then a music box to wind, then a waiting
  wish. It waits `BELL_BEAT` 2 s after a ritual and repeats after `BELL_REPEAT` 25 s (`src/porter-bell.js`).
<!-- check: src/porter-bell.js :: export const BELL_BEAT=2,BELL_NEW=4,BELL_REPEAT=25; -->
- Nothing at the bottom is a bare drawing (2026-12-28): the one key at rest says «More», the bell carries the name of who calls, on the
  same tag as «House».
<!-- check: src/porter-bell.js ::  const tag=button.querySelector?.('.ring-tag'); -->
- During a ritual a small work dock keeps Sound and Pause in reach (`work-dock`, `shell-markup.js`;
  `tests/bottom-bar.test.mjs` "a ritual keeps its touch Sound and Pause pair").
<!-- check: src/shell-markup.js ::   <nav class="dock work-dock" data-expanded="false" aria-label="${t('sound')} · ${t('pause')}">${button('sound', -->

## 2b. The quiet house (2026-12-22)
- At rest the screen holds the house, one folded paper, one brass key and the bell when someone calls. Measured on a
  393 x 852 phone before this rule: panels on 20% of the screen by day and 30% at night, with nothing being done.
- **The paper** opens by itself when its line is new and stays until the house is touched; news waits until it can have been read
  twice (5 to 11 s). It never folds by the clock (2026-12-29: twice it left from under a beginner's finger). A touch opens it again.
  A step is done by a touch anywhere on its open paper; a question only by its button. A player who touches nothing for 25 s is shown it once more. In a new house the
  first step stays open until the first care: Play, Skip, a touch on the house and an answer to a touch do not
  fold it, only the player's own touch on it does.
<!-- check: src/quiet-hud.js :: held=first||busy;opening=first; -->
<!-- check: src/quiet-hud.js :: export const PAPER=Object.freeze({min:5,max:11,idle:25,hush:3.5}); -->
- A folded paper that names a place («to Sami's machine») goes there at the first touch; one that asks a question opens (2026-12-28).
<!-- check: src/objective-ui.js :: export const opensFirst=({folded,goes})=>Boolean(folded)&&!goes; -->
- **The first question** (2026-12-28) is one question. It stays up like the first goal until something is looked at or a hint is asked
  for; its button shows Noor's bear, and on the whole house Noor's name stands over her head, in her own room.
<!-- check: src/story-ui.js ::    ...((opening(s)||place)&&{label:t(id+'-look'),action:'select-object',value:'prop:'+(place||signs[0])}), -->
- **One step on a card** (2026-12-28). The bent cylinder's card says only where to take it, and folded it keeps the place. The riddle of
  the flowers comes when the machine has been looked at; a wrong tune says that its flowers hang in the house.
<!-- check: src/content.js :: export const STORY_PLACE={'lost-song':{2:'sewing-machine'}}; -->
<!-- check: src/hud-sync.js ::     first:!s.cares||Boolean(opening(s)),counters:[s.settings.locale,s.buttons,s.day].join('|'), -->
- **The lamp.** The time card carries a lantern, not a sun, a moon or a ring gauge. While the house waits it stays on the screen,
  its flame breathes with the garden lanterns, and touching any of the three lets the evening or the morning in.
<!-- check: src/hud-sync.js ::    host.dataset.counters=String(view.counters||houseWaits(s)||lampNext(s)); -->
- **The first two papers ask for a touch on the house** (owner, 2026-12-29): Lina in the kitchen the game opens in, then Noor's room once the whole
  house is seen. They show no button; the doll waves after 6 s, and the button is back after 15 s. A keyboard and VoiceOver have it from the start
  (`src/first-touch.js`).
<!-- check: src/first-touch.js :: export const LESSON_SECONDS=15,WAVE_SECONDS=6; -->
- **The lantern** itself stays at night, and by day once the three stories are over (2026-12-29): two of two players dug for
  it in the album. Only the counters leave.
<!-- check: src/hud-sync.js :: export const lampStays=s=>lampNext(s)||isNight(s)||storyStatus(s).finished; -->
- **What to do now is never hidden** (2026-12-29, a beginner). Folded, the paper keeps the few words of its step, and one touch on them does it;
  it is never only a book. The first day ends with a paper that says how: touch the lantern. At night the visitor comes first, then the way
  to morning; rooms, rewards and rituals wait for the next day.
<!-- check: src/hud-sync.js :: export const paperWords=({label,folded},open)=>open?label:folded||label; -->
- **A riddle's signs stay at hand** (2026-12-29). Where the tune and the guest's cup are worked, the signs already seen can be looked at again,
  and once both are known each sign leads back there. The mint tin has no such way: it is itself the answer.
<!-- check: src/content.js :: export const STORY_WORKED={'lost-song':{2:'sewing-machine'},'guest-tea':{2:'tea-set'}}; -->
- **A riddle names the next place to look** (2026-12-29): while one of its signs is still to be found, the big button of its papers, and of
  the house's paper, says where it is («إلى خيوط سامي»). Three of three beginners were lost where only a hint was offered. Putting the signs
  together stays the player's: once they are known the hint is back, and no button leads to an answer.
<!-- check: src/sim-core.js :: export const nextSign=s=>storyPointing(s)?null: -->
- **A sheet closes** by its ×, by Escape, or by a press that began outside it. The touch that opened it never closes it.
<!-- check: src/hud-sync.js ::  sheet.addEventListener('pointerdown',event=>{began=outside(event)}); -->
- **What is in the hand** is drawn as itself: a spool in the thread's own colour, a key, an ewer (`src/icons.js`).
- **Buttons and the day** show for 5 s after they change, while the ring is open and while a keepsake is placed.
- **The ring** is one key. A touch hangs the others out with their tags (15 px); inside a room the House key stays beside
  it, so the way back is one touch.
- **One voice.** News waits until the paper is read and until the visitor's slip is gone; an answer to a touch is said at
  once. The same line is never said twice. Paper by day, dark cloth `0x2e273b` by night.
- **No chart.** Needs, closeness and the hand at tea and sewing are said in words and hearts: no bar, percent, `+38` or
  score out of a hundred. The visitor is greeted by touching it.
<!-- check: tests/quiet-house-2026-12-22.test.mjs :: test('care and skill are said in words: no bar, percent or score out of a hundred',()=>{ -->

## 2c. A touch is answered by who was touched (2026-12-24)
- A doll never opens a sheet. The first touch asks for her wish, the second gives it: Lina's tea is poured at the table,
  the others' care happens where they stand. After that she waves.
- What is in the hand is given by one touch on the doll whose work it is, or on the place. A finger may land 60 px away.
<!-- check: src/render/world-pointers.js :: export const HAND_SLOP=60; -->
- From the whole house a touch opens the room it lands in. So does a touch on the veiled room beside the one in view (2026-12-28):
  no way round by the whole house. A thing in the hand is still given to whoever is touched.
<!-- check: src/render/world-pointers.js :: export function nextDoor({focused,looking,holding,under,hitRoom}){ -->
- While the first story looks for a thread, the two places that hold thread say what is in them; a music box says it is locked
  (2026-12-28). While the key is lost the fountain, whose water gives a ring
  when touched, says it is not there. With nothing missing, a hiding place that is itself a small thing answers as that thing.
<!-- check: src/cmd-house.js :: const THREAD_PLACES=['yarn-basket','thread-jars']; -->
- **The app stops talking.** Until the first story is over nothing is said about milestones, bonds, a full house or keys.
  After it they are told without sums: the counter shows a gain. A first cup or cloth is not marked.
<!-- check: src/app-feedback.js ::   if(APP_NEWS.has(event.type)&&storyStatus(app.state).index===0)return; -->
- **Help** says "a hint". It speaks of the sign not looked at yet, then shows that sign, and gives the answer only when
  every sign was seen.
<!-- check: src/sim-core.js :: export function helpShows(s){ -->
- A folded paper keeps its few words, question or step; it is never only an icon.
- Help the player asked for stays open until they touch the house: it never folds under the finger (`ASKED`).
- With something in the hand, a tap gives it only where it goes; any other thing is looked at, never refused.

## 3. Acting on the world
- Touch an object once to select it, again to act; a small nonmodal ribbon names the selection while the house keeps
  running (`README.md` Controls; `src/object-ui.js`, `src/object-controls.js`). A held item follows the finger and
  drops on a target; a wrong target leaves it in the hand.
- The first touch looks close: the thing fills over half the width of a phone, between the card and the paper; letting
  it go glides back (`src/render/lean-camera.js`). A sign has no button: looking is the act.
- **A sign asks on the spot** (2026-12-28): after a moment to look (1.6 s) its paper shows the question that is open now, the same line
  the house's card will show; a second touch brings it at once. The folded tag asks that question too, never the one already answered.
<!-- check: src/story-ui.js ::  return !storyPointing(s)&&storySigns(s).includes(id)&&Boolean(s.story.seen?.includes(id))}; -->
<!-- check: src/render/lean-camera.js :: export const LEAN_FILL=.58; -->
- The ribbon keeps one place at the bottom, and a message stands on the highest paper, never over it
  (`liftMessages`, `src/story-ui.js`).
<!-- check: src/story.css :: #app #ui[data-papers=true] #toast{top:auto;bottom:var(--paper-lift)} -->
- The paper of a chosen thing holds its name, a few words of its own and one action, at 15 px or more; only a keepsake
  has a second sheet (move, turn, put away). A doll before a thing steps out of its close-up (`stepAside`), and the music
  cabinet is looked at from the bookcase's free side.
<!-- check: src/render/dolls.js :: export const STEP_CLEAR=.76,ROOM_REACH=1.72; -->
- Optional keyboard alternatives exist for every 3D pick (`DESIGN_RULES.md` rule 6).

## 4. Sizes, type and colour use
- Touch targets are at least 44 px (`tests/bottom-bar.test.mjs`; keys are 54 px). Edges respect
  `env(safe-area-inset-*)` (`src/hud.css`).
<!-- check: tests/bottom-bar.test.mjs :: test('every key carries a short paper tag in both languages, and its touch target is at least 44 px',()=>{ -->
- Sheets on a phone floor every text run at 15 px, 17 px with Larger text (`tests/sheet-text-size.test.mjs`).
  Larger text is a saved setting (`largeText`), default off.
<!-- check: tests/sheet-text-size.test.mjs :: test('sheets on a phone floor every text run at 15 px, and Large text at 17 px',()=>{ -->
- Fonts are system stacks, no web font: body `"Trebuchet MS",Tahoma,sans-serif`, Georgia serif for titles and story,
  Tahoma for Arabic headings (`src/styles.css` `:root`, `src/story.css`, `src/chime.css`).
<!-- check: src/styles.css :: :root{font-family:"Trebuchet MS",Tahoma,sans-serif; -->
- Colour use: `--ink` text, `--paper` sheets, `--rose` and `--rose-dark` for the action and progress, `--gold`
  for brass hairlines, `--line` for dashed rules (`src/styles.css`); `src/visual-upgrade.css` redefines `--ink`,
  `--muted`, `--paper`, `--line` and `--rose-dark` later in the cascade, so those are the values that render.
<!-- check: src/visual-upgrade.css :: :root{--ink:#53404d;--muted:#7e6670;--paper:#fbf1e1;--line:#cfb89f;--rose-dark:#775166} -->


## 4b. Placing a keepsake (2026-12-22)
The house has the screen: the task card steps aside, the floor of the open room is framed wall to wall (`floorFraming`,
MOTION.md) and its free spots are pools of warm light on the floor. One low strip says what to do: touch a lit spot, or
another room; on the whole house, touch a room; in a full room, touch another. The thing follows to the room touched. Put
down, it is shown close. No list and no confirm button on the picture: the room and spot lists are there for the keyboard
and VoiceOver and show only while a key moves in them. No touch on the house is thrown away (`placingPick`).
<!-- check: src/render/world-pointers.js :: export function placingPick({focused,room,near}){ -->
<!-- check: src/story.css :: .placement-fields:not(:has(:focus-visible)){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)} -->

**News waits.** A milestone or a new key is told only when nothing is being looked at up close (`tellNews`); an answer to what
the player just did is told at once. It also waits while a thing is carried and for 20 seconds after the story turns, so a new
question is read alone (2026-12-28); «nothing is urgent» is said only when no question of the story is open.
<!-- check: src/news.js :: export const TURN=20; -->
<!-- check: src/news.js ::  app.tellNews=(message,still=()=>true)=>{news.set(message,still);say(message)}; -->

## 4c. Pouring the tea (2026-12-22)
- Hold a cup: the pot pours until the finger lifts. A tap is one splash. Nothing stops at the line for the player and
  nothing is served for them; the tray serves. A touch beside the cups means the cup nearest the finger.
- On a phone the tray fills the width. While a finger pours, the screen writes no percent and no counter: the level
  and the gold line say it (tones: OBJECTS.md §5b; line to tea and line to wall at least 3 to 1, wall to tea at least
  5 to 1, measured by `tests/the-tea-can-be-read-2026-12-24.test.mjs`). Numbers stay in the screen-reader text and for keys.
<!-- check: src/tea-ui.js :: export const SPLASH_SECONDS=.45,HOLD_TILT=.61,STEADY_TILT=.36,STEADY_FROM=.2; -->
<!-- check: src/render/tea-table.js :: v.band.material.color.set(c.ready?LINE_READY:LINE); -->
- When the finger lifts, the strip says how the cups stand: still low, more than half, nearly there, that one is right, or it ran over. While it pours, the rule stays.
<!-- check: src/tea-view.js :: export const shortOf=c=>c.target-c.fill<=ONE_TAP?'teaNear':c.fill/c.target<.55?'teaLow':'teaMore'; -->
<!-- check: src/tea-view.js :: const between=!keyboard&&prefix==='teaPointer'&&!tea.pressed; -->
- A table of one or two cups is looked at from nearer on a phone (2026-12-28), so the line inside is large enough to pour to; three cups
  need the whole width.
<!-- check: src/render/tea-camera.js :: export const NEAR_TABLE=1.28; -->
- **A tea she wished for is seen drunk** (2026-12-28): the tray goes, the view is hers while she drinks, then the whole house comes
  back with the next question. No choice is offered at the table on the way. A tea for practice stays there, to pour again.
<!-- check: src/tea-to-her.js :: export const TRAY_SECONDS=1.1; -->
- Words that come while a close look or a table covers them are shown when it is gone, with their whole time.
<!-- check: src/quiet-hud.js ::    else if(behind&&!busy){show(now,behind.hand);behind=null} -->

## 4d. The end of a seam (2026-12-28)

- The last stitch ends the seam by itself, 0.7 s after the finger lifts: no press on the cloth is asked for (`src/seam-done.js`).
<!-- check: src/seam-done.js :: export const LAST_STITCH=.7,BEAR_SHOWN=3.2; -->
- A seam with two ends that nobody has begun starts at the end the finger starts from; the thread begins there.
<!-- check: src/sim-stitch.js :: const twoEnds=a=> -->
- Noor's bear is then looked at, mended, for 3.2 s and goes home in the hand; a touch takes it sooner. The paper gives the news once.
- An embroidery stays on the table when it is done, to look at or to sew again, and waits for the player.

## 5. The store card (iPhone app only)
`src/store-ui.js`: says what each product opens before paying, prints the App Store's own price inside a
left-to-right span in both languages, and keeps Restore, Manage subscription, Terms and Privacy on the card. "What
was bought lives in the app, never in the save." On the web nothing is for sale (`src/locale-store.js` header).
<!-- check: src/store-ui.js :: // card. What was bought lives in the app, never in the save (src/access.js). -->
- Reached from Settings ("The Fifth Room and the canary" › See), the Fifth room key (day 2), and the closed door
  section of the Album.

## Recipes

### Recipe: Add a sheet or a section to a sheet
1. Render it in the sheet's module (`src/panels-ui.js` for Album/Keepsakes, `src/store-ui.js` for the card) into
   `#sheet-content`; never add a new floating panel (studio rule: play, not menus).
2. All copy through the locale tables in English and Arabic; numbers through `n(...)`.
3. Every control at least 44 px; text at the 15 px floor (17 px with Larger text).
4. Check both languages and RTL at 375 px and on iPad width.
Gate: `npm test` (`tests/sheet-text-size.test.mjs`, `tests/markup.test.mjs`), then
`npm run build:debug && python3 scripts/ui_check.py`, and the studio layout gate
`python3 ~/Projects/tas-studio-notes/bibles/gates/layout_check.py dist`.

### Recipe: Add a key to the ring
1. Add a row to `RING_KEYS` (`src/key-ring.js`) with the condition under which the house first needs it.
2. Add the tag `key-<id>` in `src/locale-store.js` (`en` and `ar`), short enough to wrap between words only.
3. Confirm five keys and the bell still fit a 375 px phone.
Gate: `npm test` (`tests/bottom-bar.test.mjs`, `tests/key-ring.test.mjs`), then view the ring at 375x667 in Arabic.

## Contradictions found
- `DESIGN.md` "Readable sheets and a named bottom bar (2026-11-13)" describes a five-column phone bottom bar;
  `src/key-ring.js` and `tests/bottom-bar.test.mjs` say "the bar is gone". The DESIGN section was not marked
  superseded.
- The review notes in `ios/store/listing.json` place the bell "at the bottom-right" and the ring "at the
  bottom-left". `src/hud.css` uses `inset-inline-start` for the ring and `inset-inline-end` for the bell, so in
  Arabic they swap sides (ring right, bell left), and the review notes describe only the English layout.
<!-- check: src/hud.css :: .key-ring{inset-inline-start:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom))} -->
- The studio Arabic lint finds letter-spacing on 11 rules with no Arabic reset (`src/styles.css`, `hud.css`,
  `story.css`, `activities.css`), including the key tag `.ring-tag` (LANGUAGE.md §5).
- `CLAUDE.md` and `AGENTS.md` say copy goes through `src/i18n.js`; most copy lives in `src/locale-*.js`, merged by
  `src/locale-data.js` (`ARCHITECTURE.md` has it right).

## Changelog
- v1.10 · 2026-12-29: Settings says how fast the pictures come on this device (owner: "Yes"); measured in play, last ten seconds, kept nowhere (`src/speed-log.js`).
- v1.9 · 2026-12-29: the owner's "Add a loading screen so the game doesn't look stuck": the house whose rooms light up in place of a still moon (§1).
- v1.7 · 2026-12-24: studio decision under the owner's word of 2026-12-21; help that was asked for stays open, a full hand still
  looks (§2b).
- v1.6 · 2026-12-24: studio decision under the owner's word of 2026-12-21; a touch is answered by who was touched, help shows before it tells (§2c), the tea can be read (§4c).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v1.1 · 2026-12-22: owner-delegated unlock (2026-12-21); looking close, signs without a button, one place for the ribbon (§3).
- v1.2 · 2026-12-22: owner-delegated unlock (2026-12-21); placing by touch on the house (§4b), the finished cloth answers everywhere.
- v1.3 · 2026-12-22: owner-delegated unlock (2026-12-21); the tea is poured by hand (§4c).
- v1.5 · 2026-12-24: owner-delegated unlock (2026-12-21); the lamp is a lamp, the hand shows what it holds (§2b).
- v1.12 · 2026-12-29: the first two papers ask for a touch on the house (§2b); owner's "Yes" of 29 December.
- v1.11 · 2026-12-29: what to do now is never hidden, a riddle's signs and its hint stay at hand, the clock folds no paper (§2b); owner's order of 29 December.
- v1.10 · 2026-12-28: the same word; the key and the bell carry names (§2), a paper that names a place goes there (§2b), pours answered
  by how far they came and nearer cups (§4c);
  the tune has one paper, under its beads, on every phone (§2b).
- v1.9 · 2026-12-28: the owner's word of that day (first five minutes, fix what is found); the strip answers each pour (§4c),
  a sign asks on the spot (§3), a seam ends by itself (§4d), the first question shows its bear (§2b),
  the places that hold thread answer and a touch goes to the room beside (§2c),
  the house's news waits while the story turns (§4b), one step on a card (§2b).
- v1.8 · 2026-12-27: owner's yes to the first-minutes fixes; the first goal is not folded by Play or Skip (§2b).
- v1.4 · 2026-12-22: owner-delegated unlock (2026-12-21); the quiet house (§2b): one key, a folding paper, no counters
  at rest, one voice, words in place of bars.
