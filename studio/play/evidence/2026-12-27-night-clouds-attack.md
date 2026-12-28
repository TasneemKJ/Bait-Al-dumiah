# Attack: night-clouds

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is before, right is after: the whole-house view of a handmade-looking 3D doll house game on a phone, at night. New on the right: clouds like carded wool with real depth, lit from the moon's side, drifting slowly behind the house. The thin haze in the sky was there before. The coloured specks beside the moon are known and were there before. Judge only the clouds.

## Pictures
1. 2026-12-27-night-clouds.jpg (152095b2085d)

## The attack
1. **Verdict**
Cut them: these blurry, flat-bottomed, cold-grey smoke blobs clash with the handmade dollhouse, contradict the warm moon's light, and clutter the screen edges instead of sitting behind the house.

2. **Worst Issues (`1.jpg`, right panel — clouds only; dollhouse figures excluded per scope)**
- `1.jpg` right, all clouds: Read as blurry low-res volumetric smoke or smudged airbrush cotton, not carded wool—zero fibrous strands, wispy fringe, or tactile craft texture.
- `1.jpg` right, main right-center cluster: Chalky cool blue-white highlights ignore the warm cream-yellow moon, breaking color-temperature unity.
- `1.jpg` right, main right-center cluster: Top-edge brightness rivals the crescent moon itself, wrecking night-sky focal hierarchy.
- `1.jpg` right, main right-center cluster: The farther-right puff is brighter than the left puff closer to the moon, inverting directional light falloff.
- `1.jpg` right, main right-center cluster: Both puffs end in an artificial, ruler-flat horizontal bottom edge like pasted 2D cumulus clipart.
- `1.jpg` right, entire sky: Not a single cloud passes behind the roof or chimney, so "behind the house" depth is unproven and reads as flat upper-sky wallpaper.
- `1.jpg` right, left edge under moon: A pointed wedge puff crowds directly beneath the moon's lower horn, muddying its silhouette like stray steam.
- `1.jpg` right, mid-right (beside book icon): A dark, flat cloudlet sits directly above the bright main cluster with almost no moonlight rim, contradicting the cloud below it.
- `1.jpg` right, top-left behind UI card: A stray cloud sliver pokes out from behind the card's upper-left border like a stray artifact.
- `1.jpg` right, bottom-right of UI card: Bright cloud lobes collide behind the dark card's lower-right corner, creating a messy edge tangent.
- `1.jpg` right, all clouds: Heavy Gaussian-like softness clashes with the crisp roof tiles, wooden trim, and sharp UI, making the clouds look upscaled and cheap.
- `1.jpg` right, right margin: Three clouds stack vertically along the right edge while the center sky above the roof gable sits dead empty, unbalancing the frame.
- `1.jpg` right, main right-center cluster: Muddy purple-grey core creases read like dirty storm cotton rather than light, airy wool.
- `1.jpg` right, left puff under moon: Its smeared, curved tail reads as painted smoke, not the bulbous puffs on the right.

3. **LOGIC**
- **Light color vs. source:** A warm cream-yellow crescent moon cannot cast cold, chalky lavender-white highlights onto clouds.
- **Light falloff & direction:** The right-most lobe is brighter than the lobe nearer the moon, and the mid-right cloudlet at the same distance catches almost no light at all.
- **Light against the hour:** Under a thin crescent moon at night, clouds cannot glow with broad daytime-bright tops matching the moon's luminance; only a faint, narrow moon-facing rim would catch light.
- **Material vs. world:** A miniature craft dollhouse demands physical fiber/felt cues (loose carded-wool strands, soft translucency), not blurred CGI weather shaders.

4. **MECHANICS AND DRAWING FAULTS**
- **Flat-bottom clipping:** The main right-center cluster and top-right cloud terminate in level horizontal shelves, looking like clipped shader bounds or flat-bottomed sprites.
- **Depth/occlusion failure:** Every cloud floats strictly above the roofline; without house/chimney occlusion, parallax depth fails to register.
- **UI collision:** Clouds intersect the quest card's top-left and bottom-right borders, muddying UI separation.
- **Resolution mismatch:** Soft, out-of-focus cloud edges sit directly against crisp foreground geometry and typography, reading as low-resolution assets.

5. **CONSISTENCY**
- **`1.jpg` left vs. right:** Left preserves clean dark negative space that frames the moon and dollhouse; right breaks that balance with bright, edge-hugging blobs.
- **`1.jpg` right (shape language):** The tapered, smeared wedge under the moon does not match the bulbous, flat-bottomed cumulus mounds on the right.
- **`1.jpg` right (lighting response):** The dark mid-right cloudlet beside the book icon and the bright main cluster directly below it sit at the same distance from the moon yet react to completely different light intensities.

6. **Visuals out of 10 (7 = people pay) & GAME/APP**
- `1.jpg` left (before): **GAME** (baseline excluded from cloud score).
- `1.jpg` right (after, clouds only): **4/10** — still reads **GAME** overall with text covered, but the blurry CGI clouds cheapen the handmade illusion below a pay-worthy bar.

7. **Three Changes to Build Today**
1. **Swap blurry smoke blobs for crisp carded-wool craft textures:** Author layered, irregular wool-tuft cards/meshes with high-resolution wispy fiber edges and subtle fleece bump/translucency, eliminating all flat horizontal bottoms and Gaussian blur so sharpness matches the dollhouse.
2. **Enforce night-accurate warm rim lighting:** Drop cloud base values into deep midnight indigo-slate (close to sky value so clouds never rival the moon), then light strictly the moon-facing (left/upper-left) rims with a narrow warm cream tint (`#E6DCBF` at ~25–35% opacity) that dims monotonically with distance from the moon.
3. **Recompose behind the house and clear the moon/UI:** Lower the main cloud lane so a broad, low-contrast wool cloud drifts visibly *behind* the roof gable and chimney for real parallax depth, keep a clean halo around the crescent moon and quest card corners, and distribute clouds across the sky instead of stacking them on the right edge.

## What we did
Second version, the same day (picture 2026-12-27-roof-posts-clouds.jpg):
- Blurry, no fibres, low resolution: fixed. Fibres pull and fray the wool's edge at the screen's own sharpness.
- Colder than the moon, as bright as the moon: fixed. The wool is a third darker, and its moon side has the moon's warm tint.
- Ruler-flat bottoms, clipped shelves: fixed. The base now rises and falls with the noise.
- Nothing passes behind the house: fixed. A broad bank stands behind the ridge and the chimney.
- Wedge under the moon: fixed, that cloud is gone. Clouds will still drift past the moon; it stands in front of them.
- Muddy creases: softened by the lower contrast.
- Brighter cloud farther from the moon, darker cloudlet beside a bright one: accepted. The dark ones are the far layer, on purpose.
- Stacked at the right edge, empty middle: fixed by the bank behind the roof; the layout changes as they drift.
- Slivers beside the card: accepted, the card lies over the sky and the clouds move.
- "Cut them": no, the owner asked for volumetric clouds.
