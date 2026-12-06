// A new player does not know where the needle is: two blind critics (2026-12-06) dragged from everywhere else and
// the stitching never moved. Until the needle has been held once, a soft ring pulses on its brass grip.
// Quiet by design: no text, no sparkle, it stops for good at the first grab.
export function grabCue(grabbedEver, completedSections, tMs) {
  if (grabbedEver || completedSections > 0) return { visible: false, scale: 1, opacity: 0 };
  const w = 0.5 + 0.5 * Math.sin(tMs / 1000 * Math.PI * 1.4);
  return { visible: true, scale: 1 + 0.35 * w, opacity: 0.25 + 0.4 * (1 - w) };
}

/** The ring on the grip, hidden until the cue shows it. T is three.js. */
export function buildGrabCue(T, needle, y, z) {
  const mat = new T.MeshBasicMaterial({ color: 0xf3dfae, transparent: true, opacity: 0, depthTest: false });
  const ring = new T.Mesh(new T.RingGeometry(0.058, 0.072, 32), mat);
  ring.name = 'stitch-grab-cue'; ring.renderOrder = 9; ring.visible = false;
  ring.position.set(0, y, z); needle.add(ring);
  return { ring, mat, grabbed: false };
}
/** Each frame: remember the first grab, then show or hide the ring. */
export function showGrabCue(c, stitch, tMs = performance.now()) {
  if (stitch.pressed) c.grabbed = true;
  const cue = grabCue(c.grabbed, stitch.completedSections, tMs);
  c.ring.visible = cue.visible; c.ring.scale.setScalar(cue.scale); c.mat.opacity = cue.opacity;
}
