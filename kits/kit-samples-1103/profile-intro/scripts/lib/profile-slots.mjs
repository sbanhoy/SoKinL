// Scene timing for a profile intro, fitted to a measured music track (assets/audio/music/library.json).
// Pure functions (no I/O) so the maths is unit-tested: scripts/tests/profile-slots.test.mjs.
//
// Fixed anchors: the opening ends on the track's drop; the philosophy slam lands 1.5 s into its scene on the hit.
// The middle scenes (name … ecosystem) take whatever length their content needs; the music is stretched or
// shortened by whole bars (loop splice) so its hit meets the slam, and any remainder under a bar lengthens the
// photo wall (or the last middle scene) — never a cut off the beat.

export const BAR = 2; // 120 BPM, 4/4
export const SCENE_ORDER = ["open", "name", "journey", "stats", "events", "wall", "ecosystem", "philosophy", "outro"];
export const DEFAULT_LABELS = {
  open: "SIMPLIFY", name: "WHO", journey: "JOURNEY", stats: "IMPACT", events: "ON STAGE",
  wall: "THE WALL", ecosystem: "ECOSYSTEM", philosophy: "PHILOSOPHY", outro: "CONTACT",
};
const OPTIONAL = new Set(["journey", "stats", "events", "wall", "ecosystem"]);
const HIT_IN_PHILOSOPHY = 1.5, PHILOSOPHY = 3.5, OUTRO = 4.0, NAME = 2.5, WALL = 4.0, ECOSYSTEM = 2.5;

const round = (x) => Math.round(x * 1000) / 1000;
const count = (list, max) => Math.min((list || []).length, max);

/** Length each middle scene needs for this profile (0 = scene off). */
export function sceneLengths(profile) {
  const on = (id) => profile.scenes?.[id] !== false;
  const stations = count(profile.journey?.stations, 5);
  const stats = count(profile.stats?.items, 4);
  const events = count(profile.events?.items, 9);
  const photos = (profile.wall?.photos || []).length;
  const nodes = count(profile.ecosystem?.nodes, 10);
  return {
    name: NAME,
    journey: on("journey") && stations >= 2 ? (stations - 1) * 1.0 + 1.5 : 0,
    stats: on("stats") && stats >= 1 ? stats * 1.0 : 0,
    events: on("events") && events >= 1 ? 0.5 + events * 0.5 : 0,
    wall: on("wall") && photos >= 1 ? WALL : 0,
    ecosystem: on("ecosystem") && nodes >= 3 ? ECOSYSTEM : 0,
  };
}

/**
 * Plan the music edit: which spans of the trimmed track play in order, plus the slack added to a middle scene.
 * track: library entry { drop, loop:[a,b], energyEnd, hit|null, end }. middle: seconds of middle content.
 * Returns { segments:[[from,to]...], slack, phil, hit, synthHit, total }. Throws when the content cannot fit.
 */
export function planMusic(track, middle) {
  const [L0, L1] = track.loop;
  const loopLen = L1 - L0;
  if (!(loopLen >= BAR)) throw new Error(`track loop [${L0}, ${L1}] is shorter than one bar`);
  const drop = track.drop;
  const extra = (seconds) => { // `seconds` (a bar multiple) of loop material, starting on the loop's downbeat
    const out = [];
    for (let left = seconds; left > 1e-6; left -= loopLen) out.push([L0, L0 + Math.min(loopLen, left)]);
    return out;
  };
  if (track.hit != null) {
    const delta = drop + middle + HIT_IN_PHILOSOPHY - track.hit; // how far the hit must move
    let segments, slack;
    if (delta >= -1e-6) {
      const add = Math.ceil(delta / BAR - 1e-6) * BAR;
      slack = add - delta;
      segments = [[0, L1], ...extra(add), [L1, track.end]];
    } else {
      const cut = Math.ceil(-delta / BAR - 1e-6) * BAR;
      if (L1 - cut < drop) throw new Error(`content is ${round(-delta)} s too short for this track: add scenes/items or pick another track`);
      slack = cut + delta;
      segments = [[0, L1 - cut], [L1, track.end]];
    }
    const phil = drop + middle + slack;
    return { segments: segments.filter(([a, b]) => b - a > 1e-6), slack: round(slack), phil: round(phil), hit: round(phil + HIT_IN_PHILOSOPHY), synthHit: false, total: round(phil + PHILOSOPHY + OUTRO) };
  }
  // No hit in the track: full energy must last until the slams end; the dip and the hit are made in the mix.
  const phil = drop + middle;
  const needEnergy = phil + PHILOSOPHY;
  const add = Math.max(0, Math.ceil((needEnergy - track.energyEnd) / BAR - 1e-6) * BAR);
  const segments = [[0, L1], ...extra(add), [L1, track.end]].filter(([a, b]) => b - a > 1e-6);
  return { segments, slack: 0, phil: round(phil), hit: round(phil + HIT_IN_PHILOSOPHY), synthHit: true, total: round(phil + PHILOSOPHY + OUTRO) };
}

/** Full timing: scene list with start/duration/label, music plan, HUD tone flips. */
export function computeSlots(profile, track) {
  const len = sceneLengths(profile);
  const middleIds = ["name", "journey", "stats", "events", "wall", "ecosystem"].filter((id) => len[id] > 0);
  const middle = middleIds.reduce((s, id) => s + len[id], 0);
  const music = planMusic(track, middle);
  if (music.slack > 0) len[middleIds.includes("wall") ? "wall" : middleIds[middleIds.length - 1]] += music.slack;
  const labels = { ...DEFAULT_LABELS, ...(profile.hudLabels || {}) };
  const scenes = [];
  let t = 0, n = 0;
  const push = (id, duration) => {
    n += 1;
    scenes.push({ id, start: round(t), duration: round(duration), label: `${String(n).padStart(2, "0")} / ${labels[id]}` });
    t += duration;
  };
  push("open", track.drop);
  for (const id of middleIds) push(id, len[id]);
  push("philosophy", PHILOSOPHY);
  push("outro", OUTRO);
  const at = (id) => scenes.find((s) => s.id === id);
  const tones = [];
  const stats = at("stats");
  if (stats) {
    const flips = ["accent", "canvas", "invert", "canvas"];
    for (let i = 0; i < Math.round(stats.duration); i++) tones.push([round(stats.start + i), flips[i]]);
    tones.push([round(stats.start + stats.duration), "canvas"]);
  }
  const events = at("events");
  if (events) tones.push([round(events.start + 0.46), "photo"], [round(events.start + events.duration), "canvas"]);
  const wall = at("wall");
  if (wall) tones.push([round(wall.start), "photo"], [round(wall.start + wall.duration), "canvas"]);
  tones.sort((a, b) => a[0] - b[0]);
  return { duration: round(t), scenes, music, tones, optional: [...OPTIONAL].filter((id) => !len[id]) };
}
