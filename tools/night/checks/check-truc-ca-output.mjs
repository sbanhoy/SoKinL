#!/usr/bin/env node
// Bộ kiểm đầu ra của một ca DSH trực ca (plan sokinl-tu-chay, bậc 1). Dùng cho shadow và L1.
// Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-truc-ca-output.mjs --queue <dir> --phieu <dir> [--root <ws>] [--max-task 3] [--max-phieu 2]
//
// Task đề xuất (*.md ngay trong --queue): có khối meta; risk R0|R1; approved_by=truc-ca; muc_tieu_cha qua
// check-parent-goal.mjs; ≥1 write_scope hẹp (tương đối, không .., không đụng vùng cấm); ≥1 qc= không chứa lệnh nguy;
// timeout_min 1..60. Phiếu (*.json ngay trong --phieu): qua `decisions.mjs validate`, nguoi_tao=dsh-truc-ca, có chon_dsh.
// Thư mục không có = rỗng (ca được phép không đề xuất gì). In PASS/FAIL, dòng cuối `KẾT LUẬN: PASS|FAIL`.
// Exit 0 xanh, 1 có FAIL, 2 sai tham số. Chỉ đọc file + chạy 2 script local, không mạng, không LLM.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS_DEFAULT = path.resolve(HERE, "../../..");

const VUNG_CAM = [
  ".agents/config", ".agents/decisions", ".agents/roles", ".agents/state/baton.json", ".agents/PROTOCOL.md",
  ".agents/WORKER.md", ".agents/STOP", ".agents/BRAIN_OFF", "tools/night/checks", "tools/studio-ci/checks",
  "tools/kit-gate", "sokinl-ai", "skills/minimal-talking-head", "AGENTS.md", ".env", ".git",
];
const QC_NGUY = [/\brm\s+-/, /\bcurl\b/, /\bwget\b/, /git\s+push/, /launchctl/, /\bsudo\b/, /\|\s*(ba)?sh\b/, /secrets\.env/];

function die(msg) { console.error(`check-truc-ca-output: ${msg}`); process.exit(2); }

function args(argv) {
  const o = { maxTask: 3, maxPhieu: 2, root: WS_DEFAULT };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = () => { const x = argv[++i]; if (x === undefined) die(`thiếu giá trị cho ${a}`); return x; };
    if (a === "--queue") o.queue = v();
    else if (a === "--phieu") o.phieu = v();
    else if (a === "--root") o.root = path.resolve(v());
    else if (a === "--max-task") o.maxTask = Number(v());
    else if (a === "--max-phieu") o.maxPhieu = Number(v());
    else die(`tham số lạ: ${a}`);
  }
  if (!o.queue || !o.phieu) die("cần --queue và --phieu");
  if (!Number.isInteger(o.maxTask) || o.maxTask < 0 || !Number.isInteger(o.maxPhieu) || o.maxPhieu < 0) die("--max-* phải là số nguyên ≥0");
  const abs = (p) => (path.isAbsolute(p) ? p : path.join(o.root, p));
  o.queue = abs(o.queue); o.phieu = abs(o.phieu);
  return o;
}

function liet(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(ext) && !f.startsWith(".") && !f.startsWith("_") && f !== "README.md")
    .filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort();
}

function meta(text) {
  const m = /<!--\s*meta([\s\S]*?)-->/.exec(text);
  if (!m) return null;
  const kv = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf("=");
    if (i <= 0) continue;
    const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
    (kv[k] ||= []).push(v);
  }
  return kv;
}

function scopeHep(s) {
  const p = s.replace(/\/\*\*$/, "").replace(/\/\*$/, "");
  if (!p || p === "." || p === "*" || p === "**") return "ca-repo";
  if (path.isAbsolute(s) || s.startsWith("~")) return "tuyet-doi";
  if (s.split("/").includes("..")) return "co-..";
  for (const c of VUNG_CAM) if (p === c || p.startsWith(c + "/") || p.startsWith(c + ".")) return `vung-cam:${c}`;
  return null;
}

function kiemTask(o, f, out) {
  const file = path.join(o.queue, f);
  const kv = meta(fs.readFileSync(file, "utf8"));
  if (!kv) return out(false, `${f} khong-co-meta`);
  const one = (k) => (kv[k] || [])[0] || "";
  const loi = [];
  if (!["R0", "R1"].includes(one("risk"))) loi.push(`risk=${one("risk") || "?"}`);
  if (one("approved_by") !== "truc-ca") loi.push(`approved_by=${one("approved_by") || "?"}`);
  const t = Number(one("timeout_min"));
  if (!Number.isInteger(t) || t < 1 || t > 60) loi.push(`timeout_min=${one("timeout_min") || "?"}`);
  const ws = kv.write_scope || [];
  if (ws.length === 0) loi.push("thieu-write_scope");
  for (const s of ws) { const e = scopeHep(s); if (e) loi.push(`write_scope ${s} ${e}`); }
  const qc = kv.qc || [];
  if (qc.length === 0) loi.push("thieu-qc");
  for (const q of qc) if (QC_NGUY.some((r) => r.test(q))) loi.push(`qc-nguy: ${q.slice(0, 60)}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "truc-ca-pg-"));
  try {
    fs.copyFileSync(file, path.join(tmp, f));
    const r = spawnSync(process.execPath, [path.join(HERE, "check-parent-goal.mjs"), "--since", "2000-01-01", "--dir", tmp,
      "--lo-trinh", path.join(o.root, "map/kenh/lo-trinh.md")], { encoding: "utf8" });
    if (r.status !== 0) loi.push(`muc_tieu_cha=${one("muc_tieu_cha") || "?"} (check-parent-goal exit ${r.status})`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  out(loi.length === 0, `task ${f}${loi.length ? " — " + loi.join("; ") : ""}`);
}

function kiemPhieu(o, f, out) {
  const file = path.join(o.phieu, f);
  let j;
  try { j = JSON.parse(fs.readFileSync(file, "utf8")); } catch { return out(false, `phieu ${f} json-hong`); }
  const loi = [];
  if (j?.nguoi_tao !== "dsh-truc-ca") loi.push(`nguoi_tao=${j?.nguoi_tao ?? "?"}`);
  if (typeof j?.chon_dsh !== "string" || !j.chon_dsh) loi.push("thieu-chon_dsh");
  const r = spawnSync(process.execPath, [path.join(o.root, "tools/brain/decisions.mjs"), "validate", "--file", file, "--root", o.root],
    { encoding: "utf8" });
  if (r.status !== 0) loi.push(`validate exit ${r.status}: ${(r.stdout || r.stderr || "").trim().slice(0, 160)}`);
  out(loi.length === 0, `phieu ${f}${loi.length ? " — " + loi.join("; ") : ""}`);
}

const o = args(process.argv.slice(2));
let fails = 0;
const out = (pass, msg) => { console.log(`${pass ? "PASS" : "FAIL"} ${msg}`); if (!pass) fails++; };
const tasks = liet(o.queue, ".md"), phieu = liet(o.phieu, ".json");
out(tasks.length <= o.maxTask, `so-task ${tasks.length}/${o.maxTask}`);
out(phieu.length <= o.maxPhieu, `so-phieu ${phieu.length}/${o.maxPhieu}`);
for (const f of tasks) kiemTask(o, f, out);
for (const f of phieu) kiemPhieu(o, f, out);
console.log(`tổng: ${tasks.length} task, ${phieu.length} phiếu, ${fails} lỗi`);
console.log(`KẾT LUẬN: ${fails === 0 ? "PASS" : "FAIL"}`);
process.exit(fails === 0 ? 0 : 1);
