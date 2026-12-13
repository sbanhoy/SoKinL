#!/usr/bin/env node
// tao-sheet.mjs — dựng sheet.jpg cho mọi cặp còn thiếu (4 khung trái = A, 4 khung phải = B).
//   node bench/rubric-video-9x16/tham-my/tao-sheet.mjs
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const CAP = "bench/rubric-video-9x16/tham-my/cap";
let made = 0;
for (const d of fs.readdirSync(CAP).sort()) {
  const dir = path.join(CAP, d);
  if (!fs.existsSync(path.join(dir, "A.mp4")) || fs.existsSync(path.join(dir, "sheet.jpg"))) continue;
  const imgs = [];
  for (const side of ["A", "B"]) {
    const f = path.join(dir, side + ".mp4");
    const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();
    for (const t of [0.15, 0.38, 0.62, 0.85]) {
      const o = `/tmp/${d}_${side}_${imgs.length}.png`;
      execFileSync("ffmpeg", ["-v", "error", "-ss", (dur * t).toFixed(2), "-i", f, "-frames:v", "1", "-vf", "scale=270:-2", o, "-y"]);
      imgs.push(o);
    }
  }
  const args = []; imgs.forEach((i) => args.push("-i", i));
  execFileSync("ffmpeg", ["-v", "error", ...args, "-filter_complex", imgs.map((_, k) => `[${k}:v]`).join("") + "hstack=inputs=8", "-frames:v", "1", path.join(dir, "sheet.jpg"), "-y"]);
  made++;
}
const tot = fs.readdirSync(CAP).filter((d) => fs.existsSync(path.join(CAP, d, "sheet.jpg"))).length;
console.log(`sheet mới: ${made} | tổng: ${tot}/${fs.readdirSync(CAP).length}`);
