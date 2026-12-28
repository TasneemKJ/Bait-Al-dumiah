# Bait Al-dumiah language rules (Arabic and English)
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.1 · 2026-12-24 · changes need the owner

How the game writes in its two languages, and where it stands against the studio's Arabic gate today. The studio
Arabic bible (`~/Projects/tas-studio-notes/bibles/ARABIC.md`) wins where the two differ. Hidden `check:` tags hold
the exact text in the named file; they were checked against HEAD with a tag checker when this was written (there is
no bibles test in this repo). Tone and what the lines say are [STORY.md](STORY.md); the cast's grammatical gender
is [CHARACTERS.md](CHARACTERS.md) §7; type and layout are [UI.md](UI.md). The older review record is
`docs/NATIVE-REVIEW.md` (its first tables are the pre-1.1 Levantine wording, kept as history).

## 1. Bilingual, both ways
- Copy lives in `src/i18n.js` and the domain tables `src/locale-rituals.js`, `locale-story.js`, `locale-house.js`,
  `locale-keepsakes.js`, `locale-mischief.js`, `locale-arc.js`, `locale-store.js`, merged by `src/locale-data.js`.
  Every English key has an Arabic form (`tests/arabic-agreement.test.mjs`, "every English key has an Arabic form").
<!-- check: tests/arabic-agreement.test.mjs :: test('every English key has an Arabic form',()=>{ -->
- Direction switches with the language on the root element (`src/hud-sync.js`).
<!-- check: src/hud-sync.js ::  document.documentElement.lang=s.settings.locale;document.documentElement.dir=s.settings.locale==='ar'?'rtl':'ltr'; -->
- **Digits are Arabic-Indic in Arabic** (٠-٩): `number()` formats with `ar-JO` (`src/locale-data.js`), and a test
  forbids Western digits and `%` in Arabic copy. This differs from some other Tas games that keep Western digits;
  inside this game it is consistent.
<!-- check: src/locale-data.js ::  return new Intl.NumberFormat(locale==='ar'?'ar-JO':'en',{maximumFractionDigits:0}).format(value); -->
- Prices are the App Store's own string, printed left to right inside the Arabic card (UI.md §5).
- Names stay in Latin letters inside Arabic: App Store, Apple, iPad, three.js, Tas (lint: 0 hits for Tas in Arabic
  letters).

## 2. Fusha only
Since 1.1 the register is Modern Standard Arabic everywhere (`docs/NATIVE-REVIEW.md` "1.1 fusha pass"); the copy
tables say "ar is simple, warm fusha (MSA)". The studio lint finds no dialect word (§6).
<!-- check: docs/NATIVE-REVIEW.md :: From version 1.1 the register is Modern Standard Arabic (fusha) everywhere -->

## 3. Addressing the player (studio rule X3, ARABIC.md rule 5)
- **What the repo decided.** `docs/NATIVE-REVIEW.md` records: "the player is addressed in the masculine singular, as
  before". This is the opposite of the studio rule, which allows only the input verbs «انقر» and «اسحب» (and
  «اضغط» for a named key or a long press) and asks for verbal nouns, the passive or lines about the dolls elsewhere.
  `DESIGN.md` does not decide player gender. The studio rule wins.
<!-- check: docs/NATIVE-REVIEW.md :: the player is addressed in the masculine singular, as before -->
- **Where the code stands.** Masculine commands are the norm on buttons, hints, ritual rules, door titles and Game
  Center text (§6): the care buttons «حضّر الشاي», «دثِّر للنوم» and «طمئِن», and «زيّت
  المفصل», «اكنس العتبة», «اترك القطعة», «عُد إلى البيت», «ابحث {room}» and «اشترِ» are commands to a man.
- Second-person verbs in narration are also masculine with tashkeel in places («وجدتَ ... وخِطتَ», `locale-story.js`;
  «وأنت ساهر», `locale-keepsakes.js`).
- English has no grammatical gender for "you"; the English copy uses plain imperatives.

## 4. Input verbs and the banned root
- A tap is «انقر» (32 occurrences in `src/`). A drag is «اسحب» (the chimes and the pot).
- «اضغط» appears twice, both for the Space key on a keyboard (`stitchKeyboardInstructions`, `chimeKeyboard`): allowed
  by ARABIC.md rule 3 ("a named key").
- The banned root (the owner's 2026-11-14 rule) has 0 hits in the lint, and `tests/no-ambiguous-words.test.mjs`
  guards `src`, `ios`, `index.html` and `film` (it leaves `docs/` out on purpose).
<!-- check: tests/no-ambiguous-words.test.mjs :: // docs/ keeps the old review tables as a record and ships with nothing, so it is left out. -->

## 5. Script and type
- Arabic headings use Tahoma (`[dir=rtl]` rules in `src/story.css`, `chime.css`, `gameplay.css`); there is no
  bundled Arabic web font.
- Letter-spacing: some rules reset it for Arabic (`src/home.css`, `chime.css`), but the lint finds 11 rules that
  space Arabic letters with no reset (§6). Arabic letters must never be spaced (ARABIC.md).
<!-- check: src/chime.css :: [dir=rtl] .chime-heading h2{font-family:Tahoma,sans-serif;letter-spacing:0;font-size:19px} -->

## 6. Studio Arabic lint, measured 2026-11-29
`python3 ~/Projects/tas-studio-notes/bibles/gates/arabic_lint.py ~/Projects/Bait-Al-dumiah` at commit 37e869a:
28 text files scanned, **195 findings**, exit 1.

| Category | Count | Notes |
|---|---|---|
| banned root | 0 | |
| Tas in Arabic letters | 0 | |
| dialect word | 0 | |
| «اضغط» for a tap | 2 | both are "press Space" keyboard lines: allowed (rule 3), true count 0 |
| masculine imperative to the player | 182 | 181 shipped (`src/` 178, `ios/game-center/progress.js` 3) plus 1 in `artifacts/` |
| letter-spacing on Arabic | 11 | `styles.css` 6, `hud.css` 2, `story.css` 2, `activities.css` 1 |

- **Masculine, by file:** `locale-story.js` 48, `i18n.js` 43, `locale-rituals.js` 31, `locale-house.js` 25,
  `locale-keepsakes.js` 22, `locale-store.js` 6, `game-center/progress.js` 3, `locale-arc.js` 2,
  `locale-mischief.js` 1, `artifacts/world-ui/report.json` 1 (a test artifact, not shipped).
- **Most common:** «اترك» 18, «عد» 10, «افتح» 10, «خذ» 9, «اختر» 8, «أمسك» 7, «أعد» 7, «انظر» 7, «ابدأ» 6, «ضع» 6.
- **Not true findings:** the bare «اسحب» forms (about 9) are an allowed input verb; the hits that pair it with
  «اترك» are still true for «اترك».
- **Misses (read by hand):** at least 27 more masculine commands the lint does not know: «ابحث» 11, «جرّب» 7,
  «استعد» 3, the door titles «زيّت»، «اكنس»، «استعر», the care buttons «حضّر»، «طمئِن»، «دثِّر», and «تفضّل».
- **Lint hits are not all true findings:** the 182 were counted, not read line by line; a few may be past tense or
  passive (for example «أشعل» in a door line can be «أُشعل»). Treat 182 as an upper bound for the lint's own list.
- **Not scanned:** Arabic in `film/exports/*.srt`, `film/youtube-upload-copy.md` (it has «أبقِ»، «صِل»، «اترك»،
  «اكتشف»), `ios/BaitAlDumiah/InfoPlist.xcstrings` and the `.storekit` file; the lint also scans `artifacts/`,
  which inflates counts with test output.

## Recipes

### Recipe: Add an Arabic line
1. Write the Arabic first, as Arabic, in the right `src/locale-*.js` table, then the English under the same key.
2. Address the player without gender (§3): a verbal noun («البدء»), the passive, or a line about a doll; the only
   commands are «انقر» and «اسحب».
3. Agree with the doll's gender (CHARACTERS.md §7); numbers through `n(...)` or `{placeholders}`, never typed digits.
4. Run the lint.
Gate: `npm test` (`tests/arabic-agreement.test.mjs`, `tests/no-ambiguous-words.test.mjs`), then
`python3 ~/Projects/tas-studio-notes/bibles/gates/arabic_lint.py ~/Projects/Bait-Al-dumiah` with no new finding.

### Recipe: Fix a gendered command
1. Take one finding from §6 (or a miss); find its key in the locale tables.
2. Rewrite as a verbal noun or about the doll: «دثِّر للنوم» → «التدثير للنوم» or «وقت النوم»; «اترك القطعة التي في يدك
   أولاً» → «القطعة في اليد تُترك أولاً». Keep it short enough for its button (44 px, 15 px floor, UI.md §4).
3. Change the matching English only if the meaning changes.
4. Rerun the lint and record the new count in §6.
Gate: `npm test`, the lint count drops, then `npm run build:debug && python3 scripts/ui_check.py` in Arabic at 375 px.

## Contradictions found
- `docs/NATIVE-REVIEW.md` sets masculine player address; the studio ARABIC.md rule 5 forbids it (§3).
- `DESIGN_RULES.md` rule 7 asks for "Levantine-warm Arabic" and `tests/large-text.test.mjs` calls the loading line a
  "bilingual Levantine saying"; the register is fusha since 1.1 and the studio rule is fusha only. "Levantine" there
  can only mean warmth of setting, not dialect; the rule text should say so.
<!-- check: DESIGN_RULES.md :: Every string in English and Arabic; Levantine-warm Arabic; no mixed-language leaks. -->
- `docs/NATIVE-REVIEW.md` says Noor is masculine; `src/locale-mischief.js` says feminine (CHARACTERS.md §7).
- The film's YouTube copy uses masculine commands; it is public text outside the lint's scan.

## Changelog
- v1.1 · 2026-12-24: studio decision under the owner's word of 2026-12-21; a count of buttons takes its form from the number: 8 أزرار, 45 زرّاً, 100 زرّ.
<!-- check: src/locale-data.js :: export function buttonsWord(locale,value){ -->
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
