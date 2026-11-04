// Scene timing for a product promo, fitted to a measured music track (assets/audio/music/library.json).
// Pure functions (no I/O) so the maths is unit-tested: scripts/tests/promo-slots.test.mjs.
//
// Story: open (ends on the track's drop) → one card per product (one bar; soft-luxe two bars) → word slam / phrase →
// finale (a drifting photo wall, then the call to action). The music hit lands exactly where the call to action starts.
// The track is stretched or shortened by whole bars (loop splice) so the hit meets it; the remainder under a bar
// lengthens the wall phase — never a cut off the beat.

export const BAR = 2; // 120 BPM, 4/4
export const CARD = 2.0, OUTRO = 4.0, GRID_MIN = 3.0, MAX_PRODUCTS = 6;
/** Seconds one product card lasts: a bar in the fast looks, two bars in soft-luxe (slow fades need room). */
/** Looks whose slam is a phrase that builds word by word (the others hit one word per beat). */
export const PHRASE_LOOKS = new Set(["soft-luxe", "editorial-mono"]);
export const cardLength = (style) => (PHRASE_LOOKS.has(style) ? 4.0 : CARD);
export const SCENE_LABELS = { open: "OPEN", card: "PRODUCT", slam: "SLAM", grid: "RANGE", outro: "CONTACT" };

const round = (x) => Math.round(x * 1000) / 1000;

/** Word slam: half a beat per word for 5+ words, a full beat for fewer; length rounds up to a half bar-beat. */
export function slamTiming(wordCount, style) {
  const k = Math.max(1, wordCount);
  if (PHRASE_LOOKS.has(style)) return { interval: 0.5, duration: Math.max(2.5, Math.ceil((k * 0.5 + 1) / 0.5) * 0.5) }; // a phrase that builds word by word
  const interval = k <= 4 ? 0.5 : 0.25;
  const duration = Math.max(1.5, Math.ceil((k * interval + 0.4) / 0.5) * 0.5);
  return { interval, duration };
}

/**
 * Plan the music edit so that the track's hit (or a made impact when it has none) meets the end card.
 * track: { drop, loop:[a,b], energyEnd, hit|null, end }. body: seconds between the drop and the end card.
 * Returns { segments:[[from,to]...], slack, outroAt, hit, synthHit, total }. Throws when the content is too short.
 */
export function planMusic(track, body) {
  const [L0, L1] = track.loop;
  const loopLen = L1 - L0;
  if (!(loopLen >= BAR)) throw new Error(`track loop [${L0}, ${L1}] is shorter than one bar`);
  const drop = track.drop;
  const extra = (seconds) => {
    const out = [];
    for (let left = seconds; left > 1e-6; left -= loopLen) out.push([L0, L0 + Math.min(loopLen, left)]);
    return out;
  };
  const clean = (segs) => segs.filter(([a, b]) => b - a > 1e-6);
  if (track.hit != null) {
    const delta = drop + body - track.hit; // how far the hit must move later (+) or earlier (-)
    let segments, slack;
    if (delta >= -1e-6) {
      const add = Math.ceil(delta / BAR - 1e-6) * BAR;
      slack = add - delta;
      segments = [[0, L1], ...extra(add), [L1, track.end]];
    } else {
      // cut whole bars while the hit stays at or after the end card; the remainder lengthens the recap grid
      const cut = Math.floor(-delta / BAR + 1e-6) * BAR;
      if (L1 - cut < drop) throw new Error(`content is ${round(-delta)} s too short for this track: add products or pick another track`);
      slack = -delta - cut;
      segments = [[0, L1 - cut], [L1, track.end]];
    }
    const outroAt = drop + body + slack;
    return { segments: clean(segments), slack: round(slack), outroAt: round(outroAt), hit: round(outroAt), synthHit: false, total: round(outroAt + OUTRO) };
  }
  // No hit in the track: the end card is pushed to the next bar line (the recap grid holds longer) so the made impact
  // lands on a downbeat; full energy must last until just past the end card start.
  const slack = (BAR - ((body % BAR) + BAR) % BAR) % BAR;
  const outroAt = drop + body + slack;
  const add = Math.max(0, Math.ceil((outroAt + 1 - track.energyEnd) / BAR - 1e-6) * BAR);
  return { segments: clean([[0, L1], ...extra(add), [L1, track.end]]), slack: round(slack), outroAt: round(outroAt), hit: round(outroAt), synthHit: true, total: round(outroAt + OUTRO) };
}

/** Full timing: scene list (id, start, duration, label), slam interval and the music plan. The finale holds the photo
 *  wall (GRID_MIN + slack) and then the call to action (OUTRO); its `cta` is the offset where the call to action starts. */
export function computeSlots(data, track) {
  const n = Math.min((data.products || []).length, MAX_PRODUCTS);
  if (n < 1) throw new Error("data/product.json needs at least one product");
  const words = (data.slam?.words || []).length;
  const slam = slamTiming(words, data.style);
  const hasSlam = words >= 2;
  const card = cardLength(data.style);
  const body = n * card + (hasSlam ? slam.duration : 0) + GRID_MIN;
  const music = planMusic(track, body);
  const scenes = [];
  let t = 0;
  const push = (id, duration, label, extra = {}) => { scenes.push({ id, start: round(t), duration: round(duration), label, ...extra }); t += duration; };
  push("open", track.drop, "OPEN");
  for (let i = 0; i < n; i++) push(`card-${i + 1}`, card, `PRODUCT ${i + 1}`);
  if (hasSlam) push("slam", slam.duration, "SLAM");
  push("finale", GRID_MIN + music.slack + OUTRO, "FINALE", { cta: round(GRID_MIN + music.slack) });
  return { duration: round(t), scenes, slamInterval: slam.interval, music };
}
