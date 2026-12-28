# Attack: normal-maps

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A phone game built wholly in code: a cute, slightly creepy Levantine dollhouse. Pictures: 1 the kitchen by day, 2 the tea table close, 3 the kitchen on the first night (white footprints of flour, on purpose). This change touched only relief: the joints and stars of the floor tiles, the rugs' pile, the worn edges of the pillar stones, the fine grain of wood and plaster. Colours, dolls, shapes, panels and light were not touched. Attack the relief first: wrong light direction, plastic, too deep, too weak, misaligned.

## Pictures
1. nm-kitchen.png (47dd0030dd62)
2. nm-tea.png (2325f0f66b6a)
3. nm-night.png (1e600efcfed1)

## The attack
**1. Verdict**
Cut it: the relief pass reads like vacuum-formed plastic on the close-up and vanishes at room distance, while broken meshes, off-screen objectives, and a 40% dead-wood screen void make it look like an unfinished student prototype rather than a paid mobile game.

**2. Worst Issues (worst first)**
1. **2.png, teapot belly & left side:** Stray pale pentagon and pink-white shard Z-fight through the teapot mesh.
2. **2.png, both cup rims:** Jagged dark notches/cracks where inner and outer cup meshes clip.
3. **3.png, right edge:** Prompt orders "touch the little visitor" by the door, but the door is cropped off-screen and no visitor exists in frame.
4. **2.png, floor tiles (relief):** 8-point stars are puffed into 3D relief like a rubber bathmat; real Levantine cement tiles are pigment-flush, not vacuum-formed plastic.
5. **2.png, upstairs purple rug (relief):** Zero visible pile or weave even at macro zoom—reads as flat painted vinyl.
6. **2.png, tabletop & upper beam (relief):** Wavy procedural wood grain reads like printed laminate contact paper, with no wrap over edges.
7. **1.png & 3.png, bottom 38% of screen:** Vast, empty, horizontally stretched brown wood noise wasting over a third of the phone viewport.
8. **1.png & 3.png, plaster walls & 2.png cabinets (relief):** Plaster/paint grain is too weak to register; surfaces read as flat-shaded untextured plastic.
9. **1.png & 3.png, pillar stones (relief):** "Worn edges" are invisible at gameplay distance; blocks read as sharp, machine-uniform stacked bricks.
10. **1.png, upstairs boy's left side:** Two detached beige spheres hover in mid-air beside his arm like glitching ball-joints.
11. **3.png, kitchen floor:** Flour footprints look like flat 2D white stickers with dark outlines, ignoring tile grout and relief.
12. **3.png, kitchen pillars & floor corners:** Faint 1px white wireframe/bounding-box lines bleed over the room geometry.
13. **2.png, top quarter:** Sliced upstairs beam, tiles, and purple rug photobomb the tea close-up, ruining framing.
14. **2.png, table legs:** Zero contact shadows; legs float over the tile grid.
15. **2.png, table front edge:** Nine vertical white ticks float on the wood rim where the missing runner's fringe used to be.
16. **3.png, windows & upper sky:** "Night has fallen," yet the window panes and balcony sky are bright pale daylight blue-grey.
17. **1.png & 3.png, bottom-left HUD:** Two identical gold keys of different sizes sit side-by-side—one unlabeled, one awkwardly labeling "House."
18. **1.png, top-left card:** Oversized cream quest card smothers 25% of the dollhouse, hiding the upstairs window and wall.
19. **3.png, above stove:** Unexplained glowing pink-white sparkle blob floats between the vase and hanging utensils.
20. **2.png, teapot upper-right silhouette:** A brass cabinet knob behind the teapot creates an ugly tangent sticking out of the teapot's shoulder.
21. **1.png & 3.png, kitchen rug under Lina:** Yellow round rug is completely flat—reads as a faint stain on the tiles.
22. **1.png & 3.png, Lina's skirt & right chair:** Lina clips directly into the front of the right-side kitchen chair.
23. **2.png, tea cups:** Title says "Lina's mint tea," yet there is no mint, no steam, and both cups have rigid orange-gold rings inside.
24. **1.png & 3.png, Faces (only 2 characters / 4 face instances exist):**
    - *Lina (1.png, 3.png):* Looks like a **lifeless doll**—decided by wide-set solid black bead eyes (no sclera) and a tiny expressionless dot mouth on a smooth sphere head.
    - *Upstairs boy (1.png, 3.png):* Looks like a **robotic doll**—decided by oversized wire glasses over blank pinprick eyes, zero mouth, and rigid splayed arms.

**3. LOGIC**
- **Light vs. hour (`3.png`):** Nighttime outside on the left, yet daylight-blue sky fills the windows and balcony, and the kitchen is brightly lit with no visible indoor lamp.
- **Scale & layout (`1.png`, `3.png`):** The tea table is knee-high and crammed directly against the sink/cabinets, making the sink unusable; the fountain courtyard ends in a sheer cliff drop onto giant wood planks.
- **Cause & effect (`3.png`):** Flour footprints march cleanly under Lina's stationary feet without smudging, and no flour source or door is visible.

**4. MECHANICS AND DRAWING FAULTS**
- **Unplayable tap target (`3.png`):** Instructs player to tap a visitor by the door who is completely off-screen with no pan cue.
- **Mesh/Z-fighting faults (`2.png`):** Teapot belly/side polygons and both cup rims actively clip/tear.
- **Grounding & draw order (`2.png`, `3.png`):** Table legs lack contact shadows; white room-frame lines draw over 3D pillars in `3.png`; Lina overlaps the right chair.

**5. CONSISTENCY**
- **Tea table contents (`1.png`/`3.png` vs `2.png`):** Room view shows white runner, biscuit plate, one white cup, one mint cup, no teapot, no tray. Close-up (`2.png`) deletes the biscuit and runner, turns both cups cream, and spawns a mint teapot and oval tray.
- **Tile scale & left chair (`1.png`/`3.png` vs `2.png`):** Floor tiles double in size relative to the table in `2.png`, and the left kitchen chair vanishes.
- **Upstairs boy (`1.png` vs `3.png`):** Floating beige spheres beside his arm exist in `1.png` and disappear in `3.png`.
- **UI language (`1.png` vs `2.png` vs `3.png`):** Three conflicting HUD styles (cream maroon-bordered card, cream pill bar, dark-plum modal paired with a cream "House" pill).

**6. Scores (out of 10; 7 = paid)**
- **Overall:** 4/10
- **1.png:** 4.5/10 — **APP** (text covered, the bottom void and stiff grid read like a catalog viewer).
- **2.png:** 3/10 — **APP** (broken meshes, clipped ceiling, and sterile layout feel like a broken 3D product preview).
- **3.png:** 4/10 — **APP** (sticker footprints, wireframe artifacts, and broken night lighting kill game immersion).

**7. Three Highest-Impact Changes (buildable today)**
1. **Fix the relief shader & scale:** Flatten the 8-point star normal map to flush pigment (keep subtle beveled grout only), add directional micro-noise to rugs/plaster, and match `2.png` tile UV scale to `1.png`.
2. **Fix `2.png` geometry & camera:** Re-export/weld the cup rims and teapot to eliminate Z-fighting, add ambient-occlusion contact shadows under table legs, and tilt/zoom the camera down to crop out the upstairs floor slab.
3. **Reclaim the viewport & fix `3.png` night/objective:** Zoom/pan the dollhouse camera down to eliminate the empty brown wood bottom third, pan `3.png` right so the door and visitor are on-screen, and darken `3.png` window/sky shaders with a warm interior point light.

## What we did
These three pictures show the first version (carved stars, raised rugs). The version in the game came after it, because of it; blind marks for both are in
2026-12-27-normal-maps-judge.md, before and after side by side in 2026-12-27-normal-maps-day.jpg and 2026-12-27-normal-maps-house-night.jpg.
- Fixed: 4 (carved stars like a rubber mat: the pattern lies level, only the joints are cut), the raised borders on the rugs (out).
- Accepted: 8 and 9 (plaster and stones too weak to see at a distance). Two blind runs call the stones a gain; deeper was tried and marked down.
- Accepted: 5 and 21 (a rug without pile). A rug of its own making would be a new job, told to the owner.
- Wrong: 6 for the beam and table, whose grain does follow each board; the blind runs prefer it calm.
- There before, not touched, told to the owner: 1, 2 and 20 (teapot patch, cup rims, a knob behind the lid), 11 (footprints like stickers), 14 and 15 (table legs, runner's fringe), 16 and 19 (night windows, the
  sparkle by the stove), 3, 7, 12, 13, 17, 18, 22 to 24 and the parts on logic, consistency and panels.
- The marks (4 of 10 for the whole game) are for the first version and the whole game; no gain is claimed from them.
