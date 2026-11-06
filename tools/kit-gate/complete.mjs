// Cổng đo "kit hoàn thiện": có thẻ trên lưới, có gif, có video YouTube đã xử lý, tỉ lệ khớp.
// Dùng: node tools/kit-gate/complete.mjs [--json]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

export function checkKit(id, ctx) {
  const missing = [];
  if (!ctx.types.has(id)) missing.push("types");
  if (!ctx.gifs.has(id)) missing.push("gif");
  const v = ctx.videos[id];
  if (!v || !v.youtubeId || v.status !== "processed") missing.push("video");
  if (v && ctx.aspect(id) && v.aspect !== ctx.aspect(id)) missing.push("aspect");
  return { ok: missing.length === 0, missing };
}

export async function loadContext(root = ROOT) {
  const m = await import(pathToFileURL(path.join(root, "sokinl-ai/app/kits.mjs")).href);
  const videos = JSON.parse(fs.readFileSync(path.join(root, "sokinl-ai/data/kit-videos.json"), "utf8"));
  const src = fs.readFileSync(path.join(root, "sokinl-ai/web/studio-3d-live.js"), "utf8");
  const body = src.match(/const TYPES = \[([\s\S]*?)\n\];/)?.[1] || "";
  const types = new Set([...body.matchAll(/^\s*\{ id:"([^"]+)"/gm)].map((x) => x[1]));
  const gifsDir = path.join(root, "sokinl-ai/web/thumbs");
  const gifs = new Set(
    (fs.existsSync(gifsDir) ? fs.readdirSync(gifsDir) : []).filter((f) => f.endsWith(".gif")).map((f) => f.replace(/\.gif$/, "")),
  );
  const aspect = (id) => (m.KITS[id] ? m.kitAspect(m.KITS[id]) : null);
  return { kits: m.KITS, videos, types, gifs, aspect };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ctx = await loadContext();
  const ids = Object.keys(ctx.kits);
  const json = process.argv.includes("--json");
  const rows = [];
  let bad = 0;
  for (const id of ids.sort()) {
    const r = checkKit(id, ctx);
    if (!r.ok) bad++;
    rows.push({ id, ...r });
    if (!json) {
      console.log(
        `${id.padEnd(20)} ${r.ok ? "hoàn thiện" : "THIẾU " + r.missing.join(",")}`,
      );
    }
  }
  if (json) console.log(JSON.stringify(rows, null, 2));
  else console.log(`\n${ids.length - bad}/${ids.length} kit hoàn thiện`);
  process.exit(bad === 0 ? 0 : 1);
}
