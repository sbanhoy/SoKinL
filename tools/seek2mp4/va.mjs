#!/usr/bin/env node
// Vá cách seek2mp4 0.2.9 tua composition HyperFrames cho giống máy HyperFrames (hyperframes 0.8.75, runtime "transport.seek"):
//  1. khởi tạo timeline bằng progress(1) rồi progress(0), nên khung 0 có đủ trạng thái đầu (hết nháy);
//  2. mỗi lần tua nhích +1 ms rồi về đúng chỗ để GSAP chịu vẽ lại;
//  3. đi tuần tự từng khung tới đích. Bản gốc nhảy thẳng vào giữa: hai tween cùng ghi một thuộc tính thì ra kết quả khác
//     (kit-app-teardown lệch 22 px, 22/12/2026).
// Chạy lại bao nhiêu lần cũng được. Dùng: node va.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const VERSION = "0.2.9";
const MARK = "SoKinL-va-2";
export const EDITS = [
  ["function hyperframesCompositionSeek() {", `function hyperframesCompositionSeek(fps) { // ${MARK}, xem tools/seek2mp4/va.mjs`],
  ["|| hyperframesCompositionSeek()", "|| hyperframesCompositionSeek(fps)"],
  [`  return (t) => {
    const time = Number(t) || 0;
    for (const tl of timelines()) {
      if (typeof tl.totalTime === 'function') tl.totalTime(time, false);
      else tl.seek(time, false);
    }
`, `  const ready = new WeakSet();
  const drawAt = (time) => {
    for (const tl of timelines()) {
      if (typeof tl.totalTime !== 'function') { tl.seek(time, false); continue; }
      if (!ready.has(tl)) {
        ready.add(tl);
        if (typeof tl.progress === 'function') { tl.progress(1, true); tl.progress(0, false); }
      }
      tl.totalTime(time, false);
      tl.totalTime(time + 0.001, true);
      tl.totalTime(time, true);
    }
  };
  let last = null;
  return (t) => {
    const time = Number(t) || 0;
    if (last === null || time < last) { drawAt(0); last = 0; }
    for (let f = Math.floor(last * fps + 1e-6) + 1; f / fps < time - 1e-6; f++) drawAt(f / fps);
    drawAt(time);
    last = time;
`],
];

export const isPatched = (src) => src.includes(MARK);

export function applyPatch(src) {
  if (isPatched(src)) return src;
  return EDITS.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error("không thấy chỗ vá trong media-seek.cjs (seek2mp4 đổi bản, hoặc còn bản vá cũ): chạy lại bash tools/seek2mp4/cai.sh");
    return text.replace(from, () => to);
  }, src);
}

function main() {
  const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "node_modules/seek2mp4");
  const { version } = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  if (version !== VERSION) throw new Error(`seek2mp4 ${version}, bản vá chỉ dành cho ${VERSION}`);
  const file = join(pkgDir, "electron/media-seek.cjs");
  const src = readFileSync(file, "utf8");
  if (isPatched(src)) return console.log("seek2mp4: đã vá sẵn");
  if (process.argv.includes("--check")) throw new Error("seek2mp4: CHƯA vá, chạy node tools/seek2mp4/va.mjs");
  writeFileSync(file, applyPatch(src));
  console.log("seek2mp4: đã vá cách tua timeline");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
