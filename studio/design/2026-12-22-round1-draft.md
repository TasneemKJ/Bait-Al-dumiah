# Round 1, first big change (DRAFT, waits for player 3, the buyers and the advisor)

Aim: Challenge 2 to 6. The player works out where a thing belongs from two signs seen in two places of the house.

## Better, four lines
- A professional would: remove the answer from the text and put it in the picture, then test with someone who has not seen it.
- Raw material: the taps of the blind plays (036-045) and `STORY_CHAPTERS`, not the summaries.
- Method: per errand, two signs from two rooms, two or three likely wrong places, and a true, different answer from each wrong place.
- Shown right by: blind players who say what they combined, and at least one wrong try that they call fair.

## Three ways
1. Hide the object's name and keep the errands. Cheap. Rejected: a hunt for the right thing to tap; earlier players sent the thread to the kettle, which is
   why the held item names its place today (`tests/held-names-its-place.test.mjs`).
2. Each chapter becomes one question the house can answer (whose, which, in what order), with signs drawn on the objects. **Chosen for now.**
3. A new puzzle mode on its own screen. Rejected: a panel over the rooms, the mistake of Al-Ghurfa's two rounds.

## Devil's advocate
- The signs must be visible at phone size; both players say today's results are not. So the picture comes first: no sign seen in a phone shot, no puzzle.
- People who play dollhouse games may want calm. A wrong try costs nothing, and help is there when asked for, never printed first.
- Old saves sit in the middle of a chapter. Step counts and item ids must stay loadable, or a save needs a tested move.
- The walk back and forth stops people even when it is a puzzle. The cylinder errand loses its return trip.

## Added after looking at player 1's frames (010, 028, 034, 036, 039, 043, 053, 056; by eye, not measured)
- In the room view a room fills about a third of the screen's height; sky, ground and cards take the rest. The tin and the cabinet are too small to carry a drawn sign.
- So a sign is one of two things: a whole-object change (colour, open or shut, lit or dark, present or missing), or something seen after the camera
  leans in to the real object in its room. No picture on a card.
- The camera lean-in comes first, as its own gate: the object fills at least half of the screen's width, in a phone shot, and a blind reader names the sign.

## Two faults traced in the code (fix in round 1, gate first)
- **The task card works against the night search.** `nextStep` (`src/objective-ui.js`) returns the story errand before anything else and never asks
  `missing(s)`. While a thing is out at night, the card must be about that thing. Gate: a night with a missing spoon, card not about the errand.
- **Noor is "he" in most Arabic lines and "she" in others** (`docs/CHARACTERS.md` section 7 left it open for the owner; taste and bibles were delegated on
  2026-12-21). Decision: Noor is she, in both languages. Reason: the doll wears a dress, an apron, a ribbon and a hairpin, and the English already says "her".
  The other way would need a new model and new things to lose. Change: every Arabic line on Noor, the `locale-arc.js` comment, section 7 and its checks.
  Gate: a list of masculine verb and pronoun forms next to نور that fails on today's text.
- To be done when the last buyer has finished, so the source does not change under a play.

## Second big change, candidate (DRAFT, from buyer 2 and the judge)
- Today a bought thing goes to one of three fixed spots per room (`SLOTS`, `src/content.js`), picked from two dropdowns on a white sheet
  (`src/placement-flow.js`). Buyer 2's touch in another room did nothing. The judge called that sheet pure app, and the camera after it is the frame that
  does not belong.
- Change: the thing itself is in the hand. Touch or drag it to any room; it stands where it is put down, on free floor; touch it later to move it. No sheet.
- It serves the first change too: a thing put down is an act in the house, so a chapter's answer can be "put it where it belongs" instead of a button.
- Risks: old saves hold a spot number, not a place (a tested move is needed); VoiceOver and keyboard still need the fixed spots as a way in.
