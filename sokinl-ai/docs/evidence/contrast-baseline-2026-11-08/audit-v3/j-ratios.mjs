import path from "node:path";
import { probeSurfaces, measureTextEvidence, selectTextRepresentatives, resolveTextColor, probeTextPixels, closeSurfaceBrowser } from "../../tools/kit-style-contrast.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " "));
for (const c of ["j1-edgeband", "j2-insetshadow", "j3-matchindex"]) {
  const dir = path.join(DIR, c);
  const probe = await probeSurfaces(dir, { collectBlocks: false, collectText: true, settleMs: 400 });
  const errs = [];
  await measureTextEvidence(probe, dir, errs, "nr");
  const reps = selectTextRepresentatives(probe.texts || []);
  const out = reps.map((rep) => { const r = resolveTextColor(rep); return { text: rep.text, sel: rep.selector, ok: r.ok, ratio: r.ratio && Math.round(r.ratio * 100) / 100, src: r.bgSource, bg: r.bgPixel, thr: r.threshold, skipped: !!r.skipped, reason: r.reason }; });
  console.log(`### ${c}:`, JSON.stringify(out));
}
await closeSurfaceBrowser(); process.exit(0);
