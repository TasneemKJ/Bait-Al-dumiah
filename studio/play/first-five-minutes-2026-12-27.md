# First five minutes, fresh save (study, 27 December 2026)

Asked: play the first 5 minutes like a brand new player; list every moment of waiting, getting lost or not knowing what to do, with a time and a fix.
Nothing in the game was changed. The fixes are proposals.

- Build: the committed game (3667608), Arabic, iPhone 393 x 852.
- One blind first-time player on the real clock: 47 inputs, stopped at 3:10 after solving the first puzzle. Log: `2026-12-27-11-23.md`.
- Times are that AI player's, on the clock of its tap log (its own summary runs a few seconds off). A person reads more slowly, so expect later times and longer stalls.
- "Replayed" = seen again in a separate run with a clock. "Player" = the player's word and picture only.
- 3:10 to 5:00: no blind player. The next steps were only probed, from a save made after the bear.
- Not assessed: sound, a real person, a real iPhone, English.

| Time | Kind | What happens | Fix | Evidence |
|---|---|---|---|---|
| 0:05-0:18 | wait | The opening film runs 12 s. Any tap skips it, but nothing says so except the small button. | Leave it. | replayed |
| 0:21 | lost | The game opens with no goal. The goal card has folded into a book icon: Play and Skip count as "a touch on the house", which folds a card older than 3.5 s (`src/hud-sync.js:81`, `src/quiet-hud.js`). After a slow start it reopened 11.8 s after landing. | Start the card's clock when control is given, and keep it open until the first tea. | replayed |
| 0:24 | lost | Lina wants tea. Nothing points to the kettle. | The kettle steams and rattles once while her wish is open. | player |
| from ~0:43 | lost | After about 25 s without a touch Lina leaves the kitchen while her tea wish is open (`src/idle-life.js`). | A doll with an open wish stays in her room. | replayed |
| 0:31-0:35 | unclear | Pouring: nothing visible says whether the cup is short, right or too full. The words exist only in the text for screen readers. | The gold line lights up when the tea reaches it. | replayed |
| 0:44 | unclear | "هذه المرّة: يد متأنّية" reads as praise, a score or a task. | Show it as Lina's reaction, or leave it out. | player |
| 0:47-0:55 | lost | The card asks about Noor's bear. The player does not know who Noor is or where the bear is, and opens the big key with the red dot, which is a menu. | The camera shows Noor and the bear once as the question arrives; no red dot until the first puzzle is solved. | player |
| 1:08 | unclear | "البيت يستريح ... ولا شيء مستعجل الآن" appears while the question is open (`src/simulation.js:91`, fixed at 50 s of play). | Say it only when no question is open. | player, rule read in code |
| 1:16 | dead tap | The player taps the spools on Sami's board, the right place, and nothing happens. The board is drawn from y 475 to 520 but answers only from about y 500 down. | Move the touch area over the whole drawn board, spools and pegs included. | replayed, 9 points, a fresh save each |
| 1:19-1:32 | dead tap | Sami wants to play, with no way to answer. The box and the yarn basket give nothing the player notices. | Each says or shows one small thing: "not here". The basket already has a rock and a sound in `content.js`; make it large enough to see. | player |
| 1:40 | **wants to stop** | "حلّ المساء. انقر المصباح ..." arrives with an unrelated sofa card. Which lamp? Does it end the puzzle? Evening comes about 80 s after play begins. | Day one waits: no evening before the first puzzle is solved. Then the lantern itself glows. | replayed |
| 1:44-1:56 | lost | Stuck. The hint and "show me the place" lead back to the board tapped at 1:16. About 40 s lost. | Goes away with the 1:16 fix. | player |
| 1:57-2:02 | unclear | The leaf in the close-up is tapped and nothing says it counted. Only reopening the card shows a new question. | The leaf lifts and the card opens by itself with the new question. | player |
| 2:28-2:43 | unclear | Sewing: the finger holds the grip, the needle point is lower. At 80% a stroke is refused with "لا غرزة". | A stroke that ends near the bead is pulled onto it. | player |
| 2:46 | unclear | "انقر القماش بجانب الطوق": which cloth? | Finish by itself when the needle is lifted. | player |
| 3:03 | dead tap | "أين ينام؟" The player taps just under the bed, on the little chest: nothing. The pillow and the right side of the bed take the bear; the left front does not. | The whole bed and the chest at its foot take the bear. | replayed, 4 points, a fresh save each |
| 3:09 | unclear | Buttons go from 43 to 55. Nothing says why, or what they are for. | The buttons drop from the bear into the jar. | player |
| after 3:10 | lost | "The key is lost", but a large gold key lies in view on the cabinet. It is the music-box key (`src/render/music-boxes.js`), and the wooden door in the same room says it is locked. | Keep the music-box key out of sight until this puzzle is solved. | probed |
| after 3:10 | lost | Tapping the lantern brings night. The key question is replaced by Lina's stolen spoon, then a visitor to greet, then a warning that Lina will go silent: three new asks in about 20 s. | First night: the visitor only. The theft starts on night two. | probed |

## The three that matter
1. The goal card stays open when play begins (0:21).
2. The whole board answers (1:16). This one dead tap cost about 40 s.
3. Nothing interrupts the first puzzle: no evening, no "nothing is urgent", no Lina walking off (0:43, 1:08, 1:40).

First real reward: the tin opens on three spools, 2:11. Most wanted to stop: 1:40.
Pictures: `evidence/2026-12-27-first-five-minutes.jpg`.

## Built the same day, at the owner's yes
Pictures: `evidence/2026-12-27-first-minutes-fixed.jpg`. Gate: `tests/first-minutes-2026-12-27.test.mjs`.
1. The goal card stays open until the first care: Play, Skip, a touch on the house and an answer to a touch no longer fold it.
2. The whole board opens. Cause: the visitor's hiding place `spools` lay unseen over its top half and took the tap. The hiding
   place still answers as a place to search while a thing is missing.
3. Day one's light stands until the first mystery is solved; no «nothing is urgent» and no idle visit before that. The lamp
   still ends the day at any time. The first evening waits about 80 s after the mystery is solved.
