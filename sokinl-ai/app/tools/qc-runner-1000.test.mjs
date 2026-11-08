// Test phần hàm thuần của runner: tham số, cache, dọn project rác, quyết định exit code.
import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, readCachedMeasurement, cleanupQcProjects, decideExit, EXIT } from "./qc-runner-1000.mjs";

test("cache còn tươi thì dùng, quá 24h thì từ chối", () => {
  const fresh = { generatedAt: new Date().toISOString(), summary: { pass: 94 } };
  assert.equal(readCachedMeasurement(fresh, { maxAgeHours: 24 }).ok, true);

  const old = { generatedAt: new Date(Date.now() - 25 * 3600 * 1000).toISOString(), summary: { pass: 94 } };
  const r = readCachedMeasurement(old, { maxAgeHours: 24 });
  assert.equal(r.ok, false);
  assert.match(r.reason, /> 24h/);
});

test("cache thiếu generatedAt hợp lệ thì từ chối, không đoán", () => {
  assert.equal(readCachedMeasurement({ summary: {} }, {}).ok, false);
  assert.equal(readCachedMeasurement({ generatedAt: "không phải ngày" }, {}).ok, false);
  assert.equal(readCachedMeasurement(null, {}).ok, false);
});

test("chỉ dọn project có tiền tố qc1000-", () => {
  const dirs = ["qc1000-a", "farm-market", "qc1000-b", "chip-3nm-nhanh-hon-5nm-bao"];
  const out = cleanupQcProjects(dirs);
  assert.deepEqual(out.toRemove, ["qc1000-a", "qc1000-b"]);
  assert.deepEqual(out.kept, ["farm-market", "chip-3nm-nhanh-hon-5nm-bao"]);
});

test("--slow mặc định false, --group chỉ nhận A..H", () => {
  assert.equal(parseArgs([]).slow, false);
  assert.equal(parseArgs(["--group", "a"]).group, "A");
  assert.throws(() => parseArgs(["--group", "Z"]), /--group/);
  assert.throws(() => parseArgs(["--prio", "P9"]), /--prio/);
  assert.throws(() => parseArgs(["--la"]), /tham số lạ/);
});

test("--signoff mặc định false, --concurrency kiểm biên", () => {
  assert.equal(parseArgs([]).signoff, false);
  assert.equal(parseArgs(["--signoff"]).signoff, true);
  assert.equal(parseArgs(["--concurrency", "4"]).concurrency, 4);
  assert.throws(() => parseArgs(["--concurrency", "0"]), /--concurrency/);
  assert.throws(() => parseArgs(["--concurrency", "999"]), /--concurrency/);
});

test("exit code: hạ tầng > N/A vượt trần > kết luận điểm", () => {
  assert.equal(decideExit({ exitCode: 0 }, { infraDown: true }), EXIT.HA_TANG);
  assert.equal(decideExit({ exitCode: 0, naCapExceeded: true }), EXIT.KHONG_HOP_LE);
  assert.equal(decideExit({ exitCode: 0 }), EXIT.DAT);
  assert.equal(decideExit({ exitCode: 1 }), EXIT.KHONG_DAT);
});
