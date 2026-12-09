#!/usr/bin/env node
// check-overlays3.mjs — Bộ kiểm vòng 3 của Claude (DSH KHÔNG được sửa). Chạy SAU check-overlays2 (giữ mọi ngưỡng cũ).
// Claude soi ảnh vòng 2 (14/11): option-compare chữ/thẻ ĐÈ lên thanh HUD (AGENTVID · REC 00:00:07), "1 CÁCH" nằm trên thanh,
// trích dẫn đè dấu ngoặc; tech cột 2 bên xuống dòng lẻ 1 chữ ("thiết / bị", "kết / nối", "trễ / thấp").
// Kiểm thêm: (a) không phần tử nội dung/tiêu đề nào chồng lên phần tử HUD/khung trang trí; (b) không chữ nội dung nào
// có dòng cuối chỉ 1 từ khi đã xuống dòng; (c) DeepSeek nhìn TỪNG khung cỡ lớn hỏi có chữ đè nhau không.
//   node tools/studio-ci/checks/check-overlays3.mjs
import { readFileSync, existsSync, mkdtempSync, cpSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const OV = path.join(WS, "sokinl-core/engines/motion/overlays");
const GEO = path.join(WS, "tools/core/overlay-geometry.mjs");
const { chat } = await import(pathToFileURL(path.join(WS, "tools/llm/gateway.mjs")).href);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const samples = JSON.parse(readFileSync(path.join(OV, "SAMPLES.json"), "utf8"));
const skip = (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p);
const vis = (f, r) => (f?.elements || []).filter((e) => e.role === r && e.bottom > e.top && e.right > e.left);
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

async function askOne(img, q) {
  const r = await chat({ caller: "check-overlays3", timeoutMs: 150000, attempts: 2, messages: [{ role: "user", content: [{ type: "text", text: `${q}\nChỉ trả lời đúng một dòng "TRẢ LỜI: CÓ" hoặc "TRẢ LỜI: KHÔNG", rồi một câu lý do ngắn.` }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${readFileSync(img).toString("base64")}` } }] }] });
  const m = String(r.text || "").match(/TRẢ LỜI:\s*(CÓ|KHÔNG)/i);
  return { ans: m ? m[1].toUpperCase() : "?", text: String(r.text || r.error || "").replace(/\s+/g, " ").slice(0, 130) };
}

const v2 = spawnSync(process.execPath, [path.join(WS, "tools/studio-ci/checks/check-overlays2.mjs")], { encoding: "utf8", timeout: 900000 });
rec("check-overlays2 van PASS (giu moi nguong vong 2)", v2.status === 0, (v2.stdout.match(/FAIL.*$/gm) || []).slice(0, 3).join(" | "));

for (const kit of ["tech", "option-compare", "comic"]) {
  const roles = JSON.parse(readFileSync(path.join(OV, kit, "roles.json"), "utf8"));
  const after = tmpDir(`ov3-${kit}-`);
  cpSync(path.join(WS, samples[kit]), after, { recursive: true, filter: skip });
  cpSync(path.join(OV, kit), after, { recursive: true, filter: (p) => !p.endsWith("roles.json") });
  const g = JSON.parse(spawnSync(process.execPath, [GEO, after, "--json"], { encoding: "utf8", timeout: 240000 }).stdout || "{}");
  const frames = g.frames || [];
  if (kit !== "comic") rec(`${kit}: roles.json khai bao 'hud' (thanh dau/chan, so dem, nhan REC, khung trang tri)`, Array.isArray(roles.hud) && roles.hud.length >= 1);
  // (a) chồng lấn với HUD
  const hits = [];
  for (const f of frames) {
    for (const h of vis(f, "hud")) {
      for (const e of [...vis(f, "content"), ...vis(f, "title")]) {
        const a = overlap(e, h);
        if (a > 64) hits.push(`${f.t}s ${e.role}"${String(e.text || "").slice(0, 14)}"x${String(h.text || h.selector || "").slice(0, 14)} (${Math.round(a)}px2)`);
      }
    }
  }
  rec(`${kit}: khong noi dung/tieu de nao chong len HUD`, hits.length === 0, hits.slice(0, 4).join(" | "));
  // (b) chữ lẻ dòng cuối
  const hasLines = frames.some((f) => (f.elements || []).some((e) => Number.isFinite(e.lines)));
  rec(`${kit}: cong cu do tra 'lines' + 'lastLineWords' cho phan tu chu`, hasLines);
  const orphans = frames.flatMap((f) => [...vis(f, "content"), ...vis(f, "title")].filter((e) => e.lines >= 2 && e.lastLineWords === 1 && String(e.text || "").trim().split(/\s+/).length >= 3).map((e) => `${f.t}s "${String(e.text).slice(0, 24)}"`));
  rec(`${kit}: khong dong cuoi nao chi con 1 chu (khi da xuong dong)`, hasLines && orphans.length === 0, orphans.slice(0, 5).join(" | "));
  // (c) nhìn từng khung cỡ lớn
  const times = frames.filter((f) => f.kind === "mid").slice(0, 3).map((f) => Number(f.t).toFixed(2));
  times.unshift("0.50");
  spawnSync("bash", ["-lc", `cd '${after}' && rm -rf snapshots && npx --yes hyperframes@0.8.75 snapshot --at "${times.join(",")}" --no-end`], { encoding: "utf8", timeout: 300000 });
  const shots = existsSync(path.join(after, "snapshots")) ? readdirSync(path.join(after, "snapshots")).filter((f) => f.endsWith(".png")).sort() : [];
  let bad = [];
  for (const s of shots) {
    const jpg = path.join(after, s.replace(/\.png$/, "-720.jpg"));
    spawnSync("bash", ["-lc", `ffmpeg -v error -y -i '${path.join(after, "snapshots", s)}' -vf scale=720:-1 -q:v 3 '${jpg}' < /dev/null`]);
    if (!existsSync(jpg)) continue;
    const q = await askOne(jpg, "Đây là 1 khung video dọc. Có chữ nào ĐÈ LÊN chữ khác, lên thanh tiêu đề/thanh trạng thái, hay lên biểu tượng khác (chồng lấn làm khó đọc) không?");
    if (q.ans !== "KHÔNG") bad.push(`${s}: ${q.ans} ${q.text}`);
  }
  rec(`${kit}: DeepSeek soi ${shots.length} khung 720px — khong chu nao de nhau`, shots.length >= 3 && bad.length === 0, bad.slice(0, 2).join(" | "));
}
console.log(`check-overlays3: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
