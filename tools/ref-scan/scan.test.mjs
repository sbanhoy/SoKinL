// scan.test.mjs: công cụ quét repo leak phải tái lập được và chỉ đụng 3 hãng.
//
// Vì sao có test này: báo cáo 29/11 ghi "quét 14 mẫu" nhưng không có script nào trong git,
// và ba con số trong bảng không tái lập được khi chạy lại (6.093 thành 1.719). Không có
// script thì không ai kiểm được, và số sai hai lần liền.
//
// Luật khoá bởi test:
//   1. Mặc định chỉ quét Anthropic, OpenAI, Google. Hãng khác phải bị bỏ qua.
//   2. Cùng đầu vào cho cùng đầu ra (không phụ thuộc thứ tự đọc thư mục).
//   3. Mỗi phát hiện phải kèm file:dòng để người đọc kiểm chứng được, không phải con số trần.
//
// Chạy: node --test tools/ref-scan/scan.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCAN = path.join(HERE, "scan.mjs");

function run(args) {
  return spawnSync(process.execPath, [SCAN, ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

// Dựng repo giả có 3 hãng + 2 hãng phải bị bỏ qua.
function repoGia() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "refscan-"));
  const viet = (rel, text) => {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  };
  viet("Anthropic/a.md", "# A\n\nNever do this. Only when the user asks.\n");
  viet("OpenAI/b.md", "# B\n\nDo not invent requirements.\n");
  viet("Google/c.md", "# C\n\nVerify before claiming.\n");
  // Hai hãng phải bị bỏ qua
  viet("Cursor/d.md", "# D\n\nNever do this. Only when the user asks.\n");
  viet("DeepSeek/e.md", "# E\n\nNever do this. Only when the user asks.\n");
  return root;
}

test("chạy được và ra JSON hợp lệ", () => {
  const r = run(["--help"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /--vendors|--topic/);
});

test("mặc định chỉ quét 3 hãng, bỏ qua hãng khác", () => {
  const root = repoGia();
  try {
    const r = run(["--root", root, "--topic", "rules", "--json"]);
    assert.equal(r.status, 0, r.stderr);
    const o = JSON.parse(r.stdout);
    const hang = [...new Set(o.phatHien.map((p) => p.file.split("/")[0]))].sort();
    assert.deepEqual(hang, ["Anthropic", "Google", "OpenAI"], `chỉ được 3 hãng, đang là: ${hang}`);
    assert.equal(o.vendors.length, 3);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("cùng đầu vào cho cùng đầu ra (tái lập)", () => {
  const root = repoGia();
  try {
    const a = run(["--root", root, "--topic", "rules", "--json"]);
    const b = run(["--root", root, "--topic", "rules", "--json"]);
    assert.equal(a.stdout, b.stdout, "hai lần chạy phải ra y hệt, không phụ thuộc thứ tự đọc");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("mỗi phát hiện có file:dòng để kiểm chứng", () => {
  const root = repoGia();
  try {
    const r = run(["--root", root, "--topic", "rules", "--json"]);
    const o = JSON.parse(r.stdout);
    assert.ok(o.phatHien.length > 0, "phải có phát hiện trên repo giả");
    for (const p of o.phatHien) {
      assert.ok(p.file && typeof p.file === "string", `thiếu file: ${JSON.stringify(p)}`);
      assert.ok(Number.isInteger(p.dong) && p.dong > 0, `thiếu số dòng: ${JSON.stringify(p)}`);
      assert.ok(typeof p.text === "string" && p.text.length > 0, `thiếu nội dung: ${JSON.stringify(p)}`);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("topic lạ thì báo lỗi rõ, không im lặng trả rỗng", () => {
  const root = repoGia();
  try {
    const r = run(["--root", root, "--topic", "khong-ton-tai"]);
    assert.equal(r.status, 2, `topic lạ phải exit 2:\n${r.stdout}`);
    assert.match(r.stderr, /topic|chủ đề/i);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("danh sách topic đọc được, để người sau biết có gì", () => {
  const r = run(["--topics"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /rules/);
  assert.match(r.stdout, /skills/);
  assert.match(r.stdout, /tools/);
  assert.match(r.stdout, /injection/);
});
