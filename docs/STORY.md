# Bait Al-dumiah story bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.4 · 2026-12-28 · changes need the owner

What the house tells, in what order, in what voice, and the rules for the words that sell. Hidden `check:` tags
hold the exact text in the named file; they were checked against HEAD with a tag checker when this was written
(there is no bibles test in this repo). Neighbours: the speakers in [CHARACTERS.md](CHARACTERS.md), the things in
the stories in [OBJECTS.md](OBJECTS.md), the clock and calendar in [WORLD.md](WORLD.md), Arabic grammar and the
lint in [LANGUAGE.md](LANGUAGE.md), the screens that show the lines in [UI.md](UI.md). The long design record is the
root `DESIGN.md`; ideas there marked backlog are not in the game.

## 1. The premise in one line
"Three dolls live here. In their portrait, a fourth chair is empty." (`homePromise`, `src/locale-store.js`; the English store promo
still opens with the older line, "A tiny home. Three little souls. A few beautiful secrets."). The house wants a fourth: someone small lives between the rooms, and caring for
the three dolls slowly makes room for them.
<!-- check: src/locale-store.js ::   homePromise:'Three dolls live here. In their portrait, a fourth chair is empty.', -->

## 2. Voice
- **Cute, then a little wrong.** Lines are warm and short, and the unease is in one detail left unexplained ("The
  fourth set stops at a closed door. None leads back.", `small-footstepsText`). Dread comes from implication, never
  from a scare (`DESIGN_RULES.md` rule 2).
<!-- check: src/locale-house.js :: "stops at a closed door. None leads back.", -->
- **Dry humour for small losses.** The visitor's borrowed things get mock elegies ("The little spoon departed under
  mysterious circumstances. No one attended its funeral.", `src/locale-mischief.js`), and the canary's morning
  lines are a bad liar's alibis (CHARACTERS.md §6).
<!-- check: src/locale-mischief.js ::   'elegy-teaspoon-0':'The little spoon departed under mysterious circumstances. No one attended its funeral.', -->
- **The player is welcome, never blamed.** "Make yourself at home. There is no rush." (`objectiveReturn`). Nothing
  is lost for being away (no offline decay).
- Arabic is plain, warm fusha (`src/locale-keepsakes.js` header: "ar is simple, warm fusha (MSA)"). Titles may be
  written fresh in Arabic rather than translated (§4).
<!-- check: src/locale-keepsakes.js :: // Original game copy. ar is simple, warm fusha (MSA). -->

## 3. The order of a first week
1. **Intro** (12 s, three beats of 4 s, `INTRO_BEATS`): "A little house, waiting with its lamps lit." · "Three
   little souls live behind these walls." · "Start in the kitchen. Lina has the kettle on." (`src/i18n.js`).
<!-- check: src/i18n.js ::  introApproach:'A little house, waiting with its lamps lit.',introReveal:'Three little souls live behind these walls.', -->
2. **Day one:** care, a first wish, the first mystery in one standing morning, then a calm line
   (`calmDayOne`), first night and the visitor.
3. **Every night:** one whisper if the house is cozy enough (§5), the visitor borrows one thing; every third
   night it takes nothing and the music boxes wait for midnight.
4. **Visit 5:** the rain night; the dolls keep together in the parlor. **Visit 7:** Noor's day (`ARC`, WORLD.md §4).
5. **The end of the free arc:** all six whispers, all three stories and every corner loved gives
   `objectiveComplete`: "This house's story is complete; come by any day for tea."
<!-- check: src/locale-store.js ::   objectiveComplete:'Every whisper is heard and every corner is loved. This house’s story is complete; come by any '+ -->

## 4. The six whispers
`SECRETS` in `src/content.js`, in order; from the third on, each waits for a cozier house (`SECRET_COZY`: 0, 0, 45,
52, 60, 68 percent).
<!-- check: src/content.js :: export const SECRET_COZY=[0,0,45,52,60,68]; -->

| id | English title | Arabic title (not a translation) |
|---|---|---|
| music-box | The unwound lullaby | من أدار المفتاح؟ (who turned the key?) |
| small-footsteps | Four sets of footsteps | الخطوة الرابعة (the fourth step) |
| portrait | A change of expression | كرسي في الصورة (a chair in the picture) |
| jasmine | Jasmine in the dark | النافذة مغلقة (the window is shut) |
| tea-for-four | A cup for our guest | لمن الفنجان الرابع؟ (whose is the fourth cup?) |
| welcome-home | You were expected | غرفتك جاهزة (your room is ready) |
<!-- check: src/locale-house.js :: "portraitTitle":"A change of expression", -->
The last whisper, "Your room is ready. There are only four rooms.", is the hook for the closed door.

What they are for is said in one line (owner, 2026-12-29), under the first whisper, then at the head of the album until all six are heard:
"Hear all six whispers: each holds a trace of whoever the fourth chair belongs to." «اسمع الهمسات الستّ: في كلّ واحدة أثر من صاحب الكرسي الرابع.»
It promises traces and never the answer: no whisper says whose the chair is, and in the iPhone app the fifth room is bought.
<!-- check: src/locale-house.js ::   "whispersGoal":"Hear all six whispers: each holds a trace of whoever the fourth chair belongs to.", -->

## 5. The three object stories and the door
- `STORY_CHAPTERS` (`src/content.js`): **A friend with a loose seam** (mended-friend, 3 steps, 12 buttons), **The
  tune behind the wood** (lost-song, 4 steps, 16), **Tea for someone shy** (guest-tea, 4 steps, 20). Eleven steps in
  all; rewards pay once; "no purchase, waiting or mastery blocks the stories" (`README.md`).
<!-- check: src/content.js ::  {id:'guest-tea',icon:'tea',reward:20,steps:[ -->
- **The closed door:** five mendings, Oil the hinge (25), Sweep the threshold (40), Borrow the eleventh key (55,
  needs Sami at "Dear friends"), Light the little lamp (70), Open the fifth room (95, needs all six whispers)
  (`DOOR_STEPS`; titles in `src/locale-keepsakes.js`). 285 buttons in all. In the iPhone app the door belongs to
  The Fifth Room and the buyer pays no buttons (`doorCost`, `src/access.js`).
<!-- check: src/content.js ::  {id:'hinge',cost:25},{id:'dust',cost:40},{id:'key',cost:55,needs:'sami-dear'},{id:'lamp', -->
<!-- check: src/access.js :: export const doorCost=(step,access)=>accessOrOpen(access).bought?0:step.cost; -->
- **Closeness names:** Shy, Getting acquainted, Friends, Dear friends, Family (`bond0`-`bond4`).
- **Milestones:** 13 in `MILESTONES`, from first-care (5 buttons) to all-gifts (40), each paid only when collected.

### How a story is asked (2026-12-22)
The card asks; the house answers. "A friend with a loose seam" asks which thread and where it went. Two signs in two
rooms answer together: the red stitches left in Noor's bear (bedroom) and the mint leaf left on Sami's thread board
(sewing room), the same leaf as on the tin (kitchen). The tin holds three threads; a wrong one is refused at the machine
with the reason, and goes back. No text, glint, ring or arrow names a place until the player has asked for help three
times; the answer is then given plainly.
Asked herself while «who took it?» is open, Lina says nothing: she looks round at her tin, and its lid stands a little open
(2026-12-28).
<!-- check: src/sim-core.js :: export const askingWho=s=>seekingThread(s)&&storySigns(s).every(k=>s.story.seen?.includes(k)); -->

Each story asks in its own way, never the same trick twice:
- **"The tune behind the wood":** four notes, each a flower. Noor's string gives the order from the top down
  (lavender, rose, gold, mint); the stitched cloth gives the stem (mint left, rose middle, gold and lavender right). The
  cylinder has a pin per note; playing it says only whether it is the tune. The right tune goes home by itself.
  Once the string has been read, the pins wear its flowers in its order. Once the cloth has been found too, it hangs beside
  the cylinder, its stems as far apart as the places of the beads (owner, 2026-12-29: six beginners of six were lost carrying it in
  the head). Both signs are still found first; setting the flowers stays the player's.
<!-- check: src/sim-core.js :: export const clothAtHand=s=>seekingTune(s)&&Boolean(s.story.seen?.includes('flower-cloth')); -->
<!-- check: src/sim-core.js :: export const tuneInBloom=s=>seekingTune(s)&&Boolean(s.story.seen?.includes('flower-string')); -->
- **"Tea for someone shy":** the guest's cup by leaving out. The portrait shows heart (Lina), button (Sami), star (Noor)
  and an empty chair; the doorstep holds a paper star and a paper moon. So the guest drinks from the moon.
<!-- check: src/content.js :: export const TUNE_ORDER=['lavender','rose','gold','mint']; -->
<!-- check: src/content.js :: export const CUP_OWNERS={lina:'heart',sami:'button',noor:'star'},DOORSTEP_MARKS=['star','moon'],GUEST_CUP='moon'; -->
<!-- check: src/content.js :: export const STORY_QUESTIONS={'mended-friend':[3,1,1],'lost-song':[1,1,3,0],'guest-tea':[0,0,2,0]}; -->

## 6. Words that sell (studio rules applied here)
- Name exact content; never "all", "every", "full" or "onward" about what a purchase gives (studio rule, owner
  2026-11-22). The in-app card does this: "At once: the door opens a crack, its first mending done, a jasmine on the
  threshold. Then free mendings (Sami's key, six whispers), the room and its gifts. Paid once." (`fifthNote`).
<!-- check: src/locale-store.js ::   fifthNote:'At once: the door opens a crack, its first mending done, a jasmine on the threshold. '+ -->
- "All" may describe what is free: "The whole house is free" (`storeIntro`), "The four-room house and all its
  stories are free" (store description). "All six whispers" is a condition, not a promise.
- A subscription sells only what is already in the app and promises no new content or ongoing work (studio rule,
  2026-11-15). The canary card: "It finds nothing for you, and its songs are lines anyone reads free in Little
  souls." and on expiry "the canary flies home; nothing else changes" (`canaryNote`, `storeRenews`).
<!-- check: src/locale-store.js ::    'It finds nothing for you, and its songs are lines anyone reads free in Little souls.', -->
- Every line the canary sings is also written free in the journal (`tests/fifth-room-delivery.test.mjs`, "the
  canary sings nothing a free player cannot read").

## Recipes

### Recipe: Write store copy or a purchase line
1. List the exact things the purchase opens from the code (`src/access.js`, `welcomeFifthRoom`, `doorCost`) and
   name them; no "all/every/full/whole/onward" about paid content, no future content for the subscription.
2. Write English and fusha Arabic together: in-app lines in `src/locale-store.js`, store text in
   `ios/store/listing.json` (description, promo, product descriptions).
3. Keep the card, the listing and the review notes saying the same thing (§ Contradictions below lists drift).
4. Address the player without gender (LANGUAGE.md).
Gate: `npm test` (`tests/store-listing-compliance.test.mjs`, `tests/app-store.test.mjs`), then
`node ios/store/check-listing.mjs` and the Arabic lint.

### Recipe: Ask a story question
1. Write what the player must combine: two signs, in two rooms, that answer only together (rule G3). One sign says
   which, the other says where. Neither may say both.
2. Put each sign on a thing of the house (`sign:true` in `INTERACTIVE_PROPS`), with its look for VoiceOver
   (`object-<id>Story`, and `object-<id>MendedStory` for after).
3. Give the chapter its number of helps per step in `STORY_QUESTIONS`, and the lines `-ask`, `-short`, `-help-n`.
4. Offer the answer among others that look as likely, with a refusal that says why and returns it.
Gate: `tests/story-is-worked-out-2026-12-22.test.mjs` (no text, glint or ring names the answer before help) and
`tests/story-signs-2026-12-22.test.mjs`.

### Recipe: Add a whisper or a house line
1. A whisper needs an ID added at the end of `SECRETS` and a matching `SECRET_COZY` entry (`src/content.js`); old
   saves hold the index, so never insert in the middle.
2. Write the title and text in `src/locale-house.js` (`en` and `ar`): one odd detail, no explanation, no scare.
3. If a doll speaks, follow its Arabic gender (CHARACTERS.md §7).
4. Check `objectiveComplete` and the "six whispers" counts in copy and store text still hold; a seventh whisper
   changes them all.
Gate: `npm test` (`tests/story-copy.test.mjs`, `tests/content.test.mjs`, `tests/levantine-copy.test.mjs`).

## Contradictions found
- `README.md` says "There is no online account, cloud save, social system or monetization"; the iPhone app sells
  The Fifth Room and a canary subscription (`ios/store/listing.json`, `src/locale-store.js`).
- `DESIGN.md` "iPhone app" says "The mendings are still paid in earned buttons"; `doorCost` (`src/access.js`) makes
  them free for a buyer, and the store and card say "free of buttons" / "Then free mendings". DESIGN.md is stale.
<!-- check: DESIGN.md :: The mendings are still paid in earned buttons. -->
- `README.md` says the door "costs 430 buttons in all"; `DOOR_STEPS` adds up to 285 (25+40+55+70+95).
- The product description "The closed door opens at once, and then more" / «وبعدها أكثر» does not name what "more"
  is, against the studio rule to name exact content.
- `DESIGN.md` backlog lines promise subscribers new content ("For subscribers, a weekly broadcast with a new
  story"; the canary's songbook, "Something new every night for a subscriber"), against the owner's 2026-11-15
  subscription rule recorded later in the same file ("the canary brings nothing extra here and promises nothing").
  Neither is built; they must not reach store copy.
- The store promo calls the dolls "Three little souls" and the whisper titles "secrets"; the Arabic arc header says
  the dolls are «قلوب صغار», "never spirits", while the English name "souls" stays. The two languages give the cast
  different words on purpose; keep it so.
- The tea is poured by holding a cup and lifting the finger at the gold line; a tap is one splash (2026-12-22,
  `tests/tea-tap-pour.test.mjs`). Both store descriptions still tell the older ways (grab and tilt; a tap pours a cup)
  and are corrected in the next store draft.

## Changelog
- v1.4 · 2026-12-28: the owner's word of that day ("Do what u recommend"): the title line is a fact of this house (§1); asked who
  took the thread, Lina looks at her tin (§5); the string's flowers stay on the cylinder (§5).
- v1.3 · 2026-12-27: owner's yes to the first-minutes fixes; nothing interrupts the first mystery (§3).
- v1.2 · 2026-12-24: studio decision under the owner's word of 2026-12-21; the brass key is a question too (§5): its lock was named one step before.
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
- v1.1 · 2026-12-22: owner-delegated unlock (2026-12-21); the three stories are worked out from signs (§5).
