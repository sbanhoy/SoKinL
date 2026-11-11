// tools/youtube/shift-run.test.mjs — test vỏ bọc launchd (shift-run.sh).
// Không gọi mạng: dùng run-shift.mjs giả trong thư mục tạm, chặn Telegram bằng SHIFT_RUN_NO_TG=1.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WRAPPER = path.join(HERE, "shift-run.sh");

/** Dựng workspace giả có tools/youtube/run-shift.mjs in ra stdout cho trước. */
function fixture(stdout, exitCode = 0) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "shift-run-"));
  fs.mkdirSync(path.join(root, "tools/youtube"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "tools/youtube/run-shift.mjs"),
    `process.stdout.write(${JSON.stringify(stdout)});\nprocess.exit(${exitCode});\n`,
  );
  return root;
}

function runWrapper(root, args = ["20h", "always"]) {
  const r = spawnSync("/bin/bash", [WRAPPER, ...args], {
    env: { ...process.env, SHIFT_WS: root, SHIFT_RUN_NO_TG: "1" },
    encoding: "utf8",
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

test("1. bash -n cú pháp vỏ bọc pass", () => {
  execFileSync("/bin/bash", ["-n", WRAPPER]);
  assert.ok(fs.existsSync(WRAPPER));
});

test("2. có JSON tổng kết: ghi 1 dòng sổ máy, exit đúng mã của run-shift", () => {
  const json = '{"shift":"20h","ok":true,"action":"uploaded","kitId":"farm","youtubeId":"9KBSdCDFRlE"}';
  const root = fixture(`[20h] vài dòng log\n${json}\n`);
  const { code, out } = runWrapper(root, ["20h", "onchange"]);
  assert.equal(code, 0);
  assert.match(out, /TG: bỏ qua/, "chế độ thử không được gửi Telegram thật");
  const state = fs.readFileSync(path.join(root, ".agents/state/shift-runs.log"), "utf8");
  assert.match(state, /20h \| ok=true \| action=uploaded \| .*yt=9KBSdCDFRlE/);
});

test("3. mất JSON tổng kết thì vẫn ghi sổ, báo lỗi, exit khác 0", () => {
  const root = fixture("[20h] nổ tung\n", 0);
  const { code, out } = runWrapper(root, ["20h", "always"]);
  assert.equal(code, 1, "không có JSON thì không được coi là thành công");
  assert.match(out, /không có JSON tổng kết/);
  const state = fs.readFileSync(path.join(root, ".agents/state/shift-runs.log"), "utf8");
  assert.match(state, /no-json/);
});

test("4. ca chạy lại: việc không đổi (keep) thì im lặng, việc thật (rotate) thì báo", () => {
  const keep = '{"shift":"00h","ok":true,"action":"keep","reason":"already-rotated-today"}';
  const r1 = runWrapper(fixture(`${keep}\n`), ["00h", "onchange"]);
  assert.doesNotMatch(r1.out, /TG:/, "onchange + keep không được gửi tin");

  const rot = '{"shift":"00h","ok":true,"action":"rotate","dayIndex":3,"kitId":"tech"}';
  const r2 = runWrapper(fixture(`${rot}\n`), ["00h", "onchange"]);
  assert.match(r2.out, /TG: bỏ qua/, "onchange + rotate phải báo");

  const r3 = runWrapper(fixture(`${keep}\n`), ["00h", "always"]);
  assert.match(r3.out, /TG: bỏ qua/, "ca chính luôn báo");
});

test("5. bị khoá (skipped=locked) thì không báo động, exit 0", () => {
  const json = '{"shift":"20h","ok":true,"skipped":"locked"}';
  const { code, out } = runWrapper(fixture(`${json}\n`), ["20h", "always"]);
  assert.equal(code, 0);
  assert.match(out, /bỏ qua: tiến trình khác đang giữ khoá/);
});

test("6. json ok=false thì báo lỗi kèm nguyên văn", () => {
  const json = '{"shift":"20h","ok":false,"error":"uploadLimitExceeded"}';
  const { out } = runWrapper(fixture(`${json}\n`, 1), ["20h", "onchange"]);
  assert.match(out, /LỖI: uploadLimitExceeded/);
});
