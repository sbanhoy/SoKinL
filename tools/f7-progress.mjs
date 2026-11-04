#!/usr/bin/env node
// f7-progress.mjs — bảng tiến độ F7 (16 kit, cổng G3) đọc từ theme-gate + out/<kit>/qc.json.
// Dùng: node tools/f7-progress.mjs [--write]
//   --write  ghi thêm docs/F7-TRACKER.md (bản cho anh Long mở nhanh)
// Không gọi mạng, không sửa gì ngoài file tracker khi có --write.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const write = process.argv.includes("--write");

let gate = "";
try {
  gate = execFileSync("node", ["tools/kit-gate/theme-gate.mjs", "--strict"], { cwd: root, encoding: "utf8" });
} catch (e) {
  gate = `${e.stdout || ""}${e.stderr || ""}`;
}
const lines = gate.split("\n");
const summary = lines.filter((l) => /kit ·|Thiếu G3|KẾT LUẬN/.test(l)).map((l) => l.trim());

const kits = [];
for (const line of lines) {
  const m = line.match(/^([a-z0-9-]+)\s{2,}(\S.*)$/);
  if (!m) continue;
  if (/^(kit|SCOPE|---)/.test(m[1])) continue;
  const kit = m[1];
  const cells = m[2].split(/\s{2,}/).map((s) => s.trim()).filter(Boolean);
  const g3 = cells[cells.length - 1] || "";
  kits.push({ kit, g3 });
}

const rows = kits.map(({ kit, g3 }) => {
  const dir = path.join(root, "out", kit);
  let mp4 = null;
  try {
    mp4 = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".mp4"))
      .map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t)[0];
  } catch {}
  let verdict = "—";
  let dur = "";
  let lufs = "";
  try {
    const qc = JSON.parse(fs.readFileSync(path.join(dir, "qc.json"), "utf8"));
    verdict = qc.verdict || "?";
    dur = qc.measured?.durationSec ? `${qc.measured.durationSec}s` : "";
    lufs = Number.isFinite(qc.measured?.loudnessLUFS) ? `${qc.measured.loudnessLUFS}` : "";
  } catch {}
  const ok = /G3 ready/i.test(g3);
  return { kit, ok, verdict, dur, lufs, file: mp4 ? mp4.f : "", g3 };
});

const pass = rows.filter((r) => r.ok);
const fail = rows.filter((r) => !r.ok);

// tiến trình đang chạy
let running = [];
try {
  const ps = execFileSync("ps", ["-Ao", "pid=,command="], { encoding: "utf8" });
  running = ps
    .split("\n")
    .filter((l) => /agy -p |gem-task run|hyperframes.*render/.test(l))
    .filter((l) => !/f7-progress|ps -Ao/.test(l))
    .slice(0, 5)
    .map((l) => l.trim());
} catch {}

let runnerLog = [];
try {
  runnerLog = fs.readFileSync("/tmp/f7f.log", "utf8").trim().split("\n").slice(-4);
} catch {}

const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Saigon" });
const out = [];
out.push(`# F7 — bảng tiến độ (cập nhật ${now})`);
out.push("");
out.push(`**${pass.length}/16 kit có G3 pass** · còn ${fail.length}: ${fail.map((r) => r.kit).join(", ") || "không"}`);
if (summary.length) out.push("", "```", ...summary, "```");
out.push("", "| Kit | G3 | qc verdict | dài | LUFS | file |", "|---|---|---|---|---|---|");
for (const r of rows) {
  out.push(`| ${r.kit} | ${r.ok ? "✅" : "⏳"} | ${r.verdict} | ${r.dur} | ${r.lufs} | ${r.file || "—"} |`);
}
out.push("", "## Đang chạy", "");
out.push(running.length ? "```\n" + running.join("\n") + "\n```" : "không có tiến trình nào");
out.push("", "## Log runner `/tmp/f7f.log`", "");
out.push(runnerLog.length ? "```\n" + runnerLog.join("\n") + "\n```" : "_(chưa có)_");

// nợ chất lượng: anh Long đã xem, chấp nhận skip nhưng phải sửa lại (docs/F7-QUALITY-DEBT.json)
let debt = [];
try {
  debt = JSON.parse(fs.readFileSync(path.join(root, "docs/F7-QUALITY-DEBT.json"), "utf8")).items || [];
} catch {}
const open = debt.filter((d) => (d.quality || "redo") !== "done");
out.push("", "## Nợ chất lượng (đã skip, phải sửa lại)", "");
if (!open.length) out.push("không còn nợ");
else {
  out.push("| Kit | file | vì sao | task |", "|---|---|---|---|");
  for (const d of open) out.push(`| ${d.kit} | ${d.file} | ${(d.reasons || []).join("; ")} | ${d.task || "—"} |`);
}

const text = out.join("\n") + "\n";
console.log(text);
if (write) {
  fs.writeFileSync(path.join(root, "docs/F7-TRACKER.md"), text);
  console.error(`→ ghi docs/F7-TRACKER.md`);
}
process.exit(pass.length === 16 ? 0 : 1);
