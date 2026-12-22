// A held story item has one place to go: the next story object (sim-story.js takes the drop only there).
// Two blind critics (2026-12-06) held the item, dragged it to the wrong things and were refused four times,
// with no sign of where it fits. While an item is held, the object it fits gets a soft cream ring.
// Quiet by design: no words, no sparkle, the same palette as the grab cue.
import {storyStatus,storyPointing} from '../simulation.js';
import {INTERACTIVE_PROPS} from '../content.js';

// The targets the story accepts a held item on: the next object, when something is held. Every other key
// gets accepts:null, so it can never be cued.
// `pointing` is false while a chapter's question is open: then no ring gives the answer away.
export function dropTargetsFor(status, keys, pointing = true) {
  const next = pointing && status.next && status.held ? 'prop:' + status.next.object : null;
  return keys.map(key => ({ key, accepts: key === next ? status.held : null }));
}

// For each target that takes the held item: visible, with a slow soft opacity pulse. Nothing otherwise.
export function dropTargetCue(heldItem, targets, tMs) {
  if (!heldItem) return [];
  const w = 0.5 + 0.5 * Math.sin(tMs / 1000 * Math.PI * 1.1);
  return targets.filter(t => t && t.accepts === heldItem)
    .map(t => ({ key: t.key, visible: true, opacity: 0.22 + 0.2 * w }));
}

/** The flat ring on the top of a target, hidden until the cue shows it. T is three.js. */
export function buildDropTargetCue(T, parent) {
  const mat = new T.MeshBasicMaterial({ color: 0xf3dfae, transparent: true, opacity: 0,
    depthTest: false, depthWrite: false });
  const ring = new T.Mesh(new T.RingGeometry(0.5, 0.56, 40), mat);
  ring.name = 'drop-target-cue'; ring.renderOrder = 9; ring.visible = false;
  ring.rotation.x = -Math.PI / 2; parent.add(ring);
  return { ring, mat };
}
/** Each frame: shows the ring on the one target that takes the held item (at most one), or hides it. */
export function updateDropTargetCue(c, state, targets, hideGuides) {
  const status = storyStatus(state), keys = INTERACTIVE_PROPS.map(p => 'prop:' + p.id);
  const cues = state.paused || hideGuides ? [] : dropTargetCue(status.held,
    dropTargetsFor(status, keys, storyPointing(state)),
    state.settings.reducedMotion ? 0 : state.elapsed * 1000);
  const cue = cues[0], target = cue ? targets.get(cue.key) : null;
  if (!cue || !target) { c.ring.visible = false; return; }
  c.ring.visible = true;
  c.ring.position.set(target.position.x, target.position.y + target.scale.y / 2 + 0.012, target.position.z);
  c.ring.scale.setScalar(Math.max(0.55, Math.max(target.scale.x, target.scale.z) + 0.16));
  c.mat.opacity = cue.opacity;
}
