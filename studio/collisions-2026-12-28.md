# Collisions, overlaps, spacing and depth, 2026-12-28

Asked by the owner: "fix all collision, over lapping, spacing and depth issues in the game".
How it was found: every part of the house in real triangles (tests/helpers/collision/), then every open pair numbered on a
picture of its room and looked at one by one. Pictures: studio/play/evidence/2026-12-28-collisions/old-beside-new.jpg.

## Numbers, same tool
| Measure (start state, by day) | Before | After |
|---|---|---|
| Two paints in one plane, seen (they flicker) | 34 | 0 |
| The same at night, in rooms renewed 1, 2 and 3, and with each keepsake in all 12 corners, two turns | not measured before | 0 in each |
| Real faults found by eye and mended | | about 35, below |
Of about 945 seen crossings left, nearly all are things made that way: parts of one thing, legs on a rug, leaves in their pot,
stones and roof tiles laid into each other. tests/helpers/collision/looked-at.mjs holds the count per pair of files.

## Mended
| Where | Fault | Now |
|---|---|---|
| Roof | the string of lights went through the roof; two bulbs lay on the tiles | its ends hide behind the eaves (15 bulbs, were 19) |
| All rooms | the front arches stopped short of the middle pillar | they meet the pillars |
| Sitting room | the jasmine pot half inside the chimney, in one place with a vase | on its own sill above the sofa; its touch place moved with it |
| Sitting room | a candle inside the lampshade | on the free end of the mantel |
| Sitting room | both cushions in the sofa's arms; buttons off the sofa; the scarf's end inside the sofa | clear, touching, hanging in front |
| Sitting room | the tea table reached into the middle keepsake's place | a little less deep |
| Kitchen | the kettle in the air between two burners | on the front left burner; the hiding place, steam and first footprints moved with it |
| Kitchen | the jar shelf ran through the curtain and shutter; herbs hung through the jars | shelf right of the window, herbs right of the shelf; the hiding place moved with it |
| Kitchen | cookies, tray, crock, cabinet knobs, oven door just off what they stand on; vase flowers in the picture | set down, clear |
| Sewing room | jars, swatches and the machine hovering over the table; its wheel beside it | on the table, on the machine |
| Sewing room | the vase stood inside the books | in front of them |
| Bedroom | the bear's arms off its body; the "brass ball" by it was a pillow button in the air | arms on, buttons sewn in |
| Bedroom | the story book, the paper boat sunk; the ceiling moons hung from nothing; lamp off its table | set right |
| Garden | roses in the air; lantern feet above the ground; the outer stair rail beside its steps | stems, feet and rail meet |
| Keepsakes | floated over the kitchen tiles; a curled rug corner came up through them; Noor stood in the music box | on the floor, the front corner lies low, the doll stands further in |

## Not mended, told to the owner
- The bedroom window stands behind the headboard and its left curtain falls in front of it. Moving the window moves its light, a hiding
  place and the first week's decorations: a change of the room, not a small move.
- Pictures and wall lamps hang a little off their wall (about a tenth of a unit). The game's camera never shows the gap.
- A dark pointed thing at the top of the close view of the family portrait: not traced yet.

## NOT ASSESSED
Dolls in motion against furniture, carried things, the canary, gifts, the visitor's things, the tablet view, a real iPhone.

## Retro
Slow: the first two agents measured and sorted lists; the faults were clear in minutes once the pairs were numbered on the picture.
Tokens: two agents, about half a million. Lesson: a list of overlaps is drawn on the screen before anyone sorts it; a gate is keyed by
files and places, never by line numbers (both are now in the tests' helpers).
