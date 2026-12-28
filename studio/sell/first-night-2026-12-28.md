# First night: why three of three buyers stopped at Lina's teaspoon (study, 28 December 2026)

Study only. No game file changed, no build, no test run, no browser, no store step. This note is the only file written.

Sources: the three buyer touch logs `studio/play/2026-12-28-12-47.md`, `-p2.md`, `-p3.md` (a shot follows its tap by 4 to 5 s);
the frames `studio/play/2026-12-28-12-47/`, `-p2/`, `-p3/` (393 by 852 points); the contact sheets
`studio/play/evidence/2026-12-28-buyers/night-buyer-1.jpg` (frames 061 to 084), `-2.jpg` (044 to 067), `-3.jpg` (082 to 105);
the buyers' words `studio/play/2026-12-28-said.md`; code at commit 60c9753 (`git show 60c9753:<file>`).

**Build caveat.** Each log says "STALE BUILD: 15 edited file(s) newer than the build (index.html, src/cmd-house.js, src/cmd-story.js)".
The buyers played a local web build that may differ from 60c9753. Where the two could differ, the answer is marked NOT ASSESSED.

## The answer in short

- Of the 54 touches after nightfall (buyer 1: 22, buyer 2: 14, buyer 3: 18), one touched the spot where the teaspoon hides: buyer 1 at 457.2 s,
  on the kettle's edge. The teaspoon was found. Buyers 2 and 3 (32 touches) never touched the kettle.
- The footprints end at the front of the stove, which is the oven. The oven is a real hiding nook, so it answers "close": a cold puff of 1.05 s,
  a sound, and no words. All five oven touches got no words, so the wrong answer never says "not yet" (the rule of G3).
- The find was never said on screen. The line "The teaspoon is home again." was queued and not shown in frames 069 to 072.
  Buyer 1 wrote: "I don't know if I found it; I may have missed it."
- Smallest repair: two changes inside one function, `search()` in `src/mischief-ui.js`, plus one line of copy. No rule and no
  simulation change. One test file with three assertions fails on 60c9753 first (section 3).
- Not the cause: a held item (the bottom bar shows only the navigation buttons at every oven and kettle touch), the kettle's hit area
  (the kettle's nook sits on the drawn kettle), and the clock (only buyer 3 saw "Dawn is near", at 694 s).

## 1. Every touch after nightfall

Method. Each row takes the frame before the tap, crops the tap point and reads the object under it. The object is matched to the code:
nooks in `src/content.js` lines 189 to 203 (`MISCHIEF_SPOTS`), drawn things in `src/render/house.js` (kettle ball at 1.40, 1.22, -1.13 on line 64;
oven box at 1.25, 0.44, -0.68 on line 60). "The rule" is the code path. Confidence: high = a nook box matches a drawn object and the tap is on it;
medium = a drawn thing with no nook, or the picture is ambiguous at 393 points; low = not identifiable from the picture.

Night start. Buyer 1: the lamp at 399.8 s (tap 346,94), frame 062 shows the teaspoon missing. Buyer 2: the take happened at 353.8 to 358 s (frame 054 shows the stake line).
Buyer 3: the night had begun before 592.7 s; the take itself is not in any frame (NOT ASSESSED exact time).

**Buyer 1 (taps from 399.8 s, the lamp, to the end of the log at 574.7 s)**

| # | time s | tap x,y | what was touched | sure | what the rule did | what the player saw (frame, about 5 s later) |
|---|---|---|---|---|---|---|
| 1 | 399.8 | 346,94 | the lamp at top right | high | night begins; the teaspoon is taken | 062: card "Lina's teaspoon is missing ... Touch the kitchen to search before dawn" |
| 2 | 408.9 | 116,186 | card button "The tea kitchen" | high | focuses the kitchen | 063: kitchen; stake line "If it is not home by dawn, Lina will be quiet" |
| 3 | 423.7 | 296,622 | the oven, under its dark window | high | oven is "close" on the taught night: base result, no stir (`sim-mischief.js:139`); cold puff 1.05 s and sound | 065: no words, no puff visible |
| 4 | 433.2 | 66,608 | wicker basket and chest, left | medium | no nook: nothing | 066: nothing |
| 5 | 442.1 | 97,610 | the stone basin | medium | water sound only (`touchWater`) | 067: nothing |
| 6 | 447.9 | 90,660 | the stone basin, front | medium | water sound only | 068: nothing |
| 7 | 457.2 | 285,528 | the kettle, its left side (about 20 points left of its centre; the hook with the glowing ghost is about 25 points left of the centre) | high | kettle nook searched, teaspoon FOUND; flies to the hook; trail removed; found line queued | 069: spoon in the air at the hook, ghost gone, footprints gone, no line. 070: spoon hanging on the hook, no line |
| 8 | 466.8 | 137,140 | card line "Find The little water basin" | medium | story objective | 070: roof view, card gone |
| 9 | 472.0 | 136,541 | kitchen table with cups | medium | story (tea) | 071: card "Bring the ewer to the jasmine" |
| 10 | 480.6 | 130,166 | card line "Look in the Sitting room" | medium | story | 072: sheet "Jasmine by the window" |
| 11 | 489.0 | 196,627 | "water the jasmine" | medium-high | story: jasmine sprig in hand | 073: sprig in hand |
| 12 | 499.5 | 100,820 | "House" bar | high | whole house | 074: house at night |
| 13 | 502.6 | 95,490 | kitchen in the house cut-away | medium | focuses the kitchen | 075: kitchen |
| 14 | 510.7 | 170,575 | kitchen floor by the table | medium | tea story | 076: card "Which cup?" |
| 15 | 518.9 | 166,520 | the tea table | high | tea sheet | 077: "The shared tea set" |
| 16 | 528.4 | 252,346 | a wrong cup | high | story: "This isn't the guest's cup" | 078 |
| 17 | 537.9 | 142,346 | the moon cup | medium-high | pouring starts | 079 |
| 18 | 546.2 | hold 196,430 | the pour | high | pour | 080: "Nearly there" |
| 19 | 551.5 | 196,470 | the tray | high | serve | 081: "Tap the tray to serve" |
| 20 | 559.7 | 250,462 | the tray | high | carry | 082 |
| 21 | 564.4 | 260,470 | the tray | medium | leave the cup at the doorstep | 083 |
| 22 | 574.7 | 183,528 | the kitchen floor by Lina | medium | Lina's line | 084: "Lina: that isn't a kitchen thing." |

Buyer 1 did not touch the spot again after row 7. The spoon was home for the rest of the log, and nothing said so.

**Buyer 2 (taps from the take at 353.8 s)**

| # | time s | tap x,y | what was touched | sure | what the rule did | what the player saw |
|---|---|---|---|---|---|---|
| 1 | 353.8 | 190,530 | Sami's lavender chair (the take happens here) | medium | nothing; the take | 054: stake line |
| 2 | 363.5 | 48,627 | the card, blank part | medium | nothing | 055: card "teaspoon missing" |
| 3 | 365.5 | 308,810 | "House" button | high | whole house | 056 |
| 4 | 369.0 | 115,500 | kitchen in the cut-away | medium | focuses the kitchen | 057 |
| 5 | 377.1 | 355,40 | control at top right, drawn as a book | low | NOT ASSESSED what it opened | 058 |
| 6 | 387.2 | 296,527 | the oven, under its dark window | high | near: cold puff, no line | 059: no words |
| 7 | 394.6 | 65,538 | wicker basket and chest | medium | nothing | 060: a music-box line is on screen (source NOT ASSESSED) |
| 8 | 401.4 | 92,590 | the stone basin | medium | water sound | 061 |
| 9 | 410.9 | 325,545 | the stove's right edge by the pillar | low | oven or decor | 062: nothing |
| 10 | 414.1 | 60,530 | wicker basket and chest | medium | nothing | 063 |
| 11 | 423.9 | 355,40 | the top right control | low | NOT ASSESSED | 064 |
| 12 | 426.3 | 300,173 | card button "The tea kitchen" | medium | focuses the kitchen | 065 |
| 13 | 434.8 | 118,565 | the stone basin | medium | water sound | 066 |
| 14 | 438.1 | 150,500 | tea table with cups | medium | tea story | 067 |

Buyer 2 never touched the kettle. Buyer 2's words: "I tapped corner after corner in the kitchen and mostly nothing happened."

**Buyer 3 (the lamp at 592.7 s, the log ends at 730.4 s)**

| # | time s | tap x,y | what was touched | sure | what the rule did | what the player saw |
|---|---|---|---|---|---|---|
| 1 | 592.7 | 345,93 | the lamp at top right | medium | light control; shows the missing thing | 087: card "Lina's teaspoon is missing" |
| 2 | 600.4 | 95,185 | card button "The tea kitchen" | high | focuses the kitchen | 088: "The house breathes out. Lina hums by the kettle, and nothing needs you for a little while." This is the calm line, shown while the teaspoon is away: a contradiction (G7), see section 2, C7 |
| 3 | 608.6 | 285,628 | the oven front | medium-high | near: cold puff, no line | 089: "Night has fallen. Someone small is waiting by the door" |
| 4 | 629.5 | 101,819 | "House" button | high | whole house | 091: house at night |
| 5 | 637.6 | 271,533 | sitting room floor by the table | medium-low | nothing | 092 |
| 6 | 645.4 | 209,637 | sitting room coffee table | low | NOT ASSESSED | 093 |
| 7 | 653.6 | 196,690 | "greet the shy guest" | high | greets the shy guest (story) | 094 |
| 8 | 658.7 | 343,615 | card close | high | closes | 095 |
| 9 | 667.2 | 248,285 | the shy guest at the window | medium | greet | 096 |
| 10 | 675.2 | 248,495 | the shy guest by the bed | medium | greet | 097 |
| 11 | 684.1 | 357,173 | a paper note | low | NOT ASSESSED | 098 |
| 12 | 689.2 | 101,819 | "House" button | high | whole house | 099 |
| 13 | 694.3 | 100,500 | the kitchen in the cut-away | medium | focuses the kitchen; dawn warning | 100: "Dawn is near. Lina is still waiting for what was taken." |
| 14 | 702.7 | 296,590 | the oven front | medium-high | near: cold puff, no line | 101: no words |
| 15 | 707.8 | 65,605 | wicker basket and chest, on the footprints' floor | medium | nothing | 102 |
| 16 | 716.3 | 97,597 | the stone basin, by the footprints | medium | water sound | 103 |
| 17 | 725.2 | 63,594 | wicker basket | medium | nothing | 104 |
| 18 | 730.4 | 300,608 | the oven front | medium-high | near: cold puff, no line | 105: no words |

Buyer 3 never touched the kettle. Buyer 3's words: "I tapped along the footprints, the basket and the box with nothing to read. 'Dawn is near' and I was just poking."

**Totals.** Touches on the kettle: 1 (buyer 1, found). Touches on the oven: 5 (all "near", none with words). Touches on the basin: 5. Basket and chest: 5.
Card buttons and navigation: about 10. Story and tea: the rest. As far as the pictures show, no touch reached the jars (the high nook), the hearth, the portrait, the books, the spools or any other nook in the house.

## 2. The causes, each with its evidence

**C1. Two of three buyers never touched the spot (0 of 32 touches).** The kettle is drawn on the stove top (copper, with a gold lid) and is
touchable: its nook is at 1.40, 1.24, -1.13 (`src/content.js:190`) and the drawn kettle ball is at 1.40, 1.22, -1.13 (`src/render/house.js:64`).
On the phone it is about 40 points across (estimate from frames 068 and 069). Buyer 1's one tap on its edge found the teaspoon.
So the spot is visible and touchable; it was not chosen. The three buyers went to the oven, the basin and the basket instead.

**C2. The footprints end at the oven, not at the kettle.** Frames 068, 101 and 105 show the footprints running along the floor and stopping at
the front of the stove, under the oven. The trail is drawn to turn in to the stove (`src/render/mischief-art.js:97`). The kettle is 0.79 metres
above the oven (height 1.24 against 0.45, `src/content.js:190` and `:192`). So the first clue points to the stove, and the stove's
hiding nook is the oven. Clue 1 gives the room and the stove; nothing in the scene says "up, on top of it".

**C3. The wrong answer on the taught night says nothing.** `sim-mischief.js:139` returns the base result for the oven on the first night
(`atTheStove`), with no stir and near set. `mischief-ui.js:82` plays a puff of 1.05 s (`render/mischief.js:55`) and the sound `search-cold`,
and only the warning path (line 84) writes a line. So the one answer that is "close" is silent in words. Five oven touches, zero lines.
This is the G3 failure: a wrong answer before understanding must say "not yet", and this one says nothing. The screenshots came 4 to 5 s
after each tap, so the puff itself is not in any frame: NOT ASSESSED how visible 1 s of puff is on a phone.

**C4. The find is silent on screen.** Found: `mischief-ui.js:78` calls `line({type:'mischief-found'})`, which queues the line. The queue
shows it only when `!blocked()`, no story notice is due (`!(app.dueNotice?.()>=0)`, `mischief-ui.js:59` and `:60`), and no notice is
waiting (`noticeAt`, `app-feedback.js:54` to `:57`). `dueNotice` is set by the story card (`app-feedback.js:45`). In frames 069 to 072 a story
card or a sheet is on screen, and no line appears. The spoon on the hook (069, 070) and the footprints gone are the only signs.
Which gate held it in the run is inferred from the code: NOT ASSESSED in a run.

**C5. The lure at the hook.** The keeping place glows as a ghost of the spoon on Lina's hook beside the stove (frame 068, `render/mischief.js:113` to `:118`).
The hook is about 25 points left of the kettle's centre. The ghost is the most visible thing in the kitchen at night and it shows where the
spoon belongs, not where it hides. Buyer 1's find came from a tap that the nearest-target fallback (36-point slop, `render/world-pointers.js`) gave to the kettle;
no buyer tapped the ghost on purpose. NOT ASSESSED whether players read the ghost as the answer, since three runs are too few.

**C6. The glint over the kettle could not be told apart.** The first-night glint sits 0.32 above the kettle (`render/mischief.js:146` to `:149`).
At 393 points in frames 065 to 068 it did not stand out from the stove. NOT ASSESSED at phone size.

**C7. The calm line during the search (separate fault, told, not built).** At 600 s buyer 3 saw "nothing needs you" (frame 088), while the teaspoon had been
missing since the night began (frame 087). `simulation.js:95` emits `calm` whenever the clock is below 120 and a care has been given, without checking
the missing thing; `app-feedback.js:72` says it. This breaks G7. The clock at 600 s is NOT ASSESSED.

**C8. Time.** Buyer 3 saw "Dawn is near" at 694 s, after about 100 s of night search, and stopped at 730 s. No run reached the dawn loss,
so no run saw "Dawn came before it was home". NOT ASSESSED whether a loss would have been read as the cause.

**Ruled out.**
- A held item: the bottom bar shows only "More" and "House" at every oven and kettle touch (frames 058 to 067, 100 to 105). Buyer 1's sprig came later (489 s).
- The kettle's hit area: the nook (1.40, 1.24, -1.13, size 0.44) is centred on the drawn kettle (1.40, 1.22, -1.13). The 36-point fallback took buyer 1's edge tap.
- The first-night rule itself: the teaching is correct in code (`sim-mischief.js:48` to `:51`, `:139`). The fault is the words and the find line.

## 3. The smallest repair (not built)

What the player sees after the change, step by step:
1. At dusk the lamp, the card, the footprints and the ghost at the hook are unchanged.
2. The player touches the stove under the dark window (the oven). The puff and the sound stay. A line appears on a paper slip, as the
   other lines do: "Not here. The footprints end at the stove." (new text, section 5). The line stays about 5 s.
3. The player touches the kettle. The spoon flies to the hook, the footprints go, and the line "The teaspoon is home again." appears at once,
   even while a story card is up. If a sheet is open, the line waits for the sheet to close, as it does now.
4. Nights 2 and later: a wrong nook stays silent in words (the signs carry the answer). Nothing else moves.

Code places (all in one function, `src/mischief-ui.js`, `search()` at lines 76 to 86, and one helper):
- Export a pure helper `mayShow(entry, {blocked, due})`: for `entry.kind === 'found'`, it returns `!blocked`; for every other kind it returns `!blocked && !due`.
  `tick()` (lines 59 to 60) uses it with `due = app.dueNotice?.()>=0`. Found lines now bypass the story card, and nothing else changes.
- Export a pure helper `answerLine(result, {scope, stirred})`: it returns `'mischief-near-first'` when `result.near` is true, `result.found` is false,
  `scope === 'first'` and `stirred` is false; otherwise `null`. In `search()`, read `const before = sim.missing(app.state)` before `sim.search`
  and pass `before.scope` to it; the line is queued when the key is not null.
- `src/locale-mischief.js`: add `'mischief-near-first'` in English after line 36 and in Arabic after line 99.
- No change to `src/sim-mischief.js`. The rule, the nooks, the stirs and the take stay as they are.

Gate: `tests/first-night-answers-2026-12-28.test.mjs`, run by the repo's `npm test`, fail 0 (W4 capture first). Three assertions:
1. `mayShow({kind:'found'}, {blocked:false, due:true}) === true`, and `mayShow({kind:'stir'}, {blocked:false, due:true}) === false`,
   and `mayShow({kind:'found'}, {blocked:true, due:false}) === false`. On 60c9753 `mayShow` does not exist, so the file fails.
2. `answerLine({near:true, found:false}, {scope:'first', stirred:false}) === 'mischief-near-first'`; `answerLine({near:true, found:false}, {scope:'first', stirred:true}) === null`;
   `answerLine({near:true, found:false}, {scope:'signs', stirred:false}) === null`. On 60c9753 it does not exist.
3. The copy keys exist in both languages in `src/locale-mischief.js`, and `mischief-near-first` contains no exclamation mark (`tools/text-tone.mjs`).
Mutation check (W6): remove the `mayShow` bypass and assertion 1 fails; return the line on every near touch and assertion 2 (signs case) fails.

Must not break: `tools/pressure-probe.mjs` (the simulation is unchanged, so with the same seed the numbers must be identical; run it before and after);
`tests/kettle-opens-tea.test.mjs` (the empty kettle opens the tea and the hiding kettle is searched); `tests/home-by-dawn-2026-12-09.test.mjs`;
`tests/first-night-hint.test.mjs`; `tests/mischief.test.mjs` (take, hide, find, miss, elegy, save); `tests/night-still-missing.test.mjs`;
`tests/night-knocks.test.mjs`; `tests/night-signs-2026-12-22.test.mjs`; `tests/round2-players-bugs-2026-12-24.test.mjs`; `tests/mischief-stake-2026-12-09.test.mjs`.
Canon kept: Lina's teaspoon, the kettle, the oven under the kettle, the trail to the stove, the hook, the 8 things and the 12 places, the
existing lines `mischief-first`, `mischief-found-teaspoon` and `mischief-stir`.

Pass mark and how the critic measures it (after a fresh build, `node tools/build-freshness.mjs` says "build fresh"):
- The taught night, same three buyer prompts, same questions, a blind critic: at least 2 of 3 find the teaspoon with their own taps before dawn,
  with no more than one hint (the studio default: 50 to 80 percent clean, at most one hint, and no puzzle 100 percent clean in under 1.5 minutes).
- The found line is in the frame within 5 s of the find, in 3 of 3 runs that find it (screenshots are taken 4 to 5 s after a tap).
- Every oven touch on the taught night shows "Not here. The footprints end at the stove." in its frame, in every run that touches it.
- The tap log is kept in `studio/play/`; a run that does not reach the night says so (NOT ASSESSED), it is not counted as a pass.

Who and where: the engineer writes the gate first; the game-designer approves the wording; the writer supplies the Arabic and English below.
The change is one commit, after `npm test` shows fail 0.

Triad for this change (studio rule, one line each):
- IDEAL: a silent first night becomes a clear one, with the same rule and the same story. 5w2h: the engineer, two helpers and one copy key in `mischief-ui.js` and `locale-mischief.js`, this week, about 40 lines.
- /better, the four questions: what a pro does is say "not yet" in words on the taught wrong answer and always show the find; the raw material is the tap logs above; the method is the gate first, then a three-buyer run; what other than the author shows it is right is the critic's three runs and the pass mark.
- /devils-advocate: the strongest attack is that "what the stove" in the line would give the answer away. The line names only the stove, which the footprints already name, and four things stand on the stove top, so the player still has to choose. If the critic finds three of three solve it with no hint in under 30 s, the line is cut back to its first half.

Text for the writer (fusha, L1 to L5; a hint, not a story event):
- English: "Not here. The footprints end at the stove."
- Arabic: "ليس هنا. الأثر ينتهي عند الموقد."
- The found line is already written: "The teaspoon is home again." / "عادت الملعقة الصغيرة إلى مكانها."
- If the owner counts a hint line as part of the owner's words (A9), the line is shown to the owner before it is merged; it adds no event.

## 4. Told, not built: how the nights could ask something new

Each night has exactly one answer. The 12 places already have a unique (room, mark) pair, so two signs always give one place (checked in `src/content.js` lines 189 to 203): kitchen: jars high, kettle middle, oven low; parlor: portrait high, floor lamp middle, hearth low; studio: spools high, books middle, yarn low; bedroom: curtain high, quilt middle, hatbox low.
Four new rules, in order, each with its risk:
1. Night 1 (the repair above): a wrong nook says where it is not, in words, and a find always says so. Risk: the wording grows and gives the answer; keep one fact.
2. Nights 2 and 3: the footprints drop to one sign, the slate mark stays. Risk: a blind read with the room alone was 67 percent (`sim-mischief.js:20` to `:21`); with one sign it falls, so the pass mark must be measured again.
3. From night 4: one of the 8 things' owners says the room in her line, a third sign that is spoken, not drawn. Risk: it repeats the trail's room, so the choice shrinks to four rooms and the answer is no longer found by the two signs.
4. From night 6: the second press of the lamp shows the mark in the thing's own colour. Risk: the lamp is the only place with no other answer, and a colour is hard to read at night.

## Not assessed (NOT ASSESSED)

- Phone hit precision on a real iPhone: the buyers played a headless WebKit (the first open failed on WebGL, as in the 12-47 log).
- Whether the uncommitted edits in `src/` (the STALE BUILD note) changed the oven, kettle or line paths in the buyers' build.
- The glint over the kettle at phone size (C6).
- Which gate held the find line in the run (C4): the cause is inferred from `mischief-ui.js` and `app-feedback.js`, not run.
- Whether a 1 s cold puff or a 5 s line is seen in real time (the screens are 4 to 5 s after the tap).
- Real buyers: these are simulated buyers, and their words are signals, not sales.
- The clock at 600 s in buyer 3, and the source of the music-box line on buyer 2's frame 060.
- Whether a dawn loss would have been read as the cause.
