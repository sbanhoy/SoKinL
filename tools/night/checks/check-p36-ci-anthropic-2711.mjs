#!/usr/bin/env node
// Bộ kiểm p36-ci-anthropic-2711 (plan sokinl-tu-chay mục 3 "CI"): studio-ci chạy cổng Fable + luật ranh giới API Anthropic.
//   1. Luật quét check-anthropic-ranh-gioi-2711.mjs (của quản lý) bắt đúng trên repo mẫu: vi phạm thật, allowlist, file mới, .gitignore, nhị phân, che khoá.
//   2. Repo thật sạch theo luật đó.
//   3. tools/studio-ci/ci.sh có 2 cổng mới `fable-gate` + `anthropic-boundary`, giữ đủ cổng cũ, và `ci.sh --only` hai cổng đó PASS.
//   4. Bản đồ map/cong-cu/kiem-chat-luong.md ghi 2 cổng.
// Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này. Không mạng, không LLM, không đọc khoá.
//   node tools/night/checks/check-p36-ci-anthropic-2711.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SCAN = path.join(WS, "tools/night/checks/check-anthropic-ranh-gioi-2711.mjs");
const CI = path.join(WS, "tools/studio-ci/ci.sh");
const MAP = path.join(WS, "map/cong-cu/kiem-chat-luong.md");
const T = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "chk-p36-")));
process.on("exit", () => {
  try {
    fs.rmSync(T, { recursive: true, force: true });
  } catch {}
});

let fail = 0;
let total = 0;
const rec = (n, ok, d = "") => {
  total++;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${n}${!ok && d ? " — " + String(d).slice(0, 400) : ""}`);
};
const done = () => {
  console.log(`KẾT LUẬN: ${fail === 0 ? "PASS" : "FAIL"} (${total - fail}/${total})`);
  process.exit(fail === 0 ? 0 : 1);
};

// ---------- 1. Luật quét trên repo mẫu ----------
rec("co-luat-quet", fs.existsSync(SCAN));
if (!fs.existsSync(SCAN)) done();
rec("cu-phap-luat-quet", spawnSync(process.execPath, ["--check", SCAN]).status === 0);
{
  const R = path.join(T, "repo");
  const w = (rel, s) => {
    fs.mkdirSync(path.dirname(path.join(R, rel)), { recursive: true });
    fs.writeFileSync(path.join(R, rel), s);
  };
  const MARK = "ZZP36MARK";
  w(".gitignore", "tools/x/bo.mjs\n");
  w("tools/llm/fable-gate.mjs", 'const m = await import("@anthropic-ai/sdk");\nconst MODEL = "claude-fable-5-2";\n');
  w("tools/llm/fable-gate.test.mjs", 'const MODEL = "claude-fable-5-2";\nimport A from "@anthropic-ai/sdk";\n');
  w("tools/x/goi.mjs", 'await fetch("https://api.anthropic.com/v1/messages", { method: "POST" });\n');
  w("tools/x/sdk.mjs", "const { default: Anthropic } = await import('@anthropic-ai/sdk');\n");
  w("tools/x/a.py", "import os\nfrom anthropic import Anthropic\n");
  w("tools/x/hdr.sh", "curl -s -H 'anthropic-version: 2023-06-01' \"$URL\"\n");
  w("tools/x/model.mjs", 'const model = "claude-fable-5-2"; // goi qua duong khac\n');
  w("tools/x/khoa.mjs", `const u = "https://api.anthropic.com"; const k = "sk-ant-api03-${MARK}${"q".repeat(40)}";\n`);
  w(".agents/tasks/t.md", "# Task\nKhông import `@anthropic-ai/sdk`, model claude-fable-5-2 chỉ trong cổng.\nqc=curl -s https://api.anthropic.com/v1/models\n");
  w("docs/ghi.md", "Dùng @anthropic-ai/sdk và claude-fable-5-2 qua api.anthropic.com.\n");
  w("map/a.md", "claude-fable-5-2 @anthropic-ai/sdk\n");
  w("AGENTS.md", "claude-fable-5-2 chỉ trong fable-gate.mjs\n");
  w("kits/gemini-4-agron-vs-claude-fable/x.json", '{"kit":"gemini-4-agron-vs-claude-fable/v1"}\n');
  w("cfg.example.json", '{"model":"claude-fable-5-2"}\n');
  w("sub/dir/cfg.example.yml", "model: claude-fable-5-2\n");
  w("tools/brain/fable.json", '{"model":"claude-fable-5-2"}\n');
  w("tools/brain/package.json", '{"dependencies":{"@anthropic-ai/sdk":"1.14.0"}}\n');
  w(".agents/catalog/cc-models-1030.txt", "claude-fable-5-1   most capable\n");
  w("tools/studio-ci/checks/c.mjs", '// kiem "claude-fable-5-2" + api.anthropic.com\n');
  w("tools/night/checks/k.sh", "grep -q '@anthropic-ai/sdk' x\n");
  w("tools/x/bo.mjs", 'fetch("https://api.anthropic.com")\n'); // bị .gitignore → không quét
  fs.mkdirSync(path.join(R, "tools/x"), { recursive: true });
  fs.writeFileSync(path.join(R, "tools/x/bin.dat"), Buffer.concat([Buffer.from([0, 1, 2, 0]), Buffer.from("api.anthropic.com claude-fable-5-2")]));
  w("tools/x/da-xoa.mjs", 'fetch("https://api.anthropic.com")\n');
  const git = (...a) => spawnSync("git", ["-C", R, ...a], { encoding: "utf8" });
  git("init", "-q");
  git("add", "-A");
  fs.rmSync(path.join(R, "tools/x/da-xoa.mjs")); // còn trong index, mất trên đĩa
  fs.symlinkSync("goi.mjs", path.join(R, "tools/x/lien-ket.mjs"));
  w("tools/x/moi.mjs", 'const r = await fetch("https://API.anthropic.com/v1/messages");\n'); // file mới chưa add
  w("skills/minimal-talking-head/x.mjs", 'fetch("https://api.anthropic.com")\n'); // §16: bỏ qua tạm tới 15/12

  const p = spawnSync(process.execPath, [SCAN, "--root", R, "--json"], { encoding: "utf8", timeout: 60000 });
  let j = null;
  try {
    j = JSON.parse(p.stdout.trim().split("\n").pop());
  } catch {}
  rec("mau-exit1-co-vi-pham", p.status === 1 && j && j.ok === false, `rc=${p.status} ${p.stderr.slice(0, 200)}`);
  const got = new Set((j?.vi_pham || []).map((v) => `${v.luat}:${v.file}`));
  const sauHan = Date.now() >= Date.parse("2026-12-16T00:00:00+07:00");
  const want = new Set([
    "A:tools/x/goi.mjs",
    "A:tools/x/sdk.mjs",
    "A:tools/x/a.py",
    "A:tools/x/hdr.sh",
    "B:tools/x/model.mjs",
    "A:tools/x/khoa.mjs",
    "A:.agents/tasks/t.md",
    "A:tools/x/moi.mjs",
    "A:tools/llm/fable-gate.test.mjs",
    ...(sauHan ? ["A:skills/minimal-talking-head/x.mjs"] : []),
  ]);
  for (const k of want) rec(`mau-bat(${k})`, got.has(k), [...got].join(", "));
  const extra = [...got].filter((k) => !want.has(k));
  rec("mau-khong-bat-oan", extra.length === 0, extra.join(", "));
  const tdong = (j?.vi_pham || []).filter((v) => v.file === ".agents/tasks/t.md").map((v) => v.dong);
  rec("mau-task-chi-dong-qc", tdong.length === 1 && tdong[0] === 3, JSON.stringify(tdong));
  const txt = spawnSync(process.execPath, [SCAN, "--root", R], { encoding: "utf8", timeout: 60000 });
  rec("mau-che-khoa", txt.status === 1 && !(txt.stdout + txt.stderr).includes(MARK) && /KẾT LUẬN: FAIL/.test(txt.stdout), txt.stdout.slice(-200));
  rec("mau-in-file-dong", /VI PHẠM .*tools\/x\/goi\.mjs:1/.test(txt.stdout));
  // repo sạch → exit 0
  for (const f of ["tools/x/goi.mjs", "tools/x/sdk.mjs", "tools/x/a.py", "tools/x/hdr.sh", "tools/x/model.mjs", "tools/x/khoa.mjs", "tools/x/moi.mjs", "tools/x/lien-ket.mjs", "skills/minimal-talking-head/x.mjs"])
    fs.rmSync(path.join(R, f), { force: true });
  w(".agents/tasks/t.md", "# Task\nKhông import `@anthropic-ai/sdk`.\nqc=node tools/llm/fable-gate.mjs --help\n");
  w("tools/llm/fable-gate.test.mjs", 'const MODEL = "claude-fable-5-2";\n');
  const c = spawnSync(process.execPath, [SCAN, "--root", R], { encoding: "utf8", timeout: 60000 });
  rec("mau-sach-exit0", c.status === 0 && /KẾT LUẬN: PASS/.test(c.stdout), c.stdout.slice(-300));
  const bad = spawnSync(process.execPath, [SCAN, "--lam-bay"], { encoding: "utf8" });
  rec("co-la-exit2", bad.status === 2);
}

// ---------- 2. Repo thật sạch ----------
{
  const p = spawnSync(process.execPath, [SCAN], { encoding: "utf8", timeout: 120000, cwd: WS });
  rec("repo-that-sach", p.status === 0, p.stdout.split("\n").filter((l) => l.startsWith("VI PHẠM")).slice(0, 8).join(" | ") || p.stdout.slice(-300));
}

// ---------- 3. ci.sh ----------
const ci = fs.existsSync(CI) ? fs.readFileSync(CI, "utf8") : "";
rec("ci-cu-phap", spawnSync("bash", ["-n", CI]).status === 0);
rec("ci-cong-fable-gate", /sh_gate\s+fable-gate\s[^\n]*(?:\\\n[^\n]*)?node tools\/studio-ci\/checks\/check-fable-gate\.mjs/.test(ci));
rec(
  "ci-cong-anthropic-boundary",
  /sh_gate\s+anthropic-boundary\s[^\n]*(?:\\\n[^\n]*)?node tools\/night\/checks\/check-anthropic-ranh-gioi-2711\.mjs/.test(ci),
);
{
  const old = ["syntax", "unit", "links", "secrets", "kit-gate", "ui-contract", "ui-next", "asset-versions", "ui-progress", "route-eval", "health", "server-smoke", "llm-direct", "llm-gateway", "route-lab", "dedupe", "content-review", "ops", "recent-idle", "weight"];
  const lost = old.filter((g) => !new RegExp(`\\b(?:sh_gate|record)\\s+${g}\\b`).test(ci));
  rec("ci-giu-du-cong-cu", lost.length === 0, lost.join(","));
}
{
  const J = path.join(T, "ci.json");
  const p = spawnSync("bash", [CI, "--only", "fable-gate,anthropic-boundary", "--json", J], { encoding: "utf8", timeout: 600000, cwd: WS });
  let j = null;
  try {
    j = JSON.parse(fs.readFileSync(J, "utf8"));
  } catch {}
  const st = (n) => (j?.gates || []).find((g) => g.name === n)?.status;
  rec("ci-only-exit0", p.status === 0, (p.stdout + p.stderr).split("\n").slice(-6).join(" | "));
  rec("ci-fable-gate-PASS", st("fable-gate") === "PASS", st("fable-gate"));
  rec("ci-anthropic-boundary-PASS", st("anthropic-boundary") === "PASS", st("anthropic-boundary"));
}

// ---------- 4. Bản đồ ----------
const map = fs.existsSync(MAP) ? fs.readFileSync(MAP, "utf8") : "";
rec("map-note", map.includes("check-anthropic-ranh-gioi-2711.mjs") && /fable-gate/.test(map) && /anthropic-boundary/.test(map));

done();
