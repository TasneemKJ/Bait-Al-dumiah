# Bait Al-dumiah objects bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.9 · 2026-12-29 · changes need the owner

Every thing in the house the player can buy, place, carry, find or receive, with its ID, price and where it lives.
IDs in `src/content.js` are save contracts ("Authored identifiers are stable save contracts", line 1): never rename
one. Hidden `check:` tags hold the exact text in the file; they were checked against HEAD with a tag checker when
this was written (there is no bibles test in this repo). Neighbours: the rooms in [WORLD.md](WORLD.md), who owns
what in [CHARACTERS.md](CHARACTERS.md), the stories that use these things in [STORY.md](STORY.md), how they are
lit and shaded in [LIGHTS.md](LIGHTS.md) and [SHADOWS.md](SHADOWS.md), materials in [STYLE.md](STYLE.md).
<!-- check: src/content.js :: // Authored identifiers are stable save contracts. Display strings live in i18n.js. -->

## 1. Kinds of object
| kind | constant (`src/content.js`) | count | how the player gets it |
|---|---|---|---|
| keepsakes (decoration) | `CATALOG` | 6 | bought with buttons, placed in a slot |
| ritual and story props | `INTERACTIVE_PROPS` | 10 | always in the house |
| carried story items | `STORY_ITEMS` | 8 | given by a story step, held in the hand |
| borrowed things | `MISCHIEF_ITEMS` | 8 | the visitor hides one a night; found by searching |
| hiding places | `MISCHIEF_SPOTS` | 12 | places to search (11 nooks, one inside the bed) |
| music boxes + brass key | `MUSIC_BOXES`, `KEY_REST` | 3 + 1 | wound at midnight |
| visitor's gifts | `VISITOR_GIFTS` | 8 | one a night after the door opens, for 12 buttons |
All are built in code from the shared primitives (`src/render/primitives.js`); the gifts are inline SVG
(`src/gift-art.js`, "local inline SVG only"). No object is an image file.
<!-- check: src/gift-art.js :: // Small hand-drawn keepsakes for the visitor's gifts, local inline SVG only. -->

## 2. Keepsakes
| id | English / Arabic name | price | coziness |
|---|---|---|---|
| plant | Jasmine pot / أصيص ياسمين | 8 | 4 |
| lamp | Bedside glow / ضوء صغير | 10 | 5 |
| rug | Woven rug / بساط منسوج | 12 | 7 |
| bear | Old teddy / دبّ عتيق | 14 | 6 |
| mobile | Moon mobile / قمر معلّق | 16 | 8 |
| musicbox | Music box / علبة موسيقى | 20 | 10 |
<!-- check: src/content.js ::  {id:'musicbox',price:20,cozy:10,icon:'music'}, -->
<!-- check: src/locale-house.js :: "musicbox":"علبة موسيقى", -->
- Three slots per room at fixed spots along the front (`SLOTS`); filling all three is a "finished room".
<!-- check: src/content.js :: export const SLOTS = [{x:-1.82,z:1.18},{x:0,z:1.34},{x:1.82,z:1.18}]; -->
- Packing returns the full price; moving or turning an owned keepsake costs nothing (`README.md`, `DESIGN.md`
  "Reliable visits and reversible decoration").
- Each doll treasures one: Lina the music box, Noor the moon mobile, Sami the bear (CHARACTERS.md §2).

## 3. Props in the house (always there)
`INTERACTIVE_PROPS`: tea-set (kitchen, tea), sewing-machine (studio, stitch), moon-bed and moon-mobile (bedroom,
lullaby), parlor-sofa (parlor, play), five story signs (noor-bear, thread-board, flower-string,
flower-cloth, family-portrait) and five story props: mint-tin, wash-basin (kitchen), music-cabinet,
jasmine-window, doorstep (parlor). Each has a room-local position and a pick box size.
<!-- check: src/content.js ::  {id:'moon-mobile',room:'bedroom',position:[-1.70,2.36,-.60],size:[.90,1.00,.30],icon:'music',activity:'lullaby'}, -->
- **The sofa** (`src/render/sofa.js`, v1.5): three stuffed back pads with a button drawn in, three full seats with a corded
  seam, two arms that roll outwards with a corded front, short brass feet; a cream linen cushion with Noor's flower and a mint
  one, each dented as by a hand. At most 14,000 triangles. What lies on it takes its height from `seatHeight` and its fall over
  the edge from `overSeat`: the ball of wool with two needles, the half-knitted scarf, the knitted throw.
<!-- check: src/render/sofa.js :: export function overSeat(x,from,low){ -->
- Selection is two touches: the first selects, the second acts (`README.md` Controls; UI.md owns the ribbon).
- The story props are drawn in `src/render/story-props.js` ("Authored story landmarks are a view of the save, never
  an inventory or clock"): the music cabinet with its door, mechanism and little dancer; the doorstep with a rose
  runner and gold lines.
<!-- check: src/render/story-props.js :: // Authored story landmarks are a view of the save, never an inventory or clock. -->
- The closed walnut door between the two ground-floor rooms, with a brass keyhole plate and a light line under it,
  is in `src/render/levantine-setting.js` (`closed-walnut-door`); it is a picture of `state.door`, not a prop in
  `INTERACTIVE_PROPS`.
<!-- check: src/render/levantine-setting.js ::  const door=arch(staticRoot,0,.14,-1.40,.80,2.15,wood,.07);door.name='closed-walnut-door'; -->

- **Noor's bear** (`noor-bear`): torn on the quilt until the first story mends it, in the
  hand while carried, then asleep on the pillow: on its back, eyes closed in two small curves (2026-12-28). One seam down its front: open below with cream stuffing and two red cross
  stitches `0xa8383a` holding above, then the same seam closed with six.
<!-- check: src/render/story-props.js :: export const BEAR_TORN=[-.62,.90,-.22],BEAR_HOME=[-.56,.915,-.46],BEAR_LIES=-1.46; -->
  It lies on the bed, not over it: rump on the quilt, head in the pillow, chin on its chest so the closed eyes are seen. It is tucked in to
  the chest under a small sage blanket `0x8fa58c` with a cream hem `0xf1e4cb`: from the foot of the bed the red stitches met its chin
  and read as a tongue (2026-12-28). The seam is seen closed on Sami's board.
<!-- check: src/render/story-props.js :: export const TUCKED=Object.freeze({top:.185,wool:0x8fa58c,hem:0xf1e4cb}); -->
<!-- check: src/render/story-props.js :: export const CHIN_DOWN=.50; -->
- **Sami's thread board** (`thread-board`): five brass-backed pegs, three empty, one toothed mint leaf `0x3f9669` left
  behind; the three threads hang there again after the story. The whole board answers a touch: its spools are also a hiding
  place (`spools`), which opens the board unless a thing is missing.
- **The open tin**: red `0xa8383a`, blue `0x7fa3c8`, ochre `0xe3bd6a`, at least 1.4 to 1 apart in lightness
  (`tests/story-signs-2026-12-22.test.mjs`).
- **Four flowers** told apart by colour, lightness and petals: mint `0x4f8f6d` 3, rose `0xc4708a` 5, gold `0xe0b04c` 9,
  lavender `0x7c6aa8` 4. They hang by Noor's bed (`flower-string`) and are stitched on the parlor cloth (`flower-cloth`).
- **The family portrait** (`family-portrait`): three residents as dolls (shoulders, waist, hem, folded hands), in the
  dolls' own skin `0xf0cdb3` (`DOLL_SKIN`), hair and dress colours, a marked cup each (Sami in his
  overalls), a fourth chair with no one. It replaced a blank face with two dots.
- **The pin frame** on Sami's table (only while the tune is asked): walnut frame, brass rods, four red beads `0x9c3f50`,
  three stems standing behind them, one under each place a bead can sit. Once Noor's string has been read the beads are its
  four flowers, in its order (2026-12-28).
- **The pattern holder** (2026-12-29): a walnut block with a brass pin on the end of the frame's bar, as embroiderers clip one
  there. Once found, the one parlor cloth hangs from it by its own rod while the cylinder is looked at, then is back on its wall.
<!-- check: src/render/sign-props.js :: export const CLOTH_SCALE=PIN_X[2]/.17, -->
<!-- check: src/render/sign-props.js :: export const STEM_FOOT=.045,STEM_UP=.105; -->
  **Five marked cups** on the tea table, **two paper marks** on the doorstep, marks
  `0x7a3b52`. **The brass key** between the sofa cushions. **The dancer** stands on top of the cabinet, in rose.
- **The beads play** (2026-12-28): the button plays the player's own tune; each bead comes forward on its note, from the top down, and only
  after the last note is the tune judged.
<!-- check: src/render/story-props.js :: export const STRUM=Object.freeze({gap:.42,seconds:.34,reach:.055}); -->
- **The tin tells** (2026-12-28): Lina asked who took the thread, its lid knocks and stays a little open.
<!-- check: src/render/story-props.js :: export const AJAR=.34; -->
- No red spool anywhere but in the tin: a second one was a second answer (blind reader, 2026-12-22).
<!-- check: src/render/sign-props.js :: export const FLOWERS={mint:{color:0x4f8f6d,petals:3,long:.42,wide:.24},rose:{color:0xc4708a,petals:5,long:.32,wide:.20}, -->
<!-- check: src/render/thread-props.js :: export const THREAD_COLORS={red:0xa8383a,blue:0x7fa3c8,ochre:0xe3bd6a}; -->

## 4. Carried items
`STORY_ITEMS`: red-thread, blue-thread, ochre-thread, mended-bear, brass-key, bent-cylinder, repaired-cylinder, water-ewer, jasmine-sprig,
guest-cup. Only one is held at a time; "saved progress derives inventory", so the hand is never saved on its own;
the one exception is which thread was taken (`story.pick`), kept only while it is in the hand.
<!-- check: src/content.js :: // Stable story steps define the only carried item; saved progress derives inventory. -->

## 5. The visitor's things
- **Borrowed:** Lina's teaspoon and tea strainer, Sami's thimble, blue button and spool, Noor's ribbon, hairpin and
  bell, each with a home peg in its owner's room (`MISCHIEF_ITEMS`). Drawn in `src/render/mischief-art.js`.
- **The first night's trail** walks from the left of the kitchen to the front of the stove, where the thing lies: one
  sign. Touched (or the paper, or Lina beside it), it is laid again and one line says that it ends at the stove.
 <!-- check: src/cmd-house.js :: app.answer?.(app.ui.t('mischief-prints-end')) -->
  Three buyers of three lost the spoon when the prints ended by a box (2026-12-24). The oven under
  the kettle is no wrong guess that night: it answers with the cold breath, the thing is close (`atTheStove`), and
  with "Not in the oven. Look above it.": without the second half six of six strangers found the thing by luck and called it guessing (2026-12-28). A touch on that floor lays the prints again one by one, from the door to the
  stove; whole steps, never faded or slid (2026-12-28).
<!-- check: src/render/mischief.js :: export const WALK_SECONDS=1.8; -->
<!-- check: src/render/mischief-art.js :: export const FIRST_TRAIL=Object.freeze([[-1.30,1.18],[.40,1.18],[.82,.86],[1.02,.30],[1.05,-.12]]); -->
- **A print** is a small shoe in flour `0xfff4dc` with an edge `0x6f5a58`: a sole and, behind it, a heel, leaning 0.38 rad
  toward the eye. Never toes: from the low camera they looked like fish.
<!-- check: src/render/mischief-art.js :: const PRINT_LEAN=.38; -->
- **The two signs of a night** (from the second night). *The trail:* the same prints across the
  front of the floor of the room it hid in. *The slate:* a small board, `0x3f4a48` in a wooden frame `0x8f6c58`, by each owner's
  keeping place; at night it shows a chalk ladder `0xf6efe2` with a star on one rung: high, middle or low. Every room has one hiding place
  of each height, so only both signs name it.
  In the room of the trail each of the three hiding places carries the same small floury handprint, so what can be searched is seen. On the first night only the kettle carries it, above the oven where the prints end (2026-12-28). By day and on the first night the slate is wiped clean.
<!-- check: src/render/mischief-art.js :: export const RUNGS=Object.freeze({high:.085,middle:0,low:-.085}); -->
<!-- check: src/sim-mischief.js :: export const STIRS=Object.freeze({first:1,signs:1}); -->
  Recipe: move a slate by its `position` in `INTERACTIVE_PROPS` (`slate:true`), nothing in front of it, then look at the moments
  `night-slate` and `night-trail` (`node tools/skip-to.mjs Bait-Al-dumiah night-slate`).
<!-- check: src/content.js ::  {id:'blue-button',doll:'sami',room:'studio',home:[.64,.865,-.70]}, -->
- **The hearth, the cupboards and the stove** (v1.9): the hearth is a hole in the chimney breast, bricks `0x8d5a47` and its neighbours, two
  irons and three logs (`HEARTH`, `src/render/hearth.js`). Three cupboards, each a drawer over a panelled door in the old sage,
  brass knobs; the stove has four burners with grates, four taps, a door with a window and a rail, and a drawer
  (`src/render/kitchen-fronts.js`). Outer measures as before, so all that stands on them stands where it did.
  *Recipe for another front:* carcass, `box` slab, `rails` round it, a raised field, brass last; colours from the room; build it in
  `house.js` (its colours merge there: a front in `ornaments.js` cost 15 drawing orders); then count joints in
  `tests/helpers/collision/looked-at.mjs`.
<!-- check: src/render/hearth.js :: export const HEARTH={x:-1.32,foot:.15,half:.305,high:.86,front:-1.19,back:-1.475,narrow:.72}; -->
<!-- check: src/render/kitchen-fronts.js :: const SAGE=0x8bac9d,LEAF=0xa7c5b2,PANEL=0x9dbdaa -->
- **Hiding places:** kettle, jars, oven, hearth, floor-lamp, portrait, yarn, books, spools, curtain, hatbox and
  the quilt (inside the moon bed). "Nothing hides behind the closed door."
<!-- check: src/content.js :: // an existing story object instead. Nothing hides behind the closed door. -->
- **Gifts:** pressed-jasmine, brass-thimble, paper-boat, sugar-cube, blue-bead, tiny-key, folded-letter,
  fifth-cup; one a night for `GIFT_COST` 12 buttons once the door is open.
<!-- check: src/content.js :: export const GIFT_COST=12; -->

## 5b. The tea table (2026-12-24)
- Porcelain cups, a paler inner wall `0xf6ead2`, dark tea `0x5c2410`, one gold line `0xb8740f` (`0xffd873` when ready), an oval
  tray with an oval inlay. The stream `0x8a4014` leaves the spout outward and thins as it falls. A spill lies under the
  cup that spilled; emptying that cup or serving wipes it. The lace leaves the table with the family's own cups.
<!-- check: src/render/tea-table.js :: const LINE=0xb8740f,LINE_READY=0xffd873; -->
- The line is the only gold on a cup (2026-12-28): the rim is mint glaze and the handle porcelain; both were brass, like the line.
- **Three states, told apart by eye** (2026-12-28): a short cup shows its line on the wall above the tea; a good cup carries the bright
  line on the edge of its tea; past the line the tea climbs to the rim and two runs of it (`0x8a4014`, the stream's tone) go down the side
  that faces the player, until the cup is emptied.
<!-- check: src/render/tea-table.js :: const RIM=TEA_TABLE.cupHeight-.012,OVER_SPAN=.08; -->
  Recipe: change a tone, run `node --test tests/the-tea-can-be-read-2026-12-24.test.mjs`, then look at the moment `tea-pour`.

## 6. The music boxes and the brass key
One small box on the floor of each doll's room (kitchen, studio, bedroom) and one brass key that rests by day in
the parlor inside the music cabinet (`KEY_REST`): it lies on the cream shelf, in front of the cylinder. Two full turns wind a box;
a half-wound box slips back (`WIND_TURNS`, `WIND_SLIP`). It is out of sight until the story has opened the cabinet, and the boxes never
run down before that (`cabinetOpen`, 2026-12-29: on the cabinet's top the dancer hid it from two of two players).
Every third night is the boxes' alone and the visitor takes nothing (`MUSIC_EVERY`, `boxNight`): after a search only 12 to 15 s
were left for three rooms. The task paper says fetch, wind, carry on; the key in the hand and a box after midnight answer in words.
<!-- check: src/sim-queries.js :: export const boxNight=s=>s.day%MUSIC_EVERY===0&&cabinetOpen(s); -->
<!-- check: src/content.js :: export const MUSIC_MIDNIGHT=160,WIND_TURNS=2,WIND_SLIP=.03,MUSIC_EVERY=3; -->

- **The mended bear on the board** (2026-12-28): when Noor's bear is sewn, the bear itself sits on the hoop, its red seam closed, in place
  of the patch and the thread: the same model as on her bed (`buildMendedBear`), leaning back to the eye above it.
<!-- check: src/render/sewing-play.js :: export const BEAR_ON_BOARD=Object.freeze({scale:1.75,z:.10,lean:-.42}); -->
- **The seam's brass bead** (2026-12-28): the bead the words speak of is `BEAD` wide on a dark plum seat, at the end of the line being
  sewn. It was a speck of three points on a phone.
<!-- check: src/render/sewing-play.js :: export const BEAD=.026; -->
- **The sewing needle** (redrawn 2026-12-22): a turned walnut handle `0x7d4a35` with a brass collar on a steel needle. It was a
  gold ball. The finger's target round it is the old wide sphere, unseen.
<!-- check: src/render/sewing-play.js ::   [0,table.gripHeight,0],'stitch-needle-handle');handle.castShadow=true; -->

## 7. The rule of one object (where it is broken today)
One thing, one look, one name. The code has three pairs that share a name or a role:
- **Music box:** the 20-button keepsake (`musicbox`, «علبة موسيقى») and the three room music boxes
  («صندوق لينا الموسيقي», `src/locale-store.js`) are different objects with two Arabic words for the same thing.
- **Moon mobile** (redrawn 2026-12-22: a gold crescent `0xd9a94e`, a cream and a rose star, on a bent walnut arm; plain
  ovals before, read as eggs on a stand)**:** the 16-button keepsake (`mobile`) and the bedroom's hanging moon mobile prop (`moon-mobile`,
  the chime instrument).
- **Bear:** the 14-button keepsake "Old teddy" and Noor's bear mended in the first story (`mended-bear`).
<!-- check: src/render/hanging-moon.js :: export const MOON={gold:0xd9a94e,cream:0xf6ead2,rose:0xc4849a}; -->
A new object must not add a fourth pair; when one of these is redrawn, decide with the owner whether the pair
becomes one object.

## Recipes

### Recipe: Add a keepsake
1. Add a row to `CATALOG` in `src/content.js` with a new ID, price, coziness and an existing icon name
   (`src/icons.js`). Never reuse or rename an ID.
2. Add the name in `src/locale-house.js` (`en` and `ar`) and a description if the shop shows one.
3. Build its mesh in `makeFurniture` (`src/render/house.js`, placed by `src/render/decor-sync.js`) from
   `primitives.js`, at the scale of its neighbours, with a contact shadow (SHADOWS.md).
4. Check §7: it must not share a name with a prop or story item.
5. Whitelist nothing new in `restore()` unless the save shape changes (it should not: decor stores IDs).
Gate: `npm test` (`tests/content.test.mjs`, `tests/decoration-comfort.test.mjs`), then
`npm run build:debug && python3 scripts/art_check.py` and view the room at 390x844.

### Recipe: Add a hiding place for the visitor
1. Add a row to `MISCHIEF_SPOTS` (room, room-local centre `at`, pick `size`), or `prop:` to hide inside an
   existing story prop. Never behind the closed door.
2. Draw the nook in `src/render/mischief-art.js` if it is not already a visible thing in the room.
3. Add its Arabic and English name in `src/locale-mischief.js`, one line per thing and doll (that file's rule).
Gate: `npm test` (`tests/mischief.test.mjs`, `tests/canary-silence.test.mjs`), then play one visitor night with
`?debug=1` and find the thing by touch.

## Contradictions found
- The rule of one object is broken three times (§7).
- "Keepsake" names two different things: the six shop items (`CATALOG`) and the visitor's eight gifts, which
  `src/gift-art.js` calls "keepsakes for the visitor's gifts" and `README.md` calls "the eight things they leave".
  The shown copy calls the gifts "Gifts from the visitor" (review notes), so only the code comments mix them.
- The product description says the door opens and "then more" / «وبعدها أكثر» (`ios/store/listing.json`); the
  object list for the purchase is exact in the in-app card (`fifthNote`): first mending, a jasmine, then free
  mendings, the room and its gifts. The listing line is vaguer than the card.
- `src/key-ring.js` calls the fifth key's product "Full House" in its header comment; the product is "The Fifth
  Room" everywhere shown.
<!-- check: src/key-ring.js :: // fifth room Full House, its tag on the lock. Rooms are reached by touching the room itself. A key is added only when -->

## Changelog
- v1.9 · 2026-12-29: the owner's "Do the visual work": a real hearth, panelled cupboards and a stove with its parts (§5).
- v1.8 · 2026-12-28: the pin frame wears the string's flowers, its stems stand straight (§3); the lid of the mint tin lifts
  `AJAR` when Lina is asked (§3).
- v1.7 · 2026-12-28: the same word; the bear lies on its bed, tucked in (§3), the beads play the tune (§3), one gold
  ring on a cup (§5b).
- v1.6 · 2026-12-28: the owner's word of that day (first five minutes, fix what is found); a short, a good and a full cup look different (§5b).
- v1.5 · 2026-12-27: owner's yes to the first-minutes fixes; the whole thread board answers (§3).
- v1.4 · 2026-12-24: studio decision under the owner's word of 2026-12-21; the key lies on the cabinet, no nail (§6), the oven
  says «close» on the first night (§5).
- v1.4 · 2026-12-28: the owner's word of that day (first five minutes, fix what is found); the bear sewn, shown and asleep (§3, §6), the
  winding key kept away until needed, the cabinet's lock (§6).
- v1.3 · 2026-12-24: studio decision under the owner's word of 2026-12-21; the first trail, the print (§5) and the tea table (§5b).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v1.1 · 2026-12-22: owner-delegated unlock (2026-12-21); Noor's bear, the thread board, the flowers, the portrait, the pins and the cups (§3, §4).
- v1.2 · 2026-12-22: the visitor's slates and trail, and one high, middle and low hiding place per room (§5).
- v1.4 · 2026-12-28: under the owner's goal "make bait al dumia ready to sell"; the first prints and the oven answer a touch (§5).
- v1.5 · 2026-12-28: the owner: "the sofa and cushions ... look like rectangles and squares": the sofa is shaped anew (§3).
