# Attack: handmade-surfaces

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game built wholly in code: a cute, slightly creepy Levantine dollhouse standing on a wooden table. Pictures: 1 the title, 2 the kitchen by day, 3 the kitchen on the first night (white footprints of flour lead to the stove, on purpose), 4 the tea table close, 5 the whole house by day and 6 by night with the panels hidden for the picture. This change touched only the surfaces: wood, plaster, stone, tiles, brass, the table, the paper wall, and thin cloud in the night sky. The dolls, shapes, panels and light were not touched.

## Pictures
1. g1-title.png (c7fb59c9dbb3)
2. g1-close.png (4b0276e8742f)
3. g1-night.png (e596247ad726)
4. g1-tea.png (649d9f7f10bc)
5. g1-day.png (a12f92f245c5)
6. g1-wnight.png (aa5980234e0c)

## The attack
### 1. Verdict
Cut it: this reads as a flat, procedural WebGL toy prototype wrapped in wellness-app UI, nowhere near premium mobile quality or believable Levantine dread.

---

### 2. Worst Issues (Worst First)
1. **3, bottom box**: Commands `"touch the little visitor"` by the door, yet neither door nor visitor is on screen.
2. **4, top quarter**: The upstairs purple rug and riveted floor slab slice across the tea minigame frame.
3. **6, background/table**: Indoor wallpaper turns into an outdoor night sky while the house stays on a brightly lit indoor table.
4. **6, bedroom window**: A cartoon Halloween bedsheet ghost with dot eyes kills every shred of `"slightly creepy"` atmosphere.
5. **1/2/3/5/6, bottom third**: A third of the phone screen is dead, horizontally stretched procedural brown-noise wood table.
6. **4, cup rims**: Both mug rims show jagged low-poly cracks and dark seam bleed; the `"gold line"` is a crude orange-brown ring.
7. **4, teapot**: A flat pale polygonal patch mars the teapot belly, and a cabinet knob tangents right onto its top-right lid.
8. **2/3, bottom-left**: Two differently sized gold keys sit side by side—one unlabeled, one over `"House"`—with zero clarity.
9. **2, top-left**: A massive translucent to-do-app card buries the roof and upstairs window while leaving the bottom third empty.
10. **3, kitchen floor**: Intentional flour footprints read as crisp, dark-outlined 2D sneaker-sole clipart stickers, not dusty flour.
11. **1/5/6, right exterior**: Wooden stairs climb straight into a solid, doorless plaster side wall.
12. **1/5/6, roof/fireplace**: The chimney sits on the left roof slope while the fireplace is in the bottom-right living room.
13. **3, kitchen lighting**: Night has fallen, yet the kitchen window glows daylight pale-blue and the room is lit with no lamp or flame.
14. **6, night sky**: Thin clouds read as muddy, banded Perlin-noise smudge behind a razor-sharp cutout crescent moon.
15. **4, brass surfaces**: Tray rim, cup handles, rivets, and spout look like matte mustard plastic with zero metallic reflection.
16. **1/5/6, roof tiles**: Flat painted rectangle grid with color jitter—no overlap thickness, ridge shadow, or tile curvature.
17. **1/2/3/5/6, columns**: Ablaq stone stripes are flat painted bands on smooth boxes with zero mortar bevel or surface relief.
18. **2/3, craft room**: The lavender desk chair sits backwards—backrest against the desk, seat facing the camera.
19. **4, table legs**: Legs meet the floor with zero contact shadow, looking pasted onto washed-out, blurry star tiles.
20. **4, cup handles**: Both handles clip awkwardly over the raised gold lip of the oval tray.
21. **6, living room**: The floor lamp casts no glow and the fireplace is three flat yellow triangles identical to daytime.
22. **1, title text**: `"Bait Al-dumiah"` uses broken casing (`dumiah`), tiny low-contrast Arabic, and sits in 40% blank pink static.
23. **4, top-left pill**: `"Lina's mint tea"` has cramped margins; bottom bar looks like a wireframe form.
24. **1/5/6, left edge**: The left side of the dollhouse plinth is cropped off the screen while the right side shows its rounded end.
25. **3, kitchen edges**: Faint white corner-bracket lines float awkwardly over the kitchen columns.

**Ten Faces (3 dolls repeated + bear/ghost)**: Zero look human.
- **Lina (1, 2, 3, 5, 6)**, **Boy in glasses (1, 2, 3, 5, 6)**, **Girl in green (1, 5, 6)**: All read as rigid wooden/plastic **dolls**—decided by oversized spherical heads, pinhole bead eyes without whites or lids, missing noses, and frozen dead-ahead stares.
- **Teddy bear (5)** & **Ghost (6)**: Flat plush/clip-art toys—decided by black dot eyes and zero facial anatomy.

---

### 3. LOGIC
- **World contradiction**: Daytime shows indoor wallpaper (`1`, `5`); nighttime replaces the room wall with open sky (`3`, `6`) while keeping the indoor wooden table.
- **Architecture**: Chimney on the left, fireplace on the right; exterior stairs hit a blank wall; no interior doorways connect rooms.
- **Scale**: The living-room floor lamp towers over the dolls; the courtyard fountain is narrower than Lina's stance; in `4`, cups and teapot swell far larger than in `2`/`3`.
- **Light vs. hour**: Fireplace burns in broad daylight (`1`, `5`); table and kitchen stay bright at night (`3`, `6`).
- **Custom**: Pastel pink Victorian bed, tufted sofa, sewing machine, and Halloween ghost contradict `"Levantine"`—only ablaq stripes and Arabic text gesture at it.

---

### 4. MECHANICS AND DRAWING FAULTS
- **Broken prompt (`3`)**: Directs the player to tap a visitor by the door, but the door and visitor are off-screen.
- **Clipping/tangents (`4`)**: Cup handles overlap the tray's raised rim; cabinet knob fuses into the teapot lid; harsh diagonal white light rectangle cuts flat across the left table leg.
- **Blocked furniture (`2`/`3`)**: Wooden chest blocks the left kitchen chair; craft chair faces away from its desk.
- **Frozen sprites (`1`-`3`, `5`-`6`)**: Every doll keeps the exact same stiff front-facing arms-at-sides pose day and night, even after teleporting rooms (`6`).
- **Floating/pasted (`4`, `3`)**: Table legs lack floor contact shadows; flour footprints overlap Lina's yellow ring; faint white selection brackets hover over columns (`3`).

---

### 5. CONSISTENCY
- **Table contents (`2`/`3` vs `4`)**: `2`/`3` show two mismatched mugs (one teal, one cream) and a cookie/plate with no tray or teapot; `4` deletes the plate, makes both mugs cream, and spawns a huge mint teapot and gold tray.
- **Dining chairs (`2`/`3` vs `4`)**: Two mint chairs flank the table in `2`/`3`; the left chair vanishes in `4`.
- **Table cloth stripes (`2` vs `4`)**: ~4 centered white ticks in `2` become 9 bold vertical bars in `4`.
- **Girl in green (`1`/`5` vs `6`)**: Moves from bedroom (`1`/`5`) to living room (`6`) with zero pose change.
- **Top-left HUD (`2` vs `3`)**: Huge cream quest card (`2`) collapses into an unlabeled dark book icon (`3`).

---

### 6. Visuals & Classification
**Score: 4.5 / 10** (nowhere near the 7/10 paid bar).
- **1**: APP (meditation/decor app splash)
- **2**: APP (notes/task widget over a 3D model)
- **3**: GAME
- **4**: APP (recipe/timer UI over rough 3D)
- **5**: GAME
- **6**: GAME

---

### 7. Three Changes to Build Today
1. **Fix lighting, AO, and night coherence**: Bake or shader-add dark corner ambient occlusion and crisp contact shadows under every leg/base; keep the indoor room wall at night (dimmed, lit by a real directional moonbeam through an unseen window) and darken the wooden table, kitchen, and exterior while making the fireplace, floor lamp, and lanterns cast warm, falloff-limited point lights.
2. **Replace procedural flat materials with grounded PBR detail**: Add true metallic/roughness specular response to brass, plank seams + depth-of-field fade to the table, normal/bump grout and bevels to roof tiles, ablaq stones, and floor tiles, and soft alpha-feathered flour dust instead of outlined footprint clipart.
3. **Fix `4.png` framing, mesh, and UI consistency**: Pull the tea-table camera down/angle-locked so the upstairs floor never enters the frame, increase cup/teapot radial segments to remove rim cracks, sync the tray/teapot/mugs between room view and close-up, and replace the duplicate keys and card UI with one compact, dark-framed game HUD anchored to the bottom edge.

## What we did
Old and new were laid side by side first (2026-12-27-handmade-tables-before-after.jpg, 2026-12-27-handmade-whole-day.jpg).
Asked for was look A without the mist, and nothing else (A9). So a charge about something the change did not touch is told to the owner, not built.
- Accepted, ours: 5 (the wood table fills the lower third: the grain was approved as shown; the empty space was there before), 14 (the cloud: approved as shown, faint, open to the owner's word).
- There before, unchanged by this: 2, 4, 6, 7 (the pale patch and the lid), 13, 15 (brass), 16 and 17 (flat tiles and stones: they now differ in shade, their shape is as it was), 19, 20, 21, the frozen poses, the tray that differs from the room's table, panels and keys (8, 9, 22 to 25).
- 10, footprints like clip art: there before. Named by the judge in the look sample too, so it stands in PENDING.md for the owner.
- 1, "no visitor on the screen": there before; the line asks the player to go and look, the room is one swipe away.
- 3, paper by day and sky by night: decided on 2026-12-24 (WORLD.md section 5).
- 11, 12, 18 (stairs to a plain wall, chimney and fireplace apart, the chair's back to the table): there before, not checked further.
- The mark, 4.5, is for the whole game and has no old mark under the same question beside it: no gain is claimed from it.
- After this attack the table's grain and the paper were read at the right fineness; the look is the same (mean change on the table under 0.6 of 255), so it was not sent again.
- The same six pictures, on sheets beside the old game: 2026-12-27-handmade-kitchen-night.jpg, 2026-12-27-handmade-title-bear-night.jpg.
