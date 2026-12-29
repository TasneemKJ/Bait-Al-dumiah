# Bait Al-dumiah style bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v2.6 · 2026-12-29 · changes need the owner

How the game looks, as one rule set. Every concrete value names the file and the constant or function it comes
from. Hidden `check:` tags hold the exact text in that file; they were checked against HEAD with a tag checker when
this was written (there is no bibles test and no palette gate in this repo: no `tests/bibles.test.*`, no `tools/`).
Each fact lives in one doc; the others link. Neighbours: the dolls and the visitor in [CHARACTERS.md](CHARACTERS.md),
furniture, keepsakes and props in [OBJECTS.md](OBJECTS.md), rooms and the courtyard in [WORLD.md](WORLD.md), light
in [LIGHTS.md](LIGHTS.md), shade in [SHADOWS.md](SHADOWS.md), air and mood in [ATMOSPHERE.md](ATMOSPHERE.md), screens
and how CSS tokens are used in [UI.md](UI.md). The design contract is the root `DESIGN.md` (no `docs/DESIGN.md`).

## 1. The look in one line
A cute and a little creepy Levantine dollhouse, cut away at the front, made of porcelain, cream paper, rose, mint
and gold, lit warm by day and by lamps against cool moonlight at night (`DESIGN.md` "Visual language").
<!-- check: DESIGN.md :: Soft porcelain and cream paper, rose, mint and gold accents, terracotta roof, warm interior light by day, cool moonlight with practical lamps at night. -->
- `DESIGN_RULES.md` rule 2: "Cute and creepy, Levantine"; dread comes from implication, never gore.
<!-- check: DESIGN_RULES.md :: 2. **Cute and creepy, Levantine.** -->
- `AGENTS.md` standing rule: "soft porcelain, cream paper, rose and gold, gentle dread".

## 2. One kind of art: code, and three dolls made by a script
- The house and everything in it is a Three.js mesh built in code plus canvas or data textures painted in code. There are
  no painted plates and no sprite sheets. **The three dolls are the one exception** (v1.7): they are modelled and painted in
  Blender by `scripts/dolls/build_dolls.py` and shipped as light copies (CHARACTERS.md §4). Nothing else comes from outside
  the code without the owner's word.
<!-- check: README.md :: The three dolls are modelled in Blender by the project's own script -->
- The renderer is a WebGL2 `WebGLRenderer` with sRGB output and ACES Filmic tone mapping, exposure 1.15 at build
  (`buildScene`, `src/render/world-scene.js`); LIGHTS.md owns how the exposure moves.
<!-- check: src/render/world-scene.js ::  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping; -->
- The camera is orthographic (a miniature seen from outside), MOTION.md owns how it moves.
<!-- check: src/render/world-scene.js :: camera=new T.OrthographicCamera(-10,10,6,-6,.1,100); -->
- The studio's generated-art pipeline (Gemini, art.py, recipes in `art/assets.json`): not in this repo.

## 3. Palette
- **The world palette** is one frozen object, `palette` in `src/render/primitives.js`: cream `0xeedac1`, wood
  `0x96715e`, dark `0x655061`, gold `0xc59b60`, rose `0xce91a4`, mint `0x8fb9aa`, lavender `0xb3a0c8`, ink
  `0x352b3d`. Most props take these by name (`P.cream`, `P.gold`).
<!-- check: src/render/primitives.js :: export const palette={cream:0xeedac1,wood:0x96715e,dark:0x655061,gold:0xc59b60, -->
- **Room tints** (`ROOMS`, `src/content.js`): kitchen `0xbdd9ca` (mint), parlor `0xe5b9bb` (rose), studio
  `0xcebddd` (lavender), bedroom `0xe6cfaa` (honey). WORLD.md owns the rooms.
<!-- check: src/content.js ::  {id:'kitchen',x:-2.4,y:0,tint:0xbdd9ca}, -->
- **Roof** (`buildRoof`, `src/render/house.js`): a cream gable `0xe8d7c1`, a terracotta slab `0x8a5d4d` and tiles
  that cycle three terracottas `0xa8755d`, `0x9c644e`, `0xb18064`.
  Since v2.1 they are laid by rules with a seed (`src/render/architecture.js`; owner, 2026-12-27: "procedural architecture"):
  each course laps over the one below, joints are staggered, every tile lies, tilts and was fired a little differently, one in
  nine clearly darker or paler; half-round caps ride the ridge. The three stone posts have twenty courses of uneven height,
  every third one dark, each stone a tone of its own. Same outline, places and colours; the same seed lays the same house.
<!-- check: src/render/architecture.js :: const CLAY=[0xa8755d,0x9c644e,0xb18064]; -->
<!-- check: src/render/architecture.js :: export const ROOF={seed:1227,courses:13,across:8,step:.40,wide:.525,from:-2.135,slope:.355,lap:.10}; -->
- **Interface tokens** (`src/styles.css` `:root`): `--ink #574451`, `--muted #846f76`, `--paper #fbf4e9`, `--line
  #dfcdbf`, `--rose #a9627e`, `--rose-dark #804a64`, `--gold #b68d5d`, page background `#f1e7dd`. UI.md owns where
  they are used.
<!-- check: src/styles.css :: --ink:#574451;--muted:#846f76;--paper:#fbf4e9;--line:#dfcdbf;--rose:#a9627e;--rose-dark:#804a64;--gold:#b68d5d; -->
- **The visitor's colour** is lavender (ghost emissive `0xa39dc1`, halo `0xb8b1f2`, `src/render/dolls.js`), and the
  mischief glow reuses it "so it is never mistaken for the gold wish ring" (`src/render/mischief.js` header).
  Gold means a wish or a reward, lavender means the visitor.
<!-- check: src/render/mischief.js :: // when one is missing, its place shows the thing's ghost, a soft lavender glow (the visitor's own colour, -->
- **Linen for embroidery** (`paintLevantineLinen`, `src/render/levantine-textiles.js`): cream linen, Noor's in green
  thread `#536852`, the others in madder red `#923d4b`.
- A measured palette gate (the studio kit's `palette_check.py`): not installed in this repo.

## 4. Materials and texture
- **The default material** is `MeshStandardMaterial` with roughness 0.82, cached per colour (`mat`,
  `primitives.js`). Gold is special-cased to brass: metalness 0.55, roughness 0.33, a hammered `surfaceFinish('brass')`
  bump and roughness map. Plain `palette.wood` becomes the painted walnut craft material.
<!-- check: src/render/primitives.js :: if(color===palette.gold)extra={metalness:.55,roughness:.33,bumpMap:surfaceFinish('brass'), -->
- **Four surface finishes** (`surfaceFinish`, `src/render/atelier-surfaces.js`): wood (walnut rings, fibres,
  pores), fabric (warp and weft at 128 cycles), brass ("Small, soft hammer depressions and long polishing traces,
  not glitter"), ceramic (turning lines and glaze). One packed data texture each, built once.
<!-- check: src/render/atelier-surfaces.js ::  const key=['wood','fabric','brass','ceramic'].includes(kind)?kind:'fabric'; -->
- **Painted canvas textures** (`paintedTexture`, `src/render/textiles.js`): wall (`limewash-jasmine-frieze`), tile
  (`eight-point-stone-star`), rug (`stepped-lozenge-weave`) and fabric, 512 px, with 4,500 baked specks of paper and
  fibre grain: "baked once rather than animated screen noise".
<!-- check: src/render/textiles.js :: // Fine paper/fibre variation is baked once rather than animated screen noise. -->
- `craftMaterial(color, kind)` (`textiles.js`) is the cloth and wood material: roughness 0.98 for fabric, 0.72 for
  wood, with bump from the matching finish.
- **Made by hand** (`handmade`, `src/render/surface-noise.js`, v1.1): one 512 px tile of repeating noise, worked out once at
  load from a fixed seed, is read by every fixed surface of the house. Wood gets years and fibres along its longest side;
  each board, stone and roof tile keeps a shade of its own; plaster and paint get a slow unevenness; tiles differ one from
  another; brass darkens where it has tarnished. The hue moves a little with the shade, to the warm or the cool side, so an uneven place never goes grey. Strengths are in
  `HAND`, as shares of brightness (plaster 0.135, wood 0.24, stone 0.17 between blocks at most).
<!-- check: src/render/surface-noise.js :: wall:'v=n.r*.135+n.g*.040;warm=n.r*.060; -->
<!-- check: src/render/surface-noise.js :: wood:'v=w*.24+n.r*.05+own*.12; -->
  A thing with a plain colour reads as painted wood unless it names its finish (`finished`, `src/render/primitives.js`). The bed is
  quilted cloth: diamonds a third of a unit across, each full, its seam at most 0.15 darker.
<!-- check: src/render/primitives.js :: export const FINISH={quilt:.6,velvet:.93,linen:.93,knit:.95,pile:.95,textile:.94}; -->
- **Four cloths** (`src/render/textile.js`; study `studio/fabrics-2026-12-28.md`), all dry, none finer than .04 of a house unit
  (8 dots on a phone), each gone before it is too small to draw. *Ribbed velvet*: sofa and mint cushion; ribs .048 wide, dark
  face-on, pale at the turn, stroked in patches. *Linen*: the cream cushion, pillows, curtains, towels, folded cloth; fine
  threads, some thicker for a short way, never a check. *Knit*: scarf, throw, bed cover; V stitches .062 by .050, dark between.
  *Pile*: rugs; rows of knots with a furrow between; seen from very near (the sewing table) the knots sink and short hairs
  show, the one thing finer than .04. The edge tells the cloth as much as the face: cords on seams, fringes on
  rugs and throws, hairs on wool (`src/render/soft-shapes.js`). They keep the colours their things had.
<!-- check: src/render/textile.js :: float far=smoothstep(.0022,.0060,fw) -->
<!-- check: src/render/textile.js :: export const CLOTH={textile:0,velvet:1,linen:2,cloth:2,knit:3,pile:4}; -->
  The dolls and the visitor stay clean, and so do glaze, glass, glows and anything see-through (`surfaceKind` answers null).
<!-- check: src/render/world-scene.js ::  handmade(house.root,[...residents.dolls.map(d=>d.root),ghost.root]); -->
- **Relief** (normal maps, v1.2): what is really cut or worn stands up in the light; a pattern lies level with its face.
  `reliefMap` (`src/render/surface-relief.js`) works out the joints of a room's tiles and of the courtyard's, once, from the
  measures of the painters. Cement tiles and rugs carry their pattern as colour: no carved stars, no raised borders.
<!-- check: src/render/surface-relief.js :: const SIZE=128,UNITS=64,DEPTH=1.8; -->
  The fine relief of wood, plaster, paint, cloth, stone and brass is a normal map as well (`noiseSlopes`), read along the surface's
  own axes, so it grows calm with distance. Each stone of a pier has worn edges (`WORN`). Wood, cloth and
  brass keep their older bump maps under it (`surfaceFinish`).
<!-- check: src/render/surface-noise.js :: const WORN='nzSlope-=.40*sign(vPart.xyz)*smoothstep(.80,1.,abs(vPart.xyz));'; -->
- **Shine** (roughness maps, v1.3) agrees with colour and use. `roughMap` (`src/render/surface-relief.js`) follows the same joints
  as the relief: the face of a laid tile is trodden smooth, its joint is dry. Elsewhere `rough` in `HAND` adds patches from the
  baked noise: tarnished brass is dark and dull, wax wears off the wood, a stone is smoothest on its worn edges, each leaf and
  roof tile has its own, cloth is dry all over.
<!-- check: src/render/surface-relief.js :: const JOINT=1,FACE=.6; -->
<!-- check: src/render/surface-noise.js :: brass:'v=n.a*.10;warm=-n.a*.04;rough=-.06-n.a*.42+own*.14;', -->
  There is little for a shine to pick up here: one sun, one back light and small lamps, no surroundings. Shine shows on brass, the edges of
  tables and the base, leaves, roof and near lamps at night; hardly on floors and walls. A bolder set put streaks on the base at night.
- **Joinery and masonry** (v2.3): a door is a panel held by four rails, never a swollen block (`rails`, `src/render/kitchen-fronts.js`);
  an arch is laid of 17 wedge stones, each one colour, pale `0xe4ceb0` and dark `0x857666` in turn (`archStones`,
  `src/render/architecture.js`); the wainscot has one set of frames, each with a raised field in the room's own colour.
<!-- check: src/render/architecture.js :: export const ARCH={seed:1229,stones:17,joint:.010,depth:.15 -->
- The jasmine on the walls is paint: no relief. The dolls keep their own finishes.
  No noise is worked out live for each pixel: on 2026-12-27 that lost the graphics in both night pictures.
- **Mirrors** (planar reflection, `src/render/mirror.js`, v1.6): only two things lie flat and shine, the waxed table under the
  house and the water of the basin. Each looks into a small picture of the house, taken by a second eye turned over at its level.
  The wax is satin, no glass: clearest where the house touches it, softer with height, broken by the grain, gone above the
  ground floor. Where the house does not stand in it the table keeps its plain colour, and the paper cards on it stay easy to read. The lower the eye, the stronger it shows. Boards step a little from one to the next;
  a joint is a dark groove without wax. By day it is a sheen, at night the lamp, the windows and the lanterns stand in it.
  Floors, tiles, the wall mirror and brass get none. The player's own Low and a phone on Auto (§6) have none: the table is wood without a mirror.
<!-- check: src/render/home-backdrop.js :: const WAX=.55; // how much of a true mirror the wax is -->
<!-- check: src/render/mirror.js :: export const REACH=5.2;                 // the wax holds what stands this high at most: the ground floor, no roof -->
- **The soft mask**: one shared 128 px radial gradient (`softTexture`) feeds every glow, pool, mote, puff and blob
  shadow, so all soft light in the game has the same falloff.
<!-- check: src/render/textiles.js :: export function softTexture(){ -->
- **Light goes in** (subsurface scattering, `src/render/translucent.js`, v1.4) only where a real one lets it: the dolls' skin
  (CHARACTERS.md §3), leaves and petals, the cloth of lampshades and curtains (LIGHTS.md §5). A leaf or petal is a thin
  sheet: its sunny side is unchanged and a share of the light shows on its far side, yellow-green or rose. Wood, stone,
  brass, glaze, worn clothes, valances and carved eaves let nothing in. A new leaf is made with `living(colour)`.
<!-- check: src/render/translucent.js :: export const LEAF=[.30,.42,.06]; -->
<!-- check: src/render/translucent.js :: export const PETAL=[.45,.20,.22]; -->
<!-- check: src/render/primitives.js :: export const living=(color,through='leaf')=>mat(color,{userData:{through}}); -->
- **Sheer curtains** (`src/render/translucent.js`, `src/render/fabric-shapes.js`, v1.8): the six window curtains are thin cream voile. On the
  crest of a pleat 36 percent of it is thread, along a pleat's side up to about 80, the hem is folded double; nowhere quite solid.
  Glass, frame and shutters show through. Matte, never shiny, and it throws no shadow of its own. Colour, shape and sway are unchanged.
  Rain on the panes and the shade in a room's corners are drawn before the cloth. Lampshades, valances and eaves stay solid.
<!-- check: src/render/translucent.js :: export const VEIL=.36,PLEATED=.60; -->
  Measured on one picture each (iPad, 27 December): by day #cca985 before the frame, #c4a88f before the glass, #bb9e7a before a
  shutter; at night #ccab8a and #c7b6ab.
- The doll surfaces (matte bisque, bead eyes, painted blush, wool hair, linen) are owned by CHARACTERS.md.

- **Leaves cut by a mask** (owner, 2026-12-27: "alpha mask"; `src/render/leaf-mask.js`): the leaves of the potted plants and of the jasmine
  on the posts are folded felt, their pinked edge cut by an alpha test, with a midrib and side veins a shade darker. One mask drawn in
  code at load, sixteen triangles a leaf, the greens of §3. No holes: a leaf with holes looked eaten.
  Scissors cut teeth of one size, so a broad leaf has twelve a side and a small one five.
<!-- check: src/render/leaf-mask.js :: export const teethFor=length=>length>.3?12:5; -->

- **The garden is instanced** (owner, 2026-12-27: "instancing and instance foliage"; `src/render/foliage.js`): the jasmine on the posts, the
  pots, shrubs, roses and low tufts are instances, one draw a kind and place. Each leaf has its own place, turn, size and one of nine
  greens, from a seed, so the garden is the same on every visit. A vine leaf outwards at each joint, a smaller one inwards between two.
  No leaf comes near the lanterns' posts. Nothing sways.
<!-- check: src/render/foliage.js :: export const LEAF_GREENS=[0x78947a,0x95aa83,0x698b72,0x91ad82,0x7b977a,0x9ba782,0x718b62,0x6d8863,0x749277]; -->

### Real height (v2.2, the owner's "displacement mapping")
- Three broad things that were flat sheets with a picture are grids whose every point stands at its own height, worked out once
  at load (`src/render/displacement.js`): the courtyard's stones lie 0.022 over their joints, none quite level; a rug has a bound
  edge 0.034 high and two corners kicked up a little, not alike; the quilt is padded 0.05 between its seams.
<!-- check: src/render/displacement.js :: export const STONE={across:28,down:6,rise:.022,joint:.055,uneven:.35}; -->
<!-- check: src/render/displacement.js :: export const RUG={edge:.034,wide:.075,curl:.075,from:.62}; -->
<!-- check: src/render/displacement.js :: export const QUILT={pads:6,rise:.050,base:.012}; -->
- The stones follow the same 28 by 6 the picture and its joints are cut in. A rug is flat where the dolls walk. No texture is read
  while playing and no draw call is added.

## 5. Shape language
- Rounded boxes (`box(..., rounded=true)` pushes vertices out to a 0.10 radius), ellipsoid balls, lathe and
  extruded shapes, capsules for fingers; nothing sharp-edged at toy scale (`primitives.js`).
<!-- check: src/render/primitives.js :: v.sub(inner).normalize().multiplyScalar(.10).add(inner); -->
- Sphere detail follows drawn size: a ball whose largest radius is at most 0.13 gets the cheaper detail sphere.
- Levantine motifs drawn in code, never copied: arched lattice windows, an eight-point star tile, stepped lozenge
  rug, jasmine frieze, crocheted star doily; textiles say "Original toy-scale compositions, not replicas of a named
  regional dress" (`levantine-textiles.js`).
<!-- check: src/render/levantine-textiles.js :: // Original toy-scale compositions, not replicas of a named regional dress. -->
- Outline: none. The look is lit 3D, not inked; edges read through bevels, brass hairlines and contact shade.

## 6. Detail budget and tiers
- `detail(width, height, preference, dpr)` in `src/render/visual-policy.js`: Auto is "low" when the screen's short
  side is under 700 px, "high" otherwise; High and Low can be chosen in Settings. Shadow maps in all but the player's
  own Low (SHADOWS.md). Pixel ratio up to 3 (`PIXEL_CEILING`), 1.25 when the player picks Low (`LOW_PIXELS`).
- **Three looks** (owner, 2026-12-28: "Give phones a lighter look"). A phone on Auto draws the light one, with every dot of its screen (`LIGHT_PIXELS`, v2.5):
  narrow shadow edges, no glow, no second shade of the dolls before the lamps, no reflection in the table and the water. Dot for dot
  that is little more than half the work (`studio/perf/ceilings.md`). Tablets, desks and High draw the full one.
<!-- check: src/render/visual-policy.js ::  const look=preference==='low'?'low':level==='low'?'light':'full'; -->
- Hair, spectacles and thread are thinner than a dot: a phone draws each edge out of four samples, a larger screen out of two.
<!-- check: src/render/miniature-lens.js :: Math.min(wide,tall)<700||ratio<2?4:2 -->
- A device that cannot keep up loses the glow and the blur; the lens itself stays, because taking it away stopped the game.
- A phone never draws under every dot of its screen (`PHONE_FLOOR`, v2.6, owner: "Yes" to full sharpness held), High or Auto, however slow; only
  the player's own Low goes under it. Slow there, it gives up the soft background, and frames may come slower: it is helped by less work.
<!-- check: src/render/visual-policy.js :: export const PHONE_FLOOR=3; -->
- The sharpness that worked is kept on the device (`src/sharpness.js`), for each look apart, and the next start begins there; after 48 s of
  smooth play a sharper one is tried.
<!-- check: src/render/visual-policy.js ::  const level=preference==='high'?'high':preference==='low'?'low':Math.min(width,height)<700?'low':'high'; -->
- `pixelGovernor()` steps the pixel ratio down by 0.25 after 1.5 s of frames over 20 ms and back up after 6 s under
  17.5 ms, with a growing wait for a level that already failed.
<!-- check: src/render/visual-policy.js :: export const PIXEL_STEP=.25,SLOW_FRAME=.020,FAST_FRAME=.0175,SLOW_HOLD=1.5,FAST_HOLD=6,WARM_UP=2; -->
- Low Power Mode holds the page to 30 frames a second; that is not a slow phone. At 30 or a little under, the governor lets
  the drawing rest for up to 8 frames: if they still come at 30 the pace is held, the sharpness stays, and slow is judged
  against 30 (over 40 ms, never below two thirds of the sharpness unless under 21 frames a second).
<!-- check: src/render/visual-policy.js :: export const ASK_FRAMES=[.031,.060],HELD_FAST=.035,HELD_SLOW=.040,HELD_CRAWL=.048,HELD_FLOOR=2/3; -->
- Low tier also drops the near dust layer and two of the five moths (ATMOSPHERE.md).
- Budgets (`ARCHITECTURE.md` rule 5): dist at most 7.5 MB, under 400k triangles and 388 draw calls on the phone
  profile. Static parts are merged into one draw per material (`batch`, `compactStatic`); so is each placed keepsake.
- **Copies of one shape are one draw** (owner, 2026-12-28: "do instancing professionally"; `instanceRepeats`): the 48 nails of the
  floor edges, the bars of the cage, the frames and boards of the slates and their chalk marks, the dabs of a hand print. Each copy
  keeps its place, shadow and own shade. Not instanced: what moves by itself, is see-through, or stands mirrored.
<!-- check: src/render/ornaments.js ::  repeat(nails); -->

## Recipes

### Recipe: Add a new material or finish
1. Use `mat(color)` with a `palette` colour first; only add a hex when no palette colour fits, and say why in a
   comment.
2. For cloth name what it is: `finished(color, 'velvet'|'linen'|'knit')`; for wood use `craftMaterial(color, 'wood')`; for brass pass `palette.gold` so it gets the
   brass finish; for glaze use the ceramic finish (`surfaceFinish('ceramic')`).
3. If it needs a pattern, add a painter to `PAINTERS` in `src/render/textiles.js`, paint at 512 px, bake grain once,
   tag `tex.userData.pattern` with a plain name.
4. Mark shared textures `userData.shared=true` so `disposeScene` and batching treat them right.
5. A new way of making (a `surfaceKind`) gets one line in `HAND`: `v` brightness, `warm` hue, `h` height, `rough` shine, read
   from the tile only, no loops. A thing placed after the house is built calls `handmade(thing)` once.
Gate: `npm test` (architecture limits: 500 lines and 40 kB per module, 120 characters per line), then
`python scripts/art_check.py` and view the screenshots at 390x844 in day and night.

### Recipe: Change an interface colour
1. Change the token in `src/styles.css` `:root`, never a raw hex inside a screen rule.
2. Keep the meaning: rose-dark for the main action, gold for earned or brass, paper for sheets.
3. Check the night variants (`.night` rules in `src/hud.css` and `src/visual-upgrade.css`), which do not read the
   tokens.
Gate: `npm test`, then `npm run test:ui` (`scripts/home_check.py` measures AA contrast on real pixels).

## Contradictions found
- `DESIGN.md` says "terracotta roof"; the roof slab `0x8a5d4d` and tiles are terracotta, but the visible gable is
  cream `0xe8d7c1` (`buildRoof`). Not a conflict in meaning, only worth knowing when a store shot shows the gable.
- `DESIGN_RULES.md` rule 7 and `AGENTS.md` ask for "Levantine-warm Arabic"; the studio rule is fusha only. This is a
  language matter (LANGUAGE.md) but the same DESIGN_RULES line sets the tone of the look.
- `README.md` lists the play look as a "first playable, not a claim of production certification", while the store sells the same art as finished (`ios/store/listing.json`). Not false, but
  the README line is out of date for 1.4.

## Changelog
- v2.6 · 2026-12-29: the owner's "Yes": a phone keeps full sharpness however slow (§6), and the paper grain over the game is gone (SHADOWS.md §5).
- v2.5 · 2026-12-29: the owner's "Still look very pixelated": a phone draws every dot of its screen, each edge out of four samples (§6).
- v2.4 · 2026-12-29: the owner's yes to a sharper phone: the floor of 1.5, a sooner second try, the old kept value forgotten (§6).
- v2.3 · 2026-12-29: the owner's "Do the visual work": joiner's doors, arches of single stones, one set of wall frames (§4).
- v2.3 · 2026-12-28: the owner asked for instancing: repeated shapes are one draw, the picture stays (§ budgets).
- v2.2 · 2026-12-27: the owner asked for displacement mapping: paving, rugs and quilt have real height (§4).
- v2.1 · 2026-12-27: the owner asked for procedural architecture: roof and posts laid by rules (Roof).
- v2.0 · 2026-12-27: the owner asked for instanced foliage: a fuller vine, shrubs, pots and tufts (§4).
- v1.9 · 2026-12-27: the owner asked for an alpha mask: felt leaves with a pinked edge (§4).
- v1.8 · 2026-12-27: the owner asked for sheer curtains (§4).
- v1.7 · 2026-12-27: the owner asked for the dolls of their pictures and to finish them: the dolls come from Blender (§2).
- v1.6 · 2026-12-27: the owner asked for planar reflection: the waxed table and the water of the basin (§4).
- v1.5 · 2026-12-27: the owner asked for matte bisque dolls with dark bead eyes; the facts are in CHARACTERS.md (§4).
- 2026-12-28: the owner asked for texturing and surfacing of all things: the bed is quilted cloth (§4).
- 2026-12-28: the owner does not feel "fabrics, wool, cushions": four cloths, fringes and wool hairs (§4).
- v1.4 · 2026-12-27: the owner asked for subsurface scattering: leaves, petals, shades, curtains and skin (§4).
- v1.3 · 2026-12-27: the owner asked for a roughness map: shine for tile faces and joints, brass, wax, stone edges (§4).
- v1.2 · 2026-12-27: the owner asked for normal mapping: relief for tile joints, stones and the fine grain (§4).
- v1.1 · 2026-12-27: the owner's yes to look A, light, without the mist: surfaces made by hand (§4).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
