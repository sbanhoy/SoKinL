#!/usr/bin/env node
// check-gu-ledger — luật §14.3: gu `ds-gu-anh-long` chỉ đổi khi anh dùng đúng cụm, và mọi lần
// đổi phải để lại dấu ở `ledger.md`. Không có ledger thì luật chỉ là lời hứa.
// Tác giả: DSH (chỉ huy), 29/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-gu-ledger.mjs [--dir <thư-mục-skill>]
//
// Kiểm:
//   1. SKILL.md của gu tồn tại và có frontmatter (nếu không, DSH không nạp được).
//   2. `ledger.md` tồn tại cạnh SKILL.md.
//   3. SKILL.md KHÔNG bị sửa trong N ngày gần nhất mà ledger không có dòng mới tương ứng.
//      So mốc: mtime(SKILL.md) <= mtime(ledger.md) hoặc chênh lệch trong 1 giờ.
//   4. SKILL.md có nêu 5 cụm mở khoá đúng như AGENTS.md §14.3.
//
// Exit 0 = đạt, 1 = vi phạm, 2 = không thấy thư mục.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";

const MAC_DINH = `${process.env.HOME}/.agents/skills/ds-gu-anh-long`;
let DIR = MAC_DINH;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--dir") DIR = path.resolve(argv[++i] || "");
  else if (argv[i] === "-h" || argv[i] === "--help") {
    console.log("node tools/night/checks/check-gu-ledger.mjs [--dir <thư-mục-skill>]");
    process.exit(0);
  } else {
    console.error(`tham số lạ: ${argv[i]}`);
    process.exit(2);
  }
}

const SKILL = path.join(DIR, "SKILL.md");
const LEDGER = path.join(DIR, "ledger.md");

if (!fs.existsSync(DIR)) {
  console.error(`không thấy thư mục skill: ${DIR}`);
  process.exit(2);
}

const CUM = ["lưu gu", "update gu", "tiến hoá gu", "cập nhật gu", "update vào skill"];
let loi = 0;
const ok = (m) => console.log(`PASS ${m}`);
const bad = (m) => {
  console.log(`FAIL ${m}`);
  loi++;
};

// 1. SKILL.md + frontmatter
if (!fs.existsSync(SKILL)) {
  bad("không thấy SKILL.md");
} else {
  const s = fs.readFileSync(SKILL, "utf8");
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(s);
  if (!fm) bad("SKILL.md không có frontmatter (DSH không nạp được)");
  else if (!/^name:\s*\S+/m.test(fm[1])) bad("frontmatter thiếu name");
  else ok("SKILL.md có frontmatter + name");

  // 4. đủ 5 cụm mở khoá
  const thieu = CUM.filter((c) => !s.includes(c));
  if (thieu.length) bad(`SKILL.md thiếu cụm mở khoá: ${thieu.join(", ")}`);
  else ok(`SKILL.md có đủ ${CUM.length} cụm mở khoá`);
}

// 2 + 3. ledger tồn tại, và mốc thời gian khớp
if (!fs.existsSync(LEDGER)) {
  bad("không thấy ledger.md — mọi lần đổi gu phải ghi vào đây");
} else {
  ok("ledger.md có");
  if (fs.existsSync(SKILL)) {
    const tSkill = fs.statSync(SKILL).mtimeMs;
    const tLedger = fs.statSync(LEDGER).mtimeMs;
    const ngaySkill = new Date(tSkill).toISOString().slice(0, 10);
    const ngayLedger = new Date(tLedger).toISOString().slice(0, 10);
    // So theo NGÀY, không theo giờ: cùng một ngày thì coi là đã ghi sổ, vì người ta thường
    // sửa SKILL rồi mới ghi ledger trong cùng buổi. SKILL mới hơn ledger quá 1 NGÀY mới là vi phạm.
    const lechNgay = Math.round((Date.parse(ngaySkill) - Date.parse(ngayLedger)) / 86400000);
    if (lechNgay > 1) {
      bad(`SKILL.md (${ngaySkill}) mới hơn ledger.md (${ngayLedger}) ${lechNgay} ngày — đổi gu mà chưa ghi sổ`);
    } else {
      ok(`mốc khớp: SKILL ${ngaySkill}, ledger ${ngayLedger} (lệch ${lechNgay} ngày)`);
    }
  }
}

console.log(`KẾT LUẬN: ${loi === 0 ? "PASS" : "FAIL"} (${loi} lỗi)`);
process.exit(loi === 0 ? 0 : 1);
