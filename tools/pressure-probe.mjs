// Pressure probe (studio kit/PRESSURE.md): the first session from a fresh save, 1 s a turn (a blind player in turns
// mode acts about once a second of game time), under three policies. Prints one JSON line.
// idle: lights the lamp and never searches. attentive: reads only what the scene says (the slip: the owner's room and how wide the
// visitor hides; the cold breath `near` after a touch), one nook a second, 3 s after the take.
// spam: touches a random nook every second without reading anything.
// Loss unit: the owner's comfort (a lost thing costs LOST_COMFORT and a quiet day); holding: her comfort at the take.
import * as sim from '../src/simulation.js';
import { MISCHIEF_SPOTS, ROOMS } from '../src/content.js';

export const WINDOW = 240;
const rng = (seed) => () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const floorOf = (room) => ROOMS.find((r) => r.id === room)?.y ?? 0;

export function probe(policy, seed = 1, window = WINDOW) {
  const s = sim.createState(), r = rng(seed);
  let loss = 0, holding = 0, firstThreat = null, takenAt = 0, warnAt = null, slip = null, tried = new Set(), warm = null;
  let firstStakeLost = null;
  const warn = [];
  for (let t = 1; t <= window; t++) {
    // Day one's light stands until the first mystery is solved (2026-12-27): the threat is timed from there.
    if (sim.lightStands(s)) s.story.chapter = 1;
    sim.step(s, 1);
    // The house waits for the lamp (2026-12-24): every policy lights it when the light stops, so a night lasts what it did.
    if (sim.houseWaits(s)) { sim.changeLight(s); sim.step(s, 1e-3); }
    for (const e of s.events.splice(0)) {
      if (e.type === 'mischief-take') {
        takenAt = t; warnAt = null; tried = new Set(); warm = null; slip = { home: e.home, scope: e.scope, glint: e.glint, spot: e.spot };
        if (firstThreat === null) { firstThreat = t; holding = s.dolls.find((d) => d.id === e.doll).comfort; }
      }
      if (e.type === 'mischief-dawn' || e.type === 'mischief-dusk') warnAt = t;
      if (e.type === 'mischief-lost') {
        loss += sim.LOST_COMFORT; if (firstStakeLost === null) firstStakeLost = true;
        if (e.why === 'dawn' || e.why === 'night') warn.push(warnAt === null ? 0 : t - warnAt);
      }
    }
    const m = sim.missing(s);
    if (!m || policy === 'idle' || s.activities.active) continue;
    let spot;
    if (policy === 'spam') spot = MISCHIEF_SPOTS[Math.floor(r() * MISCHIEF_SPOTS.length)];
    else {
      if (t - takenAt < 3) continue;
      if (slip.glint) spot = MISCHIEF_SPOTS.find((p) => p.id === slip.spot);   // the glint is on the scene
      else spot = MISCHIEF_SPOTS.filter((p) => !tried.has(p.id) && (slip.scope === 'house' ||
          (slip.scope === 'room' ? p.room === slip.home : floorOf(p.room) === floorOf(slip.home))))
        .sort((a, b) => (b.room === warm) - (a.room === warm) || (b.room === slip.home) - (a.room === slip.home))[0];
    }
    if (!spot) continue;
    tried.add(spot.id);
    const res = sim.search(s, spot.id);
    if (res?.near) warm = spot.room;
    if (res?.found && firstStakeLost === null) firstStakeLost = false;
  }
  return { loss, holding, firstThreat, warn, firstStakeLost };
}

export const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);   // spam odds are 1-(11/12)^2 per night; 12 seeds were too noisy
if (import.meta.url === `file://${process.argv[1]}`) {
  const run = (p) => SEEDS.map((sd) => probe(p, sd));
  const mean = (rs) => rs.reduce((a, x) => a + x.loss, 0) / rs.length;
  const idle = run('idle'), attentive = run('attentive'), spam = run('spam');
  console.log(JSON.stringify({ windowSec: WINDOW, firstThreatSec: idle[0].firstThreat, holding: idle[0].holding,
    warnSec: idle.flatMap((x) => x.warn), policies: {
      idle: { loss: mean(idle), firstStakeLost: idle.every((x) => x.firstStakeLost === true) },
      attentive: { loss: mean(attentive), firstStakeLost: attentive.some((x) => x.firstStakeLost !== false) },
      spam: { loss: mean(spam) } } }));
}
