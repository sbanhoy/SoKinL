// door-coverage-scope.test.mjs: bộ kiểm cửa phải canh TOÀN BỘ bề mặt luật, gồm cả map/.
//
// Vì sao có test này: đợt 29/11 tách §13 (và các mục khác) khỏi AGENTS.md sang map/.
// check-door-coverage khi đó chỉ đọc AGENTS.md, nên 157 dòng luật trong map/ không có máy
// canh: trong đó 24 dòng cấm thiếu cửa. Luật đã rời always-on mà bộ kiểm thì không đi theo.
//
// Test này khoá hai điều:
//   1. `--all` phải tồn tại và phải quét cả AGENTS.md lẫn map/ (không cần chỉ tay từng file).
//   2. `--all` phải thật sự bắt được dòng cấm thiếu cửa nằm trong map/ (tự kiểm âm).
//
// Chạy: node --test tools/night/checks/door-coverage-scope.test.mjs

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

function run(args, cwd) {
  return spawnSync(process.execPath, [CHECK, ...args], {
    cwd: cwd || R,
    encoding: "utf8",
  });
}

test("--all quét cả AGENTS.md lẫn map/, không cần --file", () => {
  const r = run(["--all"]);
  assert.notEqual(r.status, 2, `--all không được là tham số lạ:\n${r.stderr}`);
  // Phải nêu tên ít nhất một file trong map/, chứng tỏ nó thật sự quét map/.
  assert.match(r.stdout, /map\//, `--all phải in tên file trong map/:\n${r.stdout.slice(0, 800)}`);
});

test("--all bắt được dòng cấm thiếu cửa trong map/ (tự kiểm âm)", () => {
  // Dựng một workspace giả: AGENTS.md sạch, một ghi chú map/ có dòng cấm trần trụi.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "door-scope-"));
  try {
    fs.mkdirSync(path.join(tmp, "map", "luat"), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, "AGENTS.md"),
      "# Luật\n\n- Không render song song, chỉ chạy chồng khi khoá trống.\n"
    );
    fs.writeFileSync(
      path.join(tmp, "map", "luat", "gia.md"),
      "---\nloai: luat\n---\n# Giả\n\n- Không được đụng vào thư mục này vì nó hỏng hẳn mọi thứ.\n"
    );
    const r = run(["--all", "--root", tmp]);
    assert.equal(r.status, 1, `phải FAIL vì dòng cấm trong map/ thiếu cửa:\n${r.stdout}`);
    assert.match(r.stdout, /map\/luat\/gia\.md/, `phải chỉ đúng file phạm:\n${r.stdout}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("--all xanh khi mọi bề mặt luật đều có cửa", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "door-scope-"));
  try {
    fs.mkdirSync(path.join(tmp, "map", "quy-trinh"), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, "AGENTS.md"),
      "# Luật\n\n- Không render song song, chỉ chạy chồng khi khoá trống.\n"
    );
    fs.writeFileSync(
      path.join(tmp, "map", "quy-trinh", "sach.md"),
      "# Sạch\n\n- Không đụng tầng đóng băng, trừ khi scope-claim trống và không ai render.\n"
    );
    const r = run(["--all", "--root", tmp]);
    assert.equal(r.status, 0, `phải PASS khi mọi dòng cấm có cửa:\n${r.stdout}`);
    assert.match(r.stdout, /KẾT LUẬN: PASS/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
