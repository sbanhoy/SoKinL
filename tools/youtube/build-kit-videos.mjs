// Đọc kho video mẫu 41 kit và biên dịch thành file JS cho UI đọc offline.
// Dùng: node tools/youtube/build-kit-videos.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ASPECTS = new Set(["9:16", "16:9", "1:1"]);
const PRIVACY = new Set(["public", "unlisted", "private"]);
const DATA_REL = "sokinl-ai/data/kit-videos.json";
const OUT_REL = "sokinl-ai/web/kit-videos.js";

export function readKitVideos(root) {
  const file = path.join(root, DATA_REL);
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const ids = Object.keys(raw);
  if (ids.length !== 41) throw new Error(`kit-videos: cần 41 kit, đang có ${ids.length}`);
  for (const id of ids) {
    const v = raw[id];
    if (!v || typeof v !== "object") throw new Error(`kit-videos: ${id} không phải object`);
    if (!ASPECTS.has(v.aspect)) throw new Error(`kit-videos: ${id} aspect lạ "${v.aspect}"`);
    if (!PRIVACY.has(v.privacy)) throw new Error(`kit-videos: ${id} privacy phải public|unlisted|private`);
    if (typeof v.youtubeId !== "string") throw new Error(`kit-videos: ${id} youtubeId phải string`);
    if (typeof v.source !== "string" || !v.source) throw new Error(`kit-videos: ${id} thiếu source`);
  }
  return raw;
}

export function listGifs(root) {
  const dir = path.join(root, "sokinl-ai/web/thumbs");
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith(".gif")).map((f) => f.replace(/\.gif$/, "")).sort();
  } catch {
    return [];
  }
}

export function renderKitVideosJs(data) {
  const ids = Object.keys(data).sort();
  const out = {};
  for (const id of ids) {
    const v = data[id] || {};
    if (v.aspect !== undefined && !ASPECTS.has(v.aspect)) {
      throw new Error(`kit-videos: ${id} aspect lạ "${v.aspect}"`);
    }
    out[id] = {
      youtubeId: v.youtubeId || "",
      aspect: v.aspect,
      durationSec: v.durationSec ?? 0,
      title: v.title || "",
      status: v.status || "pending",
    };
  }
  return `window.KIT_VIDEOS = ${JSON.stringify(out, null, 2)};\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.cwd();
  const data = readKitVideos(root);
  const gifs = listGifs(root);
  const js = renderKitVideosJs(data) + `window.KIT_GIF_IDS = ${JSON.stringify(gifs)};\n`;
  fs.writeFileSync(path.join(root, OUT_REL), js);
  console.log(`kit-videos.js: ${Object.keys(data).length} kit · ${gifs.length} gif`);
}
