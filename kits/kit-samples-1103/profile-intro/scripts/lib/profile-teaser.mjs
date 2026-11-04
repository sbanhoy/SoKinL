// The 15 s vertical teaser (a separate project made with new-project.mjs --aspect=portrait-9x16): four scenes cut
// from the same measured music track so its drop lands where the name appears. Pure functions, unit-tested in
// tests/profile-teaser.test.mjs. The four compositions live in lib/teaser/ and are copied into compositions/ by build-profile.
export const TEASER_SCENES = [
  { id: "teaser-hook", duration: 4.0, label: "01 / HOOK" },
  { id: "teaser-name", duration: 3.0, label: "02 / WHO" },
  { id: "teaser-stat", duration: 4.0, label: "03 / IMPACT" },
  { id: "teaser-signed", duration: 4.0, label: "04 / SIGNED" },
];

/** A portrait canvas (height > width) is the teaser; anything else is the landscape reel. */
export const isTeaserAspect = (aspect) => Number(aspect?.height) > Number(aspect?.width);

const round = (x) => Math.round(x * 1000) / 1000;

/** Slots for the teaser: the track is cut so its drop (and the hook length) coincide; the tail fades out in the mix. */
export function computeTeaserSlots(track) {
  let t = 0;
  const scenes = TEASER_SCENES.map((s) => {
    const out = { id: s.id, start: round(t), duration: s.duration, label: s.label };
    t += s.duration;
    return out;
  });
  const hook = scenes[0].duration;
  const from = track.drop - hook;
  if (!(from >= 0)) throw new Error(`track drop ${track.drop} s is earlier than the ${hook} s hook: pick another track`);
  if (from + t > track.end) throw new Error(`track ends at ${track.end} s, the teaser needs ${round(from + t)} s of it`);
  return {
    duration: round(t), scenes, tones: [], optional: [], teaser: true,
    music: { segments: [[round(from), round(from + t)]], slack: 0, phil: hook, hit: hook, synthHit: false, total: round(t) },
  };
}
