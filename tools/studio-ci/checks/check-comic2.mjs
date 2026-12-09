#!/usr/bin/env node
// check-comic2.mjs — Bộ kiểm của Claude cho lớp phủ comic vòng 2 (task c17-comic2). DSH KHÔNG được sửa.
// Lỗi thấy trên video THẬT 14/11 16:36 (comic hesman, engine v2) + vòng 3 của DSH:
//  (1) .cover-burst (ô nổ) đè dải đỏ .cover-strip ("SỐ #01");  (2) tiêu đề cover 3 dòng bị .cover-sub che dòng 3;
//  (3) tiêu đề panel vàng trên nền cam/vàng khó đọc.
// Đo trên 2 mẫu: mẫu comic gốc (SAMPLES) + kits/sample-comic-hesman (tiêu đề dài, project thật).
//   node tools/studio-ci/checks/check-comic2.mjs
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
const skip = (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p);
const vis = (f, r) => (f?.elements || []).filter((e) => e.role === r && e.bottom > e.top && e.right > e.left);
const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
async function ask(img, q) {
  const r = await chat({ caller: "check-comic2", timeoutMs: 150000, attempts: 2, messages: [{ role: "user", content: [{ type: "text", text: `${q}\nChỉ trả lời đúng một dòng "TRẢ LỜI: CÓ" hoặc "TRẢ LỜI: KHÔNG", rồi một câu lý do ngắn.` }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${readFileSync(img).toString("base64")}` } }] }] });
  const m = String(r.text || "").match(/TRẢ LỜI:\s*(CÓ|KHÔNG)/i);
  return { ans: m ? m[1].toUpperCase() : "?", text: String(r.text || r.error || "").replace(/\s+/g, " ").slice(0, 120) };
}

const roles = JSON.parse(readFileSync(path.join(OV, "comic/roles.json"), "utf8"));
const has = (k, sel) => Array.isArray(roles[k]) && roles[k].includes(sel);
rec("roles.json comic: logo ⊇ .cover-burst, hud ⊇ .cover-strip, content ⊇ .cover-sub, title ⊇ .cover-title .w", has("logo", ".cover-burst") && has("hud", ".cover-strip") && has("content", ".cover-sub") && has("title", ".cover-title .w"), JSON.stringify(roles).slice(0, 200));

const samples = JSON.parse(readFileSync(path.join(OV, "SAMPLES.json"), "utf8"));
for (const s of [samples.comic, "kits/sample-comic-hesman"]) {
  const after = tmpDir("comic2-");
  cpSync(path.join(WS, s), after, { recursive: true, filter: skip });
  cpSync(path.join(OV, "comic"), after, { recursive: true, filter: (p) => !p.endsWith("roles.json") });
  const g = JSON.parse(spawnSync(process.execPath, [GEO, after, "--json"], { encoding: "utf8", timeout: 240000 }).stdout || "{}");
  const fr = g.frames || [];
  const open = fr.find((f) => f.kind === "open");
  const cover = [open, fr.filter((f) => f.kind === "mid")[0]].filter(Boolean);
  const tag = path.basename(s);
  rec(`${tag}: do duoc khung mo dau + giua canh cover`, cover.length === 2);
  const hitsLogo = cover.flatMap((f) => vis(f, "logo").flatMap((l) => vis(f, "hud").map((h) => overlap(l, h))).filter((a) => a > 64).map((a) => `${f.t}s ${Math.round(a)}px2`));
  rec(`${tag}: o no/logo KHONG de dai do .cover-strip`, cover.length === 2 && hitsLogo.length === 0, hitsLogo.join(" | "));
  const hitsTitle = cover.flatMap((f) => vis(f, "title").flatMap((t) => [...vis(f, "content"), ...vis(f, "logo")].map((c) => ({ a: overlap(t, c), t: t.text, c: c.text || c.selector }))).filter((x) => x.a > 64).map((x) => `${f.t}s "${String(x.t).slice(0, 10)}"x"${String(x.c).slice(0, 12)}" ${Math.round(x.a)}px2`));
  rec(`${tag}: moi chu tieu de cover KHONG bi phu de/o no che`, cover.length === 2 && hitsTitle.length === 0, hitsTitle.slice(0, 4).join(" | "));
  const panel = vis(open, "panel")[0];
  const outT = panel ? vis(open, "title").filter((t) => t.bottom > panel.bottom || t.right > panel.right + 2) : [];
  rec(`${tag}: tieu de nam trong panel cover`, !!panel && outT.length === 0, outT.map((t) => `${t.text}:${t.bottom}`).join(","));

  // nhìn: cover + 2 khung giữa cảnh (tương phản tiêu đề)
  const mids = fr.filter((f) => f.kind === "mid").slice(1, 3);
  const times = ["0.50", ...mids.map((f) => Number(f.t).toFixed(2))];
  spawnSync("bash", ["-lc", `cd '${after}' && rm -rf snapshots && npx --yes hyperframes@0.8.75 snapshot --at "${times.join(",")}" --no-end`], { encoding: "utf8", timeout: 300000 });
  const shots = existsSync(path.join(after, "snapshots")) ? readdirSync(path.join(after, "snapshots")).filter((f) => f.endsWith(".png")).sort() : [];
  const bad = [];
  for (const [i, sh] of shots.entries()) {
    const jpg = path.join(after, `k${i}.jpg`);
    spawnSync("bash", ["-lc", `ffmpeg -v error -y -i '${path.join(after, "snapshots", sh)}' -vf scale=720:-1 -q:v 3 '${jpg}' < /dev/null`]);
    const q1 = await ask(jpg, "Đây là 1 khung video dọc kiểu truyện tranh. Có chữ, hình hay logo nào ĐÈ LÊN chữ/dải tiêu đề khác, hoặc bị che mất một phần không?");
    if (q1.ans !== "KHÔNG") bad.push(`${sh} de/che: ${q1.text}`);
    if (i > 0) {
      const q2 = await ask(jpg, "Dòng tiêu đề chữ lớn nhất trong khung có dễ đọc không (tương phản rõ với nền phía sau, không bị chìm vào nền cùng màu)?");
      if (q2.ans !== "CÓ") bad.push(`${sh} tuong phan: ${q2.text}`);
    }
  }
  rec(`${tag}: DeepSeek soi ${shots.length} khung 720px — khong de/che, tieu de doc ro`, shots.length >= 3 && bad.length === 0, bad.slice(0, 3).join(" | "));
}
console.log(`check-comic2: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
