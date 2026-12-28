# The first five minutes, twenty rounds (28 December 2026)

The owner: "for al ejar and bait al dumya, Start a studio playtest with a fresh save like a brand new player, play the first 5 mins, list every moment i would wait, get lost or nor know what to do with a time and a fix /better. Then fix them based on what u recommend. Iterate 40 times". The forty are shared: rounds 1 to 20 were the other game, 21 to 40 are this one.

## How
- One round: one stranger on a fresh save plays five minutes blind; a checker holds each complaint against the pictures and the page log; the heaviest cause that can be repaired is repaired, with a test, a look and a commit. Three strangers before and the same three characters and paces after, counted by the same script. Fifteen plays in all for the twenty rounds (three before, nine between, three after): some rounds share a stranger, whose list held more than one cause worth a round.
- Lesson: a repaired picture is done when a stranger has seen it, not when we have. The sleeping bear was called done twice (rounds 26 and 38) from our own look; four strangers then saw a tongue.
- The method is rapid testing with a repair after each player: https://en.wikipedia.org/wiki/RITE_Method and https://handbook.gitlab.com/handbook/product/ux/ux-research/rite

## Before and after
The nurse before stopped at 3:40, not at 5:00, so the fair comparison is everybody's first 3:40. The full play is given for the two who played it both times.

| The first 3:40 (nurse, teacher, student) | Before | After |
|---|---|---|
| Moments in the game somebody waited, was lost or did not know | 14, 9, 14 (37) | 11, 10, 11 (32) |
| Their weight (1 small to 3 heavy) | 19, 14, 25 (58) | 13, 14, 14 (41) |
| Of these, heavy ones (2 or 3) | 5, 5, 10 (20) | 2, 4, 3 (9) |

| The five minutes (teacher, student) | Before | After |
|---|---|---|
| Moments | 16, 18 (34) | 13, 14 (27) |
| Weight | 24, 31 (55) | 18, 18 (36) |
| Where five minutes brought them | bear not yet put to bed; thread not yet found | first chapter finished, both |
| Presses that were guesses | 6, 10 | 5, 7 |

Would go on playing, of 10: 5, 8, 6 before, 6, 8, 7 after. Page errors: 0 and 0. Seconds they chose to wait: 0, 4, 2 before, 10, 8, 10 after.

What it says: heavy moments in the same stretch are fewer than half, the list is about a third lighter, and the two who played five minutes both times now finish the first chapter in them. The teacher's first 3:40 did not get lighter (14 and 14). The nurse is not faster: at 3:30 she stood about where she stood before; her last 80 seconds are the tune, where five of her seven heavy moments are. They wait longer than before: partly to look at Lina drinking and at the mended bear, partly empty time. Three AI players a side: 6.3 to 7.0 is not a finding, and how a person feels is NOT ASSESSED.

## Still met by strangers, not repaired
1. The tune: the machine speaks of flowers and shows red beads; the stems behind the rods do not read as the stems meant; what was found is not kept beside the machine; in the sitting room the cloth is half out of the family portrait's picture. The heaviest thing left (weight 3 for the nurse).
2. "Who took it?" points at a person, and Lina, touched, only waves (three of three).
3. The pink round box in Noor's room gives no answer at all (three of three). A locked music box stands in several rooms with one and the same line.
4. The gold line in the cup is still called hard to see by three of three, though the pours are now answered. It needs another drawing of the cup or another view, not another colour.
5. Buttons are counted and nothing says what they are for (most strangers).
6. The needle is an awl with no eye or thread, and stands over the cloth; the first stroke is not shown.
7. The blank slate in the sewing room opens in close-up with nothing on it.
8. The torn bear's stuffing reads as beads. The close look shows its name a moment before its line.

## Told, not built (for the owner)
The owner answered "Do what u recommend" the same day: Lina's look, the title line and the thanks for the tea are built (TODO.md, first section; `studio/play/evidence/2026-12-28-first-five/what-was-left.jpg`). The clues are not pinned beside the machine: it would give the answer away.
- Lina answers when asked who took the thread: a word, or a look at her tin. New words in the story are the owner's.
- Found clues pinned beside the machine: the string and the cloth, small, once each was seen.
- The first buttons are given with the thing they will buy in view.
- Lines called cringe by the strangers: «بيت صغير، ثلاثة قلوب صغيرة، وبضعة أسرار جميلة.» and «شاي بالنعنع وجلسة هانئة.» Nothing was changed in them.

NOT ASSESSED: the outside judge (Gemini had no quota left on 28 December), a real person, a real iPhone, sound. The bear under its blanket came after the last play: no stranger has seen it.
Every moment with its time and fix: `studio/play/evidence/2026-12-28-first-five/every-moment.md`. Tests: `tests/first-five-2026-12-28.test.mjs`.

## The closing checks (28 December, build of `cde126f`)
- `npm run verify`: 1,273 passed, 0 failed; 428.4 of 500 KiB. All 23 named moments reached. Random hands: four runs of 203 actions, upright and sideways, nothing broke. The title is ready in 2.1 s (2.0 before the rounds).
- Looked at in Arabic: 360x640, 412x915, 844x390, five moments each. In English only the tune (320x568, 360x640, 667x375, 844x390) and the tea table (360x640, 412x915, 844x390); the other moments open in English without a fault, their pictures were not looked at.
- This found what no stranger had met: the tune's fourth bead hidden on short phones, its line missing sideways, the bell lying on the held tag. All three were in the published game too; all three are repaired.
- NOT ASSESSED: the look lock (this game has no look approved by the owner yet), and the two browser journeys (`npm run test:browser`): both stop at the same place on the published version, so the scripts are older than the game. They need rewriting; told, not done.
