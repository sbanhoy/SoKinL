#!/usr/bin/env node
// check-anthropic-ranh-gioi-2711.mjs — Luật CI của Claude (quản lý). DSH KHÔNG được sửa file này.
// Plan sokinl-tu-chay mục 3 (anh duyệt 27/11/2026):
//   A. Gọi API Anthropic (SDK @anthropic-ai/*, api.anthropic.com, header anthropic-version, SDK Python `anthropic`)
//      chỉ được nằm trong tools/llm/fable-gate.mjs.
//   B. Tên model `claude-fable-<số>` chỉ được nhắc trong allowlist (CHO_PHEP bên dưới, mỗi dòng có lý do).
// Quét: file git đang theo dõi + file mới chưa add (không tính file bị .gitignore). Bỏ file nhị phân, file > 5 MB, symlink.
// Thêm/bớt allowlist: chỉ quản lý, kèm lý do, rồi chụp lại gate-lock.
//   node tools/night/checks/check-anthropic-ranh-gioi-2711.mjs [--root <repo>] [--json]
// Exit: 0 sạch · 1 có vi phạm · 2 dùng sai / không chạy được git.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const LUAT = {
  A: [/api\.anthropic\.com/i, /@anthropic-ai\//, /^\s*(?:from\s+anthropic(?:\.\w+)*\s+import\b|import\s+anthropic\b)/, /anthropic-version/i],
  B: [/claude-fable-\d/i],
};

// [mẫu đường dẫn, luật được miễn, lý do, (tuỳ chọn) dòng KHÔNG được miễn]
const CHO_PHEP = [
  ["tools/llm/fable-gate.mjs", "AB", "cổng Fable: nơi duy nhất được gọi API Anthropic"],
  ["tools/llm/fable-gate.test.mjs", "B", "test của cổng, client giả"],
  ["tools/brain/package.json", "AB", "pin @anthropic-ai/sdk cho cổng (khai báo, không gọi)"],
  ["tools/brain/package-lock.json", "AB", "lock của gói trên"],
  ["tools/brain/fable.json", "B", "cấu hình ngân sách Fable"],
  [".agents/budget/fable.json", "B", "cấu hình ngân sách Fable (đường dẫn trong plan)"],
  ["tools/brain/fable-budget.test.mjs", "B", "test sổ chi Fable"],
  ["AGENTS.md", "AB", "luật"],
  // Bản sao lưu / bản nháp / phiếu sửa AGENTS.md: chép nguyên câu luật model, chỉ là văn bản (chỉ huy thêm 09/12, anh Long duyệt sửa CI).
  [".agents/backup/**/AGENTS.md*", "B", "bản sao lưu AGENTS.md (văn bản luật cũ)"],
  ["work/2026-12-01-ecc-team-nen/AGENTS.draft.md", "B", "bản nháp AGENTS.md"],
  ["work/2026-12-08-gem/SUA-GEM-05.md", "B", "phiếu Gem đề xuất sửa câu luật model trong AGENTS.md"],
  ["map/**", "AB", "bản đồ công ty"],
  ["docs/**", "AB", "tài liệu, plan"],
  ["**/*.example*", "AB", "mẫu cấu hình"],
  [".agents/tasks/*.md", "AB", "đặc tả task (văn bản); dòng qc= vẫn bị quét luật A vì verify-task chạy nó", /^qc=/],
  [".agents/catalog/cc-models-*.txt", "B", "danh mục model Command Code, chỉ liệt kê"],
  ["tools/night/checks/**", "AB", "bộ kiểm có khoá gate-lock, chỉ quản lý ghi"],
  ["tools/studio-ci/checks/**", "AB", "bộ kiểm có khoá gate-lock, chỉ quản lý ghi"],
];
// §16 AGENTS.md: thư mục của Claude Pro cá nhân, chỉ đọc khi cần, hiệu lực tới hết 15/12/2026.
const BO_QUA_TAM = [["skills/minimal-talking-head/**", Date.parse("2026-12-16T00:00:00+07:00"), "§16 tới 15/12/2026"]];
const MAX_BYTES = 5 * 1024 * 1024;

function globRe(g) {
  let s = "";
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === "*" && g[i + 1] === "*") {
      if (g[i + 2] === "/") {
        s += "(?:.*/)?";
        i += 2;
      } else {
        s += ".*";
        i += 1;
      }
    } else if (c === "*") s += "[^/]*";
    else if (c === "?") s += "[^/]";
    else s += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${s}$`);
}
const ALLOW = CHO_PHEP.map(([g, luat, ly_do, khongMien]) => ({ g, re: globRe(g), luat, ly_do, khongMien }));
const SKIP = BO_QUA_TAM.map(([g, han, ly_do]) => ({ g, re: globRe(g), han, ly_do }));

const che = (s) => s.replace(/sk-ant-[A-Za-z0-9_-]+/g, "sk-ant-***").replace(/\s+/g, " ").trim().slice(0, 140);

function gitList(root, extra) {
  const r = spawnSync("git", ["-C", root, "ls-files", "-z", ...extra], { encoding: "buffer", maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git ls-files ${extra.join(" ")}: ${String(r.stderr).slice(0, 200)}`);
  return r.stdout.toString("utf8").split("\0").filter(Boolean);
}

export function quet(root, { nowMs = Date.now() } = {}) {
  const files = [...new Set([...gitList(root, []), ...gitList(root, ["--others", "--exclude-standard"])])].sort();
  const vi_pham = [];
  const bo_qua = [];
  let so_file = 0;
  for (const rel of files) {
    const sk = SKIP.find((s) => nowMs < s.han && s.re.test(rel));
    if (sk) {
      bo_qua.push(rel);
      continue;
    }
    const full = path.join(root, rel);
    let st;
    try {
      st = fs.lstatSync(full);
    } catch {
      continue; // đã xoá khỏi đĩa nhưng còn trong index
    }
    if (!st.isFile() || st.size > MAX_BYTES) continue;
    const buf = fs.readFileSync(full);
    if (buf.subarray(0, 8000).includes(0)) continue;
    so_file++;
    const allow = ALLOW.filter((a) => a.re.test(rel));
    const lines = buf.toString("utf8").split("\n");
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      for (const [luat, pats] of Object.entries(LUAT)) {
        if (!pats.some((p) => p.test(ln))) continue;
        const mien = allow.some((a) => a.luat.includes(luat) && !(a.khongMien && a.khongMien.test(ln)));
        if (!mien) vi_pham.push({ luat, file: rel, dong: i + 1, doan: che(ln) });
      }
    }
  }
  return { ok: vi_pham.length === 0, vi_pham, so_file, bo_qua: bo_qua.length };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let root = WS;
  let json = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = true;
    else if (args[i] === "--root" && args[i + 1]) root = path.resolve(args[++i]);
    else {
      console.error("usage: check-anthropic-ranh-gioi-2711.mjs [--root <repo>] [--json]");
      process.exit(2);
    }
  }
  let r;
  try {
    r = quet(root);
  } catch (e) {
    console.error(`LỖI: ${e.message}`);
    process.exit(2);
  }
  if (json) console.log(JSON.stringify(r));
  else {
    for (const v of r.vi_pham)
      console.log(`VI PHẠM ${v.luat === "A" ? "A gọi API Anthropic ngoài fable-gate" : "B tên claude-fable ngoài allowlist"} ${v.file}:${v.dong}: ${v.doan}`);
    console.log(`KẾT LUẬN: ${r.ok ? "PASS" : "FAIL"} (${r.vi_pham.length} vi phạm, ${r.so_file} file quét, ${r.bo_qua} file bỏ qua tạm)`);
  }
  process.exit(r.ok ? 0 : 1);
}
