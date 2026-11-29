# CLAUDE.md

**Read `AGENTS.md` first** (workflow, guards, standing rules). Day-to-day conventions for Bait Al-dumiah (بيت الدمية), a mobile-first 3D dollhouse simulation:

- `npm install`, `npm run dev` (http://127.0.0.1:4177, set `PORT` to change), `npm run verify` (tests + build), `npm run test:browser` (needs Playwright; set `PORT`, `CHROMIUM_PATH`).
- Simulation and rules live in `src/simulation.js`; `src/content.js` holds data; `src/render/` is Three.js; UI is DOM in `src/ui.js` plus feature `*-ui.js` modules. Layers: content, simulation, render, ui, main.
- Saves: key `bait-al-dumiah.v1`; `restore()` whitelists and clamps every field. Test corruption and storage failure when touching it.
- Copy through `i18n.js` in English and Arabic; verify RTL.
- 44px targets, `env(safe-area-inset-*)`, reduced motion respected, audio only after a gesture.
- Tests use `node --test tests/*.test.mjs` with behavior assertions.

## Tas Games studio
This repo is one game in the Tas Games studio (~/Projects/tas-games-studio, its games/ folder). Work from the studio:
open Claude at ~/Projects/tas-games-studio. Opened here instead, the studio's RULES.md loads only after you approve
its import the first time (it sits outside this folder).
- This game's card, own rules and notes: studio/CARD.md (next job under "Open work"), studio/RULES.md if present,
  studio/ notes, studio/play/ (play and critic logs), studio/game.json (its identity).
- Task list: TODO.md. Run: `npm run dev`, `npm test`, `npm run verify`. Commit only when `npm test` shows 0 failures.
- When rules disagree: approvals, money, store, builds and schedules follow the studio RULES.md; code, architecture,
  design, style and this repo's git flow follow this repo's own docs (AGENTS.md, ARCHITECTURE.md, docs/).
