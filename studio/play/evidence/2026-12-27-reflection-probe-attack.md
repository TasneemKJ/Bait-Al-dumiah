# Attack: reflection-probe

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
Left is before, right is after, the same kitchen of a 3D doll house on a phone, two crops by day, then two by night. New on the right: polished things (brass kettle lid, tap, tin, cups, sink, waxed table) reflect the room they stand in and a tall window outside the open front. Nothing else was changed. Judge only the reflections.

## Pictures
1. 2026-12-27-reflection-probe.jpg (e10d88cdb779)

## The attack
### 1. Verdict
Cut this reflection pass: at phone scale it is invisible on half the props, turns the waxed table into a chalky, unoccluded grey smear, and leaks a bright daytime window into the night scene.

### 2. Worst Issues (Worst First)
1. **1.jpg, Row 4 Right (Night close-up), waxed tabletop:** A bright whitish-grey sheen washes across the left half of the wood at night, exposing an un-dimmed daytime window reflection.
2. **1.jpg, Row 3 Right (Night wide), brass kettle lid:** The brass band gleams almost as brightly at night as in Row 1 Right (day), glowing with no light source to justify it.
3. **1.jpg, Row 2 Right (Day close-up), waxed tabletop:** The reflection reads as a hazy, dusty whitish smear across the wood grain rather than polished wax, washing out the warm brown albedo.
4. **1.jpg, Row 2 Right (Day close-up), tabletop under mugs & saucers:** Zero local contact reflections of the beige mug, green mug, or saucers appear on the "waxed" wood; only a flat environment glare sits around them.
5. **1.jpg, Row 4 Right (Night close-up), tabletop near doll:** The doll stands directly beside the table's right edge, yet neither the tabletop nor the green mug reflects her silhouette or dress.
6. **1.jpg, Row 1 Right & Row 3 Right, sink (far top-left):** The sink is mostly cropped and shows no legible reflection at all; the feature completely fails to register there.
7. **1.jpg, Row 1 Right & Row 3 Right, tap (far top-left):** Only a microscopic brightness bump on a thin silhouette—indistinguishable from a minor material tint change on a phone screen.
8. **1.jpg, Row 1 Right & Row 3 Right, green tea tin:** The body reflection is a barely perceptible vertical haze; it does not read as reflecting the room.
9. **1.jpg, Row 2 Right & Row 4 Right, beige & green mugs:** The "room + tall window" reflection collapses into a generic, low-contrast pale specular blob on the front-left curve—indistinguishable from basic Blinn-Phong shading.
10. **1.jpg, Row 3 Right (Night wide), tin lid & pastry tray rim:** Both gold rims retain warm, bright specular bands at night that contradict the dim, cool-shadowed kitchen.
11. **1.jpg, Row 1 Right (Day wide), mugs on table:** At actual gameplay distance, the before and after mugs look virtually identical; the reflection budget is wasted.
12. **1.jpg, Row 2 Right (Day close-up), front-left table bevel:** The bright pale sheen rides along the wood edge without respecting surface micro-roughness, making the table look like cheap laminated plastic.
13. **1.jpg, Row 1 Right (Day wide), kettle body:** While the brass lid band pops brighter, the curved kettle body shows almost no readable room reflection.
14. **People check:** Only one doll appears (Rows 1, 3, 4; no ten human faces). Judging strictly by the reflection pass, she casts no reflection onto any nearby polished surface (table or mugs), detaching her from the updated materials.

### 3. LOGIC
- **Daylight at night:** The "tall window outside the open front" still throws a pale, bright glare onto the tabletop (Rows 3–4 Right) and hot gold speculars onto the kettle lid, tin lid, and tray rim (Row 3 Right) during the night pass. At night, an exterior window should reflect dark sky/room interior, not a bright white rectangle.
- **Unoccluded sky/window bounce:** The tabletop reflects the bright window uniformly across its surface as if the mugs, saucers, placemat, chairs, and doll are not blocking the light path.
- **Room reflection without room:** The prompt claims these surfaces reflect the room they stand in, yet no room colors (sage cabinets, warm cream walls, stove, or doll) are legible in any reflection—only a generic pale window glare and heightened brass brightness.

### 4. MECHANICS AND DRAWING FAULTS
- **Missing local/screen-space occlusion:** Environment reflections on the table ignore foreground geometry (mugs, plate, doll), creating a pasted-on, floating sheen.
- **Excessive roughness blur:** The reflection cubemap/probe is blurred so heavily on the ceramic mugs and painted tin that the tall window and room lose all recognizable shape, degrading into a milky highlight.
- **Specular-albedo washout:** Adding the broad pale reflection on top of the wooden table lifts the dark wood values into muddy grey-beige (Row 2 Right, Row 4 Right), reducing material readability.

### 5. CONSISTENCY
- **Day vs. Night reflection intensity (Rows 1–2 Right vs. Rows 3–4 Right):** The room lighting drops significantly from Day to Night, yet the tabletop window glare and brass highlights on the kettle lid and tin lid barely scale down, breaking time-of-day continuity.
- **Wide vs. Close readability (Row 1 Right vs. Row 2 Right):** The mug reflections are invisible at wide gameplay distance and only faintly visible in the close-up, while the kettle lid highlight reads sharply at wide distance—creating uneven material polish across the kitchen.

### 6. Visuals Score & Classification
- **Score:** **4.5 / 10** (for the reflection pass; below the 7/10 paid bar because it degrades the wood and breaks night lighting while barely registering on half the targets).
- **1.jpg:** **GAME** (reads as a stylized 3D dollhouse game, though the washed-out table sheen drags it toward cheap prototype lighting).

### 7. Three Changes to Build Today
1. **Separate Day and Night reflection probes (and dim night exterior window to near-black):** Bake or swap a dedicated night cubemap where the open-front tall window is dark blue-black and interior reflections are attenuated by 70–80%, eliminating the daytime glare on the Row 3–4 tabletop, kettle lid, and tin.
2. **Add roughness/specular masking + ambient-occlusion darkening to the waxed table:** Multiply the reflection term by a wood-grain roughness map and contact AO around the mugs, saucers, and placemat, and lower the table's dielectric F0/reflection intensity by ~50% so the wood stays rich brown with crisp, grounded sheen instead of a chalky grey wash.
3. **Sharpen Fresnel window reflections on ceramic/metal curves:** Reduce roughness on the ceramic glaze (mugs, sink) and painted tin clearcoat (e.g., roughness 0.08–0.15) with Fresnel falloff so the tall window reads as a crisp, unmistakable curved highlight at phone scale, and keep the brass kettle/tap metallic highlights tied strictly to the active time-of-day light rig.

## What we did
1. Whitish sheen on the table by night: fixed in part. No outside window is in the night picture; it is the room's own window behind the table. Wax now keeps 40 percent of the glint.
2, 10. Brass bright by night: wrong. The brass did not change at night (within 1 level on the kettle's band); it was that bright before, from the room lamp.
3, 12. Table hazy, like laminate: fixed. The wax's glint is down to 40 percent.
4, 5, 14. No cups or doll mirrored in the table: accepted. One picture per room is taken without the dolls and without a thing's near neighbours; that is a planar reflection, another effect.
6, 7. Sink and tap barely shown: wrong for the game, true for the crop. They change plainly at full size.
8, 9, 13. Tin, cups and kettle body too blurred: fixed in part. The glazes read the window sharper (level 0.8 instead of 1.35). The kettle's body is matt on purpose.
11. Cups look the same at play distance: accepted, they are 25 points wide there; the brass, the sink and the bed knobs carry it.
Logic, no room colours seen: accepted. The picture is held between 40 and 250 percent of the studio light so no prop changes its colour.
Changes asked for: 1 was already so (two pictures, day and night); 2 done for the strength, no new map; 3 done in part, a mirror-sharp glaze would leave the game's handmade look.
