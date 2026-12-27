# Bait Al-dumiah characters bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.4 · 2026-12-27 · changes need the owner

Who lives in the house, how each one is built and what each one is called in both languages. Every concrete value
names the file and the constant or function it comes from. Hidden `check:` tags hold the exact text in that file;
they were checked against HEAD with a tag checker when this was written (there is no bibles test in this repo).
Each fact lives in one doc; the others link. Neighbours: the house and its rooms in [WORLD.md](WORLD.md), the
things the dolls hold and want in [OBJECTS.md](OBJECTS.md), how they move in [ANIMATION.md](ANIMATION.md), their
lines in [STORY.md](STORY.md), Arabic agreement in [LANGUAGE.md](LANGUAGE.md), materials and colour in
[STYLE.md](STYLE.md). The design contract is the root `DESIGN.md`.

## 1. The cast in one line
Three porcelain dolls (Lina, Noor, Sami), one shy sheet ghost (the visitor) and, in the iPhone app only, a canary
in a brass cage. The dolls are "little souls" in English and «قلوب صغار» (little hearts) in Arabic, "never
spirits" (`src/locale-arc.js` header). There are no other people, no animals besides the canary, and no player
avatar: the player is the hand that cares.
<!-- check: src/locale-arc.js :: // (قلوب صغار), never spirits. -->

## 2. The three dolls (data)
One row per doll in `DOLLS` (`src/content.js`): body colour, hair colour, starting room, first wish, the four-day
wish rotation, favourite room, treasured keepsake and starting needs.

| id | colour / hair | lives in | favourite room | treasured keepsake | starting fullness / energy / comfort |
|---|---|---|---|---|---|
| lina | `0xc16a83` / `0x44313b` | kitchen | parlor | musicbox | 40 / 84 / 70 |
| noor | `0x789c95` / `0x604535` | bedroom | bedroom | mobile | 75 / 35 / 60 |
| sami | `0xa08ab4` / `0x3b3341` | studio | kitchen | bear | 80 / 70 / 35 |
<!-- check: src/content.js :: {id:'lina',color:0xc16a83,hair:0x44313b,room:'kitchen',wish:'tea',wishes:['tea','soothe','play','tea'], -->
<!-- check: src/content.js :: {id:'noor',color:0x789c95,hair:0x604535,room:'bedroom',wish:'rest',wishes:['rest','tea','soothe', -->
<!-- check: src/content.js :: {id:'sami',color:0xa08ab4,hair:0x3b3341,room:'studio',wish:'play',wishes:['play','rest','tea','soothe'], -->
- Each doll's starting weakness is the need its first wish answers: Lina is hungry (tea), Noor is tired (rest),
  Sami is low on comfort (play).
- Closeness has five levels at bond 0, 15, 35, 60 and 90 (`BOND_LEVELS`); each step after the first pays buttons
  and the wish reward is `8+2*bondLevel` (`wishReward`, `src/sim-queries.js`). The level names (Shy to Family) are
  STORY.md's.
<!-- check: src/content.js :: export const BOND_LEVELS=[0,15,35,60,90]; -->
- A doll is content when all three needs are at or above 55, or 45 with its treasured keepsake in the same room
  (`contentThreshold`, `src/sim-queries.js`).
<!-- check: src/sim-queries.js :: export const contentThreshold=(s,d)=>delighted(s,d)?45:55; -->

## 3. Who they are (words)
| doll | English bio | Arabic bio | role in the rituals |
|---|---|---|---|
| Lina «لينا» | "Keeper of the mint-tea ritual" | «لا تحلو الجلسة بلا شايها» | tea table (kitchen) |
| Noor «نور» | "A dreamer beside the jasmine window" | «تحلم قرب نافذة الياسمين» | moon chimes (bedroom) |
| Sami «سامي» | "Collector of keys and little stories" | «يجمع مفاتيح وحكايات صغيرة» | sewing (studio) |
<!-- check: src/locale-house.js :: "linaBio":"Keeper of the mint-tea ritual", -->
<!-- check: src/locale-house.js :: "samiBio":"يجمع مفاتيح وحكايات صغيرة", -->
The ritual owner per doll is `ACTIVITIES` in `src/content.js` (tea: lina, stitch: sami, lullaby: noor).
<!-- check: src/content.js :: {id:'stitch',resident:'sami',room:'studio',icon:'button',choices:['button','leaf','moon','heart'],seed:2}, -->
- The Arabic bio for Lina is a different line from the English (it says the gathering is not sweet without her
  tea), not a translation. That is allowed; the meaning (she is the tea keeper) matches.

## 4. How a doll is built (made in Blender, moved by the game; v1.4)
The owner asked for handcrafted bisque dolls like their pictures (2026-12-27). One script, `scripts/dolls/build_dolls.py`,
models and paints all three; the differences are data (`DOLLS` in that script). It writes the light copies the game shows,
`public/dolls/*.json` and the shared pictures beside them; the game moves them (ANIMATION.md) and never changes their shape.
<!-- check: src/render/doll-models.js :: // The dolls are made in Blender (scripts/dolls/build_dolls.py --game) and come as one small JSON each beside a handful -->
- **Size:** two and a half heads tall, 1.33 in her own units, shown at 0.90. The script and the game share one set of joints
  (`src/render/doll-measures.js`); a test holds the two together.
<!-- check: src/render/doll-measures.js :: export const SHOULDER=[.135,.815,-.022],UPPER=.158,FORE=.152; // shoulder to elbow, elbow to wrist -->
- **Bisque:** matte unglazed porcelain (roughness 0.8, the owner's number), a faint sheen on the face; blush, lips, lashes and brows painted into the skin in thin layers. Ears have their own surface that does not shine.
<!-- check: src/render/doll-materials.js ::  bisque:()=>({roughness:.8}), -->
- **Skin lets light in** (`src/render/translucent.js`, v1.1): red goes furthest, then green, then blue, so the edge between light
  and shade on a face is soft and warm; an ear is softer than a head. As much light leaves the skin as before: never a
  glow, never wax.
<!-- check: src/render/translucent.js :: export const SKIN=[.15,.065,.03]; -->
- **An edge of light** on the side towards the back of the house, soft by day, clearer at night: LIGHTS.md §6a. Never an outline.
- **Eyes:** dark glass beads behind the lids, a deep brown iris almost as wide as the opening, a sliver of dull white
  (`#b8a398`) and no bright painted star. Never a white ring around the iris. Lids, smile and brows are three shapes the
  face can take (`blink`, `smile`, `brow`).
- **The owner's three sheets** (27 December 2026) are the model: each doll from the front, a quarter, the side and the back.
  Where this text and a sheet differ, the sheet is right. Log of the passes: `studio/play/dolls-passes.md`.
- **Hair:** wool, made strand by strand over an undercoat, with a few loose fibres. Lina: cool dark brown, centre parting,
  two plaits with beige bows and full soft tassels. Noor: lighter reddish brown, two braided buns, curls at the brow,
  ringlets. Sami: dark brown, thick locks swept from a parting above his left eye, pointed ends, his ears always free.
- **Clothes:** washed linen with gathered folds. **Girls:** dress and apron of one cloth (Lina dusty rose, Noor cream), a lace
  collar all round, lace at the wrists and hem, two strips down the bodice (Lina stitched, Noor lace), a flower on the
  chest and a garland on the apron that climbs at its corners, a closed seam with small knots behind; full sleeves (Noor's
  shorter), bare legs, beige ankle socks, brown shoes with a strap and a buckle. **Sami:** cream collarless shirt with one button, sleeves
  turned up below the elbow over bare forearms; dusty blue dungarees with a pocket and a stitched star, straps that
  cross on his back, turned-up legs; laced brown shoes, round dull-brass spectacles, always.
- **Palette** (sRGB, `DOLLS` in the script): skin `#f0ceb7` (Sami `#ecc9b0`). Lina cloth `#c68f83`, hair `#6b5a54`; Noor cloth
  `#e3d7c7`, hair `#907262`; Sami dungarees `#7d8d9b`, shirt `#dccfbd`, hair `#584b46`. Lace `#f4e9d8`, `#fff8ec`; socks
  `#c4a68f`; shoes `#7a5a4b`, Sami's `#664a3e`; brass `#8f7c5c`. The shade in the folds is multiplied in.
<!-- check: scripts/dolls/build_dolls.py ::     'lina': dict(dress='c68f83', trim='f4e9d8', hair='6b5a54', tie='ccae99', shoe='7a5a4b', seam='c58a7d', -->
- **Weight:** about 170,000 triangles for the three together (a test holds each doll's count), 5.1 MB with the pictures.
- The painted family portrait in the house still shows them in plain colours (`DOLL_SKIN`).
Gate: `tests/heirloom-dolls-2026-12-27.test.mjs` and `tests/bisque-dolls-2026-12-27.test.mjs`.

## 5. The visitor (the sheet ghost)
- Built by `createGhost` in `src/render/dolls.js`: a lathe-turned sheet with a wavy seven-lobe hem, near-white
  cloth `0xf1e8e7` at opacity .94 with a faint lilac emissive, two ink eyes, pink cheeks, a small mouth, a hidden
  smile mesh (`visitor-smile`) and a soft lilac halo sprite. It starts hidden.
<!-- check: src/render/dolls.js ::  const material=new T.MeshStandardMaterial({color:0xf1e8e7,roughness:.64,transparent:true,opacity:.94, -->
- It is shy, never a threat: `DESIGN_RULES.md` rule 2 ("shy ghost; dread comes from implication") and rule 1 (no
  jump scares). At night it waits to be greeted for one whisper a night (STORY.md), borrows one small thing a night
  (OBJECTS.md, the mischief items) and, after the closed door opens, trades gifts.
- It has no name and no spoken line of its own in the code; the whispers are written as what the house noticed.

## 6. The canary (iPhone app subscription)
- Drawn in `src/render/canary.js`: bird `0xf2cf5b`, wing `0xe0b33f`, beak `0xe59a4c`, cage cloth `0xd9b6b0`, in a
  brass cage by the sitting-room window. It is never picked, saved or counted (header comment).
<!-- check: src/render/canary.js :: const BIRD=0xf2cf5b,WING=0xe0b33f,BEAK=0xe59a4c,CLOTH=0xd9b6b0; -->
- Behaviour: sings by day, more at dusk (clock 96), softly in the first half of the night, then sleeps under a
  cloth (clock 180); on a visitor night it goes silent at dusk and faces the room the visitor comes to first
  (`CANARY_DUSK`, `CANARY_SLEEP`, `canaryWatch`).
<!-- check: src/sim-mischief.js :: export const CANARY_DUSK=96,CANARY_SLEEP=180; -->
- Voice: a dry morning line after a visitor night, ten of them (`canaryMorning-0` to `-9`, `src/locale-store.js`).
  It is the one comic character; the dolls are tender, the canary is a bad liar.

## 7. Grammatical gender of the cast (Arabic)
- Lina is feminine in every source. Sami is masculine in every source.
- **Noor is feminine, in both languages** (decided 2026-12-22 under the owner's delegation of 2026-12-21: the model wears
  a dress, apron and ribbon, and the English already said "her"). Gate: `tests/noor-is-she-2026-12-22.test.mjs`.
<!-- check: src/locale-mischief.js :: own doll, so Arabic agreement never depends on a placeholder: Lina and Noor are she, Sami is he. -->
<!-- check: src/locale-arc.js :: // Lina and Noor are she, Sami is he, in both languages (decided 2026-12-22). -->

## Recipes

### Recipe: Add or change a doll trait
1. Change the data row in `DOLLS` (`src/content.js`) only; IDs are save contracts, so never rename `lina`, `noor`
   or `sami` (`src/content.js` line 1 comment).
2. If the look changes, change that doll's row in `DOLLS` (or the part's function) in `scripts/dolls/build_dolls.py`, then
   write the light copies again, once per doll (about 15 s each, Blender 5):
   `blender -b --factory-startup -P scripts/dolls/build_dolls.py -- --out public/dolls --game --doll lina`.
   Never edit the files in `public/dolls` by hand.
3. Update the bio or wish copy in `src/locale-house.js` in both `en` and `ar`, keeping the doll's Arabic gender
   (§7) and the player address rule in LANGUAGE.md.
4. Update §2 to §4 here and the tags.
Gate: `npm test` (726 at HEAD), then `npm run build:debug && python3 scripts/art_check.py` and view the doll
screenshots at 390x844.

### Recipe: Give a character a new line
1. Decide the speaker: a doll (wish, bio, memory), the house (whisper, notice) or the canary (morning slip). The
   visitor does not speak.
2. Write English and fusha Arabic side by side in the matching `src/locale-*.js` table (STORY.md says which).
3. Check agreement against §7 and the ungendered player address in LANGUAGE.md; do not use the banned root or
   «اضغط» for a tap.
4. Run the studio Arabic lint on the repo.
Gate: `npm test` (`tests/arabic-agreement.test.mjs`, `tests/no-ambiguous-words.test.mjs`), then
`python3 ~/Projects/tas-studio-notes/bibles/gates/arabic_lint.py ~/Projects/Bait-Al-dumiah` shows no new finding.

## Contradictions found
- The store says the canary hangs "in the liwan" (product descriptions in `ios/store/listing.json`) and "by the
  sitting-room window" (description); the game names that room "The jasmine sitting room" and never says liwan
  in shown copy. `BaitConfig.swift` and `canary.js` also say liwan.
- The review notes in `ios/store/listing.json` place the sitting room at "top-right room, ground floor"; in
  `ROOMS` (`src/content.js`) the parlor is right and on the ground floor (`y:0`), not top.
- The product descriptions sell the canary as "Company, nothing else" / «رفقة لا أكثر», and the review notes say
  "cosmetic company only"; the in-app card (`canaryNote`) and `canaryWatch` give subscribers a signal: on a visitor
  night it falls silent at dusk and faces the room the visitor comes to first. Free players see that room later,
  and the card says "It finds nothing for you", but an early direction is more than company. The store text and the
  card should say the same thing.
<!-- check: src/locale-store.js ::   canaryNote:'A canary by the sitting room window. It sings by day, and softly into the night. On a night the '+ -->

## Changelog
- v1.4 · 2026-12-27: the owner's three turnaround sheets ("Match these dolls", then "Iterate 40 times"): cut, hair, clothes and colours (§4).
- v1.3 · 2026-12-27: the owner asked for the dolls of their pictures, then to finish them: made in Blender, moved by the game (§4).
- v1.2 · 2026-12-27: the owner asked for matte bisque, solid dark bead eyes and painted blush (§ body).
- v1.1 · 2026-12-27: the owner asked for subsurface scattering: light goes into the dolls' skin (§ body).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
