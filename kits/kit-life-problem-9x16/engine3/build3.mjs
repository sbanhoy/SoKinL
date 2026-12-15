#!/usr/bin/env node
/** build3.mjs — scene-metro.json + timeline (voice thật) → engine3/_data.js
 *  node engine3/build3.mjs --scene data/scene-metro.json --timeline out/metro-1-14-ga/timeline.json
 */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const getArg = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const scene = JSON.parse(fs.readFileSync(path.resolve(KIT, getArg("scene", "data/scene-metro.json")), "utf8"));
const tl = JSON.parse(fs.readFileSync(path.resolve(KIT, getArg("timeline", "out/metro-1-14-ga/timeline.json")), "utf8"));
if (scene.beats.length !== tl.beats.length) throw new Error(`số beat lệch: scene ${scene.beats.length} vs timeline ${tl.beats.length}`);
const beats = scene.beats.map((b, i) => ({ ...b, t0: tl.beats[i].t0, t1: tl.beats[i].t1 }));
const data = {
  meta: { total: tl.meta.total, id: scene.id },
  assets: scene.assets,
  beats,
  captions: tl.captions
};
fs.writeFileSync(path.join(KIT, "engine3/_data.js"), `window.__DATA__ = ${JSON.stringify(data)};\n`, "utf8");
console.log(`[build3] ${beats.length} beat · ${tl.meta.total.toFixed(2)}s · ${tl.captions.length} caption → engine3/_data.js`);
