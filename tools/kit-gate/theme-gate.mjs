#!/usr/bin/env node
// theme-gate.mjs — kiểm tra 4 cổng hình thành kit: Slot (G0) · Research (G1) · Khác biệt (G2) · Bằng chứng (G3)
// Luật: sokinl-ai/docs/KIT-FORMATION-RULE.md
// Dùng: node tools/kit-gate/theme-gate.mjs [--strict]
// Exit: 0 = pass, 1 = có kit fail. Mặc định fail khi thiếu G0/G1; --strict fail thêm khi thiếu G2/G3.
// Không có ngoại lệ legacy: kit slot 01–09 vẫn phải có G1 thật.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const KITS_MJS = path.join(ROOT, "sokinl-ai/app/kits.mjs");
const ROADMAP = path.join(ROOT, ".agents/state/kit-roadmap.md");
const RESEARCH_DIR = path.join(ROOT, "sokinl-ai/docs/research");
const strict = process.argv.includes("--strict");

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");

// ---- kit blocks từ kits.mjs (2-space indent, "id: {")
const kitsSrc = read(KITS_MJS);
const kits = [];
const re = /^ {2}"?([a-z][\w-]*)"?: \{$/gm;
const marks = [...kitsSrc.matchAll(re)];
for (let i = 0; i < marks.length; i++) {
  const id = marks[i][1];
  const body = kitsSrc.slice(marks[i].index, i + 1 < marks.length ? marks[i + 1].index : kitsSrc.length);
  const name = (body.match(/\bname: "([^"]+)"/) || [])[1] || "?";
  const skill = (body.match(/skillName: "([^"]+)"/) || [])[1] || "—";
  kits.push({ id, name, skill, body });
}

// ---- roadmap rows: | 01 | Kiểu | live | kit-id | ghi chú |
const roadmap = read(ROADMAP);
const slotRows = [];
for (const line of roadmap.split("\n")) {
  const m = line.match(/^\|\s*(\d{2})\s*\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/);
  if (!m) continue;
  const key = m[4].trim();
  if (!key || key === "—") continue;
  // roadmap ghi tên skill rút gọn (farm-market, tech-brief...) → khớp theo kit id hoặc substring của skillName
  const hit = kits.find((k) => k.id === key || k.skill.includes(key));
  slotRows.push({ slot: m[1], type: m[2].trim(), status: m[3].trim(), key, id: hit?.id || key });
}
// Slot chưa có block trong kits.mjs (các kiểu "Sắp có") vẫn phải nằm trong cổng.
// Trước 2026-11-04 cổng chỉ quét kits.mjs nên báo PASS trong khi mặt tiền còn 24 thẻ rỗng.
const knownIds = new Set(kits.map((k) => k.id));
for (const r of slotRows) {
  if (knownIds.has(r.id)) continue;
  kits.push({ id: r.id, name: r.type, skill: r.key, body: "", synthetic: true });
  knownIds.add(r.id);
}
const slots = new Map(slotRows.map((r) => [r.id, r]));

// ---- research files
const researchFiles = fs.existsSync(RESEARCH_DIR) ? fs.readdirSync(RESEARCH_DIR) : [];

// ---- bằng chứng: mp4 + qc.json có tên chứa id kit
function walk(dir, depth = 0, out = []) {
  if (depth > 4 || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      // archive/ + history/ là bản lưu cũ, không phải bản giao (AGENTS.md §14.2).
      if (["node_modules", ".git", "work", "frames", "archive", "history"].includes(e.name)) continue;
      walk(p, depth + 1, out);
    } else out.push(p);
  }
  return out;
}
const evidenceFiles = [...walk(path.join(ROOT, "out")), ...walk(path.join(ROOT, "sokinl-ai/kits"))];

// Bằng chứng G3 phải nằm trong thư mục của chính kit: tên thư mục = id, hoặc kết thúc bằng "-<id>".
// Không còn khớp substring: một clip look-test tên "A-tech-brief-teal.mp4" không được tính là bản giao của kit tech.
function kitEvidenceDir(file, id) {
  let d = path.dirname(file);
  for (let i = 0; i < 4; i++) {
    const base = path.basename(d);
    if (base === id || base.endsWith(`-${id}`)) return d;
    const up = path.dirname(d);
    if (up === d) break;
    d = up;
  }
  return null;
}
// G3 không chỉ đòi "có qc.json": file phải có verdict "pass" (schema qc-kit.mjs).
// qc.json schema cũ tự viết không có verdict => "unverified", tính là chưa đạt.
function qcVerdict(p) {
  try {
    const j = JSON.parse(fs.readFileSync(p, "utf8"));
    return typeof j?.verdict === "string" ? j.verdict.toLowerCase() : "unverified";
  } catch {
    return "unreadable";
  }
}
function kitEvidence(id) {
  const roots = new Set();
  for (const f of evidenceFiles) {
    const r = kitEvidenceDir(f, id);
    if (r) roots.add(r);
  }
  const inside = evidenceFiles.filter((f) => [...roots].some((r) => f.startsWith(r + path.sep)));
  const mp4 = inside.find((p) => p.endsWith(".mp4"));
  // qc.json phải nằm TRONG CÙNG nhánh bằng chứng với mp4, không được lấy qc.json của thư mục khác.
  // Ca thật 08/11: out/g3-samples/food-recipe/master.mp4 ghép với out/food-recipe/qc.json (bản cũ
  // verdict pass) => cổng báo PASS trong khi render mới tạch noFrozenFrames. Cổng không được có
  // đường ghép chéo như vậy.
  const mp4Root = mp4 ? [...roots].find((r) => mp4.startsWith(r + path.sep)) : null;
  const qcScope = mp4Root
    ? inside.filter((f) => f.startsWith(mp4Root + path.sep))
    : inside;
  const qc = qcScope.find((p) => p.endsWith("qc.json"));
  return {
    mp4,
    qc,
    verdict: qc ? qcVerdict(qc) : null,
    roots: [...roots],
  };
}

const rows = [];
let fail = 0;
for (const k of kits) {
  const slot = slots.get(k.id);
  const rfile = researchFiles.find((f) => f.toLowerCase().startsWith(`kit-${k.id.toLowerCase()}`));
  const research = rfile ? read(path.join(RESEARCH_DIR, rfile)) : "";
  const sources = new Set(research.match(/https?:\/\/[^\s|)]+/g) || []).size;
  const split = /Luật tách/i.test(research);
  const ev = kitEvidence(k.id);
  const mp4 = ev.mp4;
  const qc = ev.qc;

  // Không còn ngoại lệ legacy: slot 01–09 vẫn phải có G1 thật, thiếu là fail.
  const g0 = slot ? "✓" : "✗";
  const g1 = sources >= 3 ? "✓" : "✗";
  const g2 = split ? "✓" : "✗";
  const g3 = mp4 && qc && ev.verdict === "pass" ? "✓" : "✗";
  if (!slot || sources < 3) fail++;
  // G2/G3 là bằng chứng của một KIT ĐÃ DỰNG (khác biệt + video mẫu QC pass). Slot trong roadmap
  // chưa có kit trong registry thì không thể có video mẫu — vẫn hiện ✗ trên bảng và ghi
  // "slot chưa dựng kit", nhưng không tính là fail, nếu không cổng đòi sản phẩm của thứ chưa tồn tại.
  if (strict && !k.synthetic && (g2 === "✗" || g3 === "✗")) fail++;
  const g3note = k.synthetic
    ? "slot chưa dựng kit (chưa tới G2/G3)"
    : g3 === "✓"
    ? ""
    : !mp4
      ? "chưa có video mẫu"
      : !qc
        ? "có mp4, thiếu qc.json"
        : `qc verdict ${ev.verdict || "?"} (cần pass)`;
  const level = g3 === "✓" ? "G3 ready" : g2 === "✓" ? "G1+G2" : g1 === "✓" ? "G0" : "—";
  rows.push({
    id: k.id, name: k.name, slot: slot ? `#${slot.slot} ${slot.status}` : "—",
    research: research ? `${sources} nguồn` : "—", g0, g1, g2, g3, level, slotNo: slot?.slot,
    note: [
      g0 === "✗" ? "thiếu slot G0" : g1 === "✗" ? `nợ research G1 (${sources}/3 nguồn)` : "",
      g3note,
    ].filter(Boolean).join(" · "),
  });
}

const pad = (s, n) => String(s).padEnd(n);
console.log("KIT".padEnd(18) + "NAME".padEnd(26) + "SLOT".padEnd(20) + "RESEARCH".padEnd(12) + "G0 G1 G2 G3".padEnd(13) + "MỨC".padEnd(10) + "GHI CHÚ");
console.log("-".repeat(126));
for (const r of rows) {
  console.log(pad(r.id, 18) + pad(r.name, 26) + pad(r.slot, 20) + pad(r.research, 12) + `${r.g0}  ${r.g1}  ${r.g2}  ${r.g3}`.padEnd(13) + pad(r.level, 10) + r.note);
}
console.log("-".repeat(126));
const bad = rows.filter((r) => r.g0 === "✗" || r.g1 === "✗");
const debtG1 = rows.filter((r) => r.g0 === "✓" && r.g1 === "✗");
const debtG3 = rows.filter((r) => r.g3 === "✗");
console.log(`${rows.length} kit · ${rows.length - bad.length}/${rows.length} qua cổng G0+G1`);
if (debtG1.length) console.log(`Nợ G1 (${debtG1.length} kit): ${debtG1.map((r) => r.id).join(", ")} → bổ sung ≥ 3 nguồn + mục Luật tách`);
if (debtG3.length) console.log(`Thiếu G3 (${debtG3.length} kit): ${debtG3.map((r) => `${r.id} (${r.note.includes("qc") ? "qc fail" : "chưa có mp4"})`).join(", ")}`);
const strictDebt = strict ? "" : " [chưa tính G2/G3; chạy --strict để đòi đủ 4 cổng]";
console.log(`KẾT LUẬN: ${fail ? `FAIL ${fail} lỗi` : "PASS"}${strictDebt}`);
process.exit(fail ? 1 : 0);
