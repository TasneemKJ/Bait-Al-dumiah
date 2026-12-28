# Bait Al-dumiah pipeline bible
Status: draft v1 · 2026-11-29 · written from the code as of commit 37e869a; describes the game as it is
Locked: v1.1 · 2026-12-27 · changes need the owner

How source becomes the web game and the iPhone app, what the gates are, and how a purchase is wired. Hidden
`check:` tags hold the exact text in the named file; they were checked against HEAD with a tag checker when this
was written (there is no bibles test in this repo). Neighbours: what is sold and how it is worded in
[STORY.md](STORY.md) §6, the card in [UI.md](UI.md) §5, art made in code in [STYLE.md](STYLE.md). The studio
shipping rules are `~/Projects/tas-studio-notes/bibles/SHIP-AND-STORE.md`.

## 1. Source to web
- Plain ES modules in `src/`, Three.js 0.180.0 from `node_modules` (`package.json`). Every mesh,
  texture and icon but the three dolls is made in code at runtime (STYLE.md). The dolls are written by
  `scripts/dolls/build_dolls.py --game` in Blender into `public/dolls` (recipe in CHARACTERS.md); JSON, not `.glb`,
  because the iPhone shell does not serve that type. There are no image-generation recipes, no `art/assets.json`
  and no palette gate in this repo.
<!-- check: package.json ::     "three": "0.180.0" -->
- `npm run build` runs `scripts/build.mjs`: one minified `game.js` and one `game.css` with esbuild, Three.js copied
  beside them into `dist/vendor`, `public/` copied, `CREDITS.md` shipped as `credits.txt`. A production build
  replaces `src/debug-seam.js` with an empty function, so `?debug=1` does nothing in a shipped copy;
  `npm run build:debug` (`BAIT_DEBUG=1`) keeps it for the browser checks.
<!-- check: scripts/build.mjs :: // A production build replaces src/debug-seam.js with an empty installDebug, so ?debug=1 does nothing -->
- The size gate runs after every build: at most 500 KiB of JavaScript, gzip (`JS_BUDGET_GZIP_BYTES`,
  `scripts/check-size.mjs`).
<!-- check: scripts/check-size.mjs :: export const JS_BUDGET_GZIP_BYTES = 500 * 1024; -->
- The web build is free and fully open: `OPEN_ACCESS` gives the fifth room to everyone and no canary
  (`src/access.js`).
<!-- check: src/access.js :: export const OPEN_ACCESS=Object.freeze({fifthRoom:true,canary:false,bought:false}); -->

## 2. Web to iPhone
- "The iPhone app is a thin native shell around the web game" (`ios/README.md`): Xcode's "Copy the game" phase
  copies `dist/` into the app as `game/`, and TasKit (`../tas-engine/ios`) serves it offline from
  `baitaldumiah://app/` in a `WKWebView`.
<!-- check: ios/README.md :: The iPhone app is a thin native shell around the web game. -->
- `ios/BaitAlDumiah/BaitConfig.swift` holds everything TasKit needs: scheme, save prefix, flush hook, the product
  catalog, legal links and Game Center. Its persisted names "never rename after a build has shipped".
- App version 1.4.5 (`MARKETING_VERSION` in the Xcode project); bundle `Tas.BaitAlDumiah`.
<!-- check: ios/BaitAlDumiah.xcodeproj/project.pbxproj :: MARKETING_VERSION = 1.4.5; -->
- Saves: localStorage key `bait-al-dumiah.v1` (`SAVE_KEY`, `src/content.js`), copied natively to a vault file;
  `restore()` whitelists and clamps every field (`ARCHITECTURE.md` rules 2 and 6).

## 3. Purchases
| product | type | USD | what the code does |
|---|---|---|---|
| `Tas.BaitAlDumiah.fifthRoom` | non-consumable | 4.99 | opens the door a crack, first mending done, first gift; later mendings cost 0 buttons |
| `Tas.BaitAlDumiah.canary.monthly` | auto-renewing | 1.99 | the canary in the parlor (CHARACTERS.md §6) |
| `Tas.BaitAlDumiah.canary.yearly` | auto-renewing | 14.99 | the same |
<!-- check: ios/BaitAlDumiah/BaitConfig.swift ::     static let fifthRoom = TasCatalogItem(key: "fifthRoom", productID: "Tas.BaitAlDumiah.fifthRoom", kind: .nonConsumable) -->
<!-- check: src/access.js ::  s.door=1;if(!s.gifts.includes(VISITOR_GIFTS[0]))s.gifts.push(VISITOR_GIFTS[0]);return true; -->
- The page asks the app at the moment of use and never saves the answer (`src/app-store.js`, `src/access.js`).
- A door begun in a save stays the player's; an imported save drops door progress unless the app owns The Fifth
  Room (`src/access.js`).
- Local StoreKit testing uses `ios/BaitAlDumiahTests/BaitAlDumiah.storekit`; store text lives in
  `ios/store/listing.json`, checked by `ios/store/check-listing.mjs`.

## 4. Gates
- `npm test`: `nice -n 10 node --test --test-concurrency=3 tests/*.test.mjs` (at most three workers, 2026-12-28), 726 tests at 37e869a, all passing (`tests/architecture.test.mjs`
  also enforces layers, 500 lines and 40 kB per module, 120 characters per line).
<!-- check: package.json ::     "test": "nice -n 10 node --test --test-concurrency=3 tests/*.test.mjs", -->
- `npm run verify` = lint + test + build (the fast CI gate). Browser journeys (`scripts/*.py`, Playwright) are
  manual or weekly (`README.md` "Checks").
- iOS: `xcodebuild ... test` (`ios/README.md`); release by `ios/release/upload.sh` (`ios/RELEASE.md`). Studio rule:
  no TestFlight build unless the owner asks.

## Recipes

### Recipe: Ship a change from source to the app
1. Change `src/`; keep the layer rules (`ARCHITECTURE.md`); add copy in both languages.
2. `npm test`, then `npm run verify`; for anything visible, `npm run build:debug` and the matching `scripts/*.py`
   check, and view the screenshots at 390x844 in both languages.
3. Commit and push to `main`; nothing is published to the web.
4. Only when the owner asks for a build: from the repo at a pushed commit (studio rule: no git worktrees), with
   `tas-engine` beside it, `npm run build`, the iOS tests, then `ios/release/upload.sh` with a new `--build`.
Gate: `npm run verify` green, iOS tests green, and the TestFlight checklist in `ios/RELEASE.md`.

### Recipe: Add a purchasable product
1. Decide what already-built content it opens, by name (STORY.md §6); no new-content promise.
2. Add it to `Catalog.all` in `BaitConfig.swift`, to `BaitAlDumiah.storekit`, and to App Store Connect with the same
   ID; add it to `products` in `ios/store/listing.json` with both localizations.
3. Gate it in `src/access.js` (asked at use, never saved) and show it on the card (`src/store-ui.js`, copy in
   `src/locale-store.js`).
4. First-time products need the website "Add for Review" with the version (studio note); ask the owner about price.
Gate: `npm test` (`tests/app-store.test.mjs`, `tests/store-listing-compliance.test.mjs`), the iOS
`BaitStoreTests`, and `node ios/store/check-listing.mjs`.

## Contradictions found
- `ios/RELEASE.md` says to build from "a clean worktree" with `git worktree add`; the studio rule (owner
  2026-11-21) is never to use git worktrees.
<!-- check: ios/RELEASE.md :: `git worktree add --detach <dir>/Bait-Al-dumiah <sha>`, `ln -s …/tas-engine <dir>/tas-engine`, -->
- `scripts/check-size.mjs` says "Keep this checker identical in all six repos" with a 500 KiB budget; Almo7areboon's
  copy uses 540 KiB. `ARCHITECTURE.md` rule 5 states the budget as "dist at most 7.5 MB", a different measure.
- `package.json` says version 0.2.0; the app is 1.4. The review notes say Game Center is "new in 1.2" under the 1.4
  listing.
- `ios/RELEASE.md` says "549/549" tests on 2026-11-13; HEAD has 726. Counts in docs go stale; cite the command.
- `README.md` says there is no monetization (STORY.md).

## Changelog
- v1.1 · 2026-12-27: the dolls are written by a Blender script (§1).
- draft v1 · 2026-11-29: first write, from the code at 37e869a.
