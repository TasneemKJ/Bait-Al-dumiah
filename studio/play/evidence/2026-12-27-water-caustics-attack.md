# Attack: water-caustics

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A handmade miniature dollhouse in real-time 3D, a cosy mystery game for phone and tablet. The change to judge is only the water of the small eight-sided courtyard basin in front of the kitchen: the lamp's light now bends in the water and draws a moving net on the basin's floor and far wall. One lamp stands front left, 45 degrees up; at night it is pale moonlight. 1.png: the kitchen on a tablet by day. 2.png: the basin enlarged, four moments 0.9 seconds apart, by day. 3.png: the same at night, four moments 0.9 seconds apart. 4.png: the whole house at night on a phone. The slow brass-coloured ring on the water, the rooms, the dolls and the words are older and not part of the change.

## Pictures
1. a1.png (75f23cc4ac3b)
2. a2.png (8eac02bfab97)
3. a3.png (1add5ee6aade)
4. a4.png (23a7e0f56ef8)

## The attack
### 1. Verdict
Cut it: the new caustic net reads as muddy 2D fog smeared across a flat puddle, breaks the 45° front-left lighting geometry, and disappears completely at real phone and tablet play distances.

### 2. Worst Issues
1. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png), basin water: caustics read as blurry, milky grey-white smudges on a flat plane, not crisp refracted light filaments.
2. [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), directly below spout: a razor-straight vertical cream line cuts down the water in all four frames like a seam or mirror glitch.
3. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), left basin floor: bright caustic blotches sit inside the shadowed front-left corner where a 45° front-left light is blocked by the rim.
4. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), far inner walls: no moving net climbs the far wall; the back-left inner wall is dead matte grey and the back-right shows only a faint edge band.
5. [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png), courtyard basin: at phone scale the entire water change is 100% invisible grey noise.
6. [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png), courtyard basin: at tablet scale the caustic net is unreadable; the basin looks like a flat cloudy puddle.
7. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), back-right water corner: a static dark-and-tan rectangular smudge/clipping artifact sits inside the water across all four frames.
8. [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), water tint: night caustics are dull muddy grey instead of pale cool moonlight.
9. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), spout base: the brass cylinder hits the water with a hard dark cut, zero meniscus, zero submerged refraction, and no cast shadow.
10. [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), frames 3–4 (bottom row): caustic smears barely move over 0.9 seconds, reading as nearly frozen.
11. [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) & [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), inner octagon rim: heavy jagged staircase aliasing along the stone bevels and waterline.
12. [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png), left basin exterior: zero warm amber spill from the lit street lantern standing right beside it in [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png).
13. [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png), upper-left moon: ugly stippled/noisy pink-grey dithering fills the dark disc of the crescent.
14. [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png), bottom-right zoom pill: translucent `+`/`-` icons disappear against the pale floor tiles.
15. [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png), bottom-left keys: thin gold key icons have poor contrast over brown wood and cramped tap spacing.
16. [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png), right exterior stairs: steps climb to a blank upper wall with no visible door or landing.
17. **Faces (only 3 characters exist across all four pictures, not 10):** Lina ([1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png), [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png)), boy in sewing room ([1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png), [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png)), and girl in bedroom ([4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png)) all read as stiff toy dolls, decided by oversized spherical heads, tiny dot eyes, minimal noses/mouths, and rigid A-pose arms.

### 3. LOGIC
- A 45° front-left light must cast the front-left rim's shadow across the left floor and focus refracted caustics onto the back-right floor and far inner wall; [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) and [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png) light the shadowed left side instead.
- The solid brass spout casts no shadow onto the submerged basin floor, while bright caustics glow directly around its shadowed back-right base.
- No water flows from the spout and the surface is mirror-flat, yet animated caustics imply active surface waves.
- At night ([3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png)), the basin ignores both the glowing yellow lantern immediately to its left and the brightly lit open kitchen directly behind it ([4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png)).

### 4. MECHANICS AND DRAWING FAULTS
- Caustic projection is painted onto the flat water surface rather than onto submerged floor/wall geometry, destroying water depth.
- Static vertical specular/seam artifact under the spout across all four frames of [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png).
- Static dark-and-tan artifact lodged at the back-right waterline in every frame of [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) and [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png).
- Near-frozen caustic motion between frames 3 and 4 of [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png).
- Aliased, stair-stepped polygon edges on the octagonal inner rim in [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) and [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png).
- Spout-to-water intersection lacks meniscus and refraction offset.
- Low-contrast `+`/`-` zoom controls and tiny bottom-left keys in [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) risk missed taps.

### 5. CONSISTENCY
- **[2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png) vs [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png):** harsh vertical cream line under spout in [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png) vs faint blur in [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png); [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png) is framed wider, exposing flanking stepping stones and front tiles absent in [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png).
- **[1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) vs [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png):** water reads clean mint-green in [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) vs muddy olive-grey in [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png).
- **[3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png) vs [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png):** glowing left lantern and lit kitchen in [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png) vanish from [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png)'s lighting.
- **[1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) vs [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png):** sewing-room wall shows a leaf + 2 spools in [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) vs 5 spools in [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png); kitchen counter shows a canister + cookie tray in [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) vs a green record player in [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png); Lina's name pill, second key, "House" label, and `+`/`-` zoom controls appear in [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) but not [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png).

### 6. Visual Score & Verdict
- **Visuals:** **5/10** (water change alone: **3/10**; not pay-worthy).
- [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png): **APP**
- [2.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/2.png): **APP**
- [3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png): **APP**
- [4.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/4.png): **GAME**

### 7. Three Changes to Build Today
1. **True 3D projected caustics with shadow masking:** Evaluate dual-layer sharp Voronoi caustics (`pow(1.0 - edgeDist, 6.0)`) in world space projected along the 45° front-left light ray onto the actual submerged basin floor **and** far-right/back inner wall meshes, multiplied by the rim and central-spout shadow map so caustics never appear in the shadowed front-left corner or behind the spout.
2. **Clear water depth, night moonlight tint, and artifact removal:** Replace the milky surface blend with transparent tinted water + Fresnel grazing reflection and subtle normal ripples; remove the static vertical seam/reflection line under the spout ([3.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/3.png)) and the back-right corner clip; tint night caustics cool pale silver-blue (`#B8D4FF`) and add a soft warm amber point-light falloff on the left rim from the adjacent lantern.
3. **Readability at play distance and continuous motion:** Increase caustic cell scale and peak specular contrast (~1.6×) with gentle chromatic fringe so shimmer reads at [1.png](file:///private/var/folders/jq/ssj7npls38xgtmzm4h5b1vx80000gr/T/attack-LqezTq/1.png) tablet distance; drive both Voronoi layers at non-cancelling counter-drifting velocities so frames never stall over 0.9s; add a thin bright meniscus ring around the spout base and enable MSAA/bevel smoothing on the inner rim.

## What we did
The pictures attacked were the first, soft version. Charges on the water, in their numbers:
- 1, 6 (milky smudges): right. Fixed: thinner lines; blind, crisp against soft, both orders: 6 and 5.5 against 3 and 3.5.
- 2, 7 (cream line under the spout, tan patch at the back right): older, the mirror of the spout and of a stepping stone (planar reflection, same day). Not touched.
- 3 (light in the rim's shade): wrong. The rim stands .044 over the water, so its shade is .044 wide; a second trace agrees to 0.0000.
- 4 (no net on the far wall): partly right. It is there under the water, at the share a wall turned from the lamp gets (.44 to .63). Clearer since the lines are thin.
- 5 (nothing at phone size in the whole house at night): accepted. The water is some 40 points wide there.
- 8 (night grey, not moonlight): fixed with the thinner, paler lines.
- 9 (no meniscus, no shade of the spout): the shade was a quarter too small, fixed; meniscus not asked for.
- 10 (nearly still over 0.9 s): accepted. A cell takes 4 to 6 seconds; the house is calm.
- 11 (steps on the rim's edge): older, in the enlargement only.
- 12 (no lantern light): older; the lantern throws little light of its own.
- 13 to 17: not part of this change.
- "Voronoi, colour fringe, 1.6 times the contrast": not taken. A true red to blue split here is under 1 mm; a drawn cell pattern is the cheap look.
