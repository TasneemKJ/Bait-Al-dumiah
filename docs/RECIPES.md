# Bait Al-dumiah recipes, the index
Status: draft v1 · 2026-11-29 · written from the docs as of commit 37e869a
Locked: v1 · 2026-12-04 · changes need the owner

Every recipe in Bait Al-dumiah's docs, found by the job you want to do. A recipe lives in exactly one doc (its steps
and its gate); this page only points to it. Read that doc's rules before following its recipe. The names below were
taken from the `### Recipe:` headings when this was written: 28 recipes, 2 per doc, in 14 docs. The older notes in
`docs/` (`NATIVE-REVIEW.md`, `COMPARABLES.md`, the ledgers and audits) and the root `DESIGN.md` have no recipe
headings. There is no test yet that keeps this index and the docs in step. The test command is `npm test` (726
tests at 37e869a).

## By job
**The house and its places**
- [Add a place inside a room](WORLD.md) · [Retime the day](WORLD.md)

**Things**
- [Add a keepsake](OBJECTS.md) · [Add a hiding place for the visitor](OBJECTS.md)

**People**
- [Add or change a doll trait](CHARACTERS.md) · [Give a character a new line](CHARACTERS.md)

**Look**
- [Add a new material or finish](STYLE.md) · [Change an interface colour](STYLE.md)

**Light and dark**
- [Add a glow](LIGHTS.md) · [Retune a room's lamp](LIGHTS.md)
- [Give a new object a shadow](SHADOWS.md) · [Change shadow strength for the whole house](SHADOWS.md)

**Life and movement**
- [Add a piece of idle life](ATMOSPHERE.md) · [Change the night mood](ATMOSPHERE.md)
- [Add a doll action pose](ANIMATION.md) · [Retime a moment](ANIMATION.md)
- [Add a camera move](MOTION.md) · [Make a new animation respect reduced motion](MOTION.md)

**Sound**
- [Add a one-shot sound](SOUND.md) · [Change the house music](SOUND.md)

**Interface**
- [Add a sheet or a section to a sheet](UI.md) · [Add a key to the ring](UI.md)

**Words**
- [Write store copy or a purchase line](STORY.md) · [Add a whisper or a house line](STORY.md)
- [Ask a story question](STORY.md)
- [Add an Arabic line](LANGUAGE.md) · [Fix a gendered command](LANGUAGE.md)

**Building and shipping**
- [Ship a change from source to the app](PIPELINE.md) · [Add a purchasable product](PIPELINE.md)

## Whole jobs (several recipes in order)
- **The house's look changed:** take the loading pictures again: UI §1, the loading card's recipe.
- **A new keepsake:** OBJECTS "Add a keepsake" → STYLE "Add a new material or finish" (if it needs one) → SHADOWS
  "Give a new object a shadow" → LANGUAGE "Add an Arabic line" (its name) → PIPELINE "Ship a change from source to
  the app".
- **A new night event:** ATMOSPHERE "Change the night mood" → LIGHTS "Add a glow" → SOUND "Add a one-shot sound" →
  MOTION "Make a new animation respect reduced motion" → STORY "Add a whisper or a house line".
- **A new purchase:** PIPELINE "Add a purchasable product" → STORY "Write store copy or a purchase line" → UI "Add
  a sheet or a section to a sheet" → LANGUAGE "Fix a gendered command" (its buttons).
- **Closing the Arabic gate:** LANGUAGE "Fix a gendered command" (181 shipped lint hits plus at least 27 misses,
  LANGUAGE.md §6) → STORY "Write store copy or a purchase line" (Game Center text) → UI "Add a sheet or a section
  to a sheet" step 4 (check in Arabic).

## Contradictions found
- Two docs touch purchase wording: STORY.md §6 (the studio rules) and PIPELINE.md "Add a purchasable product" (the
  wiring). They agree; `DESIGN.md` "iPhone app: The Fifth Room and the canary" still owns what a purchase opens.
- Many gates name browser checks (`scripts/*.py`); none run in `npm test`, so a recipe can pass its first gate with
  the browser checks never run.

## Changelog
- draft v1 · 2026-11-29: first write, from the docs at 37e869a.
