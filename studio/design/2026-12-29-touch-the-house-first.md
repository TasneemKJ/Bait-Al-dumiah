# The first touch is on the house, and a line for the big goal

Asked (owner, 29 December 2026, "Yes"): add a line for the big goal, show on the first day that rooms and dolls can be touched, then test
with new beginners. Status: built, `src/first-touch.js`, `tests/touch-the-house-first-2026-12-29.test.mjs`.

## Studied
Studied: the touch logs of our four beginners (`studio/play/2026-12-29-06-19`, `-06-47`, `-07-08`, `-07-27`). All four pressed the same place
first, the button on the opening paper, then poured the tea. Taken from it: the first deed teaches the rule of the whole game, and ours
teaches "follow the paper". A glow on the floor under a doll with a wish is already there on days 1 to 3 (`src/wish-glow.js`); two of
the four still never tried the house. So one more ring would not do it.

## The line: the approved one is not true
Approved: "Six whispers, and you will know whose the fourth chair is." Checked against the game: no whisper says whose it is (the fifth ends "No one
will say whose it is"). The answer stands in the fifth room (`door_openText`), and in the iPhone app that room is bought. A free player
would be promised what only the purchase gives. Gemini and ChatGPT, asked apart and told only the facts, both say not true and not fair.
Not built. Put to the owner instead, and approved by them the same day ("Yes"):
- "Hear all six whispers: each holds a trace of whoever the fourth chair belongs to."
- «اسمع الهمسات الستّ: في كلّ واحدة أثر من صاحب الكرسي الرابع.»
It names a thing to do, a number and the question, and stays true for a player who never buys. Place: under the first whisper, once, and kept
at the head of the whispers' page.

| Said by | Point | Answer |
|---|---|---|
| both | the line promises what the free part does not give | true, not built |
| ChatGPT | "will reveal", "will uncover the truth" as better lines | wrong: the same promise again |
| ChatGPT | a goal turns finding into a list to tick off | a risk; hence once, under the whisper, not on every paper |
| Gemini (writer) | "decide who belongs in the empty chair" | wrong: the player never decides it |
| Gemini (writer) | put the lesson into the paper's words | in part: the paper names Lina, and the hand does it |
| Gemini (designer) | take the paper's button away until one touch on the house is done | taken: the centre of the design below |
| Gemini (designer) | a ring and a wave can look like the visitor or a fault | no new ring; the wave is the one she has |

## The first touch
Corrected while building: the game already opens inside the kitchen, on Lina's tea set (since 15 November, so that the first wish is the first thing seen).
That stays. So the lesson has two parts, a doll first and a room second, not both in the kitchen as first written here and told to the owner.
1. In the kitchen: "Lina would love a cup of tea. Touch Lina." No button. One touch on her and the tea table opens.
2. After the tea the whole house is seen, Noor's name stands over her, and the first question ends with "Touch Noor's room to go in." No button.
   In the room the paper leads to the bear as before.
3. Nobody is left standing: after 6 seconds the doll named waves, once; after 15 seconds the paper's old button is back; in another room it is there at
   once. A touch on the paper itself makes the doll wave. A keyboard and VoiceOver have the button from the start.
4. From then on all is as it was. A save that has given any care never sees part 1; day 2 never sees part 2.

IDEAL: the fault is that the first deed is a button; measured by the first touch and by touches on rooms or dolls before the second morning
without a button naming them. 5w2h: a new player, first minute, kitchen, no new art, no new sound, no new system.
/better: a professional would let the first needed act be the lesson; raw material, the four logs; method, one step changed and the same questions
asked again; shown right by new beginners, not by us.
Devil's advocate: the button was the one thing everyone understood; without it the first minute may lose somebody. Changed by that: the button
comes back by itself, and one beginner lost here for more than 20 seconds ends the change.

## Limits, before the result
Same beginner, same ten questions, new save. Goes on if: two in a row have at least 9 of 10 right, are nowhere lost over three tries, and call it easy.
Dies if: a beginner is lost at the first touch for over 20 seconds (the button is back for good), or four new beginners have played.
Between: one repair for each beginner; what was repaired twice and still fails is told to the owner.

## The new beginners
| # | Build | Right of 10 | Lost | Says easy | Repaired after |
|---|---|---|---|---|---|
| 5 | 5d1ab8d | 9 right, 1 half (the big goal: "I do not know", then named the six whispers and the fourth chair) | the needle (two refusals), the flower tune | no, "hard" | the seam starts at either end |
| 7 | f3818e2 | 8 right, 1 half (the visitor's night: knew the task, not how; the big goal: "I do not know") | the first night (nine touches), the red thread (until the hint), the closed cabinet | no, "middling" | the sign keeps saying where the prints end |
| 8 | 5368e0a | 10 right (names the six whispers and the fourth chair) | the oven at night (two touches, no answer) | no, "middling" | the oven answers at once, each time |
| 6 | e0a434e | 10 right (the first to name the big goal: "hear the six whispers and find who belongs to the empty fourth chair") | the red thread (until the hint), the flower tune, the spoon at night | no, "middling" | the prints say where they end |

**Beginner 5** (`studio/play/2026-12-29-08-23.md`, second morning after 75 touches; the player stopped once at its own limit of steps and went on in the same play). First touch: Lina, at once; Noor's room, at once; then looked for the thread by touching the kitchen. The new line was read, not kept: the goal is still "I do not know" when asked.
The needle: began the seam at its right end, along the line, twice, and was told "no stitch". The needle stood at the left end. A person who reads Arabic starts at the right. This is the second repair at the needle; a third is not made (W14).
Repair: a seam with two ends that nobody has begun starts where the finger starts (`tests/a-seam-from-either-end-2026-12-29.test.mjs`; the same two drags with a real finger: `studio/play/evidence/2026-12-29-touch-the-house/needle-either-end.jpg`).
Told, not repaired: the flower tune (5 of 5 slow or lost; its limit of repairs is reached); after the bear is mended the view stays in Sami's room while the paper asks where it sleeps; buttons counted 43 beside 7 given; the visitor's wave is not seen.

**Beginner 6** (`studio/play/2026-12-29-08-37.md`, second morning after 86 touches). "Understood fully" is met, "easily" is not. The needle: first try, from the left end, so the repair of beginner 5 was not itself put to the test. Lina and Noor's room: at once.
The spoon: six touches in the kitchen without a word (chest, basket, sign, prints, Lina, bell). Part of it is the player's own blindness: a touch on the floor lays the prints again for 1.8 s and the pictures come 4 s later. Real: the sign at the top did nothing inside the kitchen, and nothing said where the prints end.
Repair, first night only: the sign, the prints and Lina beside them lay the prints again and one line says that they end at the stove (`tests/the-prints-say-where-they-end-2026-12-29.test.mjs`; `studio/play/evidence/2026-12-29-touch-the-house/first-night-prints.jpg`). Known: on the 320 phone the line lies over the prints for its few seconds; the stove stays in view.
Before beginner 7: the flower tune stops 6 of 6. Its small repairs are used up, and only two beginners are left, both of whom must find the game easy. Playing on without a bigger step there would use them up on a known fault. The step (the embroidered cloth beside the cylinder, once it has been found) changes what the puzzle asks, so the owner is asked first.

## The cloth beside the flowers (owner, 29 December: "Do what u recommend /better")
Studied: embroiderers' pattern holders, which clip to the bar of a frame or stand by it and keep the chart in view beside the work
(https://www.orencooriginals.net/products/chart-graph-gripper-pattern-holder-by-yarntree , https://www.gathered.how/buyers-guide/gouda-embroidery-table-stand-review).
Taken from it: the pattern hangs from the frame's own bar, level with the work, never behind it.
Built: once found, the one parlor cloth hangs beside the cylinder while that is looked at (`clothAtHand`), then is back on its wall. Both signs are still
found first and each flower is still set by hand. The paper says so in one line. A way back is no longer offered to what is in view.
/better: a professional keeps the pattern in sight of the hands; raw material, the logs of six beginners lost here; method, the real holder, the puzzle played
with a finger on three sizes; shown right by two new beginners who solve it without going back.
IDEAL: the stems had to be carried in the head between two rooms; measured by going back and by wrong tries. 5w2h: who has found both signs, Sami's room, one prop, two lines of text.
Devil's advocate: it becomes copying, and a practised player finds it easier. Kept: the owner chose it knowing that; the order and the stems are still two finds.
First hung above the frame: the flowers became too small for a finger. Hung beside it, and the view comes closer.

**Our own fault, found on the way.** Since the repair after beginner 4 (`fd0dafe`, 10:40) the button "Try your tune" did not appear when a flower was moved, only
after leaving the cylinder and coming back. Beginners 5 and 6 played with it, so part of their trouble here was ours, not the puzzle's. The unit tests passed over it, because
they drew the paper anew each time. Repaired (`action?.action` in the paper's signature), with a test that runs the paper as the screen does. Build 23 is older than the fault.

Checked: wrong tune, then the right one, with a finger: 393 Arabic, 320 English and Arabic, 820 Arabic. On the 320 phone the words step aside after the first
flower is moved, or the paper lay over the last one. Known: the flowers' rows answer over 32 to 40 points on the 393 phone and about 24 to 28 on the 320, under the house's 44.
Picture: `studio/play/evidence/2026-12-29-touch-the-house/cloth-beside-the-flowers.jpg`.

**Beginner 7** (`studio/play/2026-12-29-09-02.md`, second morning after 83 touches; same words, new save). The flower puzzle: solved at the second try, without going back to the other room; it was the
worst place for six players and is not on this one's list of places to stop. The first night: nine touches in the kitchen, the stove among them, and "nothing at all" came back.
Looked up with the same touches in the same places: the game answered at the chest, the prints, the stove and Lina, each time for 4.6 s; the player's pictures are taken 5 s after a
touch, so no short line could ever be seen by beginners 6 and 7. That part is our tool's fault, not the game's. (Corrected the same evening: the tool waits 0.7 s by itself; these players had asked it for 3 to 5 s. It now tells them what came and went while they waited.) Real in the game: whoever missed the line and touched the sign again
heard nothing, since the same line is not said twice within 20 s.
Repair, the second at this place and the last (W14): the sign itself says "The footprints end at the stove" for as long as the spoon is gone.
Beginner 8 looks 1.5 s after a touch, so that short lines can be seen; all other words stay the same. The goal (two in a row who call it easy) can no longer be reached with one beginner left:
beginner 8 shows whether the night is repaired, not that the game is easy.

**Beginner 8** (`studio/play/2026-12-29-09-19.md`, second morning after 72 touches, the fewest of the four; looked 1.5 s after each touch). The spoon was found, but by a fourth try. The sign sent the player to the oven; the oven's answer
("Not in the oven. Look above it.") waited behind the line about Lina, and at the second touch the same words were held back for 20 s. So the right place was silent: a hole in our own repair, closed after the play
(`tests/the-prints-say-where-they-end-2026-12-29.test.mjs`). No beginner has played that last change.
The flower puzzle: solved at the second try, on one screen; still named as a place where this person might give up, since the refusal does not say which flower is wrong.

**The end (limits above).** Four new beginners have played; none called the game easy: hard, middling, middling, middling. Right answers: 9 and a half, 10, 8 and a half, 10. Touches to the second morning: 75, 86, 83, 72. So: understood, yes; easily, not shown. No further beginner.
Told to the owner, not built:
- An open paper about a plant hides the night's own paper: beginner 8 never read that a spoon was taken, only that Lina would be silent.
- "Not the tune yet" does not say how many flowers are right.
- The silent cabinet's lock says nothing when touched; after the bear is mended the view stays in Sami's room.
- The needle: which end to begin from is still not seen, though both now work.
- On a night of the music boxes with a thing still missing from a hurried night before, the boxes do not run (a reader of the code found it; by design one task a night).
- The night's line "the slate is in this room: The tea kitchen" can be read from another room.
