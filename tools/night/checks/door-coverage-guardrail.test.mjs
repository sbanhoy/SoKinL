// door-coverage-guardrail.test.mjs: dòng cấm cứng phải được khai báo, không được lặng lẽ miễn.
//
// Bối cảnh: khi mở rộng check-door-coverage sang map/ (--all), có 64 dòng cấm thiếu cửa.
// Không phải dòng nào cũng cần cửa: "Không đọc file có khoá", "Không đưa gu cho worker" là
// guardrail cứng: thêm "trừ khi" vào đó là tạo lỗ bảo mật, không phải làm luật tốt hơn.
//
// Nên thiết kế đúng là BA trạng thái, không phải hai:
//   - có cửa (trừ khi / chỉ khi / ngoại lệ ...)      → PASS
//   - cấm cứng, KHAI BÁO trong HARD_GUARDRAILS + lý do → PASS (được miễn có ý thức)
//   - còn lại                                         → FAIL (quên, hoặc luật viết ẩu)
//
// Test này khoá ba điều:
//   1. Khai báo cứng phải có lý do, không được để trống.
//   2. Không được có khai báo chết (trỏ vào dòng không còn tồn tại): nếu không,
//      miễn nhiễm sẽ tích tụ mãi và bộ kiểm thành hình thức.
//   3. Một dòng cấm cứng chưa khai báo vẫn phải làm bộ kiểm FAIL.
//
// Chạy: node --test tools/night/checks/door-coverage-guardrail.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, "..", "..", "..");
const CHECK = path.join(HERE, "check-door-coverage.mjs");

function run(args) {
  return spawnSync(process.execPath, [CHECK, ...args], { cwd: R, encoding: "utf8" });
}

function tmpWs(agentsText, mapFiles = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "door-guard-"));
  fs.writeFileSync(path.join(tmp, "AGENTS.md"), agentsText);
  for (const [rel, text] of Object.entries(mapFiles)) {
    const p = path.join(tmp, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
  return tmp;
}

test("mỗi guardrail cứng phải có lý do, không được để trống", () => {
  // Đọc thẳng danh sách từ bộ kiểm: mỗi mục là [file, chuỗi khớp, lý do].
  const src = fs.readFileSync(CHECK, "utf8");
  const block = src.match(/const HARD_GUARDRAILS\s*=\s*\[([\s\S]*?)\n\];/);
  assert.ok(block, "phải có mảng HARD_GUARDRAILS trong bộ kiểm");
  const soMuc = (block[1].match(/^\s*\[/gm) || []).length;
  assert.ok(soMuc > 0, "HARD_GUARDRAILS phải có ít nhất một mục");
  // Mỗi mục phải là mảng 3 phần tử với phần tử thứ ba (lý do) dài >= 12 ký tự.
  const bad = [...block[1].matchAll(/^\s*\[([\s\S]*?)\],?\s*$/gm)]
    .map((m) => m[1])
    .filter((inner) => {
      const parts = inner.split(/,\s*(?=["'])/);
      if (parts.length < 3) return true;
      const reason = parts[2].replace(/^["'\s]|["'\s]+$/g, "");
      return reason.length < 12;
    });
  assert.equal(bad.length, 0, `mục thiếu lý do hoặc lý do quá ngắn:\n${bad.join("\n")}`);
});

test("không có khai báo cứng chết (trỏ vào dòng không còn tồn tại)", () => {
  const r = run(["--all"]);
  assert.doesNotMatch(
    r.stdout,
    /khai báo cứng chết/,
    `có guardrail khai báo nhưng không khớp dòng nào: phải dọn:\n${r.stdout}`
  );
});

test("dòng cấm cứng chưa khai báo vẫn làm FAIL", () => {
  const tmp = tmpWs("# Luật\n\n- Không render song song, chỉ chạy chồng khi khoá trống.\n", {
    "map/luat/la.md": "# Lạ\n\n- Không được chạm vào cái này vì nó làm hỏng toàn bộ hệ thống.\n",
  });
  try {
    const r = spawnSync(process.execPath, [CHECK, "--all", "--root", tmp], {
      encoding: "utf8",
    });
    assert.equal(r.status, 1, `dòng cấm lạ chưa khai báo phải FAIL:\n${r.stdout}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("khai báo cứng đúng thì được miễn, nhưng vẫn in ra để người đọc thấy", () => {
  // Dùng chính workspace thật: mọi dòng cấm phải hoặc có cửa, hoặc đã khai báo.
  const r = run(["--all"]);
  assert.equal(r.status, 0, `bề mặt luật thật phải xanh:\n${r.stdout.slice(-3000)}`);
  assert.match(r.stdout, /KẾT LUẬN: PASS/);
});

test("không lạm dụng miễn nhiễm: số file tuyệt đối có ngưỡng, mở rộng phải sửa test", () => {
  const src = fs.readFileSync(CHECK, "utf8");
  const block = src.match(/const TUYET_DOI_CA_FILE\s*=\s*\[([\s\S]*?)\n\];/);
  assert.ok(block, "phải có TUYET_DOI_CA_FILE");
  const soFile = (block[1].match(/^\s*\["/gm) || []).length;
  // Ngưỡng 12: đủ chỗ cho các file luật cứng đã biết (bí mật, YMYL, vùng cấm, chính sách
  // nền tảng, điều khoản bên thứ ba, ranh giới vai, sandbox macOS, luật trung thực).
  // Vượt ngưỡng thì phải nâng số này trong test: tức là phải có ý thức, không lặng lẽ né.
  assert.ok(
    soFile <= 12,
    `TUYET_DOI_CA_FILE có ${soFile} file, vượt ngưỡng 12. Miễn cả file là cách né bộ kiểm; ` +
      `nếu thật sự cần thêm, nâng ngưỡng trong test này và nêu lý do trong commit.`
  );
});

test("mỗi file tuyệt đối phải thật sự có dòng cấm (không khai file rỗng để né)", () => {
  const src = fs.readFileSync(CHECK, "utf8");
  const block = src.match(/const TUYET_DOI_CA_FILE\s*=\s*\[([\s\S]*?)\n\];/)[1];
  const files = [...block.matchAll(/"([^"]+\.md)"/g)].map((m) => m[1]);
  for (const f of files) {
    const p = path.join(R, f);
    assert.ok(fs.existsSync(p), `file tuyệt đối phải tồn tại: ${f}`);
    const text = fs.readFileSync(p, "utf8");
    const hasBan = text
      .split("\n")
      .some((l) => l.trim().startsWith("- ") && /^(CẤM|Cấm|Không|KHÔNG|Đừng)/.test(l.trim().slice(2)));
    assert.ok(hasBan, `file ${f} khai tuyệt đối nhưng không có dòng cấm nào: khai thừa`);
  }
});
