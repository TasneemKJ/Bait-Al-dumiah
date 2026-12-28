# Attack: foliage

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is this morning, right is now, a corner of a handmade-looking 3D doll house on a phone, by day. The vine, pot plants, shrubs and roses are now instances with folded felt leaves on both sides of the stem, each its own size, turn and green. The stem passes behind the stone post in the middle. Judge only the plants.

## Pictures
1. 2026-12-27-foliage.jpg (ccd44026b368)

## The attack
1. **Verdict**
Cut this foliage pass: swapping blobby clay leaves for razor-edged, untextured origami triangles that clip through masonry, float off stems, and cast zero shadows makes the plants look cheaper than this morning's version.

2. **Worst Issues** *(No people, faces, text, or UI buttons appear in `1.jpg`; judging plants only.)*
- `1.jpg` right, middle of stone post: Pink rose is half-buried inside the beige block like a growth extruded from masonry.
- `1.jpg` right, middle-left of stone post: Vine leaves clip directly through the left corner of the beige block above the lower brown stone.
- `1.jpg` right, upper-middle stone post: Dark-green stem terminates in an abrupt, severed stub hovering over the beige block instead of wrapping cleanly behind it.
- `1.jpg` right, upper brown block left edge: A jagged green leaf sliver pokes through the masonry with harsh stair-step aliasing.
- `1.jpg` right, front of terracotta pot: A pink rose is pasted straight onto the clay pot wall with no stem or attachment.
- `1.jpg` right, entire vine: Zero cast shadows or contact occlusion on the bright sunlit stone post; the whole plant looks 2D-pasted on top.
- `1.jpg` right, all vine and pot leaves: Hard-creased, razor-thin polygonal diamonds read as folded paper or cheap plastic, not thick, fibrous felt.
- `1.jpg` right, all roses: Unchanged 5-ball clay-button blobs with zero petal layers, sepals, or stalks, stamped identically up the vine.
- `1.jpg` right, middle vine section: Leaves between the two brown blocks turn inexplicably pale and washed-out, looking mis-sorted or fogged at the same depth as crisp stone.
- `1.jpg` right, upper vine left side: Multiple leaves float pixels away from the thin stem with no petioles connecting them.
- `1.jpg` right, behind lantern: A single giant leaf behind the pot is wider than the lantern head and stone post, wrecking miniature scale.
- `1.jpg` right, ground beside terracotta pot: Old smooth, blobby olive mounds remain untouched beneath the new sharp-faceted leaves, clashing violently in craft style.
- `1.jpg` right, terracotta pot rim: Pointed leaves stab out of an unmodeled void with no visible soil and hard X-intersections between blades.
- `1.jpg` right, behind lantern right edge: Sharp dark-green leaf blades stab straight into the back of the lantern housing.
- `1.jpg` right, vine bottom cluster: Leaves bunch into a stiff, tangled paper fan where the stem vanishes completely between the bottom two roses.
- `1.jpg` right, vine lighting: Adjacent folded leaves flip light and dark faces arbitrarily, breaking coherent daytime directional lighting.
- `1.jpg` right, far-left small pot: Foliage degrades into blurry, unreadable grey-green wisps.
- `1.jpg` right, top of vine: Topmost rose and leaves clip straight into the upper wooden beam and white corner column.
- `1.jpg` right, right of stone post: Background leaves peeking into the courtyard blur into muddy, featureless green smears.

3. **LOGIC**
- **Scale breaks:** The shrub leaf behind the lantern is three to four times the size of the terracotta pot's leaves and dwarfs the lantern, destroying dollhouse proportion.
- **Growth physics:** Roses sprout directly out of terracotta clay and solid stone masonry with no stems; vine leaves hover beside stems with no petioles.
- **Daylight contradiction:** Bright daytime light defines clear bevels on the stone post and lantern, yet a dense vine pressed against that post casts not a single shadow onto it.

4. **MECHANICS AND DRAWING FAULTS**
- **Mesh interpenetration:** Vine leaves and the middle rose intersect the stone post; pot leaves slice through each other and graze/clip the lantern silhouette; top leaves penetrate the upper beam and column.
- **Severed geometry:** The vine stem breaks into a blunt floating end at the upper-middle beige block rather than reading as one continuous path behind the post.
- **Depth/blur mismatch:** The middle vine leaves look strangely hazy/desaturated against sharp masonry, while the giant background leaf drops abruptly into heavy blur right behind razor-sharp vine blades.
- **Aliasing:** Thin diagonal leaf edges against the stone post show visible jagged pixel stair-stepping.

5. **CONSISTENCY**
- **Vine (`1.jpg` left vs `1.jpg` right):** Left had smooth rounded oval beans neatly hugging the left side; right swaps them for jagged folded-paper diamonds that clip the post, wash out in the middle, and expose a severed stem stub.
- **Roses (`1.jpg` left vs `1.jpg` right):** Unchanged identical clay-button blobs on both sides, contradicting the new faceted leaf language.
- **Pot plant & background shrub (`1.jpg` left vs `1.jpg` right):** Left's rounded jade-like paddles become spiky, intersecting blades on the right, while the ground-level rounded shrub blobs at the base of the pot stay identical in both—half-converted asset set.

6. **Visuals out of 10**
- **`1.jpg` left (morning):** 4.5/10 — **GAME** (dated mobile diorama, coherent clay blobs, zero polish).
- **`1.jpg` right (now):** 3.5/10 — **GAME** (worse: style clash, clipping, and paper-sharp geometry cheapen the scene).

7. **Three Changes to Build Today**
1. **Give leaves real felt thickness, rounded tips, and fiber normal/roughness:** Extrude a 2–3 mm rounded rim onto the leaf mesh, soften the tip and central crease so it curves instead of snapping to a razor V, add a subtle felt-grain bump/fuzz shader with wrap lighting, and replace the untouched ground blobs with matching foliage.
2. **Fix spline clearance, petioles, and contact shadows:** Offset the vine spline radially outward from the stone post bounding box so zero leaves or roses intersect masonry (and route a continuous curve behind the post), add short petiole stems connecting every leaf and rose, and enable soft directional shadow-casting plus ambient occlusion onto the stone post and pot rim.
3. **Rebuild the roses and unify scale:** Replace the 5-sphere clay buttons with a 2-tier layered felt-spiral rose mesh with green calyx sepals, remove the stray rose clipping the terracotta pot, and cap background shrub leaf scale to at most 1.5× the pot leaves.

## What we did
Fixed the same day (picture 2026-12-27-roof-posts-clouds.jpg, gate in tests/architecture-rules-2026-12-27.test.mjs):
- Rose half-buried in the post, leaves through the stone, sliver through the brown block, leaves mis-sorted between the blocks:
  fixed. The vine stands .08 further out, and what grows toward the post keeps in front of it; a test counts leaves and roses
  inside the stone: none.
Accepted or told, not built:
- Severed stem at the top: the stem goes behind the post there; it reads as a stub at this size. Told.
- No petioles, no felt thickness, soil not modelled: true. Told as a next step for the leaves.
- Roses are the same five-ball ones as before, moss mounds unchanged: true, not part of what was asked. Told.
- Giant leaf behind the lantern: the garden's broad-leaved plant, as large as before. Told.
- Rose on the clay pot: a rose of the vine in front of the pot, not on it.
- No shadow of the vine on the post: NOT ASSESSED here, belongs to contact shadows, which is still to come.
- Folded paper, sharp: partly taste; the teeth and fold are what the alpha mask was asked for.
- Blurred plants behind: the lens, on purpose.
- Light and dark leaves side by side: each leaf turns its own way to the light.
