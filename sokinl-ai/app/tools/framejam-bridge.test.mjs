// Test đơn vị cho framejam-bridge (không mạng): luồng MCP `studio_open_framejam`
// không được tự sinh bản nháp khi project chưa có bản dựng thật, và mọi thông điệp lỗi
// không được mang đường dẫn tuyệt đối của máy chủ (QC-1000 TC-0178).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { openStoryboardInFramejam, openVideoInFramejam } from "./framejam-bridge.mjs";

const ABS = /\/(Users|home|private|Applications|Volumes|opt|srv)\//;

function tempProject() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sokinl-framejam-test-"));
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  return dir;
}

test("allowDraft:false — project chưa có MP4 thì ném lỗi sạch, không sinh bản nháp", () => {
  const dir = tempProject();
  assert.throws(
    () => openVideoInFramejam(dir, { allowDraft: false }),
    (err) => {
      assert.equal(ABS.test(err.message), false, `lộ đường dẫn: ${err.message}`);
      return true;
    }
  );
  assert.equal(fs.existsSync(path.join(dir, "out", "draft-9x16.mp4")), false, "không được tạo bản nháp");
  fs.rmSync(dir, { recursive: true, force: true });
});

test("có MP4 sẵn thì allowDraft:false vẫn mở bình thường", () => {
  const dir = tempProject();
  fs.mkdirSync(path.join(dir, "out"), { recursive: true });
  fs.writeFileSync(path.join(dir, "out", "review.mp4"), Buffer.from("fake-mp4"));
  const res = openVideoInFramejam(dir, { allowDraft: false });
  assert.equal(res.ok, true);
  assert.match(res.videoReviewId, /^rev_/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("storyboard thiếu snapshots/ ném lỗi không kèm đường dẫn tuyệt đối", () => {
  const dir = tempProject();
  assert.throws(
    () => openStoryboardInFramejam(dir),
    (err) => {
      assert.match(err.message, /snapshots/);
      assert.equal(ABS.test(err.message), false, `lộ đường dẫn: ${err.message}`);
      return true;
    }
  );
  fs.rmSync(dir, { recursive: true, force: true });
});
