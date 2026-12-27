# Attack: roof-posts-clouds

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is before, right is after, of a handmade-looking 3D doll house game on a phone and tablet. Changed on the right: the roof tiles are laid by rules (overlapping courses, staggered joints, uneven tones, half-round ridge caps), the stone posts have uneven courses, and at night there are clouds like carded wool with real depth, one bank behind the roof. The coloured specks beside the moon are known. Judge only the roof, the posts and the clouds.

## Pictures
1. 2026-12-27-roof-posts-clouds.jpg (7821a9d27c36)

## The attack
**1. Verdict**
Cut this pass: the roof is still a flat procedural grid wearing a mismatched sausage ridge, the stone posts are zebra-striped rectangular prisms, and the "carded wool" clouds are flat 2D Photoshop smoke stamps that ruin the night silhouette.

**2. Worst Issues (Roof, Posts, Clouds only; worst first)**
1. `1.jpg` (Bottom-right, lower cloud bank): Flat, airbrushed 2D grey-purple smudge with zero fibrous wool texture or 3D volume.
2. `1.jpg` (Bottom-right, lower cloud behind chimney): Cloud sits right behind the beige chimney, killing its silhouette contrast and reading as a giant puff of chimney smoke.
3. `1.jpg` (Bottom-right, upper-right & lower-left clouds): Lighting contradicts the top-left moon—moon-facing left/top edges are dark while lower/right bellies are brighter.
4. `1.jpg` (Bottom-right, left & right stone posts): Ruler-straight vertical silhouettes; "uneven courses" are just painted horizontal bands on flat boxes with zero 3D stone protrusion.
5. `1.jpg` (Bottom-right, left & right stone posts): Impossible single-column Jenga stacks with no corner quoins, interlocking bond, or recessed mortar depth.
6. `1.jpg` (Bottom-right, stone posts): High-contrast cream and dark-brown blocks create a cheap zebra-stripe barcode instead of a unified masonry column.
7. `1.jpg` (Top-right & Middle-right, ridge cap): Thick, cylindrical terracotta barrel caps clash in scale and material with the thin, flat, machine-cut shingles below.
8. `1.jpg` (Middle-right, front gable peak): Front ridge cap juts past the fascia as an awkward blunt lump with a hard, un-mortared seam against the top tile course.
9. `1.jpg` (Middle-right, right roof slope): Every tile is mathematically coplanar—zero tilt, warp, or individual thickness variation, reading as a shader grid rather than handmade craft.
10. `1.jpg` (Middle-right, right eave & far back edge): Bottom tiles end flush with the sub-roof with zero overhang, and the far edge is sliced razor-straight against the wallpaper.
11. `1.jpg` (Top-right & Bottom-right, chimney base): Chimney punches straight through the left roof tiles with zero flashing, collar, or cut-tile joints.
12. `1.jpg` (Bottom-right, upper-right cloud): Cloud slams straight into the top UI bar and clips awkwardly against its rounded corner.
13. `1.jpg` (Bottom-right, both cloud banks): Identical softness, grain, and opacity put both banks on one flat 2D plane; placing one behind the roof is a z-mask, not real depth.
14. `1.jpg` (Bottom-right, stone posts): Flat daytime-like lighting on the pale blocks—no warm spill from the interior lamps inches away, no cool moonlight on outer faces.
15. `1.jpg` (Middle-right, roof tiles): Tone variation is random per-tile brightness jitter with no weathering logic (no grime near eaves, chimney, or ridge).
16. `1.jpg` (Bottom-right, roof slope): Night grading crushes the tile stagger and tone variation into a muddy dark-brown grid; fairy lights directly underneath cast zero upward bounce on the eave.
17. `1.jpg` (Bottom-right, post/timber junctions): Floor slab and curved wooden arches clip straight into the flat stone posts with no corbels, brackets, or contact shadows.
18. `1.jpg` (Bottom-right, vines on posts): Climbing vines hug the outer post edges with no cast shadows onto the stone or interaction with block joints.
19. `1.jpg` (Top-right & Bottom-right, left roof slope): At this shallow angle the staggered tile work collapses into a flat smear.

*(People and UI are out of scope per the brief; only two tiny dolls appear in the night panels anyway.)*

**3. Logic**
- **Masonry physics:** Single-wide stacks of smooth, un-mortared rectangular stones spanning two stories would topple immediately; real stone posts require interlocking courses/quoins and recessed mortar.
- **Moonlight vs. clouds:** A bright crescent moon sits top-left, yet neither cloud has a top-left silver rim light, and the lower cloud right above the lit dollhouse catches zero warm up-lighting.
- **Weatherproofing:** A chimney rising through overlapping roof tiles without flashing or cut tiles would leak straight into the attic, and flush eave tiles without overhang would dump water down the fascia.
- **Night lighting:** Bright string lights inches under the roof eave and warm interior lamps beside the posts leave both the roof underside and inner stone faces unlit.

**4. Mechanics and Drawing Faults**
- **Interpenetration:** The chimney clips straight through the roof tiles; the horizontal floor beam and curved wooden arches clip straight into the stone posts without joinery or ambient occlusion.
- **Wrong layering/tangency:** The lower cloud bank creates a direct tangent behind the chimney, merging foreground architecture into background sky; the upper-right cloud clips under the top bar.
- **Coplanar flatness:** Roof tiles and stone courses lack silhouette break-up at every outer edge (eave, back rake, post corners).

**5. Consistency**
- **Roof tiles (`1.jpg` Top-right/Middle-right vs. Bottom-right):** Crisp, multi-tone staggered clay tiles in the day views collapse into a flat, low-contrast dark brown grid at night where the "after" upgrade nearly disappears.
- **Stone posts (`1.jpg` Top-right vs. Bottom-right):** While the roof drops sharply in value at night, the pale stone blocks on both posts stay nearly as bright and neutrally lit in Bottom-right as in Top-right.
- **Ridge caps (`1.jpg` Middle-right vs. Bottom-right):** Pronounced, bulky segmented barrels by day become a barely legible bump at night.

**6. Visuals Score & Classification**
- **Score:** **5/10** (below the 7/10 paid bar—the clouds look like cheap 2D stamps and the posts/roof lack real handmade silhouette craft).
- **`1.jpg`:** **GAME** (reads as a cozy dollhouse game with text covered).

**7. Three Changes to Build Today**
1. **Replace the 2D cloud stamps with sculpted 3D wool clusters:** Build 3–5 overlapping puffed metaball/capsule meshes per cloud with a fuzzy rim-lit felt/wool normal + fresnel shader, rim-lit strictly from the top-left moon, push the lower bank down-left away from the chimney silhouette, and desaturate/blur the far bank so the two layers separate in depth.
2. **Give the stone posts real 3D silhouette and masonry bond:** Replace the flat prism with staggered 3D stone blocks (random 4–8% outward extrusion, chamfered edges, alternating long/short corner quoins), recess a dark mortar core behind them, cut value contrast between adjacent stones by 40%, and bake warm interior bounce + contact AO where the timber arches meet the stone.
3. **Break the roof's procedural flatness:** Add 1–3° random pitch/roll jitter per tile, overhang the bottom eave course by 20% of a tile length with slight uneven bottoms, slim the ridge caps by 30% with a closed mortared end-cap flush to the front gable, add a simple metal/clay collar around the chimney, and shift tile tinting from random jitter to a subtle top-to-eave weathering gradient plus warm eave-underside bounce at night.

## What we did
- Tiles coplanar, no tilt or thickness difference: wrong as a fact (each has its own turn on three axes and its own height); true that it
  reads softly at this size. Kept: a calmer roof keeps the eye on the rooms.
- Posts are flat boxes with painted bands: half right. Each stone is its own block with its own height, offset and worn edge; the
  offsets are small (.02) and hardly show from the front. The banded cream and brown was the house's look before and stays.
- Quoins, bonded courses, mortar, corbels, flashing round the chimney: accepted as true, not built; told.
- Ridge caps heavy, their front end blunt: accepted; told as a next step (thinner caps, a closed end).
- Eaves without overhang: the roof keeps its old outline on purpose.
- Cloud reads as chimney smoke when it stands behind the chimney: true at that moment; the clouds drift on.
- Clouds lit from the wrong side: wrong, the light comes from the upper left; the dark patches at the left are folds.
- Clouds flat, "2D stamps": they are marched as volumes, but softened. Accepted as a taste for sharper wool.
- Clouds under the task card: the card lies over the sky; accepted.
- No lamp light on the stones, no vine shadow: not part of this; global illumination and contact shadows are still to come.
- Roof dark at night, left slope flat at a shallow angle: accepted.
