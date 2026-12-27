# Bait Al-dumiah characters bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.2 · 2026-12-27 · changes need the owner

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

## 4. How a doll is built (code art)
All three dolls come from one builder in `src/render/dolls.js`; differences are switches on `def.id`, not
separate models. There are no image files for the cast.
- **Body:** a gathered dress (`skirt`, `gatheredDressGeometry`) with a lace hem for Lina and Noor; Sami has no
  skirt and wears overalls (`createOveralls`), the others an apron with a fabric bow.
<!-- check: src/render/dolls.js ::  if(def.id==='sami')garments=createOveralls(body,def);else{garments=createApron(body,def); -->
- **Legs:** articulated, with sock, knee, ankle band and foot; Sami adds a tailored trouser leg.
<!-- check: src/render/dolls.js :: // One articulated leg: sock, knee, ankle band, foot and, for Sami, a tailored trouser leg. -->
- **Skin lets light in** (`src/render/translucent.js`, v1.1): red goes furthest, then green, then blue, so the edge between light
  and shade on a face is soft and warm; a finger, an ear or a nose is softer than a head. Skin colour and face paint are unchanged,
  and as much light leaves the skin as before: never a glow, never wax.
<!-- check: src/render/translucent.js :: export const SKIN=[.15,.065,.03]; -->
- **Bisque** (v1.2): skin is unglazed porcelain, matte with a faint sheen (roughness 0.8, sheen 0.2, no clearcoat).
<!-- check: src/render/doll-face.js ::  color: DOLL_SKIN, roughness: .8, sheen: .2, sheenRoughness: .72, -->
- **Eyes** (v1.2): solid dark beads set into the face, one material for all three dolls, no iris, no white and no painted
  light: the small glint is the house's own light on them. Lashes, lids, blink and brows are unchanged.
<!-- check: src/render/doll-face.js :: const bead = new T.MeshPhysicalMaterial({color: 0x140d0e, roughness: .24, ior: 2, -->
- **Cheeks** (v1.2): blush painted into the bisque, soft at the edge, a little wider and warmer than before.
- **Head:** a sculpted bisque head scaled `(.80,.88,.86)`, bead eyes, brows in the hair colour, nose, ears and
  mouth from `src/render/doll-face.js`; hair from `src/render/doll-hair.js`. Sami alone wears spectacles
  (`createSpectacles`, `src/render/doll-spectacles.js`).
<!-- check: src/render/dolls.js ::  const spectacles=def.id==='sami'?createSpectacles(head):null; -->
- **Sewn, not conical:** a scalloped collar and small seams on every doll (`createCollar`, comment in `dolls.js`).
- The face, hair and wardrobe files each have browser art checks (`tests/art-doll-*-checks.js`, run by
  `scripts/art_check.py`, not by `npm test`).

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
2. If the look changes, change the builder switch in `src/render/dolls.js` or the part file
   (`doll-face.js`, `doll-hair.js`, `doll-wardrobe.js`, `doll-couture.js`) for that `def.id`; keep one builder.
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
- v1.2 · 2026-12-27: the owner asked for matte bisque, solid dark bead eyes and painted blush (§ body).
- v1.1 · 2026-12-27: the owner asked for subsurface scattering: light goes into the dolls' skin (§ body).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
