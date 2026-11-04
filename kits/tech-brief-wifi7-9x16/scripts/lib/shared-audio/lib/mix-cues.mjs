// Lay sfx one-shots onto a rendered bed at given times (seconds, usually beat times from beats.json).
import { SR, addInto, peakOf, dbToLin } from './dsp.mjs';
import { SFX } from './sfx-voices.mjs';

/**
 * cues: [{ sfx: 'whoosh', at: seconds, gain?: 0..1, dur?: seconds }]. `at` is where the sound should land;
 * whoosh and riser end on that time (they lead into it), all others start on it.
 * Returns new {l, r}, scaled down only if the result would pass the -1 dBFS ceiling.
 */
export function mixCues(bed, cues) {
  const l = Float32Array.from(bed.l), r = Float32Array.from(bed.r);
  for (const c of cues) {
    const s = c.dur ? SFX[c.sfx](c.dur) : SFX[c.sfx](), lead = c.sfx === 'whoosh' || c.sfx === 'riser' ? s.l.length : 0;
    const pos = Math.round(c.at * SR) - lead, g = c.gain ?? 0.6;
    addInto(l, s.l, pos, g); addInto(r, s.r, pos, g);
  }
  const ceiling = dbToLin(-1), p = peakOf(l, r);
  if (p > ceiling) for (let i = 0; i < l.length; i++) { l[i] *= ceiling / p; r[i] *= ceiling / p; }
  return { l, r };
}
