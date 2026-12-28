# The first chapter of the hide and seek, a rough version (28 December 2026)
The owner's yes: `2026-12-28-the-fourth-chair.md`, last part. Test build only, laid over the sources as `studio/rough/heard/` was; nothing in `src/` knows of it.

## End goal, and the steps
In the owner's hands at the end: a short film or strip of the chapter as played, and what five new players did and said, with a call: go on, change, or stop.
1. Three designs, judged by strangers and a builder. Done when: one is chosen, its puzzle has one answer by a count.
2. The rough version. Done when: it can be played from start to end on a phone screen in both languages, every thing a clue names has been seen in a picture, the real game is byte for byte what it was.
3. Five players who know nothing. Done when: their answers stand in the evidence folder and the call is made by the limits below.
Then stop and hand over.

## Limits, written before the first design was read
Five simulated players (Sonnet), told nothing but how to touch. One trial player before them does not count and may only show faults.
- GOES ON (the owner is asked for the next chapters): at least 4 of 5 reach the end by joining clues, AND at least 3 of 5 say a clear yes to "do you want the next chapter?", AND at least 3 of 5 can say in their own words what happened to the fourth one, or ask about it without being asked.
- STOPS: fewer than 3 reach the end, or 3 or more call it homework, reading or guessing, or fewer than 2 say yes to the next chapter.
- BETWEEN: it goes to the owner as it is, with the one thing that stood in the way. One round of changes at most (W14).
- Price is asked and written down, not counted: five simulated players do not make a market.
- NOT ASSESSED whatever comes: real people, real minutes, speed on an iPhone.

## Step 1, the choice
Three designs, three strangers, one builder (workflow of 28 December; full answers `studio/play/evidence/2026-12-28-supper-rough/designs.json`).
- All three strangers put the one with a real join first ("the only one that made me think"). None could be built as written: the lantern had three answers, "Supper" was won in three taps, "The far corner" could be reached by habit and leaned on the nightly search.
- Missing in all three, in their words: "nobody told me this is hide and seek"; "I never do anything but tap"; "something happening to someone".
So none is taken whole. Taken: the join and the count (far corner), the event (supper), leaving out and turning to the house itself (four rooms), the hands (lifting a doll, which the game already does well).

## The chapter: "Supper was called"
The question: whose turn was it, and where was the fourth one?
1. Evening, the whole house. A card: "Their last game of hide and seek. One counted, three hid, each alone in a room. One was never found. Put the dolls back where they were, then knock on the chalk."
2. A touch on a doll brings her memory: Lina "Where I hid, the counting came up through the floor." Noor "Lina hid on the other side of my wall." Sami "Supper was called. None of us remembers whose turn it was."
3. In the sitting room, low on the wall: ten chalk strokes. Here the count was said.
4. The player lifts each doll into a room and knocks on the chalk. Ten knocks. Wrong: nobody stirs, the chalk stays, the dolls stay where they are; nothing says which is wrong.
5. Right (Lina in the bedroom, Noor in the sewing room, Sami at the chalk): the three turn their heads to the one room that is empty, the kitchen, and its lamp stays while the others sink.
6. The kitchen. The cloth of the supper table hangs to the floor. The player lifts it: a small cushion, a cup with the moon, still steaming, and in a row the little things that went missing. Small prints lead from there to the closed door.
7. The last picture: the closed door. Its latch lifts once, and settles.
What it shows happened: they ate supper at the very table the fourth one was hiding under; and it was Sami who should have gone on looking.

One answer: `count.mjs`, see the correction below.
Not by tapping: 24 ways, each costs up to three liftings and ten knocks, and a wrong one tells nothing.

Ours, told to the owner, not decided by them: that Sami was the seeker, that the hiding place was the supper table, the ten strokes, the three memories, the cushion. Each follows from the truth they chose; each can be changed.
Kept from the canon: the fourth cup that steams, "a guest cup with a moon", the closed door, "The latch lifts once and settles", three dolls and their rooms. Not used: light under the door (the fifth room is the owner's), any figure of the fourth.

## Devil's advocate
- "A logic grid in a dolls' coat." The three memories are places heard and felt, not statements about a grid, and the answer is made with the hand. If players call it homework, the charge is right and the limits stop it.
- "It ends on another closed door." True, and on purpose: it is one chapter. It must give something first: the hiding place itself, and whose turn it was.
- "Too short." Likely five minutes or less. Length is counted after the play, not before.

## Attacked on paper before code, and the one correction
Three new solvers (`studio/play/evidence/2026-12-28-supper-rough/paper-solvers.json`) and Gemini in the browser, 28 December.
- All three solvers reached the right rooms, all three only "half sure": "the fourth one counted" fitted every line too. Gemini chose exactly that second answer. Fair: Sami's line placed nobody.
- "Four played" was missing: "one counted, three hid" with three dolls read like a mistake.
- "They recite clues." "None of us remembers whose turn it was" was called cringe by three of four.
- Gemini: "reading exercise", next chapter "maybe". Wants of the next chapter on paper: maybe, maybe, yes.
Changed, once: the card says four played; Sami "My eyes were shut. I got to ten, and then supper was called."; Noor "I could hear Lina laughing through the wall."
Count after it: 1 of 24; without the chalk 2, without Lina 2, without Noor 2, without Sami 2. Every clue is needed.
A wrong knock now says "Ten. Nobody stirs.", and, when two stand in one room, "Each was alone in a room."
Not changed, and told: the empty chair, the steaming cup and the latch were called stock by most of them. They are the game's own canon.

## Step 2, the rough version
`studio/rough/supper/` (build.mjs, supper.js, play.mjs). `play.mjs` plays it from a new save with a real finger, wrong first and then right, in both languages: played to the end, no errors. Pictures: `studio/play/evidence/2026-12-28-supper-rough/`.
Seen in the first pictures and corrected: the memories covered the dolls and had no name; the things under the table were too small; the latch was lost in the dark.

## Step 3, five players and the call (28 December)
A trial player first (not counted): its faults were corrected, commit d21a566. A first five were refused by their tool because the build was older than the commit; nothing was played and none of it counts.
Five new simulated players, full answers `studio/play/evidence/2026-12-28-supper-rough/five-players.json`, logs `studio/play/2026-12-28-18-53`, `18-57`, `19-01`, `19-04`, `19-09`.

| | Limit | Result |
|---|---|---|
| Reach the end by joining clues | 4 of 5 | 5 of 5, each right at the first real try; two had knocked once before moving anyone |
| Clear yes to the next chapter | 3 of 5 | 3 yes, 2 maybe; but the three said "a thin one", "would drop to maybe if", "on trust" |
| Can say what happened to the fourth, or ask | 3 of 5 | 5 of 5 |
| Called homework, reading, guessing | 3 stops it | 1 of 5 ("a logic worksheet", of two lines) |

THE CALL: BETWEEN. By the count of answers it goes on, at the lowest number that passes; the limit says a clear yes, and none of the three is clear. The doubt is not rounded up.
Earlier today "What the dolls heard" had 0 of 5 yes in its first round. Different build, same kind of players: a sign, not a proof.
Best moment: the place under the table (first or second for all five), and the three memories closing into a plan of the house.
Price, asked and not counted: 3 to 4, 2, 2 to 3, 3 to 4 dollars for ten chapters, and one nothing.
Length: 2.5 to 4.5 minutes each. An AI's minutes, not a person's; people NOT ASSESSED. Sound NOT ASSESSED by these players: they hear nothing.

The one thing in the way, named by all five: the end gives nothing. They took the latch for something they had opened, and then it went black.
Next, by how many said it: a drag that misses a doll turns the house (4), the prints look like paper discs (5), the look of the dolls is too small to read (3), one deduction only and then follow the light (5), the picture with the empty chair is named and cannot be found (2).
What is behind the door is the owner's story. Nothing is changed until they answer.

## Round 2: the ending and three repairs (owner, 28 December: "Yes"; test version only)
Changed, and nothing else in the rules or the words:
- **The end shows what the latch was for.** The latch lifts, the door opens a little, and stays open until the player touches: the small room of the game's own text (`door_openText`), a bed with jasmine sheets, the fourth chair pulled out, nobody in it. `studio/rough/supper/door.js`. The big lamp stands a step aside in the test build, or it hides the door.
- **Prints**: small shoes in flour, sole and heel, grainy, no longer discs.
- **A drag that misses a doll** moves the house by 0 (measured), and a finger close beside a doll takes her.
- **Where they look**: the whole body turns to the kitchen, not only the head.
Limits as in round 1. This is the one round of changes: if there is still no clear yes from three of five, the idea stops.

## Round 2, the result and the call
Five new simulated players, one after another, on the test build (`studio/play/evidence/2026-12-28-supper-rough/five-players-round-2.json`). The round was cut after two:
the producer edited `src/` while they played and the build counted as stale. The last three played a fresh build of the same chapter, with the new sofa and cloths in the house.

| | Limit | Round 1 | Round 2 |
|---|---|---|---|
| Reached the end | 4 of 5 | 5 | 5 |
| Wrong tries | | | 0 for all |
| Next chapter, a clear yes | 3 of 5 | 0 clear (3 thin) | 1 yes, 4 maybe |
| What they would pay for ten chapters | | | nothing to 4 dollars, most about 2 |

THE CALL: STOP. The limit was three clear yes, there was to be one round of changes, and it has been made. Nothing of it goes into the game.
- Why, in their words: too easy ("three sentences and drag three dolls"), too short (3 to 5 minutes), and an end that shows a chair and explains nothing.
- The new end did not help: four of five call it cut off or confusing, the latch hung in the air, the prints were read as pebbles.
- "Look where they are looking" cannot be read at a phone's size: all five followed the lit room.
- Worth keeping for any later puzzle: Lina's line that the counting came up through the floor, and the hidden den under the table, are the best moment of all five.
- Unknown: simulated players, not people.
