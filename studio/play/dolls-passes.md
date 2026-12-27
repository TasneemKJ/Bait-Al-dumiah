# The three dolls, matched to the owner's three sheets: 40 passes

Owner, 27 December 2026: "Match these dolls /better", with a turnaround sheet each of Sami, Lina and Noor; then "Iterate 40 times".
The feeling: a player who has seen the sheets says "that is her" from any side.

## /better, once for the whole job
1. What a professional would do unasked: match the outline from four sides before any detail; one picture proves nothing.
2. Rawest material: the sheets themselves, measured in pixels; not a description of them.
3. Method: `scripts/dolls/build_dolls.py`, the same four views at the same scale laid under each sheet; colours by measured cloth.
4. Who else says so: the outline overlap (a number), and Gemini with one large doll at a time, never told which is wished for.

## Design ideas
- The outline is recognised first, the hair second, the face third, cloth fourth: the passes go in that order.
- The sheet decides. Where two of its views disagree, the front view wins.
- Nothing is added that is not on a sheet (A9).
- The light copy in the game is the doll; the full one is only its source. A detail that dies in the copy does not count.

## Measure
Overlap: shared area over joint area, sheet against ours, mean of four views (1.000 = the same). Hard numbers to hold: tests 0 fail,
three dolls < 175,000 triangles, house < 400,000, folder < 7,000 KB.

| Pass | Theme | What changed | Overlap Sami / Lina / Noor / all |
|---|---|---|---|
| 0 | the dolls before the sheets | | .840 / .843 / .836 / .839 |
| 1 | the cut | new clothes, bare arms and legs, lace, dungarees, shoes, hair, ears, spectacles; joints moved in the game | .898 / .905 / .907 / .904 |
| 2 | the side view | heads 2 cm forward, skirts deeper, rounder backs, fuller calves, heels further back; the cup and the sleeping hand follow the head | .900 / .911 / .908 / .906 |
| 3 | Sami's hair | recut on new guides: a full round back that closes behind the ears, sides that stop over them, a fringe to the brow, thicker pointed locks with lighter ones among them; ears larger and turned outwards | .901 / .911 / .908 / .907 |
| 4 | arms and hands | arms hang nearer the body, Sami's forearm longer and rounder, sleeves without gaps at the elbow; new hands under one soft skin: a wrist crease, round back, four tapered fingers curling in, a thumb that stands off | .913 / .912 / .906 / .910 |
| 5 | shoes and socks | round high toes, a vamp and a heel piece sewn on the leather, a wide strap with its buckle and end, laces, a heel step, worn leather without streaks, finer darker socks (in one commit with pass 4); first attack by Gemini, 3 dolls, 4 to 4.5 of 10 | .914 / .915 / .909 / .913 |
| 6 | hair laid in strands | the fur edge is gone: fewer and shorter tufts, strands with light and dark bands (contrast .047 to .061, sheet .070), Sami's fringe off his glasses and his bare notch narrower, Lina's stray hooks removed, larger ears turned outwards | .914 / .916 / .907 / .913 |
| 7 | the faces: nose, brows, lips, glass | the nose is a small soft ball without the grey shelf under it, brows fuller at the nose, a fuller lower lip, glass almost black with a warm foot, skin a step less orange (forehead Lina d9b4a1 to sheet cfaf9a, Noor d9b4a0 to d6b5a0) | .914 / .916 / .907 / .913 |
| 8 | the noses | the owner: 'Fix the noses make them match the pictures'. Sculpted anew from the three sheets, front and side: a round button that stands out and turns up a little, cut in under the ball, round wings, small warm nostrils, a dip between the eyes, the upper lip set back; Sami's a seventh larger, as drawn | .914 / .916 / .908 / .913 |
| 9 | The face under the hair, three noses | Lina's and Noor's faces raised to the sheet; the nose rounder, higher, further out, each doll her own; Sami's spectacles seated behind the tip | .914 / .911 / .908 / .911 |
| 10 | the mouths | measured on the sheets, each doll their own: a taller, softer upper lip, the lower lip coming up out of the dark without a bright rim, the line dark past the lips and level at its ends (it ran 27 px, now 34; sheets 37 to 40), Sami's and Noor's 2 px lower, Sami's a seventh wider | .914 / .911 / .908 / .911 |
| 11 | the eyes | each doll their own opening and iris, measured on the sheets (Lina's opening 7 in 100 smaller, Noor's 5, Sami's as it was; iris 24 px across, now 22 to 23, sheets 21 to 23), grey-brown glass with the pupil showing in it, light whites on both sides, a soft window for the highlight, a pale lid fold and a finer line in place of a black one | .914 / .911 / .908 / .911 |
| 12 | brows, lashes, Sami's glasses | Sami's eyes 3 px higher where the sheet has them, his brows out from behind the rims and above them, the rims a twentieth smaller, a fifth thinner and level with the eyes; all brows fuller, rosier, in single hairs, Noor's higher; lashes shorter and brown | .914 / .911 / .908 / .911 |
| 13 | ears and skin | the ears have a rolled edge, a second fold, a deep hollow open to the face and a plain lobe; the skin went from pink to the sheet's cream (within 7 levels between the brows), less shade over the lids, the rose with a softer edge | .913 / .911 / .908 / .911 |
| 14 | Sami's haircut | rebuilt on the sheet's points: the bare triangle starts lower, the fringe is swept over the brow, the side falls to a point before the ear with a sideburn, neighbouring hairs close into about twenty pointed locks a side, the back tousled | .913 / .911 / .908 / .911 |
| 15 | hair colour and loose hairs | crowns were 60 in 100 as bright as the sheets: the top is now worn lighter (Sami 85 against 84, Noor 149 against 131, Lina 100 against 132), less red in Sami's and Noor's hair, 150 loose hairs arching over each head | .913 / .911 / .908 / .911 |
| 16 | linen | the weave no longer repeats as a square grid: threads as coarse as the sheet's, each crossing dyed a little unlike the next, broken streaks both ways, soft worn patches over the whole cloth | .913 / .911 / .908 / .911 |
| 17 | skirt folds | even curtain waves replaced by short crisp gathers at the seam and about 28 creases of different lengths, steep on one side, shaded in the cloth's own colour | .913 / .911 / .908 / .911 |
| 18 | embroidery | Noor's flowers are sewn in crosses, six knots to a petal, olive leaves and dotted stems, her chest twigs where the sheet has them; Lina's petals are flat threads with a pale inner half, her leaves sage; shade on both dresses deepens the cloth's own colour | .913 / .911 / .908 / .911 |
| 19 | sleeves | each sleeve is one bent surface: no seam or ball at the elbow, cloth rucks up in the crook, gathers at the cuff; chain-stitched strips on both bodices; the dark patches that showed on every bent elbow in the game are gone (dolls-pass-19-elbows.jpg); light copies 3,300 triangles smaller | .913 / .911 / .908 / .911 |
| 20 | dungarees | seat and legs are one cloth that parts in a groove: the line across both legs and the dark hollow between them are gone; creases fan out from the crotch and sag above the turn-ups, a dark side seam, deeper gathers behind, turn-ups cut crisp | .912 / .911 / .908 / .910 |
| 21 | bib, straps, buttons, shirt | straps lie on the shoulder and pass behind the bib, cut to a point and buttoned over the waistband behind; dark four-hole buttons with their loops; flat pocket, star tone on tone; stitching finer and closer; open neck with a button and a stitched placket | .912 / .911 / .908 / .910 |
| 22 | the shape of the heads | hair measured row by row on the sheets: rounder behind, tucked in at the nape (it was up to 38 px short there); plaits gathered behind the ear, buns lower and closer; nothing over the ears | .914 / .918 / .914 / .915 |
| 23 | Sami's cut, and the browns | short layered locks from the crown down, each over the tips of the row below, instead of long combed ones; the hair closes in behind the ears; ragged nape and fringe; all three hair dyes solved through the picture's tone curve so they land on the sheets' browns (they were up to a fifth too red) | .907 / .918 / .914 / .913 |
| 24 | Lina's hair | the hairline swells and draws back, with wisps on the skin; it runs over the top of the ear and closes behind it; woollier strands with crimp; plaits looser; tassels soft bells instead of dark straws; bows broader and a third lighter. The sheets disagree on the plaits (front, three-quarter and back views: before the shoulder; side view: behind it): ours follow the three | .907 / .918 / .914 / .913 |
| 25 | Noor's hair | her ears are free (the hair had buried them); buns are one slim plait wound in a spiral, set back where the sheet has them; one fine ringlet instead of three thick ones; thinner curls; all crowns lighter and warmer on top, as on the sheets | .907 / .918 / .911 / .912 |
| 26 | buns and loose hairs | Noor's plait is wound over a ball from behind it to its middle, so there is braid from every side (the judge saw the padding as a dark band); loose hairs are long, thin and curling all round the head instead of standing up at the crown | .907 / .918 / .913 / .913 |
| 27 | lace, necklines and shoulders | Lace drawn as crochet (nubs of yarn, a flower of five holes in each scallop); the collar half as deep and lying on the cloth; the neck of all three climbs behind; the girls' shoulders high and broad with sleeves gathered in | .909 / .920 / .920 / .916 |
| 28 | hands and wrists | The hand rebuilt from the sheets: a domed back, four short curved fingers, the thumb standing off them, rosy fingertips; fuller wrists that close round the hand; the sleeve ends no longer open into nothing; the wrist turned as on the sheets; the hand under the tea cup lifted to it | .912 / .919 / .919 / .917 |
| 29 | faces | Lower faces narrowed to the chin row by row (within 1 to 5% of the sheets, Lina's was 32% too wide); Sami's eyes, brows, nose and mouth 4 to 6 pixels higher; mouths without the thin lines at their corners, lips redder; softer brows; irises less orange; a clearer fold over the eyes; the sleeping hand moved in to the slimmer cheek | .912 / .919 / .919 / .917 |
| 30 | eyes and spectacles | The game's glass eyes were cut short at the outer corner and one saw through the head: whole now, with a test; spectacles with thicker duller wire, hinge blocks, a low round bridge, nose pads and straight arms to the ears | .912 / .919 / .919 / .917 |
| 31 | ears, and Sami's hair round them | Ears from thin forward shells to full ones that lie along the head, lean back, open towards the face and grow out of the cheek; 5 to 16 pixels further back, as on the sheets; the right ear is now a true mirror; hair is tucked behind them; Sami's side lock runs down to the ear | .910 / .919 / .919 / .916 |
| 32 | shoulders, sleeves and straps | Shoulders 10 pixels further back and sleeves 17 to 40% deeper seen from the side; Sami's straps broader, further apart, round over the shoulder and straight across the back; bib and buttons 5 pixels higher; an open neck slit; the cuff as wide as its sleeve | .913 / .921 / .920 / .918 |
| 33 | cloth: folds, weave, denim | Skirt creases drawn narrow and dark by crowding the same columns along each fold (spread of light 35 to 54 and 59, sheets 58 and 62); linen with uneven yarn; denim darker, greyer in the shade; waistband flat to the shirt; Lina's apron shorter; the back seam runs to the hem | .912 / .921 / .920 / .918 |
| 34 | embroidery and lace | Every flower, leaf and stem placed from the sheets and sewn in mirrored pairs; Lina's round-ended petals and pale broad leaves, Noor's round clusters of crosses with gaps; openwork strips in place of the plaits; collars light, with holes one can see; the corner sprigs climb | .912 / .921 / .920 / .918 |
| 35 | hairline and the fall of light on the hair | Hairlines 8 to 14 pixels higher in the middle, turned up over the skull; strands combed into locks instead of wiry; crown light and hairline dark as on the sheets (girls' crown colours within 4 points); Noor's curls hang from the new line; Sami's fringe pointed; backs darker | .911 / .921 / .919 / .917 |
| 36 | skin and faces | Painted from a map of sheet over ours: forehead a sixth darker, copper lids and corners, no pale ring round the eyes, wider lighter blush (Noor's and Sami's cheeks within a seventh of the sheet, Lina's outer cheek still darker), warm nose and chin, redder lips with fine lines, Sami's mouth lower and thinner and his brows fuller and brown, browner glass, finer mottling | .911 / .921 / .919 / .917 |
| 37 | the dolls in the game's own light | Looked at in their rooms at an iPhone's density, day and night. Raised hands: the cuff and wrist no longer carry the dark of the skirt they rest against, the forearm closes in a round end inside the hand (no torn rim); Sami's wire is dull brass, it was black in every room; a gate for both | .911 / .921 / .919 / .917 |
| 38 | speed, the look kept | What can never show is left out (scalp under the wool, the inside of buns and plaits: every way out blocked by things that never move against each other): 173,281 to 161,356 triangles, doll files 4.76 to 4.48 MB; stitches no longer drawn again for the shadow (10,000 more a frame). 574 of 3 million pixels differ in the acted poses, none that an eye finds at six times size | .911 / .921 / .919 / .917 |
| 39 | a whole run watched by an outside judge | Filmed: three dolls called by day, nightfall, Lina by lamplight. Found and mended: by day the shoes left hardly any shadow (floor at the toe 158/153/149, now 132/129/139 for Lina, Noor, Sami). The judge's other true charges, bows, Noor's eyes and Lina's lips, go to pass 40 | .911 / .921 / .919 / .917 |
| 40 | the last faults | What the outside judge named in pass 39 and the sheets confirmed: Lina's bows are slim and flat with splayed ends (loops were twice as tall); Noor's eyes 7% wider (107 to about 119 px, sheet 120); lips part in deep red, the lower one softer, paler at the sides, with a small light. The first commit had them too coral and called them matched from one small spot; the judge saw it. Measured over the whole lower lip, red against green and blue: Lina 1.94, Noor 1.89, Sami 1.95 (sheets 1.98, 1.96, 1.90; first commit 2.08, 2.04, 2.10); the shade under the noses paler | .911 / .922 / .919 / .917 |

## The end, 28 December 2026
- Overlap .839 to .917. Triangles 173,281 to about 161,300 with the same picture.
- Blind choice, dolls before pass 1 against pass 40, asked twice with A and B changed over: pass 40 all 6 times (95 to 98%), and the answer went with the
  picture. This is the only blind choice of the run that counts; pass against pass is NOT ASSESSED.
- Still not like the sheets: loose hair thinner and fewer strays; Noor's curls thicker than hers; Lina's plaits hang before the shoulder (the sheet's side view
  shows them behind, its three other views before); Sami's flick at the temple is missing.
- Frame time on a phone: NOT ASSESSED.

## Themes to come
2 the side view (head, skirt, plaits, legs) · 3 arms and hands · 4 shoes and socks · 5 Sami's hair · 6 Lina's hair · 7 Noor's hair ·
8 the shape of the face · 9 nose · 10 mouth · 11 eyes · 12 brows and lashes · 13 ears · 14 blush and skin · 15 linen · 16 skirt folds ·
17 sleeves · 18 lace · 19 chest embroidery · 20 garland · 21 dungarees · 22 pocket, star, buttons · 23 shirt · 24 backs · 25 plaits and
tassels · 26 bows · 27 spectacles · 28 hair strands and light in them · 29 colours in the game's light · 30 night · 31 resting and
caring poses · 32 walking and carrying · 33 portraits · 34 read small, in the whole house · 35 wear and age · 36 shade in the folds ·
37 what the light copy lost · 38 speed with the look kept · 39 a whole run watched by an outside judge · 40 the last faults
