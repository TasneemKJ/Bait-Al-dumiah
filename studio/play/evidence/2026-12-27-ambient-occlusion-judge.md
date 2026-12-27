# Blind judge: ambient occlusion (2026-12-27)

Gemini through agy. A lesson about the judge comes first: it does not always look. Asked as before (two files a screen), it twice said "no difference" where 9 to 57%
of the pixels had changed by more than 6 of 255. So the pictures were put side by side, with a control pair that is identical, and later also one with a known difference
(a dark patch under the table, put in by hand). The rule was set before the last three runs: a run that gets a control wrong does not count.

| Run | Controls | Without | With | Counts |
|---|---|---|---|---|
| 1 and 2, two files a screen | none | 7.5 and 7.5 | 7.5 and 7.5 | no: saw nothing |
| A, new version right | identical pair right | 7.5 | 8.5 | yes |
| B, new version left | called all five pairs identical | 7.5 | 7.5 | no: saw nothing |
| C, new version above | missed the known difference | 7.5 | 7.5 | no |
| D, new version below | known difference seen, on the wrong side | 7.5 | 8 | no |
| E, new version above | both right | 7.5 | 8 | yes |

Two runs count, in opposite orders, and both prefer the shade. No run prefers the old version. Both say a player at phone size feels it more than notices it.

## Run A
### 1. Picture-by-picture comparison (X left vs Y right)

- **1.png** — **Very subtle difference.** In **Y**, there is slightly darker contact shading where the two mugs and teapot meet the tray/tabletop, tucked under the gold rim of the tray, inside the mug cavities, where the table legs meet the tabletop and floor, and in the recessed seams between the background cabinet doors. Open surfaces (tabletop wood, tray center, sunlit floor tiles) look the same.
- **2.png** — **Clear difference.** **Y** has noticeably deeper corner and contact occlusion: along the left wall-to-floor and wall-to-wall seams, under the brown chest, chairs, table, and green cabinet toe-kick, behind the curtains and under the upper shelf, around the stove/kettle seams, and most visibly under the porch fountain, stepping stones, and the bottom edge of the wooden porch base. Open floor tiles and wall centers stay clean and match **X**.
- **3.png** — **Clear difference.** Same pattern as 2.png under night lighting: **Y** has darker contact shadows under the porch fountain, stepping stones, and porch base, a deeper left inner wall corner, and richer darkening under the brown chest, table, chairs, cabinet base, curtains, and left planters. The lit center floor and open walls remain comparable.
- **4.png** — **Clear difference.** Across all four rooms, **Y** adds stronger interior corner shading and under-furniture grounding (under the desk/chair/box upstairs left; under the bed, behind the headboard, and in room corners upstairs right; under the kitchen furniture and fountain downstairs left; under the sofa, coffee table, lamp base, and fireplace downstairs right), plus slightly deeper shading under the roof eaves, along the exterior stairs, and under the dollhouse base. Open wallpaper and rug/floor centers are unchanged.
- **5.png** — **Identical.** No visible difference between X and Y anywhere.

---

### 2. Marks out of 10

- **X:** **7.5 / 10**
- **Y:** **8.5 / 10**

---

### 3. Which feels more like a real miniature, and why

**Y.** Real physical dollhouses are boxed interiors where ambient light naturally falls off in corners and tight contact shadows form everywhere a prop meets a floor or counter. **Y** anchors the furniture, fountain, stepping stones, and the dollhouse base itself so they feel physically seated with weight, whereas **X** looks slightly flatter and more "floaty" at contact points.

---

### 4. Would a player notice at phone size, and in which picture?

- Players may not consciously name it without a side-by-side, but they **would feel the extra depth and polish**—most noticeably in **4.png** (the four room boxes and exterior base read much more clearly as a real 3D diorama) and in **2.png** / **3.png** around the porch fountain, stepping stones, base edge, and left wall corner.
- In **1.png**, a player at phone size would almost certainly **not** notice.
- **5.png** is identical.

---

### 5. Anything that looks dirty, wrong, or cheap

- **In X:** The missing contact grounding makes smaller props (fountain, stepping stones, brown chest, chairs, sofa) and the dollhouse base look slightly pasted-on or hovering.
- **In Y:** Surprisingly clean—no obvious muddy halos, blotchy noise on open walls/floors, or dark rims around Lina's silhouette. The only minor watch-item is **3.png** (night scene), where the deepest recesses under the counter and in the far corners get close to slightly heavy on a dim phone screen.
- **In both X and Y (general craft notes):** In **1.png**, the mug rims look slightly faceted/low-poly and the orange tea ring reads a bit flat; in **3.png**, the hard black-outlined white footprints feel a little 2D/sticker-like against the soft handmade aesthetic.

## Run E
Here is my assessment from inspecting 1.png through 6.png at full size:

### 1. Pair-by-pair comparison
- **1.png — Different.** **X is darker**, **Y is lighter** at the floor and surface contact points: under the four table legs, the left/right chair legs, the bottom edge of the brown wooden chest, Lina's shoes, the base seam of the green cabinets and white stove, and slightly under counter/tabletop props (green canister, cups, kettle).
- **2.png — Different.** **X is darker**, **Y is lighter** at object contact seams: under the pink sofa base/feet, the round coffee table legs on the rug, the round floor lamp base, the wooden side cabinet base, the fireplace base, the potted plants/lantern outside on the right, and in the upstairs strip under the bed, brown box, hatbox, and character's shoes.
- **3.png — Different.** **X is darker**, **Y is lighter** at the same kitchen contact points—most visible right beneath the table legs on the lit floor pool, under the brown chest, under the chair legs, and along the floor seam of the green cabinets and white stove.
- **4.png — Different.** **X is darker**, **Y is lighter** right around and directly beneath the bottom feet of both wooden table legs where they meet the tiled floor (a soft, tight contact shadow in X; clean, bright tile right up to the leg edge in Y).
- **5.png — Identical.** No visible difference between X and Y across the table legs, chest, chairs, cabinet/stove bases, or props.
- **6.png — Different.** Reversed relative to 1–4: **Y is darker** and **X is lighter** at the floor contact seams (under the table legs, brown wooden chest, chair legs, and the base of the green cabinets and white stove).

### 2. Marks out of 10 (from pictures 1–4 only)
- **X: 8.0 / 10**
- **Y: 7.5 / 10**

### 3. Which feels more like a real miniature, and why
**X.** The tight contact shadows under legs, chests, cabinets, and lamp bases seat the objects onto the tiles and rugs so they read as physical pieces with weight resting on a surface. Without that grounding, Y's furniture—especially thin legs on pale tile—reads slightly flatter and more pasted-on.

### 4. Would a player notice at phone size?
**Consciously, almost certainly not.** The difference is subtle even at full resolution (and still delicate in the 4.png close-up). At phone scale it would at best register subconsciously as a tiny bit more cohesion in X; if you want that grounded miniature feel to actually read on a phone, the contact occlusion could be pushed a little stronger (kept warm-tinted rather than grey).

### 5. Anything that looks dirty, wrong, or cheap
- **Nothing looks dirty or muddy** in X—the contact darkening is clean and avoids harsh grey halos.
- **What still feels slightly off or flat (stronger in Y, partly shared by both):**
  - **Missing directional shadows in strong light:** In 1.png and 4.png, the bright diagonal sunlight shaft hits the left table leg without the leg casting a clear shadow across the tile, making the flat horizontal cut at the bottom of the leg look slightly pasted-on (especially in Y). Similarly, the bright pool of floor light under the table in 3.png doesn't cast leg shadows.
  - **Character grounding:** Lina's shoes in 1.png/3.png (and the upstairs character's shoes in 2.png) feel slightly floaty on the flat rugs compared to the heavier furniture.
  - **Nighttime footprints (3.png):** The bright white, hard-outlined footprint decals look a bit sticker-like against the soft, moody lighting.

## Run D (does not count)
**(1) Pair-by-pair comparison**

* **1.png — Different:** **Y is darker** (X is lighter) at contact seams and crevices: the feet of the kitchen table legs and underside of the tabletop where the legs meet it, the chair/stool legs, the base of the brown wooden box, the floor seam along the green cabinets and stove, under Lina’s shoes, the left wall-to-floor corner, and tight contacts under props (mugs on the table, green tin, baking tray, kettle/burners).
* **2.png — Different:** **Y is darker** (X is lighter) at floor/surface contacts and recesses: around the floor lamp’s round base, the coffee table legs on the rug, the underside/legs and cushion seams of the pink sofa, the base of the wooden side table, the undersides/creases of the stair treads, the potted plants/stones/lantern post on the right, upstairs floor contacts (brown box, hatbox, bed base, character’s shoes), and wall/beam corners.
* **3.png — Different:** **Y is darker** (X is lighter) in the same kitchen contact zones as Picture 1 (table leg feet and tabletop underside, chair legs, brown box base, cabinet and stove floor seams, Lina’s shoes, room corners, and prop contacts on the table and counter).
* **4.png — Different:** **Y is darker** (X is lighter) right at the bottom of both wooden table legs where they touch the tiled floor (a soft dark contact shadow/occlusion darkening at the feet) and in the crease just under the tabletop edge where the legs attach.
* **5.png — Identical.** No visible difference between X and Y.
* **6.png — Different (reversed):** **X is darker** (Y is lighter) in the same kitchen contact zones as Picture 1 (table leg feet and tabletop underside, chair legs, brown box base, cabinet and stove floor seams, Lina’s shoes, and prop/corner crevices).

---

**(2) Marks out of 10 (from pictures 1–4 only)**

* **X:** **7.5 / 10**
* **Y:** **8.0 / 10**

Both share very strong, charming miniature art direction; Y earns the extra half-point for cleaner physical grounding.

---

**(3) Which feels more like a real miniature with things standing in it, and why**

* **Y** (in 1–4). Real miniatures inside a lit box trap soft dark occlusion wherever legs, plinths, and bases touch the floor or walls. In X, the table legs, floor lamp base, and brown chest sit cleanly over the floor pattern with almost no contact darkening, so they read slightly floating or pasted-on. Y’s tight contact shadows give the furniture and Lina physical weight on the floor.

---

**(4) At phone size, would a player notice?**

* **Consciously, no**—at phone scale, the delta is too subtle for a player to call out directly.
* **Subconsciously, slightly yes**—mainly on high-contrast contacts like the kitchen table legs on pale tile (1, 3), the lamp base on the rug, and the stair risers (2). It sits right near the visibility threshold for a phone screen; it helps the tactile feel quietly, though it could be pushed a touch further before risking heaviness.

---

**(5) Anything that looks dirty, wrong, or cheap**

* **Y (darker side):** Nothing looks dirty, blotchy, or muddy—the contact darkening stays tight and clean without staining the tiles or fabrics.
* **X (lighter side):** The ungrounded table legs (most obvious in 4.png) and floor lamp base (2.png) look slightly flat/floating.
* **Both sides (minor shared notes):**
  * In 4.png, the sunlit window patch cuts across the front-left table leg without the leg casting a corresponding directional floor shadow, which looks slightly off up close.
  * In 3.png, the white outlined footprints on the floor read a bit flat/sticker-like compared to the handmade diorama around them.

## Run C (does not count)
**(1) Picture-by-picture verdict**
Inspecting all six images at full size, I cannot see any discernible difference between X and Y in any of the six pairs—even knowing that at least one pair differs:
- 1.png: **identical** (to my eye)
- 2.png: **identical** (to my eye)
- 3.png: **identical** (to my eye)
- 4.png: **identical** (to my eye — even zoomed into the table legs and floor tiles, I see no visible darkening or lightening difference)
- 5.png: **identical** (to my eye)
- 6.png: **identical** (to my eye)

**(2) Marks out of 10 (from pictures 1 to 4 only)**
- **X: 7.5 / 10**
- **Y: 7.5 / 10**

Charming handmade dollhouse art direction, appealing proportions, warm palette, and cohesive prop styling, held back mainly by weak grounding/contact shadows and slightly flat value separation.

**(3) Which feels more like a real miniature with things standing in it, and why**
**Neither** wins over the other—they read the same. In both X and Y, larger box shapes (the brown chest in 1.png, the counter overhang, the base of the pink sofa in 2.png) feel reasonably seated, but narrow legs and smaller contact points (the dining table legs in 4.png, the stool legs, Lina's shoes, the floor lamp base, and the coffee table legs) lack convincing tight contact occlusion where they touch the floor, so they feel slightly perched rather than truly standing with weight in a physical box.

**(4) At phone size, would a player notice?**
**No.** If the difference between X and Y does not register when scrutinizing full-resolution stills—including a close-up of the table legs in 4.png—it will be completely invisible on a phone screen during play.

**(5) Anything that looks dirty, wrong, or cheap (both sides)**
- **No dirty/muddy shading artifacts:** Neither side has ugly dark blotches or overcooked occlusion halos—if anything, contact darkening is too subtle to read.
- **Ungrounded table legs (4.png):** Up close, both wooden legs just end abruptly on the tile with no contact shadow and no directional shadow matching the diagonal sunlight beam crossing the left leg.
- **Sticker-like footprints (3.png):** The bright white footprints with hard dark outlines read like flat 2D UI decals pasted on top of the floor rather than physical marks lit by the nighttime room.
- **Slightly flat/dusty contrast (1.png, 2.png):** Deep crevices (wall-to-floor corners, under cabinets/stove, stair risers, behind props) are a touch too bright and uniform, softening the sense of physical depth in the dollhouse box.

## Run B (does not count)
### (1) Picture-by-picture comparison (X vs Y)

- **1.png** — **Identical.** Under the tabletop, at the leg-to-floor and leg-to-top joints, around the mug bases on the tray, around the teapot, along the cabinet-to-floor seam, and across the open tiles and tabletop, I see no visible difference between X and Y.
- **2.png** — **Identical.** Under the brown chest, table, chairs, and mint cabinets, in the left wall-to-floor and back-wall corners, under the counter lip, around the octagonal fountain and stepping stones, and on the walls and floor, X and Y look the same.
- **3.png** — **Identical.** In the shadowed night corners, under the arches and shelf, under the furniture, along the cabinet base, in the warm floor pool, and around the porch fountain and stepping stones, X and Y look the same.
- **4.png** — **Identical.** Across all four rooms' interior corners, under the craft desk, bed, kitchen table, and sofa, under the scalloped eaves, and along the porch and base, X and Y look the same.
- **5.png** — **Identical.** (Same daytime kitchen view as `2.png`.) All furniture undersides, room corners, contact seams, walls, and open surfaces match between X and Y.

---

### (2) Marks out of 10

- **X: 7.5 / 10**
- **Y: 7.5 / 10**

Charming handmade aesthetic, cohesive pastel palette, and lovely day/night mood (`3.png`), held back from an 8.5+ mainly by weak contact grounding and slightly flat daytime room corners.

---

### (3) Which feels more like a real miniature with things standing in it, and why?

**Tie — neither.** Because X and Y are visually indistinguishable, neither has an edge. In **both** versions, the materials and scale sell the miniature charm, but the scene doesn't yet feel fully *planted* like a physical diorama: furniture legs, mugs, stepping stones, and wall-to-floor seams lack crisp, soft contact occlusion, so objects read slightly light or "resting on top" rather than weighted inside a real wooden box.

---

### (4) At phone size, would a player notice, and in which picture?

**No — in none of the five pictures.** Even at full size, any difference between X and Y is imperceptible; at phone screen size, a player would see zero difference.

---

### (5) Anything that looks dirty, wrong, or cheap (in either side)

- **Nothing looks dirty or blotchy** — open walls, floors, and corners are clean on both sides with no muddy halos or shadow noise.
- **What looks slightly wrong or cheap (shared by both X and Y):**
  - **Ungrounded contacts** (`1.png`, `2.png`, `4.png`, `5.png`): The table legs in `1.png` meet the floor tiles with almost no contact shadow, making the table feel slightly floating; chairs, mugs, and porch stepping stones have the same light, unanchored feel.
  - **Close-up CG artifacts** (`1.png`): The faceted mug rims, the flat diamond-shaped highlight on the teapot, and the hard-edged diagonal light beam across the left table leg read a bit low-poly/plastic up close.
  - **Sticker-like footprints** (`3.png`): The flat white, dark-outlined 2D footprints on the night kitchen floor clash with the soft handmade 3D lighting and look pasted on.
