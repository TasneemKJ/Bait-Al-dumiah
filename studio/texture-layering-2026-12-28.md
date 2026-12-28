# Texture layering: study and one proof, 28 December 2026

Owner's words: "apply texture layering ... i want to feel texture, fabrics". Scope: analysis, research, one proof (the parlor sofa with its cushions). Nothing in src/, tests/, docs/, studio/rough/ or dist was changed. The proof was built in scratch, never shipped.
Dot = one device pixel. The phone frame is 1170 x 2532 dots (390 x 844 points at 3x).

## Second proof, the same evening: shape first (read this before the rest)
The first proof below added thin layers to the old boxes and changed nothing that can be felt. The second gives the sofa the shape of cloth and only then the cloth: seats and arms full in the middle, their edges fallen
away; a sewn cord round each seat, arm, the back and both pillows; a button that pulls the back in; pillows drawn in at their sides; velvet swept light and dark, paler at a slant. The middle of each part stays where it
was, so nothing lying on it moves. No weave drawn: at this size it is a printed grid.
- Pictures: `studio/play/evidence/2026-12-28-texture-layers/proof-2.jpg` (now, new, new without blur; day and night; the sitting room on a phone, enlarged twice). Source: `sofa-proof.js`, `build-proof.mjs` beside it.
- Gemini, blind, three columns without names: 1 new without blur ("most believable woven-fabric presence"), 2 new, 3 the game now ("tinted foam or low-res clay"). "Same art style." The throw, the yarn and the wood
  also feel most like themselves without the blur. Charges, open until it is built: stepped edges without the blur (the picture needs smoothing there); weak contact shadow under the yarn and the pillows.
- So the order of causes is: shape and edge first, the room's blur second, texture on the surface third.
- NOT ASSESSED: drawing orders, memory and frame time of the new shape; a real iPhone. They are measured when it is built, against studio/perf/ceilings.md.
- The owner chooses: the new sofa or not; the room without blur or not (the blur was their choice on 27 December).

## Answer first
- Cloth cannot be felt today, causes ranked:
  1. The sofa, cushions and arms are plain-colour boxes (`box(p,...,0xc88fa4,true)` in house.js parlor). They take the "paint" recipe: colour variation of about 8%, roughness 0.82, no pattern, no slant shine, no sewn edge. This is the cause the surfaces trial found, and it is the one the proof changes.
  2. At the house view a real thread is under 3 dots, so it cannot be seen. Cloth reads only through a large pattern, a slant light or an edge. Real weave scale is not drawn.
  3. Focus: when a doll is focused the lens blurs what stands behind her by up to 19 dots (DEPTH.doll .016 x 1170 wide). That is bigger than any fine layer, so the sofa goes soft in its own room. Measured: NOT ASSESSED (the depth of the sofa behind the doll plane is not read). Focus matters more than any texture.
- The proof does NOT reach "I can feel that cloth". Layer 2 (nap) is barely visible, layer 3 (weave) reads as a faint printed grid, layer 4 (sheen) lightens the rim without making velvet, layer 5 (piping) is a straight line that reads as a wire. Not judged by Claude: V9 needs the outside judge (NOT ASSESSED).
- First three things to build, after the owner's choice: (1) velvet finish on the sofa, cushions and arms (nap, a slant sheen, a weave at 0.10 units not 0.07, one shader, 0 MB), old beside new; (2) piping that follows the seat and back outline (an edge: shown to the owner first); (3) a measured focus rule for cloth (sofa depth and blur in dots), the lens is the owner's call.
- Cost: +1 shader (phone day 73 to 74 of 80; night 74 to 75 of 85), 0 MB, drawing orders NOT MEASURED (the sofa parts stop sharing the paint batch: estimate 0 to 3 more).

## 1. Analysis
### Scale and what hides texture (numbers)
- Measured in the house-view picture (studio/play/evidence/2026-12-28-texture-layers/proof.jpg, source frames in scratch): the sofa seat (2.45 units wide) spans about 490 dots, so about 200 dots per unit. The surfaces note said about 60 dots per unit at the home view; those are different views, so both stand until the room and close views are measured (NOT ASSESSED: rooms.mjs did not capture a room view, the mission card covers the top of every picture).
- Dots per real thread (Gemini guidance, surfaces note): cushion nap 1 to 2% of the cushion = 0.025 to 0.05 units = 5 to 10 dots at 200 per unit. Weave 0.5 to 1% of a drape = 1 to 2 dots: invisible.
- Blur: miniature-lens.js, BokehPass. Max blur DEPTH.doll .016 = 19 dots when a doll is focused; DEPTH.room .003 = 3.5 dots when a room is focused; nothing blurs nearer than 0.30 units behind the plane (`clear`). Glow only on the lens path (strength .15).
- Grain: no screen grain pass in src/render (grep: only comments and 4,500 baked specks in textiles.js, 512 px). Picture grain is not the cause; the baked specks are.
- Phone tier (visual-policy.js): Auto on a phone (short side under 700) draws the light look, no glow. Whether the blur runs there depends on st.fine (world-frame.js): NOT ASSESSED.

### Per material (what each layer is now, from the code and the surfaces note)
| Thing | Base colour | Large variation | Pattern or weave | Relief | Slant shine | Worn or lit edge | Sewn edge | Seen at 200 dots per unit |
|---|---|---|---|---|---|---|---|---|
| Sofa, cushions, arms (plain boxes, "paint") | yes | about 8% (n.r .08) | none | 0.0016 | none (rough .82) | rounded corner only, not lit | none | nothing under 3 dots; no change at a slant |
| Bed quilt ("quilt" finish) | yes | 3% | diamonds 1/3 unit, seams 15% darker | yes | none | none | yes (seams) | the one that works (trial 1) |
| Mint cabinets, violet chair (brushed paint) | yes | 4% | upright lines 3-4% of a door | yes | none | none (note: wear 10% wanted) | none | streaks, read as scratches |
| Walnut table, boards ("wood") | yes | years and fibres | rings from sin, regular | slopes | wax mirror .55 | none | none | rings look printed at close range |
| Limewash wall ("wall") | yes | 13.5% | jasmine frieze | 0.003 | none | none | none | flat cream |
| Brass ("brass") | gold | 10% | sin grid of dimples | yes | rough -.42 patches | none | none | dimples not visible at house view |
| Curtains, rug | yes | yes | rug: pattern as colour | yes | none | none | none | rug pattern reads; curtains flat |
| Roof tiles, cement tile, glaze | yes | 12% per tile / clean glaze | tile stars | joints | yes | yes | n/a | good (roof) |
| Blanket, runner, dolls' clothes | NOT ASSESSED: not read in code | | | | | | | |

## 2. Research (sources, what we take)
- Sony Imageworks, microfacet sheen, SIGGRAPH 2017 course: https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_sheen.pdf. Velvet's highlight comes from fibres aligned to the normal, and it gathers at grazing angles. Take: a grazing term, restrained.
- Yarn-level and surface cloth models (2023 and 2024 SIGGRAPH cloth papers): https://sites.cs.ucsb.edu/~lingqi/publications/paper_sig24cloth.pdf. Sheen with parallax, real-time on a GPU only in a yarn model that ignores self-shadowing. Take: the weave must be geometry-like at grazing angles; we fake it with a term, not with threads.
- Daubert and others, 2001 (bump mapping limits): https://www.cs.ubc.ca/labs/imager/tr/2001/daubert2001a/daubert.2001a.pdf. Bump maps fail at grazing angles where occlusion matters. Take: no bump-only velvet; keep the term on the slant.
- V-Ray sheen guide: https://novedge.com/blogs/design-news/v-ray-tip-creating-realistic-fabric-materials-with-v-ray-sheen. Sheen too sharp reads as coated or metal; weave goes in bump or normal. Take: keep the rim pale and wide, not a white edge (V10, no glow).
- Velvet tutorial (TurboSquid): https://resources.turbosquid.com/library-tutorials/velvet/. Falloff map for the edge, a normal from a tileable velvet tile. Take: the falloff idea. Do not take its IOR of 4.
- Three.js MeshPhysicalMaterial docs: https://threejs.org/docs/api/en/materials/MeshPhysicalMaterial.html. Sheen exists only on the physical material, and it costs more per pixel. Take: no new physical program (a shader each); use a fresnel term in the paint's own program.
- Three.js forum, sheen (2021 thread, possibly old): https://discourse.threejs.org/t/meshphysicalmaterial-s-sheen/31901. One report of no effect. Take: nothing; verify before use.
- Miniature photography forum thread (informal): https://ask.metafilter.com/351149/I-spy-with-my-little-eyesomething-I-know-is-not-real. The scale tells are an oversized weave and a shallow focus; a real-scale weave would need threads near 1/48 of full size. Take: the weave must be oversized on purpose, and the far room must stay sharp.
- Macro photography tutorial: https://photography.tutsplus.com/tutorials/creating-macro-photography-scenarios-tiny-worlds--cms-24321. Depth of field goes shallow at close range; stopping down costs fine detail. Take: the blur is what makes the house read as a small thing; that is the owner's chosen lens and must be decided, not tuned away quietly.
- Scale-printed dollhouse fabric (sample): https://www.spoonflower.com/en/fabric/18696251. Makers print cloth at scale. Take: our shader does the same job; no new maps.
Sources read by search summary only, not in full: the 2023 and 2024 cloth papers and the 35mm macro article. Marked as such.

## 3. Proof (the sofa, its cushions and arms; one build, no src change)
- Build: /private/tmp/claude-504/s/379512724594/scratchpad/layers/build.mjs (esbuild, overrides in memory, output in scratch, deleted after). Base: `BAIT_DEBUG=1 node scripts/build.mjs <scratch>/build/base`, the plain game, debug seam kept.
- Layers, one at a time:
  1. As it is (base).
  2. Nap: velvet recipe, v = n.r .16 + n.g .03 (large light and dark), roughness .9 for the finish.
  3. Weave: + threads 0.07 units apart, sin x .6 + sin y .4 of a 0.07 cell, faded where a thread is under 4 dots.
  4. Sheen at a slant: + outgoing light = diffuse x .45 x (1 - |n.v|)^3. Shader include placed on its own line (see the fault below).
  5. Piping: + two cream cylinders (radius .011 units) along the seat's front top edge and the back's top edge. An edge: owner first.
- Pictures: proof.jpg, day and night, 1:1 crops of the sofa from the house-view frames. Day and night use studio/saves/first-question.json and night.json (surfaces study).
- Seat front cushion measures, dots, 130 x 40 patch (fine = texture at about 2 dots, the picture minus its 2-dot blur, standard deviation):
  | Layer | Day fine | Night fine |
  |---|---|---|
  | 1 base | 3.10 | 3.28 |
  | 2 nap | 3.01 | (3.27) |
  | 3 weave | 3.01 | 3.26 |
  | 4 sheen | 2.94 | 3.27 |
  | 5 piping | 4.85 (the line crosses the patch) | 3.26 |
  Read: no measurable gain at 2 dots from layers 2 to 4. The whole-patch deviation (about 20) is the cushion edge and is not texture. The fine measure cannot prove a feel; the eye has to judge (V9).
- Faults seen in the proof, each named:
  a. Layers 4 and 5 first run: the sofa vanished from the frame. A line of the sheen code was written mid-line, so three.js did not resolve the include and the shader did not compile. The page logged a WebGL error only in the console; the picture still looked like a room. Fixed in the build. LESSON, not built: rooms.mjs must fail when the console has a shader error (a W6 gate candidate).
  b. Layer 3 weave: a faint check on the back, close to the printed-grid look that trial 1 called cheap on the bed. Risk: "cheap printed grid" (C3).
  c. Layer 4 sheen: the rim lifts pale and the sofa reads hazy, not velvet. The night version is almost unchanged.
  d. Layer 5 piping: a straight cream line across the front of the seat at arm height, reads as a wire or rod in front of the cushions. Piping must follow the outline of the seat and the back; that is a new edge, shown to the owner first.
  e. Day layers 4 and 5: the wood cabinet at right looks lighter than in layer 1. Cause not known: the sheen, the bounce light or the capture. NOT ASSESSED.
  f. The house-view picture is under the mission card's shade at the top; the lower sofa is clear.

## 4. The plan (per material, order by what the owner will feel)
| # | Material | Layer | Value | Seen at 200 per unit | Cost |
|---|---|---|---|---|---|
| 1 | Velvet: sofa, cushions, arms (one shared finish, one material per colour) | nap .14 to .16 large; weave 0.10 units, .05 share; slant sheen .3 to .45 | nap 5 to 10 dots; weave 20 dots; sheen on the rim | 1 shader, 0 MB, orders 0 to 3 (split batch) |
| 2 | Piping on seat and back (edge) | cream cylinders, follow the outline | 2 dots thick at house view | 2 meshes; owner first |
| 3 | Bed quilt (already has seams) | add slant sheen only | seams 15% darker | 0 shader if the quilt program takes it |
| 4 | Brushed paint: cabinets, violet chair | upright brush 3-4% of a door, wear 10% at edges | lines 6 dots | 0 shader (paint program), trial needed |
| 5 | Curtains and rug | finer grid 0.5 to 1% of the drape; rug pile | rug pattern already seen | trial in one room |
| 6 | Walnut and limewash | later; the surfaces note's plan 1 and 3 | | |

Costs against the ceilings (studio/perf/ceilings.md, counted by the speed test, NOT RUN here): phone day 73 to 74 of 80 shaders for one velvet program; night 74 to 75 of 85. Memory: 0 MB, all procedural. Drawing orders: NOT MEASURED. A new finish splits the batch, so the rule is one finish per room, shared across its pieces.

What must be shared: one finish name for all velvet, the same colour keys, so the sofa parts keep one program. Keep the old paint as it is for everything else.

What NOT to texture: the floors (their colour is the pattern); brass (glint only, no dimples); enamel and the stove; glazed porcelain (clean); the dolls (clean porcelain by rule); paper; slate; a 1024 map (4 MB each); live per-pixel noise (lost the graphics on 27 December); a physical sheen on every cloth (a new program each); a weave under 0.05 units (under 10 dots at house view); dust or grime as a layer (draw orders, and grime reads as dirt at 20%+).

## 5. Needs the owner (not built)
- The piping, as an edge: old beside new first.
- The lens: whether a focused doll may blur the sofa up to 19 dots behind her. The macro look is the owner's choice (27 December); it costs the cloth, and this is their call.
- The velvet look (a look change): old beside new, then the outside judge.
- Room and close views: needs a camera move through the debug seam, not done.

## NOT ASSESSED
- Frame time, memory and drawing orders of the proof build (speed test and bench not run).
- Room and close views in dots (not captured).
- The sofa's depth behind the doll plane and its blur in dots in its own room (not read).
- Phone Auto blur (st.fine, world-frame.js).
- Any visual verdict: Gemini or agy not asked (V9). The proof is for the owner to judge.
- Blanket, runner and dolls' clothes: code not read.
- Sources read only as search summaries: the 2023 and 2024 cloth papers, the 35mm article.

Retro (W12): slow because the first proof had a silent shader failure; cost: scratch pictures, about 10 browser runs. Lesson: rooms.mjs gets a console-error gate, and the proof checks the sofa is still in the frame before any measure.
