#!/usr/bin/env node
// check-overlays.mjs — Bộ kiểm của Claude cho lớp phủ bố cục Engine Motion v2 (task c17-overlays). DSH KHÔNG được sửa.
// Đo bằng tools/core/overlay-geometry.mjs trên BẢN SAO project mẫu, trước và sau khi phủ.
//   node tools/studio-ci/checks/check-overlays.mjs
import { readFileSync, existsSync, mkdtempSync, cpSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const OV = path.join(WS, "sokinl-core/engines/motion/overlays");
const GEO = path.join(WS, "tools/core/overlay-geometry.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-overlays: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
let samples;
try {
  samples = JSON.parse(readFileSync(path.join(OV, "SAMPLES.json"), "utf8"));
} catch (e) {
  rec("doc overlays/SAMPLES.json", false, e.message);
  done();
}
rec("co OVERLAYS.md mo ta truoc -> sau", existsSync(path.join(OV, "OVERLAYS.md")) && readFileSync(path.join(OV, "OVERLAYS.md"), "utf8").length > 400);

function files(d, base = d, out = []) {
  if (!existsSync(d)) return out;
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) files(p, base, out);
    else out.push(path.relative(base, p));
  }
  return out;
}
function measure(dir) {
  const r = spawnSync(process.execPath, [GEO, dir, "--json"], { encoding: "utf8", timeout: 240000 });
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { error: `exit ${r.status} ${String(r.stderr).slice(-200)}` };
  }
}
const frames = (g) => (Array.isArray(g?.frames) ? g.frames : []);
const role = (f, r) => (f.elements || []).filter((e) => e.role === r && e.bottom > e.top);
const maxBottom = (f, r) => Math.max(-1, ...role(f, r).map((e) => e.bottom));

for (const kit of ["tech", "option-compare", "comic"]) {
  const src = samples[kit] && (path.isAbsolute(samples[kit]) ? samples[kit] : path.join(WS, samples[kit]));
  if (!src || !existsSync(path.join(src, "index.html")) || !existsSync(path.join(src, "data/timeline.json"))) {
    rec(`${kit}: project mau co index.html + data/timeline.json`, false, String(samples[kit]));
    continue;
  }
  const ovFiles = files(path.join(OV, kit)).filter((f) => f !== "roles.json");
  const notInProject = ovFiles.filter((f) => !existsSync(path.join(src, f)));
  rec(`${kit}: ${ovFiles.length} file phu, deu thay file co san trong project`, ovFiles.length >= 1 && notInProject.length === 0, notInProject.join(","));
  rec(`${kit}: co roles.json (selector cho content/caption/title)`, existsSync(path.join(OV, kit, "roles.json")));

  const base = mkdtempSync(path.join(os.tmpdir(), `ov-base-${kit}-`));
  const after = mkdtempSync(path.join(os.tmpdir(), `ov-after-${kit}-`));
  const skip = (p) => !/\/(renders|snapshots|out|node_modules|\.git)(\/|$)/.test(p);
  cpSync(src, base, { recursive: true, filter: skip });
  cpSync(src, after, { recursive: true, filter: skip });
  cpSync(path.join(OV, kit), after, { recursive: true, filter: (p) => !p.endsWith("roles.json") });
  const g0 = measure(base);
  const g1 = measure(after);
  const f0 = frames(g0);
  const f1 = frames(g1);
  rec(`${kit}: do duoc hinh hoc (truoc ${f0.length} khung, sau ${f1.length} khung, 1080x1920)`, f0.length >= 3 && f1.length >= 3 && f1.every((f) => f.viewport?.w === 1080 && f.viewport?.h === 1920), g0.error || g1.error || "");
  if (!f1.length) continue;
  const mid1 = f1.filter((f) => f.kind === "mid");
  const mid0 = f0.filter((f) => f.kind === "mid");
  const capTop = (f) => Math.min(9999, ...role(f, "caption").map((e) => e.top));
  if (kit === "tech" || kit === "option-compare") {
    const filled = mid1.filter((f) => maxBottom(f, "content") >= 1350).length;
    const filled0 = mid0.filter((f) => maxBottom(f, "content") >= 1350).length;
    rec(`${kit}: noi dung xuong toi >= y1350 o >= 70% khung giua canh (truoc: ${filled0}/${mid0.length})`, mid1.length >= 2 && filled / mid1.length >= 0.7, `${filled}/${mid1.length} · day noi dung: ${mid1.map((f) => maxBottom(f, "content")).join(",")}`);
    const caps = mid1.map(capTop).filter((x) => x < 9999);
    rec(`${kit}: phu de nam trong dai y1380-1560`, caps.length >= 1 && caps.every((y) => y >= 1380 && y <= 1560), caps.join(","));
  }
  if (kit === "comic") {
    const first = f1.find((f) => f.kind === "open");
    const titles = first ? role(first, "title").filter((e) => String(e.text || "").trim().length >= 3) : [];
    rec("comic: o giay 0,5 da thay tieu de/hook (>= 3 ky tu) trong vung y300-1000", titles.length >= 1 && titles.some((e) => e.top >= 300 && e.top <= 1000), JSON.stringify(titles.map((e) => ({ top: e.top, text: String(e.text).slice(0, 30) }))));
    const first0 = f0.find((f) => f.kind === "open");
    const t0 = first0 ? role(first0, "title").filter((e) => String(e.text || "").trim().length >= 3) : [];
    console.log(`      (truoc khi phu, giay 0,5: ${t0.length} tieu de thay duoc)`);
  }
  const over = f1.flatMap((f) => (f.elements || []).filter((e) => ["content", "caption", "title"].includes(e.role) && e.bottom > 1600).map((e) => `${f.t}s ${e.role} ${e.bottom}`));
  rec(`${kit}: khong phan tu chinh nao lan xuong duoi y1600 (vung giao dien TikTok/Reels)`, over.length === 0, over.slice(0, 4).join(" | "));
}
done();
