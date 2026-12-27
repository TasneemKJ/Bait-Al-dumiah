# Blind judge: roughness maps (2026-12-27)

Gemini through agy, four runs. Each saw four screens in two versions, not told what differed or which was newer; the order was swapped between runs.

| Version | Without | With |
|---|---|---|
| Quiet (kept) | 7 and 7 | 7 and 7 |
| Bolder (taken out: streaks on the wooden base at night) | 7 and 7.5 | 7 and 7.5 |

"No difference I can see" in every pair of every run. No gain is claimed.
Later the same day this judge, asked the same way, also missed a change of 9 to 57% of the pixels (see 2026-12-27-ambient-occlusion-judge.md). So these four
answers are weak evidence; the count of changed pixels below is what shows that the change is small.
Changed by more than 6 of 255: quiet 0.2 to 0.7% of the pixels, bolder 0.3 to 1.2%. All surfaces fully dry or very polished: at most 2.1%.

## Quiet, X without, Y with
### (1) Per-pair differences
- **Pair 1** (1X.png / 1Y.png): **No difference I can see.** Metal highlights on the teapot/tray/handles, wood grain on the table and legs, ceramic speckle on the mugs, and the floor tiles/shadow all read identically.
- **Pair 2** (2X.png / 2Y.png): **No difference I can see.** Stone pillars and fountain, brass studs/faucet/nozzle, wood trim and table, vine leaves, and floor/porch tiles read identically.
- **Pair 3** (3X.png / 3Y.png): **No difference I can see.** Night lighting, lantern glow, sparkles, stone, wood, leaves, metal, and tiles read identically.
- **Pair 4** (4X.png / 4Y.png): **No difference I can see.** Terracotta roof tiles, foreground wood table, stone columns, foliage, and wallpaper read identically.

### (2) Marks out of 10
- **X:** **7.0 / 10**
- **Y:** **7.0 / 10**  
Strong, cohesive pastel palette and charming miniature silhouette, held back from an 8+ by a few plastic-feeling materials and close-up craft issues.

### (3) More believable materials
- **Tie.** Neither version visibly pulls ahead on material believability; whatever differs between X and Y is below the visual threshold in these renders.

### (4) Would a player notice at phone size?
- **No**, not in any pair. If there is an underlying shader/texture/roughness difference, it does not register even at full resolution, and at phone scale (especially Pair 4) it would be completely invisible.

### (5) What looks wrong, plastic, or cheap (in both X and Y)
- **Leaves & garden foliage** (Pairs 2–4): Too smooth, puffy, and uniformly rounded—they read like molded vinyl/plastic rather than handmade felt, paper, or painted clay.
- **Metal** (all pairs): The brass/gold (teapot spout/rim, tray rim, fountain nozzle, sill studs) reads like satin mustard-gold paint or plastic rather than real metal; highlights are too broad and lack crisp specular contrast.
- **Close-up tea set craft** (Pair 1):
  - Mug rims show hard low-poly faceting/pinched seams on the left and right edges, and the tea inside reads like a floating orange ring rather than liquid.
  - The teapot has an awkward stray pale polygon patch on its front face.
  - The table legs have a busy, repeating chevron/herringbone grain that clashes with the tabletop, and the white vertical stripes on the table edge look flatly pasted on.
- **Night footprints** (Pair 3): The crisp black-outlined white footprints look like 2D stickers floating over the 3D tile rather than integrated dust/flour marks reacting to the night lighting.
- **Foreground wooden table** (Pair 4): Takes up ~35% of the screen with stretched, flat horizontal grain and no subtle sheen or surface variation, making the framing feel a bit CG.
- **Minor props** (Pairs 2–3): The stove oven door reads as a flat dark patch on a box (no handle or glass depth), and the curved ceiling arch beams look slightly ribbon-thin at their joints.

## Quiet, X with, Y without
### 1. Per-pair differences
- **Pair 1 (1X.png vs 1Y.png):** No difference I can see. The brass tray rim, teapot spout/handles, wood grain on the tabletop and legs, ceramic mugs, and patterned floor tiles read identically.
- **Pair 2 (2X.png vs 2Y.png):** No difference I can see. The wooden base, stone pillars and fountain, brass rivets/lantern/faucet, left foliage, and checkerboard/kitchen floor tiles look identical.
- **Pair 3 (3X.png vs 3Y.png):** No difference I can see. Even under night lighting, specular response on metal, wood, stone, leaves, and floor tiles reads the same.
- **Pair 4 (4X.png vs 4Y.png):** No difference I can see. The terracotta roof tiles, foreground tabletop wood, stone pillars, foliage, and brass accents look identical.

---

### 2. Marks out of 10
- **X: 7 / 10**
- **Y: 7 / 10**

Both have a warm, cohesive cosy-dollhouse palette and charming miniature silhouette, held back by narrow material separation and a few rough close-up details.

---

### 3. More believable materials
- **Tie.** Neither version visibly outperforms the other. Across both, the terracotta roof tiles, matte painted cabinetry, and patterned floor tiles fit a handmade miniature well, while the brass accents carry most of the specular contrast. However, stone, ceramic, plaster, and foliage all share a very similar soft matte diffuse response, so they don't feel as tactilely distinct as they could.

---

### 4. Would a player notice at phone size?
- **No — in none of the pairs.** Whatever differs between X and Y is below visual threshold even in the tight tabletop close-up (Pair 1) and completely imperceptible at phone scale, especially in the full-house view (Pair 4).

---

### 5. What looks wrong, plastic, or cheap (in both X and Y)
- **Mug rims & teapot patch (Pair 1):** The mug rims show visibly faceted/crinkled geometry and dark shading seams, and the inner brown ring reads awkwardly. The teapot has a flat pale-beige polygon patch on its front and a tight specular dot that reads slightly like cheap glossy plastic.
- **Table leg wood UVs (Pair 1):** The repeating diagonal/chevron grain on the table legs looks like stretched UV mapping rather than cut wood.
- **Foliage (Pairs 2–4):** The bushes and climbing vine leaves read as smooth, uniform clay/plastic blobs with no surface texture, vein detail, or light softness.
- **Foreground wooden tabletop (Pair 4):** The large dark wood surface filling the lower third looks horizontally stretched and flat/procedural compared to the miniature house sitting on it.
- **Stone fountain & pillars (Pairs 2–3):** The octagonal fountain and pillar blocks read closer to smooth matte foam or painted cardboard than stone.
- **Floor footprints (Pair 3):** The flat, dark-outlined white footprint decals clash with the soft 3D miniature lighting and look like temporary UI stickers.

## Bolder, X without, Y with
Here is my assessment of 1X.png/1Y.png, 2X.png/2Y.png, 3X.png/3Y.png, and 4X.png/4Y.png:

### 1. Per-pair differences
- **Pair 1 (tabletop close-up):** No difference I can see across the brass (tray, handles, teapot spout/rim), wood table, ceramic cups/teapot, or floor tiles.
- **Pair 2 (day kitchen):** No difference I can see across the wood plinth, stone pillars/fountain, brass rivets/faucet/lantern, leaves, or porch/interior tiles.
- **Pair 3 (night kitchen):** No difference I can see—including under the warm floor spotlight, lit lantern, brass accents, stone fountain, and checkered tiles.
- **Pair 4 (full dollhouse):** No difference I can see across the terracotta roof tiles, foreground wood tabletop, stone pillars, vines/leaves, or tiles.

### 2. Marks out of 10
- **X:** **7.0 / 10**
- **Y:** **7.0 / 10**

Strong colour harmony, silhouette, and cosy handmade charm (especially at full dollhouse scale and in the night lighting), held back by uniform matte-plastic material response and close-up texture/geometry rough edges.

### 3. More believable materials
- **Tie.** Neither version visibly separates materials better than the other—metal, ceramic, stone, foliage, and glazed tile all share a very similar soft, chalky-matte shading response, so whatever material pass differs between X and Y is too subtle to read in these stills.

### 4. Would a player notice at phone size?
- **No, not in any pair.** If a difference does not register when inspecting the close-up crops (Pairs 1–3) at full size, it will be completely invisible on a phone screen—especially at the default gameplay distance of Pair 4.

### 5. What looks wrong, plastic, or cheap (in both X and Y)
- **Leaves & vines (Pairs 2–4):** Read as **molded clay or matte plastic blobs**—uniform smooth shading, no edge variation or translucency, and repetitive oval leaves stamped along the pillar vines.
- **Floor & porch tiles (Pairs 1–4):** The star-patterned interior tiles look like **soft-printed vinyl/linoleum** rather than glazed ceramic (blurry print, no specular sheen); the porch checkerboard looks flat-painted with no grout depth.
- **Cups & teapot close-up (Pair 1):** The mug rims have **pinched/notched seam artifacts**, the drink inside reads as a **floating orange ring** in an empty cup rather than liquid, and the pale angular patch on the teapot belly looks like a stray polygon/decal glitch.
- **Wood UVs & table surface (Pairs 1, 4):** In Pair 1, the table legs have a **chevron/zig-zag grain artifact** instead of vertical grain. In Pair 4, the foreground dark wood tabletop is horizontally stretched and flat, reading like cheap laminate.
- **Stone & brass (Pairs 1–3):** The pillars and octagonal fountain read as **painted foam/MDF** rather than stone (no grit or micro-roughness), and the brass in Pair 1 leans toward **painted gold plastic** because the highlights are broad and soft without crisp metallic contrast.
- **Night-scene footprints & props (Pairs 2–3):** The stark white, black-outlined footprints in Pair 3 look like **cheap 2D stickers** pasted over a softly lit 3D room, and the stove burners/oven door look overly flat and pasted-on.

## Bolder, X with, Y without
Here is my review of all four pairs (1X.png/1Y.png, 2X.png/2Y.png, 3X.png/3Y.png, 4X.png/4Y.png):

### 1. Differences per pair
- **Pair 1 (tea table close-up):** No difference I can see — brass tray/spout/handles, wood tabletop and leg grain, ceramic cups/teapot highlights, and embossed floor tiles all read identically.
- **Pair 2 (daytime kitchen):** No difference I can see — wood base, brass rivets/faucet/fountain nozzle, stone pillars/fountain, foliage on the left, and floor/porch tiles look identical.
- **Pair 3 (nighttime kitchen):** No difference I can see — lighting, brass, wood, stone, leaves, and floor tiles read identically.
- **Pair 4 (full dollhouse):** No difference I can see — terracotta roof tiles, dark wood table, stone pillars, vines, brass gable details, and interior floors look identical.

### 2. Marks out of 10
- **X:** **7.5 / 10**
- **Y:** **7.5 / 10**

Both share a cohesive, charming pastel palette and warm miniature-craft atmosphere, especially in the wide and medium shots, but close-up material fidelity and a few plastic-feeling props hold them back from an 8.5+.

### 3. Which has more believable materials, and why
- **Tie.** Because I cannot see a visual difference between X and Y, neither wins on material believability.
- Across both versions, the **matte painted wood, pastel walls, and patterned floor tiles** are the most convincing dollhouse materials; **brass/metal** and **foliage** are the least convincing.

### 4. Would a player notice at phone size?
- **No, in none of the pairs.** Whatever differs between X and Y is below the threshold of visual perception even at full resolution here, so it would be completely invisible on a phone screen—including in the Pair 1 close-up.

### 5. What looks wrong, plastic, or cheap (in both X and Y)
- **Pair 1 close-up geometry & textures:**
  - The **cup rims** show visible faceting and dark UV/normal seam pinches along the inner lip; the orange/gold ring inside reads like a floating graphic rather than liquid or glaze.
  - The **teapot** has a distracting pale polygonal patch on its front belly that reads like a UV/clipping artifact.
  - The **table legs** have a stretched chevron/herringbone grain that clashes with the horizontal grain of the tabletop, making the wood feel like contact paper.
  - The **brass** (tray rim, spout, handles) reads as satin ochre paint or coated plastic rather than real metal—it lacks crisp specular/reflection contrast.
- **Pairs 2 & 3 props and foliage:**
  - The **leaves and bushes** on the left look like smooth molded plastic or clay—thick blobby silhouettes with uniform matte shading and no veining or softness.
  - The **stove** looks cheap: chunky grey rubber-like rings for burners and a flat, featureless dark patch for the oven door.
  - The **footprints** in Pair 3 look like harsh 2D white stickers with dark outlines, breaking the soft 3D handmade illusion.
  - The **fountain** edges and flat teal water read slightly like painted foam/cardstock rather than stone and water.
- **Pair 4 wide shot:**
  - The **foreground dark wood table** has a stretched, slightly blurry procedural grain that feels flat next to the detailed dollhouse.
  - The **roof tiles** have nice color variation, but uniform matte roughness makes them read more like painted cardboard than terracotta clay (acceptable for a toy dollhouse, but a touch more edge/glaze variation would elevate them).
