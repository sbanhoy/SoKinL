// Test hợp đồng kit (offline, không gọi Studio, không cần mạng).
// Chạy: node --test tools/youtube/user-loop/kit-contract.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contractFor, ASSET_MATCHERS } from "./kit-contract.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function tmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

/** Thư mục mẫu giả có đúng danh sách file (rỗng = không có tài nguyên nào). */
function sampleDir(files = []) {
  const dir = tmpDir("userloop-contract-");
  for (const f of files) {
    const p = path.join(dir, f);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, "x");
  }
  return dir;
}

test("1. farm: kit dọc có ảnh trong thư mục mẫu -> ok:true, aspect 9:16, cần tiếng", () => {
  const samplesDir = sampleDir(["mit-gai-no.jpg", "mit-vai-tron.jpg"]);
  try {
    const c = contractFor("farm", { root: ROOT, samplesDir });
    assert.equal(c.ok, true, JSON.stringify(c));
    assert.equal(c.aspect, "9:16");
    assert.equal(c.needAudio, true, "farm voiceDefault='Ngọc Huyền' nên cần có tiếng");
    assert.deepEqual(c.missingAssets, []);
    assert.equal(c.reason, null);
    assert.equal(c.kitId, "farm");
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("2. profile-intro: kit 16:9 bị chặn, không bao giờ kéo dọc", () => {
  const samplesDir = sampleDir(["a.jpg"]);
  try {
    const c = contractFor("profile-intro", { root: ROOT, samplesDir });
    assert.equal(c.ok, false);
    assert.equal(c.aspect, "16:9");
    assert.equal(c.reason, "aspect_not_vertical");
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("3. farm thiếu ảnh trong thư mục mẫu -> missingAssets ['photos'], reason 'missing_assets'", () => {
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("farm", { root: ROOT, samplesDir });
    assert.equal(c.ok, false);
    assert.deepEqual(c.missingAssets, ["photos"]);
    assert.equal(c.reason, "missing_assets");
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("4. footage-bum cần clip + transcript: thiếu cả hai thì báo đủ hai mục", () => {
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("footage-bum", { root: ROOT, samplesDir });
    assert.equal(c.ok, false);
    assert.deepEqual([...c.missingAssets].sort(), ["clip", "transcript"]);
    assert.equal(c.reason, "missing_assets");
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("5. explainer: voiceDefault null -> needAudio false (được phép không tiếng)", () => {
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("explainer", { root: ROOT, samplesDir });
    assert.equal(c.needAudio, false);
    assert.equal(c.ok, true, JSON.stringify(c));
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("6. tech (không cần ảnh) qua cổng dù thư mục mẫu rỗng", () => {
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("tech", { root: ROOT, samplesDir });
    assert.equal(c.ok, true, JSON.stringify(c));
    assert.equal(c.aspect, "9:16");
    assert.equal(c.needAudio, true);
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("7. kit lạ -> ok:false, reason 'unknown_kit', vẫn mặc định dọc", () => {
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("khong-co-kit-nay", { root: ROOT, samplesDir });
    assert.equal(c.ok, false);
    assert.equal(c.reason, "unknown_kit");
    assert.equal(c.aspect, "9:16");
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("8. kitsFile ghi đè aspect khi registry không có kit đó (nguồn thứ hai)", () => {
  const dir = tmpDir("userloop-kitsfile-");
  const kitsFile = path.join(dir, "kit-videos.json");
  fs.writeFileSync(kitsFile, JSON.stringify({ "some-horizontal-kit": { aspect: "16:9", durationSec: 20 } }));
  const samplesDir = sampleDir([]);
  try {
    const c = contractFor("some-horizontal-kit", { root: ROOT, kitsFile, samplesDir });
    assert.equal(c.aspect, "16:9");
    assert.equal(c.ok, false);
    assert.equal(c.reason, "aspect_not_vertical");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("9. ảnh trong thư mục con vẫn tính là có ảnh (quét đệ quy)", () => {
  const samplesDir = sampleDir(["raw/anh-1.png", "raw/clip.mp4"]);
  try {
    const c = contractFor("farm", { root: ROOT, samplesDir });
    assert.equal(c.ok, true, JSON.stringify(c));
  } finally {
    fs.rmSync(samplesDir, { recursive: true, force: true });
  }
});

test("10. ASSET_MATCHERS phủ đủ 4 loại tài nguyên đang dùng trong registry", () => {
  for (const kind of ["photos", "clip", "transcript", "mascot"]) {
    assert.ok(Array.isArray(ASSET_MATCHERS[kind]) && ASSET_MATCHERS[kind].length > 0, kind);
  }
});

test("11. thư mục mẫu không tồn tại -> không ném, chỉ báo thiếu tài nguyên", () => {
  const c = contractFor("farm", { root: ROOT, samplesDir: "/tmp/khong-ton-tai-userloop-xyz" });
  assert.equal(c.ok, false);
  assert.deepEqual(c.missingAssets, ["photos"]);
});
