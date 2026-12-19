// no-rule-lost.test.mjs — cắt gọn AGENTS.md mà KHÔNG mất luật.
//
// Cách kiểm: lấy 92 mệnh đề luật của bản đầy đủ (rules-before.txt). Mỗi mệnh đề phải
// còn "dấu vết" trong tổng thể = AGENTS.md mới ∪ các ghi chú map/ mà nó trỏ sang.
// Mất quá 10% token đặc trưng của một mệnh đề = luật đó đã biến mất.
//
// Chạy: node --test tools/night/checks/no-rule-lost.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokens } from "./rules.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, "..", "..", "..");
// File nguon (rules-before.txt) nam canh test nay trong tools/night/checks.

// Ghi chú nhận nội dung đã chuyển ra khỏi AGENTS.md.
const NOTES = [
  "map/quy-trinh/chuan-harness.md",
  "map/quy-trinh/giao-viec-dsh.md",
  "map/quy-trinh/bao-cao-va-ban-giao.md",
  "map/luat/vung-cam.md",
  "map/luat/r0-r3.md",
  "map/cong-cu/studio-kits.md",
  "map/cong-cu/kiem-chat-luong.md",
  "map/he-thong/cau-claude-bridge.md",
  "map/kenh/day-chuyen-video.md",
  "map/phong-ban/chi-huy.md",
  "map/quy-trinh/den-bao-context.md",
  "map/quy-trinh/cong-quy-trinh.md",
  "map/quy-trinh/trung-thuc-va-nghiem-thu.md",
];

// Luật anh Long ĐÃ ĐỔI có chủ đích: không còn khớp chữ bản cũ vì nội dung mới thay hẳn nội dung cũ.
// Mỗi mục bắt buộc: tiền tố luật cũ (khớp đúng 1 dòng rules-before.txt), ngày + câu/lệnh của anh,
// và các chuỗi của luật MỚI phải còn trong AGENTS.md ∪ map/ (luật mới mà mất cũng là mất luật).
// Không hạ ngưỡng chung 90%; chỉ miễn đúng dòng có quyết định, và chỉ khi luật thay thế còn đó.
const DA_THAY = [
  {
    cu: "- Chỉ **Claude Pro cá nhân** (tài khoản cá nhân của anh; KHÔNG phải Claude Team chỉ huy",
    ngay: "09/12/2026",
    nguon: "anh Long: «Vậy luật 16 phải sửa là chỉ claude team mới sửa» (sửa §16 lần 01/12 và 09/12; map/luat/vung-cam.md §2.1)",
    moi: [
      "Chỉ **Claude Team** được **sửa skill**",
      "**Sửa skill** (`SKILL.md`, script, `checks/`, `skill_knowledge/`, `HANDOFF.md`): chỉ **Claude Team**",
      "Pro, Gem, DSH",
      "`work/<ngày>-<việc>/`",
    ],
  },
  {
    cu: "- **Video:** đọc `~/.claude/skills/ds-tao-video/SKILL.md` trước khi làm bất kỳ task video nào.",
    ngay: "18/12/2026",
    nguon: "anh Long: «sao không bỏ luôn câu đọc ds-tao-video khi tạo video ?» rồi «Ok, trước mắt làm theo em đề xuất» (bỏ câu đọc trước, giữ skill vì script giọng đọc/QC còn dùng)",
    moi: [
      "Video kit: router `sokinl-video` → **1 video = 1 kit**",
      "talking-head gọi thẳng skill `minimal-talking-head`",
    ],
  },
  {
    cu: "- Checklist bắt buộc cho mọi thay đổi UI `studio.kimminso.com`:",
    ngay: "16/12/2026",
    nguon: "anh Long báo 16/12: chuyển studio/framejam/dsh/house từ kimminso.com sang sokinl.io.vn (commit 733ab28); luật giữ nguyên, chỉ đổi tên miền",
    moi: ["- Checklist bắt buộc cho mọi thay đổi UI `studio.sokinl.io.vn`:"],
  },
];

function corpus() {
  const parts = [fs.readFileSync(path.join(R, "AGENTS.md"), "utf8")];
  for (const n of NOTES) {
    const p = path.join(R, n);
    if (fs.existsSync(p)) parts.push(fs.readFileSync(p, "utf8"));
  }
  return parts.join("\n");
}

function loadRules() {
  const p = path.join(HERE, "rules-before.txt");
  return fs.readFileSync(p, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
}

test("mọi mệnh đề luật của bản đầy đủ còn dấu vết trong AGENTS.md ∪ map/", () => {
  const hay = tokens(corpus());
  const rules = loadRules();
  assert.ok(rules.length >= 80, `phải có ≥80 mệnh đề để kiểm, đang ${rules.length}`);

  const lost = [];
  for (const t of DA_THAY) {
    const n = rules.filter((r) => r.startsWith(t.cu)).length;
    assert.equal(n, 1, `DA_THAY "${t.cu.slice(0, 40)}…" phải khớp đúng 1 luật cũ, đang ${n}`);
    assert.ok(t.ngay && t.nguon, "DA_THAY thiếu ngày hoặc nguồn quyết định của anh");
  }
  for (const rule of rules) {
    if (DA_THAY.some((t) => rule.startsWith(t.cu))) continue;
    const want = [...tokens(rule)];
    if (want.length === 0) continue;
    const hit = want.filter((w) => hay.has(w)).length;
    const pct = hit / want.length;
    if (pct < 0.9) lost.push({ rule: rule.slice(0, 110), pct: +(pct * 100).toFixed(0) });
  }
  assert.deepEqual(lost, [], `luật bị mất (${lost.length}):\n${lost.map((l) => `  ${l.pct}% ${l.rule}`).join("\n")}`);
});

test("luật đã thay có chủ đích: luật mới vẫn còn nguyên trong AGENTS.md ∪ map/", () => {
  const hay = corpus();
  for (const t of DA_THAY) {
    for (const m of t.moi) assert.ok(hay.includes(m), `luật thay thế (${t.ngay}) mất chuỗi: ${m}`);
  }
});

test("AGENTS.md giữ đủ 17 heading mục, không đổi số mục", () => {
  const s = fs.readFileSync(path.join(R, "AGENTS.md"), "utf8");
  for (const h of ["## 0.", "### 0.1", "### 0.2", "## 1.", "## 2.", "## 3.", "## 4.", "## 5.",
    "## 6.", "## 7.", "## 8.", "## 9.", "## 10.", "## 11.", "## 12.", "## 13.", "## 14.", "### 14.1", "### 14.2",
    "### 14.3", "### 14.4", "## 15.", "## 16."]) {
    assert.ok(s.includes(h), `thiếu heading "${h}" — đổi số mục sẽ gãy 172 chỗ trỏ §N`);
  }
});

test("mọi luật chuyển ra map/ đều có con trỏ trong AGENTS.md", () => {
  const s = fs.readFileSync(path.join(R, "AGENTS.md"), "utf8");
  // Mục nào rút gọn thì phải nêu tên ghi chú nhận nội dung.
  for (const [muc, note] of [
    ["## 10.", "map/quy-trinh/giao-viec-dsh.md"],
    ["## 15.", "map/quy-trinh/bao-cao-va-ban-giao.md"],
    ["## 14.", "map/cong-cu/studio-kits.md"],
    ["## 11.", "map/quy-trinh/den-bao-context.md"],
  ]) {
    const i = s.indexOf(muc);
    assert.ok(i >= 0, `thiếu ${muc}`);
    const j = s.indexOf("\n## ", i + 4);
    const body = s.slice(i, j < 0 ? undefined : j);
    assert.ok(body.includes(note), `${muc} phải trỏ tới ${note}`);
  }
});
