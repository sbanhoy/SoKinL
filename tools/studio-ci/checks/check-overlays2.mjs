#!/usr/bin/env node
// check-overlays2.mjs — Bộ kiểm vòng 2 của Claude cho lớp phủ Engine Motion v2 (task c17-overlays2). DSH KHÔNG được sửa.
// Claude soi ảnh vòng 1 (14/11): comic ô nổ bị cắt mép phải + nửa dưới panel trống; tech khung 0,5 s trống, chữ không to hơn;
// option-compare gần như không đổi (thẻ chỉ dài thêm ~40 px). Kiểm: số đo hình học CHẶT hơn + hỏi DeepSeek (đọc ảnh qua cổng) CÓ/KHÔNG.
//   node tools/studio-ci/checks/check-overlays2.mjs
import { readFileSync, existsSync, mkdtempSync, cpSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
const measure = (dir) => {
  const r = spawnSync(process.execPath, [GEO, dir, "--json"], { encoding: "utf8", timeout: 240000 });
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { frames: [], error: String(r.stderr).slice(-200) };
  }
};
const vis = (f, r) => (f?.elements || []).filter((e) => e.role === r && e.bottom > e.top);
const med = (a) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : 0);
const skip = (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p);

async function ask(img, q) {
  const b64 = readFileSync(img).toString("base64");
  const r = await chat({ caller: "check-overlays2", timeoutMs: 150000, attempts: 2, messages: [{ role: "user", content: [{ type: "text", text: `${q}\nChỉ trả lời đúng một dòng dạng "TRẢ LỜI: CÓ" hoặc "TRẢ LỜI: KHÔNG", rồi một câu lý do ngắn.` }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}` } }] }] });
  const m = String(r.text || "").match(/TRẢ LỜI:\s*(CÓ|KHÔNG)/i);
  return { ans: m ? m[1].toUpperCase() : "?", text: String(r.text || r.error || "").replace(/\s+/g, " ").slice(0, 140) };
}

for (const kit of ["tech", "option-compare", "comic"]) {
  const src = path.join(WS, samples[kit]);
  const base = mkdtempSync(path.join(os.tmpdir(), `ov2-base-${kit}-`));
  const after = mkdtempSync(path.join(os.tmpdir(), `ov2-after-${kit}-`));
  cpSync(src, base, { recursive: true, filter: skip });
  cpSync(src, after, { recursive: true, filter: skip });
  cpSync(path.join(OV, kit), after, { recursive: true, filter: (p) => !p.endsWith("roles.json") });
  const roles = JSON.parse(readFileSync(path.join(OV, kit, "roles.json"), "utf8"));
  const g0 = measure(base).frames || [];
  const g1 = measure(after).frames || [];
  const mid0 = g0.filter((f) => f.kind === "mid");
  const mid1 = g1.filter((f) => f.kind === "mid");
  const open1 = g1.find((f) => f.kind === "open");
  rec(`${kit}: do duoc (${g0.length}/${g1.length} khung), phan tu co fontSize`, g1.length >= 3 && g1.some((f) => (f.elements || []).some((e) => Number(e.fontSize) > 0)));

  // khung mở đầu phải có chữ thật
  const openText = [...vis(open1, "title"), ...vis(open1, "content")].filter((e) => String(e.text || "").trim().length >= 3);
  rec(`${kit}: giay 0,5 co tieu de/noi dung doc duoc`, openText.length >= 1, JSON.stringify(openText.slice(0, 2).map((e) => ({ role: e.role, top: e.top, text: String(e.text).slice(0, 24) }))));

  if (kit !== "comic") {
    const bottoms = mid1.map((f) => Math.max(-1, ...vis(f, "content").map((e) => e.bottom)));
    const tops = mid1.map((f) => Math.min(9999, ...vis(f, "content").map((e) => e.top)));
    const deep = bottoms.filter((b) => b >= 1400).length;
    rec(`${kit}: noi dung xuong >= y1400 o >= 70% khung giua canh`, mid1.length >= 2 && deep / mid1.length >= 0.7, bottoms.join(","));
    rec(`${kit}: noi dung bat dau <= y440 (dung ca nua tren)`, mid1.length >= 2 && tops.filter((t) => t <= 440).length / mid1.length >= 0.7, tops.join(","));
    const fs0 = med(mid0.flatMap((f) => vis(f, "content").map((e) => Number(e.fontSize) || 0)).filter(Boolean));
    const fs1 = med(mid1.flatMap((f) => vis(f, "content").map((e) => Number(e.fontSize) || 0)).filter(Boolean));
    rec(`${kit}: chu noi dung to hon >= 15% (trung vi ${fs0}px -> ${fs1}px)`, fs0 > 0 && fs1 >= fs0 * 1.15);
    const caps = mid1.flatMap((f) => vis(f, "caption").map((e) => e.top));
    rec(`${kit}: phu de trong dai y1420-1560`, caps.length >= 1 && caps.every((y) => y >= 1420 && y <= 1560), caps.join(","));
  } else {
    rec("comic: roles.json khai bao 'logo' va 'panel'", Array.isArray(roles.logo) && Array.isArray(roles.panel));
    const panel = vis(open1, "panel")[0];
    const logos = vis(open1, "logo");
    const inside = panel && logos.every((l) => l.left >= panel.left - 2 && l.right <= panel.right + 2 && l.top >= panel.top - 2 && l.bottom <= panel.bottom + 2);
    rec("comic: giay 0,5 logo/o no nam GON trong panel cover (khong bi cat)", !!panel && logos.length >= 1 && inside, JSON.stringify({ panel: panel && [panel.left, panel.top, panel.right, panel.bottom], logos: logos.map((l) => [l.left, l.top, l.right, l.bottom]) }));
    const title = vis(open1, "title").find((e) => String(e.text || "").trim().length >= 3);
    rec("comic: tieu de o giay 0,5 nam y350-950", !!title && title.top >= 350 && title.top <= 950, title ? `${title.top}` : "");
  }
  const over = g1.flatMap((f) => (f.elements || []).filter((e) => ["content", "caption", "title"].includes(e.role) && e.bottom > 1600).map((e) => `${f.t}s ${e.role} ${e.bottom}`));
  rec(`${kit}: khong phan tu chinh nao duoi y1600`, over.length === 0, over.slice(0, 3).join(" | "));

  // nhìn bằng DeepSeek: chụp 3 khung bản SAU, ghép ngang
  const times = [open1?.t, mid1[0]?.t, mid1[Math.floor(mid1.length / 2)]?.t].filter((x) => x !== undefined).map((x) => Number(x).toFixed(2));
  spawnSync("bash", ["-lc", `cd '${after}' && rm -rf snapshots && npx --yes hyperframes@0.8.75 snapshot --at "${times.join(",")}" --no-end`], { encoding: "utf8", timeout: 300000 });
  const shots = existsSync(path.join(after, "snapshots")) ? readdirSync(path.join(after, "snapshots")).filter((f) => f.endsWith(".png")).sort() : [];
  const sheet = path.join(after, "sheet.jpg");
  if (shots.length) spawnSync("bash", ["-lc", `cd '${after}/snapshots' && ffmpeg -v error -y -pattern_type glob -i '*.png' -vf 'scale=360:-1,tile=${shots.length}x1' -frames:v 1 '${sheet}' < /dev/null`]);
  if (!existsSync(sheet)) {
    rec(`${kit}: chup duoc khung hinh de soi`, false);
    continue;
  }
  const q1 = await ask(sheet, `Ảnh ghép ${shots.length} khung (từ trái sang phải) của một video dọc 9:16. Có hình, ô, chữ hay logo nào bị CẮT MẤT một phần ở mép khung hoặc mép ô/panel chứa nó không?`);
  rec(`${kit}: DeepSeek nhin anh — khong co gi bi cat mep`, q1.ans === "KHÔNG", q1.text);
  const q2 = await ask(sheet, "Khung ĐẦU TIÊN (bên trái) có chữ tiêu đề hoặc nội dung lớn, đọc được ngay (không tính logo nhỏ ở góc) không?");
  rec(`${kit}: DeepSeek nhin anh — khung dau co chu doc duoc`, q2.ans === "CÓ", q2.text);
  console.log(`      anh soi: ${sheet}`);
}
console.log(`check-overlays2: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
