# Attack: dolls-pass5-sami

Outside judge: Gemini through agy, told only the lines under "Told". One run.

## Told
A handmade bisque doll for a dollhouse game on phones, modelled in code. The one picture shows the same doll twice. TOP ROW: the owner's own design sheet, front and side; it is the target and is not to be judged. BOTTOM ROW: the doll as modelled today, front and side, at the same scale, lit by a plain lamp on an empty ground. Attack only the bottom row, and only where it differs from the top row: outline and proportions from both sides, hair, face (eyes, brows, nose, mouth, chin, cheeks), ears, clothes and their folds, stitching, embroidery and lace, hands, legs, shoes, colours, materials. For each difference say where it is, how far off it is (roughly, as a share of the head's width) and which way to correct it. There are no buttons, words or screens in the picture, so skip those questions.

## Pictures
1. atk-sami.png (bc631a456c87)

## The attack
### 1. Verdict
Cut it: the bottom-row code model replaces a tactile, handcrafted bisque doll with a stiff, matte-plastic knockoff ruined by a lopsided wig, uncanny mannequin hands, rigid stovepipe overalls, and loaf-shaped clay shoes.

### 2. Worst Issues (Worst First)
1. **1.png (bottom-front, hair):** Giant bare forehead notch on viewer's right (~0.20 HW too high) and heavy swoop on viewer's left; lower right hairline ~0.18 HW, break left lump into feathered strands, darken/desaturate reddish brown.
2. **1.png (bottom-side, hair):** Crown/back hair puffs out ~0.12 HW too bulky and hangs ~0.10 HW too low on the nape, with a ~0.10 HW forward-jutting front bang; trim back/nape volume and pull fringe flush to forehead.
3. **1.png (bottom-front & side, hands):** Elongated, thin, stiffly splayed mannequin fingers (~0.05 HW too long); shorten fingers ~0.05 HW, thicken into chubby toddler digits, and curl inward softly.
4. **1.png (bottom-front & side, overalls thighs):** Rigid horizontal seam/crease cuts across upper thighs and crotch like a hinged action figure; remove horizontal split and sculpt soft diagonal cloth folds.
5. **1.png (bottom-front & side, overalls silhouette):** Boxy stovepipe legs (~0.10 HW too wide front, ~0.08 HW too thick at shins side) with flat waist/seat; taper legs ~0.06 HW toward cuffs and round hip/seat profile.
6. **1.png (bottom-side, overall strap):** Back strap pulls away from shirt back, leaving a ~0.04 HW dark air gap; conform strap tightly to shoulder and back torso.
7. **1.png (bottom-front & side, shoes):** Crude clay loaves pointing dead-straight ahead with zero laces, eyelets, tongue, or heel welt, plus scratchy side noise; widen/round toe ~0.04 HW, angle feet outward ~10°, sculpt laces/welt/heel.
8. **1.png (bottom-front, mouth):** Pinched, pursed pout (~0.06 HW too narrow) with dark center crease; widen ~0.06 HW into a soft neutral smile with gentle corner dimples.
9. **1.png (bottom-front, brows):** Brows nearly invisible—viewer's left buried under hair, viewer's right a faint pale smudge; add distinct warm-brown arched brows ~0.03 HW above rims.
10. **1.png (bottom-front & side, eyes):** Eyes sit ~0.04 HW too low with weak eyelid creases and duller speculars; raise ~0.04 HW, deepen upper lid fold, brighten cornea catchlights.
11. **1.png (bottom-front & side, materials):** Skin, linen, denim, and leather all share one chalky matte-plastic roughness; add satin bisque sheen, coarse linen weave, slubby indigo twill, and semi-gloss leather.
12. **1.png (bottom-front & side, sleeves):** Smooth rigid tubes with zero creases and stiff torus cuffs; add soft radial shoulder/elbow wrinkles and puff cuffs ~0.03 HW with organic folds.
13. **1.png (bottom-front & side, cuffs):** Trouser cuffs are razor-sharp geometric cylinders (~0.05 HW too wide/boxy); narrow ~0.05 HW and soften edges into folded cloth.
14. **1.png (bottom-front, chest pocket & embroidery):** Puffy rubber-like patch with bright raised white dashes; flatten pocket ~0.02 HW into bib and recess thin stitched thread lines.
15. **1.png (bottom-front, stitching):** Waistband, pocket arcs, and fly use bright dashed vector-like ticks on flat powdery blue; tone down stitch contrast, deepen indigo, add subtle denim fade.
16. **1.png (bottom-front, shirt collar/placket):** Rigid cylindrical collar with a harsh dark slit and tiny dot button; soften collar edge and sculpt a proper stitched placket/button ~0.08 HW below collar.
17. **1.png (bottom-front & side, glasses):** Rims too thick/greenish-gold and ~0.03 HW too low; side temple wire cuts flatly into hair without hooking ear; thin rims, darken brass, raise ~0.03 HW, curve temple behind ear.
18. **1.png (bottom-front & side, nose):** Too pinched front (~0.03 HW narrower) and shallow side (~0.04 HW flatter); widen nostrils slightly and project button tip forward ~0.04 HW.
19. **1.png (bottom-front & side, ears):** Stick out ~0.03 HW too wide with doughy, simplified inner folds; tuck ~0.03 HW inward and sharpen helix/tragus sculpting.
20. **1.png (bottom-front & side, straps & buttons):** Straps ~0.03 HW too narrow and buttons are flat brown discs; widen straps ~0.03 HW with topstitching and sculpt 4-hole wooden buttons.
21. **1.png (bottom-side, socks):** Corrugated jagged cylinder above shoe; replace with fine ribbed knit sock texture.
22. **1.png (bottom-front & side, cheek blush):** Harsh coral oval sitting too low/far back in side view; soften and shift ~0.04 HW higher/forward onto cheekbones.

*Face audit (2 views present):* Both bottom-front and bottom-side read as **uncanny plastic-doll / robotic** rather than handcrafted bisque—decided by the pinched pout, missing brows, low-set dull eyes, and bald-notch wig.

### 3. Logic
- The back overall strap floats off the shirt under tension that would pull it tight against the spine.
- Heavy denim overalls and linen sleeves hang with zero gravity creases, as if cast in rigid resin.
- Feet stand strictly parallel at 0° toe-out, an unnatural mechanical stance.

### 4. Mechanics and Drawing Faults
- **Floating strap:** Bottom-side overall strap detaches from the back torso with visible background gap.
- **Mesh/UV seam fault:** A sharp horizontal crease/band bisects the upper thighs across both views like a misaligned procedural join.
- **Texture artifact:** Bottom-side shoe displays vertical/horizontal normal-map scratching along the quarter panel.
- **Frozen posture:** Arms hang vertically like rigid pegs with splayed fingers instead of a natural relaxed curve.

### 5. Consistency
- **Hair (bottom-front vs. bottom-side):** Front shows a deep exposed right-side forehead gap; side shows a thick forward-curling bang overhanging the forehead with no matching recession.
- **Straps (bottom-front vs. bottom-side):** Front straps lie flush; side back-strap floats free of the shirt.
- **Shoes (bottom-front vs. bottom-side):** Front shows narrow squared blocks; side shows a long flat-bottomed loaf with scratch artifacts.

### 6. Visuals Score & Verdict
- **Score:** 4.5 / 10 (far below the 7/10 paid threshold).
- **1.png (bottom row):** **APP** — reads as a procedural avatar builder preview, not a premium handmade dollhouse game.

### 7. Three Changes to Lift It Most Today
1. **Resculpt hair and face proportions:** Lower the right-side hairline ~0.18 HW, trim back/nape hair ~0.12 HW, raise eyes/glasses ~0.03–0.04 HW, widen mouth ~0.06 HW, and paint distinct arched brows.
2. **Rebuild silhouette, hands, and shoes:** Shorten/curl fingers ~0.05 HW into chubby toddler hands; remove the thigh horizontal seam, taper overall legs ~0.06 HW, snap the floating back strap to the torso, and replace shoe loaves with rounded, toe-out laced oxfords.
3. **Separate PBR materials and cloth folds:** Add normal/roughness maps distinguishing satin bisque, coarse oatmeal linen, slubby indigo denim, and semi-gloss leather, plus sculpted creases on sleeves, cuffs, and knees.

## What we did
Answered 2026-12-27, against our own measures (outline laid under the sheet) and the code. The next passes follow this list.
- Fixed in passes 4 and 5: the shoes (round toe, seams that lie on the leather, laces, welt, heel); the hands had just been rebuilt and are looked at again in pass 11.
- Taken, each with its pass: hair bulk, bald notch, fringe (6); band across the thighs, trouser width, floating back strap, boxy turn-ups (7); eyes, mouth, brows, nose (8, 9); pocket and stitches (21, 22); shirt and sleeves (17, 23); spectacles (27); materials (15, 28).
- Wrong: "zero laces, eyelets or welt" (they are there, too faint to see: widened); "app or game" does not fit a doll on an empty ground.
- Accepted: he stands straight with his arms down, as he does on the sheet; the game moves him.
