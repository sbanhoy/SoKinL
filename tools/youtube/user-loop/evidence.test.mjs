// Test module bằng chứng (offline): dùng page giả, ghi ảnh vào thư mục tạm.
// Chạy: node --test tools/youtube/user-loop/evidence.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeEvidence } from "./evidence.mjs";

/** Page giả: ghi một file "PNG" vào đúng đường dẫn được yêu cầu. */
function fakePage({ fail = false } = {}) {
  const calls = [];
  return {
    calls,
    async screenshot({ path: p }) {
      calls.push(p);
      if (fail) throw new Error("Target closed");
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, "PNG-FAKE");
    },
  };
}

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "userloop-evidence-"));
}

test("1. tên ảnh đúng khuôn userloop-<ca>-<HHMM>-<bước>.png", async () => {
  const root = tmpRoot();
  try {
    // 03:05Z = 10:05 giờ VN -> HHMM phải là 1005
    const ev = makeEvidence({ root, shift: "17h", now: new Date("2026-11-10T03:05:00Z") });
    const page = fakePage();
    const file = await ev.shot(page, "tao-project");
    assert.match(path.basename(file), /^userloop-17h-\d{4}-tao-project\.png$/);
    assert.match(path.basename(file), /^userloop-17h-1005-tao-project\.png$/);
    assert.equal(fs.existsSync(file), true);
    assert.equal(path.dirname(file), path.join(root, "tmp/eyes"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("2. bước có dấu tiếng Việt được đổi thành slug ASCII", async () => {
  const root = tmpRoot();
  try {
    const ev = makeEvidence({ root, shift: "06h", now: new Date("2026-11-10T00:00:00Z") });
    const file = await ev.shot(fakePage(), "Dựng video & chờ render");
    assert.match(path.basename(file), /^userloop-06h-0700-dung-video-cho-render\.png$/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("3. summary() trả JSON một dòng, parse được, có shift/ok/steps[]/screenshots[]", async () => {
  const root = tmpRoot();
  try {
    const ev = makeEvidence({ root, shift: "17h", now: new Date("2026-11-10T03:05:00Z") });
    await ev.shot(fakePage(), "home");
    await ev.shot(fakePage(), "duyet-kich-ban");
    const line = ev.summary({ projectId: "abc", mp4Path: "tmp/x.mp4" });
    assert.equal(line.includes("\n"), false, "phải là 1 dòng");
    const json = JSON.parse(line);
    assert.equal(json.shift, "17h");
    assert.equal(json.ok, true);
    assert.equal(json.projectId, "abc");
    assert.equal(json.skipped, null);
    assert.equal(json.action, null);
    assert.equal(json.aspect, null);
    assert.equal(json.durationSec, null);
    assert.equal(json.headlessFallback, false);
    assert.equal(json.steps.length, 2);
    assert.equal(json.steps[0].step, "home");
    assert.equal(json.screenshots.length, 2);
    assert.match(path.basename(json.screenshots[0]), /\.png$/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("4. cờ headless fallback vào cả JSON và tên ảnh (bằng chứng phải nói thật)", async () => {
  const root = tmpRoot();
  try {
    const ev = makeEvidence({ root, shift: "17h", now: new Date("2026-11-10T03:05:00Z") });
    ev.markHeadlessFallback();
    const file = await ev.shot(fakePage(), "render-xong");
    assert.match(path.basename(file), /-headless\.png$/);
    const json = JSON.parse(ev.summary({ ok: false }));
    assert.equal(json.headlessFallback, true);
    assert.equal(json.ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("5. chụp lỗi thì ném kèm tên bước + đường dẫn, không im lặng", async () => {
  const root = tmpRoot();
  try {
    const ev = makeEvidence({ root, shift: "17h", now: new Date("2026-11-10T03:05:00Z") });
    await assert.rejects(() => ev.shot(fakePage({ fail: true }), "buoc-hong"), (err) => {
      assert.match(err.message, /buoc-hong/);
      assert.match(err.message, /userloop-17h-1005-buoc-hong\.png/);
      return true;
    });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("6. chụp 6 lần liên tiếp không ghi đè nhau", async () => {
  const root = tmpRoot();
  try {
    const ev = makeEvidence({ root, shift: "17h", now: new Date("2026-11-10T03:05:00Z") });
    const page = fakePage();
    const files = [];
    for (let i = 0; i < 6; i++) files.push(await ev.shot(page, "buoc"));
    assert.equal(new Set(files).size, 6);
    assert.equal(JSON.parse(ev.summary({})).screenshots.length, 6);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
