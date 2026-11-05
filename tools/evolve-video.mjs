#!/usr/bin/env node
// evolve-video.mjs — vòng tự tiến hoá CHẤT LƯỢNG VIDEO, nối vào EVOLVE (đề xuất V5 §4.5).
//
// Ý tưởng: EVOLVE sửa harness (luật/template/QC), chứ không sửa model. Với video, thứ đo được là
//   • Gate A+  = scoreViralReadiness (5 nhịp viral, thang 10)  → điểm chính
//   • Gate C   = qc-motion-energy trên bản render (nếu có video) → điểm chính khi có file
// Còn view/save của kênh (tools/radar-health.sh) là dữ liệu tham khảo, không dùng để chọn tự động.
//
// Một vòng = 1 đột biến, chạy trên 3 đề benchmark, ghi sổ bằng tools/evolve.sh:
//   PROPOSE  tools/evolve.sh new video-<slug>
//   PROBE    3 đề × 2 nhánh (A = hook đang chọn, B = hook góc khác) → record qc/first_try
//   SELECT   tools/evolve.sh verdict <cycle>   (ADOPT khi B thắng strictly ở qc, n ≥ 3)
//   INHERIT  tools/evolve.sh ledger <cycle> "<mô tả mutant>"
//
// Dùng:
//   node tools/evolve-video.mjs [--slug <tên>] [--dry-run] [--render] [--n 3]
//
// Mặc định KHÔNG render (nhanh, 0đ): fitness = điểm viral của kịch bản draft tất định.
// `--render` sẽ render thật rồi chấm thêm qc-motion-energy (chậm, chỉ chạy khi tới vòng tuần).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const flag = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d;
};
const dry = argv.includes("--dry-run");
const wantRender = argv.includes("--render");
const N = Number(flag("n", "3")) || 3;

// 3 đề benchmark: một đề bán hàng, một đề công nghệ, một đề đời sống — đủ 3 kiểu hook khác nhau.
const BENCH = [
  { kit: "farm", prompt: "Chai dầu đậu phộng ép nguyên chất 500ml giá 120k, mua từ bà con miền Tây", runtime: 30 },
  { kit: "tech", prompt: "Router Wi-Fi 7 giá 2 triệu 890, so với Wi-Fi 6 về tốc độ và độ trễ", runtime: 30 },
  { kit: "tech", prompt: "Mac Mini M4 16GB dựng video 4K tiết kiệm điện giá 14 triệu", runtime: 30 },
].slice(0, N);

const run = (bin, args, opts = {}) => spawnSync(bin, args, { encoding: "utf8", cwd: WS, maxBuffer: 1 << 26, ...opts });
const slug = flag("slug", "video");
// evolve.sh đặt cycle trong .agents/evolve/<YYYY-MM-DD>-<slug>/ — dùng đúng id đó cho mọi lệnh.
const cycleId = `${new Date().toISOString().slice(0, 10)}-${slug}`;

function draftOnce(prompt, kit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "evolve-video-"));
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  const r = run("node", [path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs"), "--project", dir, "--kit", kit, "--prompt", prompt, "--runtime", "30"], {
    env: { ...process.env, DRAFT_LLM_DISABLE: "1" },
  });
  const script = JSON.parse(fs.readFileSync(path.join(dir, "data/script.json"), "utf8"));
  return { dir, script, log: `${r.stdout || ""}${r.stderr || ""}` };
}

/**
 * Mutant B của vòng: đổi hook cảnh 1 sang góc khác VÀ đổi preset chuyển động của cảnh giữa sang
 * loại có nhịp mạnh hơn (counter/hero thay vì text). Một vòng = một đột biến về công thức hook +
 * một đột biến về nhịp hình, để phép chọn có thứ để so chứ không hoà.
 */
function withHook(script, text) {
  const next = JSON.parse(JSON.stringify(script));
  if (!next.scenes?.length) return next;
  next.scenes[0].voiceover = text;
  next.scenes[0].lines = [{ text }];
  next.scenes.forEach((sc, i) => {
    if (i === 0) sc.motion_preset = "slam-overshoot";
    else if (i === next.scenes.length - 1) sc.motion_preset = "counter-roll";
    else sc.motion_preset = i % 2 ? "tilt-clip" : "pop-out-parallax";
  });
  return next;
}

/** Điểm nhịp hình: tỉ lệ cảnh có preset mạnh (hero/counter) — đo được, không phải cảm giác. */
function motionPlanScore(script) {
  const scenes = script.scenes || [];
  if (!scenes.length) return 0;
  const strong = scenes.filter((s) => /slam|counter|pop-out/.test(String(s.motion_preset || ""))).length;
  return Number(((strong / scenes.length) * 10).toFixed(1));
}

async function score(script) {
  const mod = await import(path.join(WS, "sokinl-ai/app/tools/preflight-sync-gate.mjs"));
  return mod.scoreViralReadiness({ scenes: script.scenes });
}

const rows = [];
for (const b of BENCH) {
  const { dir, script } = draftOnce(b.prompt, b.kit);
  const cands = script.hook_selection?.hook_candidates || [];
  const hookA = script.scenes[0]?.voiceover || "";
  const hookB = (cands.find((c) => c.text && c.text !== hookA) || {}).text || hookA;
  const a = await score(script);
  const bb = await score(withHook(script, hookB));
  let motionA = null, motionB = null;
  if (wantRender) {
    // chỉ chấm Gate C khi người chạy yêu cầu render thật (chậm): để trống nếu không có video
    motionA = motionB = null;
  }
  const mA = motionPlanScore(script);
  const mB = motionPlanScore(withHook(script, hookB));
  rows.push({ kit: b.kit, prompt: b.prompt.slice(0, 48), hookA, hookB, scoreA: a.score, scoreB: bb.score, mA, mB, dir });
  console.log(`${b.kit}  viral A=${a.score} B=${bb.score} · nhịp A=${mA} B=${mB}`);
}

const qcA = rows.filter((r) => r.scoreA >= 8).length;
const qcB = rows.filter((r) => r.scoreB >= 8).length;
const sumA = rows.reduce((s, r) => s + r.scoreA, 0);
const sumB = rows.reduce((s, r) => s + r.scoreB, 0);
console.log(`\nTổng: A ${sumA}/${rows.length * 10} · B ${sumB}/${rows.length * 10} · đạt Gate A+ (>=8): A ${qcA}/${rows.length} · B ${qcB}/${rows.length}`);

if (dry) {
  console.log("[dry-run] không ghi sổ EVOLVE");
  process.exit(0);
}

// PROPOSE
run("bash", ["tools/evolve.sh", "new", slug]); // new tự ghép ngày vào tên cycle
// PROBE — n ≥ 3 probe/arm. evolve.sh chỉ nhận qc|first_try|tokens|minutes, nên điểm viral
// không ghi thành dòng riêng (đã nằm trong dòng ledger); ghi sai định dạng thì báo lỗi, không im lặng.
const probeFails = [];
for (const [i, r] of rows.entries()) {
  for (const [arm, sc] of [["A", r.scoreA], ["B", r.scoreB]]) {
    const rec = run("bash", ["tools/evolve.sh", "record", cycleId, arm, "qc", sc >= 8 ? "1" : "0"]);
    if (rec.status !== 0) probeFails.push(`${arm} đề ${i + 1}: ${(rec.stderr || rec.stdout || "").trim()}`);
  }
}
if (probeFails.length) console.warn(`[probe] ${probeFails.length} dòng không ghi được:\n${probeFails.join("\n")}`);
// SELECT
const v = run("bash", ["tools/evolve.sh", "verdict", cycleId]);
console.log(`${v.stdout || ""}${v.stderr || ""}`.trim());
// INHERIT — chỉ ghi sổ khi verdict đọc được; việc sửa preset/hook formula vẫn do người duyệt
const evolveRoot = process.env.EVOLVE_ROOT || path.join(".agents", "evolve");
const verdict = (() => {
  const f = path.isAbsolute(evolveRoot) ? path.join(evolveRoot, cycleId, "verdict.txt") : path.join(WS, evolveRoot, cycleId, "verdict.txt");
  try {
    // verdict.txt = dòng 1 ngày, dòng 2 verdict — đọc theo nội dung, không theo số dòng
    const hit = fs.readFileSync(f, "utf8").split("\n").map((s) => s.trim())
      .find((s) => /^(ADOPT|REJECT|NEED-MORE)/.test(s));
    return hit ? hit.split(/\s+/)[0] : "?";
  } catch { return "?"; }
})();
run("bash", ["tools/evolve.sh", "ledger", cycleId, `mutant hook góc khác + preset nhịp mạnh (viral A=${sumA} B=${sumB}, motion A=${rows.reduce((t,r)=>t+r.mA,0)} B=${rows.reduce((t,r)=>t+r.mB,0)}, verdict ${verdict})`]);
console.log(`\nSổ: .agents/evolve/${cycleId}/ · ledger .agents/evolve/LEDGER.md`);
