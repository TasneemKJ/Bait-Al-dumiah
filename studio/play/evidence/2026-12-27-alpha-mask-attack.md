# Attack: alpha-mask

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is before, right is after, a corner of a handmade-looking 3D doll house on a phone, by day. New on the right: the leaves of the climbing vine and of the pot plants are folded felt with a pinked (zigzag) edge and veins, cut by an alpha mask; before they were smooth solid balls. The daylight in the room behind is also a little warmer. Judge only the leaves.

## Pictures
1. 2026-12-27-alpha-mask.jpg (b54869d45c12)

## The attack
**1. Verdict**
Cut this leaf pass immediately: replacing solid 3D foliage with zero-thickness, saw-toothed alpha cards turns handmade warmth into cheap, aliased paper cutouts that clash with everything else in the scene.

**2. Worst issues (1.jpg, right panel unless noted)**
1. Right, upper vine (top to middle pink flower): pinked zigzag edges read as jagged pixel aliasing and broken MSAA at phone scale, not craft-cut felt.
2. Right, entire vine: leaves are paper-thin zero-thickness cards nailed next to puffy 3D clay-ball flowers on the same stem, shattering material cohesion.
3. Right, large pot leaf behind the lantern roof: scaling the alpha mask up turns pinking into giant, coarse dinosaur-fin teeth that look like cheap origami.
4. Right, upper vine (all 11 leaves above the mid-stem break): every leaf sits exclusively on the left side at near-identical spacing, pitch, and angle like a robotic procedural comb.
5. Right, vine leaves throughout: zero felt fiber, fuzz, or surface grain is visible; they read as flat matte olive-green polygons.
6. Right, mid-left pot leaf above the terracotta rim (pointing toward the lantern pole): hard center crease and dark underside make it look like folded construction paper or tin.
7. Right, lower vine (between bottom two pink flowers): jagged cutout leaves collapse into a murky, dark olive tangle with zero figure-ground separation against the pot plant behind them.
8. Right, vine leaves along the stone column: no cast shadows or contact occlusion onto the stone blocks, making the foliage look pasted onto the screen plane.
9. Right, lower vine leaves viewed edge-on: zero mesh thickness collapses them into razor-thin dark slivers.
10. Right, far-left small pot (against the center divider): tiny leaves read as sharp, spiky scraps rather than soft felt.
11. Right, large pot leaf behind the lantern: depth-of-field blur turns the oversized zigzag teeth into fuzzy compression artifacts and a mushy cutout halo.
12. Right, upper vine: the fold crease splits each leaf into a flat two-tone light/dark wedge instead of soft cloth shading.
13. Right, vine veins: veins barely register at phone viewing size and vanish completely on the shaded lower leaves.
14. Right, small pot behind the doorway (right of the stone column): background leaves blur into indistinct green blobs that lose the pinked silhouette altogether.
15. Right, upper-middle vine (below second pink flower): the green stem ends in an abrupt dangling stub in midair with a leaf awkwardly perched near the cut tip.
16. Right, lower vine around the second-from-bottom pink flower: leaves clip straight through the flower petals and overlap the stem without clear attachment.
17. Right, pot base: smooth, pillowy green moss mounds sit directly beneath razor-edged jagged felt leaves, making the pot look kitbashed from two different games.
18. Right, vine leaves near the top balcony block and column edge: leaf bases clip into the stone blocks or float a few pixels clear of the thin stem.
19. Right, lantern right corner: the giant serrated pot leaf creates a cluttered tangent right behind the lantern eaves.
20. No people, faces, text, or interactive UI appear in 1.jpg.

**3. LOGIC**
- Real pinking shears cut one fixed physical tooth size; here, the tooth size scales proportionally with the leaf mesh (tiny aliased nicks on vine leaves, huge saw-teeth on the big pot leaf), exposing a stretched texture mask rather than real dollhouse craft.
- Real wool felt is 1–3 mm thick with soft, fuzzy, light-catching edges and gentle curves; zero-thickness planes with razor creases and crisp dark edges cannot exist as felt.
- Warm daylight fills the background room, yet the folded leaves show no soft subsurface light transmission, no fuzzy rim highlight, and no soft cast shadows onto the adjacent stone column or terracotta pot.
- A climbing vine would not sprout eleven identical left-facing leaves in a metronomic ladder while leaving the right side bare, then terminate mid-column.

**4. MECHANICS AND DRAWING FAULTS**
- Leaf cards along the lower vine interpenetrate each other, the stem, and the pink flowers.
- Several upper vine leaves fail to meet the stem cleanly, appearing detached or grazed by a corner.
- Uppermost vine leaf is clipped by the top frame edge; the far-left small pot foliage is sliced by the split edge.
- Zero-thickness alpha cutouts create sharp silhouette aliasing along the vine and muddy alpha-vs-DOF fringe behind the lantern.
- No moving figures, animation strips, or tappable controls are present.

**5. CONSISTENCY**
- **Vine leaves (1.jpg left vs. 1.jpg right):** Left uses plump, smooth, rounded 3D pods that match the flowers; right swaps them for flat, jagged, saw-toothed cards while leaving the flowers unchanged.
- **Large pot plant behind lantern (1.jpg left vs. 1.jpg right):** Left has smooth rounded paddle leaves; right has a sharply creased, giant-toothed serrated sheet.
- **Pot plant above terracotta rim (1.jpg left vs. 1.jpg right):** Left shows chunky, light-catching rounded leaves; right replaces them with a dark, sharp-edged folded wedge.
- **Far-left small pot (1.jpg left vs. 1.jpg right):** Left has soft rounded stubs; right has spiky, dark serrated slivers.

**6. Visuals score & classification**
- **1.jpg (left / before):** 5/10 — GAME (readable, cohesive toy-craft language, though overly primitive and blobby).
- **1.jpg (right / after):** 4/10 — GAME (regression: reads like broken alpha-cutout foliage pasted into a chunky 3D diorama).

**7. Three changes that would lift it most (buildable today)**
1. **Replace alpha-masked flat cards with extruded 3D felt geometry:** Give every leaf 1.5–2 mm real mesh thickness, a beveled edge, and a soft rounded mid-rib bend instead of a hard crease; drop the alpha-cutout pinking on small vine leaves (or bake real beveled scalloped teeth at a single world-space tooth size across all plant sizes).
2. **Add true felt shading and micro-surface detail:** Apply a world-space wool-fiber normal/roughness map, soft Fresnel fuzz rim lighting (sheen), and subtle warm subsurface translucency so daylight glows through the edges instead of turning shadowed leaves murky brown.
3. **Break the robotic vine placement and ground the leaves in light:** Randomize vine leaf scale, pitch, roll, and alternating left/right stem attachment, fix the dangling mid-column stem stub, and enable soft contact shadows / ambient occlusion from the leaves onto the stone pillar and pot rim.

## What we did
3, 11, 17, 19 and the first logic charge, giant teeth on the broad leaves: right, fixed. Scissors cut one size, so a broad leaf has twelve teeth a side, a small one five.
4, 15, 18 and the fourth logic charge, a comb of leaves on one side: right, fixed the same day with the instanced foliage: leaves on both sides and in front, each its own size, turn and green. The stem does not end in the air: it passes behind the post.
6, 12, hard two-tone fold: right, softened (the fold went from .34 to .22).
7, 16, leaves through the flowers: partly right; the roses stand further forward now.
1, 10, 13, 14, teeth and veins small on a phone: accepted; they are for the close view, the shape carries the far one.
2, 5, 9, no thickness, no fuzz: accepted. A card has no thickness; a thick leaf costs four times the triangles for one pixel on a phone. Told, not built.
8, no shadow on the stone: wrong, the leaves cast and take shadow; the post stands beside the light, not behind them.
20: nothing to answer.
5/10 before and 4/10 after by its own score: the leaf alone was a step down, which is why the vine was rebuilt before stopping.
