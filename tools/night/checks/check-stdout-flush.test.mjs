// check-stdout-flush.test.mjs: output lớn phải toàn vẹn khi đi qua pipe.
//
// Lỗi thật gặp 29/11: check-rule-coverage.mjs kết thúc bằng `process.exit(main(...))`.
// Với JSON 228 KB, Node chưa flush hết stdout thì tiến trình đã chết: pipe chỉ nhận
// 62 KB và JSON hỏng. Ghi ra file thì không thấy: nên phải kiểm qua pipe thật.
//
// Vì sao test này KHÔNG cấm mọi `process.exit(code)`: 80 file trong repo dùng nó để
// trả mã thoát, đó là mẫu đúng và output của chúng nhỏ. Cấm tất cả là luật tự bịa,
// đúng thứ AGENTS.md §5 dặn đừng làm. Test chỉ kiểm điều thật sự hỏng: output lớn
// qua pipe có toàn vẹn không.
//
// Chạy: node --test tools/night/checks/check-stdout-flush.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, "..", "..", "..");

// Ngưỡng 64 KB: kích thước buffer pipe mặc định của Linux/macOS. Output nhỏ hơn thì
// process.exit không kịp cắt; lớn hơn thì cắt được. Chỉ kiểm các bộ in trên ngưỡng này.
const NGUONG = 64 * 1024;

test("JSON của check-rule-coverage --all toàn vẹn qua pipe", () => {
  const r = spawnSync(
    process.execPath,
    ["tools/night/checks/check-rule-coverage.mjs", "--all", "--json"],
    { cwd: R, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  assert.equal(r.status, 0, r.stderr);
  assert.ok(
    r.stdout.length > NGUONG,
    `output phải lớn hơn ngưỡng pipe để phép thử có nghĩa (được ${r.stdout.length} B)`
  );
  let o;
  assert.doesNotThrow(() => {
    o = JSON.parse(r.stdout);
  }, "JSON phải parse được khi đọc qua pipe: bị cắt cụt nghĩa là process.exit nuốt stdout");
  assert.ok(o.theoFile, "JSON phải có trường theoFile");
  assert.equal(
    o.theoFile.reduce((s, f) => s + f.dong, 0),
    o.tong,
    "tổng theo file phải khớp tổng chung: lệch nghĩa là dữ liệu bị mất"
  );
});

test("bộ kiểm in JSON lớn dùng exitCode, không dùng process.exit ở dòng cuối", () => {
  // Chỉ soi những file thật sự in JSON lớn (có --json và in JSON.stringify chung).
  // Đây là nơi process.exit gây hại; các file in vài dòng thì không cần.
  const file = path.join(R, "tools/night/checks/check-rule-coverage.mjs");
  const text = fs.readFileSync(file, "utf8");
  const dongCuoi = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("//"))
    .pop();
  assert.ok(
    /^process\.exitCode\s*=/.test(dongCuoi),
    `dòng thực thi cuối phải là "process.exitCode = ...", đang là: ${dongCuoi}`
  );
});
