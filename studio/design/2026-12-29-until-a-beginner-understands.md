# Until a beginner understands the game (29 December 2026)

Owner: "Spawn agent to play the game as a total noop and keep fixing and improving the game until he can understand the game fully easily".

**In the owner's hands at the end:** the game, repaired; a table with one line for each beginner (what they understood, where they were lost); pictures before and after.

## The beginner
Somebody who never plays games and uses a phone for messages and photographs. Plays in Arabic, from a new save, on a fresh build, blind: only the play tools, no code, no notes. A NEW one each time: whoever has played once is no beginner.
They play until the second morning, or 160 touches. The questions are sent only after the play, so that nothing in them can be learned beforehand.

## The ten questions, and what counts as understood (written before the first one plays)
1. What is this game, and who is in it? Three dolls in a house that I look after; a fourth place is empty.
2. What did the game want from you first, and did you do it? The first story (Noor's bear) and its steps.
3. How do you know what a doll wants, and how do you give it? The sign or the bell, touch the doll, give the wish.
4. What do you get for it, and what is it for? Buttons; to buy things and renew rooms.
5. How do you go into a room and out again?
6. What do you do when you are stuck? The note, and its hint.
7. How does a day end? The evening waits; I touch the lantern.
8. What happens at night, and what is yours to do? A shy visitor hides a small thing; I look for it by the signs.
9. What is the big thing you are working towards? A warmer house, the closed door, the fourth one: any one of them.
10. What would you do next if you played on now? A real next thing in the game.

## Limits
**Understood fully:** at least 9 of 10 right in their own words. **Easily:** no place where they tried more than three things without knowing what to do, and they say themselves that it was easy to understand.
**Done:** two beginners one after the other reach both. **Stop and tell the owner as it is:** after five beginners, or when one thing has been repaired twice and still fails (W14).
A puzzle may be hard. What must be easy is what the puzzle asks, where one can touch, and what just happened. No answer is given away, no story event is added, taken out or changed; a word on a sign may become plainer.

## IDEAL and 5w2h
Identify: earlier players were people who play; nobody asked whether a person who never plays understands the whole. Define: the ten questions. Explore: words, signs, order, what lights up. Act: one cause, one repair, a test that fails first. Look back: the next beginner.
What: comprehension. Who: one beginner at a time, me as engineer. Where: `src/`. When: before the five players of the cloth chapter. Why: who does not understand leaves. How: play, ask, repair, commit, build, play. How much: one player about 20 minutes, at most five.

## /better and the devil's advocate
A pro watches silently and asks afterwards; raw material: the log of touches, not the opinion; method: the same ten questions each time; what shows it is right: two strangers in a row.
Against it: a simulated beginner reads better than a real one and does not tire, so "understood" here is the least that a person needs, not proof. Repairs that explain more could make the game talk too much (L5): first choice is a sign on the thing itself, a sentence last.

## Beginners
| # | Build | Right of 10 | Lost more than three tries | Says easy | What was repaired after |
|---|---|---|---|---|---|
| 1 | d59bdbe | 7 right, 1 half (did not name the empty fourth place), 2 wrong (how a day ends, the big goal) | yes: the tune's cylinder, the bear's thread, the night | no, "hard" | the eight repairs below |
| 2 | 8e7fc85 | 8 right, 1 half (did not name the empty fourth place), 1 wrong (the big goal) | yes: the red thread, the flower tune, the guest's cup | no, "middling" | the seven repairs below |
| 3 | 8abb6ef | 9 right, 1 half (the big goal: guessed the six whispers or the empty chair, unsure) | yes: the same three, the red thread, the flower tune, the guest's cup | no, "middling" | the bigger step below |
| 4 | 4c20374 | 8 right, 2 half (did not name the empty fourth place; the big goal: "I do not know", named the warmer house and the whispers) | yes: the needle, the flower tune, where to search for the red thread | no, "middling" | two repairs below, not yet played by anybody |

## After beginner 1: one cause, one repair (tests/a-beginner-understands-2026-12-29.test.mjs)
Log: `studio/play/2026-12-29-06-19.md`. What they asked for: "that the screen always says, in plain words, what to do now, without the paper disappearing".
1. The paper folded to a picture of a book. Once it folded under the finger and the touch went into the house behind it, so «tuck in» seemed to do nothing. Now it keeps the words of its step, and one touch on them does it.
2. Nobody said how a day ends. On the first day, after the wishes and the first thing placed, the paper says to touch the lantern; rooms to renew come from the second day.
3. At night rooms and rewards stood before the visitor. Now the visitor, then the way to morning.
4. «To Sami's machine» only opened the paper again once both signs were known. It goes there now.
5. The tune asked for two pictures from two other rooms, held in the head. The signs already seen can be looked at again from the cylinder and from the cups, and they lead back.
6. "Who took it?" had no visible way to answer. It says to search the house; the place is not named.
7. "Ritual", "your practice", "bring to life": plain words for renewing a room, and the sheet opens at its title.
8. The purpose was never said. The first thing to place says it: the warmer the house, the more the guest tells.
Told, not repaired yet: a wish of rest or play is answered with a small pose that is easily missed ("tuck in", and she does not lie down); "a place for one more" was not understood as a doorstep.
A claim that was wrong: the misspelling of «سر» is not in the game.

## After beginner 2 (same test file)
Log: `studio/play/2026-12-29-06-47.md`; second morning after 94 touches (beginner 1: 101). What they asked for: "being shown, on the thing itself, where to look or press when a question is asked, without first having to find the hint".
1. The paper folded by itself under the finger again, at the same place as with beginner 1: the first repair kept its words but not its place. No clock folds it now; only a touch on the house does. This was the SECOND repair of the same thing: if it fails once more, the rule above says stop and tell the owner.
2. A touch anywhere on the paper of a step does the step. A question still waits for its own button.
3. "Greet the visitor" seemed to do nothing. A finger on the visitor opened its whisper, and the same finger, let go, closed it 18 ms later. A mouse never showed this fault. A sheet closes only by a press that began outside it.
4. A question on a sign, at the tune and at the cups had only × to press. The hint stands there now, and its words are said there.
5. Rest and play were over in 4 seconds; now 7. "Tuck in" promised a bed she does not lie in: it is "a little nap" now.
6. A jasmine already watered showed a dead button; it shows none.
7. The big goal was not known. In the night, after the visitor has told, the paper counts its whispers (1 of 6) and says what brings the next: a warmer house.
Told, not repaired: 7 buttons for a wish against 43 for a thing; the line about a key for each door; the empty fourth place, which nobody has named yet.

## After beginner 3: stopped, loop, and a bigger step instead
Log: `studio/play/2026-12-29-07-08.md`; second morning after 82 touches (101, 94 before). "Understood fully" is met for the first time (9 of 10); "easily" is not. The folding paper did not come back.
**Stopped: loop, because** three of three beginners were lost at the same three riddles, and the help there had been repaired twice (signs to look at again, then the hint on the paper). By W14 there is no third repair of the hint; the step is a bigger one: the way through a riddle changes.
1. A riddle now names the next place to look on its big button («to Sami's threads», «to Noor's flowers», «to the family portrait»), in the house and on each of its papers. Beginners understood at once every button that says what it does, and none of them knew what «hint» was for. What stays the player's: putting the two signs together. No button leads to an answer.
   What it costs: less searching in these three riddles. If players who play a lot now find them too easy, this is the change to look at.
2. The beads say that they are flowers before one is asked to move them; "it only made sense when the beads became flowers".
3. A nap and a game went by unseen for all three: the wish was granted while another room was in view, and the view stayed there. It goes to the doll now. The 7 seconds of the round before had treated the sign of it, not the cause.
4. «بكرة» was read as "tomorrow", «وسِر» as a slip of the pen (two of three): plainer words.
Told, not repaired: the night page of whispers is dense and names a key nobody has seen; the box of a watered plant moves lower as it changes, so a first press on × missed; "a shy wave from the edge of the light" with no wave seen; the bell with a name was never understood.

## After beginner 4: stopped. The goal is not reached
Log: `studio/play/2026-12-29-07-27.md`; second morning after 74 touches (101, 94, 82 before). The guest's cup: one wrong cup, no longer lost. The naps were seen. The big buttons "carried this person through most of the play".
**Stopped, because** two beginners in a row can no longer be reached within the five of the limit, and the owner was told that we stop then. Four of four finished the first day; none of four called it easy.
Repaired after this one (tests, not played yet):
1. The needle was asked for in two ways ("hold the handle", "drag on the line"). Only one is said now, the one that sewed for this player: a finger along the line to the brass bead.
2. "Try your tune" stood there before a flower had been moved, was pressed first, and answered "not the tune". It comes with the first flower moved.
What is left, by how many of the four met it:
- The big goal is known to nobody (4 of 4). The game says it only in pieces: an empty fourth chair, six whispers, a closed door, a warmer house. This is about the story's own words: the owner decides.
- That rooms and dolls can be touched is never shown (3 and 4 said so in their answers; nobody ever tried the bell or «المزيد»).
- The flowers' stems have to be carried in the head from one screen to the other (4 of 4 slow or lost there).
- Two long pages, the shop and the night's whispers, look like another thing altogether (3 and 4).
