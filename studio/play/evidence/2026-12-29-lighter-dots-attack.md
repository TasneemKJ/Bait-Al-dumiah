# Attack: lighter-dots

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A doll's house game on a phone. One sheet with four pictures, each enlarged so single screen dots show: the top row is the same doll twice, the bottom row is the same corner of the house at night twice. In each row the two pictures were drawn in two different ways. FIRST QUESTION, before the list: for each row, is any difference visible between left and right (colour, bands in smooth areas, bright specks on the edges of leaves, edges, blur)? Name the place, and say which of the two is better, or say none is visible.

## Pictures
1. 2026-12-29-lighter-dots.jpg (42249e84f076)

## The attack
**FIRST QUESTION — Left vs. Right Comparison ([1.jpg](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-qKdVwF/1.jpg))**
- **Top row (doll):** No meaningful difference is visible in colour, banding in smooth skin/background areas, edges, or blur. Only a single enlarged 2×2-dot dark speck appears at the outer corner of the doll's left eye in Top-Right; otherwise both are effectively identical, with Top-Left marginally cleaner by that one dot.
- **Bottom row (house corner at night):** Clear difference visible. Bottom-Left has **bright pale-green and white specks/halos along the silhouette edges of the vine leaves and pink flowers on the far left, and on the green leaves peeking from behind the lower-left stone pillar**. No difference is visible in colour, sky/wall banding, or blur. **Bottom-Right is clearly better** because those alpha-fringe leaf specks are gone.

---

### 1. Verdict
Cut it: this looks like an unpolished mid-2010s asset-store dollhouse prototype with broken floating geometry, dead-eyed uncanny doll rendering, and flat daytime lighting slapped onto a night sky.

### 2. Worst Issues (Worst First)
1. **Bottom-Left & Bottom-Right, upper-left pillar:** A razor-thin tan L-shaped wireframe/line floats across the dark stone block and juts into empty night air.
2. **Bottom-Left & Bottom-Right, centre-right curtain:** A brass curtain tie-back ring floats horizontally in front of the pleated fabric without wrapping, pinching, or attaching to anything.
3. **Top-Left & Top-Right, doll's eyes:** Oversized, pitch-black, flat-iris button eyes with twin pinpoint glints create a dead, glassy stare.
4. **Bottom-Left, far-left vine & lower-left back leaves:** Bright pale-green/white alpha-fringe specks speckle every leaf and petal silhouette against the dark sky.
5. **Top-Left & Top-Right, doll's forehead & temples:** Harsh, jagged black alpha-cutout stray hair wisps look like sharp wire scratches pasted onto smooth skin.
6. **Bottom-Left & Bottom-Right, behind corner pillar:** A solid navy-blue night gap separates the corner pillar from the interior room wall, leaving the house open to the void.
7. **Bottom-Left & Bottom-Right, entire scene:** Uniform, flat warm ambient light illuminates walls, beam, curtain, and outdoor vines despite the deep night sky outside.
8. **Top-Left & Top-Right, doll's braids:** Chunky, rigid clay-like braids hang stiffly with spiky stray alpha-card hairs sticking out at unnatural angles.
9. **Bottom-Left & Bottom-Right, far-left vine:** Flat, papery leaf cards and clay-like pink flowers climb vertically through empty dark-blue air with no wall or trellis.
10. **Bottom-Left & Bottom-Right, top-left wood beam:** A tiny pale-gold ring clips out of the top-left corner seam with no function or mount.
11. **Bottom-Left & Bottom-Right, diagonal arch brace:** Low-poly faceted underside, aliased stair-stepped edges, and crude alternating dark/light paint stripes jab bluntly into the pillar.
12. **Top-Left & Top-Right, lace collar:** Low-resolution, jaggedly aliased cutout dots look stamped onto a smooth cylinder with a hard neck seam.
13. **Top-Left & Top-Right, doll's crown:** Symmetrical matte-plastic hair halves with painted streaks and a faint pale silhouette halo against the background.
14. **Top-Left & Top-Right, background right of ear:** A shiny brass bokeh orb tangents directly into her right ear/braid and distracts the eye.
15. **Bottom-Left & Bottom-Right, window frame:** Flat, untextured beige mullions with no glass reflection, thickness, or shadow on the sill.
16. **Bottom-Left & Bottom-Right, lower-left gap:** A flat striped green leaf pokes out of the dark void behind the pillar from no visible pot or ground.
17. **Top-Left & Top-Right, doll's ears & temple:** Smooth clay C-shaped ears with two stray dark smudge specks near the right temple.
18. **Bottom-Left & Bottom-Right, upstairs rug:** Paper-thin purple rug sits right at an unguarded floor drop-off with a slightly lifted front edge.
19. **Bottom-Left & Bottom-Right, wood beam studs:** Four uneven bronze studs cast almost no contact shadow; the left beam cap looks pasted on.
20. **Bottom-Left & Bottom-Right, bottom-right foreground:** Cut-off white/blue-rimmed object has unreadable material and flat shading.

**Face Zoom Check:** Only **1 face** is shown (repeated twice), not 10. It reads as an **uncanny porcelain/plastic doll**, not human—decided by the oversized, near-black, depthless glassy eyes, backed up by poreless waxy skin and a frozen pursed bow-mouth.

### 3. LOGIC
- **Light vs. hour:** Deep indigo night sky with dark cypress silhouettes outside, yet the entire exterior corner, vines, upstairs rug, and interior curtain are brightly, evenly lit with no moonlight tint and no visible lamp.
- **Gravity & support:** A brass ring hovers in mid-air over an ungathered curtain; a thin L-line juts unsupported into empty air; vines climb empty night sky.
- **Architecture:** An open night-sky gap sits directly between the structural corner pillar and the indoor wall/window; the upstairs tiled floor and rug end at an open sheer drop with no railing.

### 4. MECHANICS AND DRAWING FAULTS
- **Floating/clipping geometry:** Floating brass curtain ring; floating L-shaped trim/debug line on the upper pillar; small gold ring clipping into the top-left beam seam; diagonal brace intersecting the pillar with an unjoined seam.
- **Alpha/compositing faults:** Bright premultiplied-alpha edge specks on Bottom-Left foliage; harsh jagged black hair-wisp alpha cards pasted over the doll's forehead with no cast shadow.
- **Aliasing & faceting:** Stair-stepped edges on the diagonal brace, hair wisps, and lace collar; visible polygon faceting on the arch curve.
- **UI/controls:** No buttons, text, or interactive affordances appear in any panel.

### 5. CONSISTENCY
- **Bottom-Left vs. Bottom-Right (far-left vine & back-pillar leaves):** Bottom-Left shows bright pale-green/white edge specks on leaf and flower silhouettes; Bottom-Right renders clean dark leaf edges.
- **Top-Left vs. Top-Right (doll's left eye):** Top-Right has one stray dark 2×2-dot speck at the outer corner of the left eye absent in Top-Left.

### 6. Score & Classification
- **Visuals:** **4/10** (nowhere near 7/10 paid quality).
- **Top-Left:** GAME. **Top-Right:** GAME. **Bottom-Left:** GAME. **Bottom-Right:** GAME.

### 7. Three Changes to Build Today
1. **Fix foliage alpha and strip floating garbage:** Switch all foliage materials to the Bottom-Right premultiplied/dilated-edge pipeline to kill bright leaf specks; delete the floating L-shaped line on the upper pillar, remove or properly wrap and pinch the curtain mesh inside the brass tie-back ring, and seal the night-sky gap behind the corner pillar.
2. **Relight the night scene physically:** Cut global ambient brightness by 60%, tint exterior fill cool night-blue from the window side, and place a warm interior key light with soft contact shadows under the wood beam, studs, arch brace, and window mullions.
3. **Rebuild the doll's eyes and hair alpha:** Add a visible dark-brown iris ring, subtle sclera gradient, and soft upper-eyelid shadow to kill the dead button-eye stare; replace the jagged forehead alpha-cutout wisps with softer alpha-blended hair cards that cast subtle forehead contact shadows and clean up the lace collar texture resolution.

## What we did
Which picture was which (not told to the judge): top left NEW, top right old; bottom left old, bottom right NEW. The sheet asks one thing: does the lighter way of drawing (penumbra.js, miniature-lens.js) cost the picture anything?
- First question: answered for the new one in both rows. The bright specks on the leaves (issue 4, section 5) are FIXED by this change; the dark speck at the eye is in the old picture only.
- Measured beside it: close to the doll 97.5% of the dots differ by 3 steps of 255 or less, the mean is 0.7 to 1.4 darker, most in blue.
- Every other charge is in both pictures, so it is not from this change. ACCEPTED as open, nothing built (A9: the ask was speed): the thin L-shaped line on the upper pillar, the curtain ring that holds nothing, the gap behind the corner pillar, night lit like day (already on the list), the doll's eyes, stray hairs and lace.
- Not looked into: what the L-shaped line is. It is told to the owner.
