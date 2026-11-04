// error-map.test.mjs: Bộ kiểm thử cho module error-map.mjs
// Sử dụng node:test và node:assert/strict chuẩn Node.js

import test from "node:test";
import assert from "node:assert/strict";
import { explainError, ALLOWED_ACTIONS, PATTERNS } from "./error-map.mjs";

// Biểu thức regex kiểm tra tiếng Việt có dấu cơ bản
const VIETNAMESE_REGEX = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
// Biểu thức kiểm tra không chứa emoji
const EMOJI_REGEX = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
// Biểu thức kiểm tra không chứa HTML
const HTML_REGEX = /<[^>]+>/;

function assertValidExplanation(res) {
  assert.ok(res.code, "Phải có trường code");
  assert.ok(res.title, "Phải có trường title");
  assert.ok(res.detail, "Phải có trường detail");
  assert.ok(Array.isArray(res.actions), "Trường actions phải là mảng");

  assert.ok(res.title.length <= 70, `title quá dài (> 70 ký tự): ${res.title}`);
  assert.ok(res.detail.length <= 220, `detail quá dài (> 220 ký tự): ${res.detail}`);
  assert.ok(VIETNAMESE_REGEX.test(res.title), `title phải là tiếng Việt có dấu: ${res.title}`);
  assert.ok(VIETNAMESE_REGEX.test(res.detail), `detail phải là tiếng Việt có dấu: ${res.detail}`);
  assert.ok(!HTML_REGEX.test(res.title), "title không được chứa HTML");
  assert.ok(!HTML_REGEX.test(res.detail), "detail không được chứa HTML");
  assert.ok(!EMOJI_REGEX.test(res.title), "title không được chứa emoji");
  assert.ok(!EMOJI_REGEX.test(res.detail), "detail không được chứa emoji");

  for (const act of res.actions) {
    assert.ok(ALLOWED_ACTIONS.has(act), `Action ${act} không thuộc tập cho phép`);
  }
}

test("PATTERNS có ít nhất 18 mẫu", () => {
  assert.ok(PATTERNS.length >= 18, `PATTERNS phải có >= 18 mẫu, thực tế: ${PATTERNS.length}`);
});

test("Code 1: disk_full - phát hiện lỗi ENOSPC và No space left", () => {
  const res1 = explainError("Error: ENOSPC: no space left on device, write");
  assert.equal(res1.code, "disk_full");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["free_disk", "rescue_zip"]);

  const res2 = explainError("No space left on target disk");
  assert.equal(res2.code, "disk_full");
});

test("Code 2: icloud_stall - phát hiện Resource deadlock avoided", () => {
  const res = explainError("Error: Resource deadlock avoided during fsync");
  assert.equal(res.code, "icloud_stall");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["retry_step"]);
});

test("Code 3: missing_tool - phát hiện thiếu ffmpeg hoặc ffprobe", () => {
  const res1 = explainError("spawn ENOENT ffmpeg");
  assert.equal(res1.code, "missing_tool");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["open_advanced"]);

  const res2 = explainError("ffprobe: not found");
  assert.equal(res2.code, "missing_tool");
});

test("Code 4: render_crash - phát hiện lỗi tiến trình hyperframes hoặc snapshot-scenes", () => {
  const res1 = explainError("hyperframes exit code 1 crash");
  assert.equal(res1.code, "render_crash");
  assertValidExplanation(res1);
  assert.ok(res1.actions.includes("resume_job"));

  const res2 = explainError("snapshot-scenes failed with signal SIGABRT");
  assert.equal(res2.code, "render_crash");
});

test("Code 5: queue_lock_timeout - phát hiện quá thời gian chờ hyperframes lock", () => {
  const res = explainError("timeout: chờ hyperframes lock quá lâu");
  assert.equal(res.code, "queue_lock_timeout");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["resume_job"]);
});

test("Code 6: voice_lock - phát hiện khoá tạo giọng đọc generate-voiceover.lock", () => {
  const res = explainError("Project is locked by data/.generate-voiceover.lock");
  assert.equal(res.code, "voice_lock");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["retry_step"]);
});

test("Code 7: music_missing - phát hiện thiếu file nhạc nền bgm.flac", () => {
  const res1 = explainError("missing music for scene 2");
  assert.equal(res1.code, "music_missing");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["retry_step", "rescue_zip"]);

  const res2 = explainError("Cannot find audio asset bgm.flac");
  assert.equal(res2.code, "music_missing");
});

test("Code 8: gate_failed - phát hiện lỗi kiểm duyệt gate A/B/C hoặc require-review", () => {
  const res1 = explainError("Quality check failed at gate B: audio clip exceeds limit");
  assert.equal(res1.code, "gate_failed");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["open_advanced"]);

  const res2 = explainError("Job flagged as require-review");
  assert.equal(res2.code, "gate_failed");
});

test("Code 9: llm_down - phát hiện mất kết nối AI 9788 / agy / 504", () => {
  const res1 = explainError("connect ECONNREFUSED 127.0.0.1:9788");
  assert.equal(res1.code, "llm_down");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["retry_step"]);

  const res2 = explainError("504 Gateway Timeout from agy CLI");
  assert.equal(res2.code, "llm_down");
});

test("Code 10: tts_down - phát hiện lỗi dịch vụ edge-tts hoặc say -v", () => {
  const res1 = explainError("edge-tts command failed with network error");
  assert.equal(res1.code, "tts_down");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["retry_step"]);

  const res2 = explainError("say -v voice generation error");
  assert.equal(res2.code, "tts_down");
});

test("Code 11: oom - phát hiện tràn bộ nhớ SIGKILL hoặc JavaScript heap out of memory", () => {
  const res1 = explainError("Process killed by signal 9 SIGKILL");
  assert.equal(res1.code, "oom");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["reduce_duration", "open_advanced"]);

  const res2 = explainError("FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory");
  assert.equal(res2.code, "oom");
});

test("Code 12: timeout - phát hiện step timeout hoặc job timeout", () => {
  const res1 = explainError("step timeout: execution exceeded 20 minutes");
  assert.equal(res1.code, "timeout");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["resume_job", "reduce_duration"]);

  const res2 = explainError("job timeout after 40m");
  assert.equal(res2.code, "timeout");
});

test("Code 13: queue_full - phát hiện lỗi hàng đợi đầy 429", () => {
  const res = explainError("HTTP 429 Too Many Requests: queue_full");
  assert.equal(res.code, "queue_full");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["wait_queue"]);
});

test("Code 14: client_busy - phát hiện giới hạn tác vụ client 409", () => {
  const res = explainError("HTTP 409 client_busy: client cap reached");
  assert.equal(res.code, "client_busy");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["wait_queue"]);
});

test("Code 15: cancelled - phát hiện tác vụ bị huỷ", () => {
  const res = explainError("job was cancelled by user request");
  assert.equal(res.code, "cancelled");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, []);
});

test("Code 16: unknown - trả về unknown khi không khớp mẫu nào", () => {
  const res = explainError("some completely bizarre unrecognized error abcxyz");
  assert.equal(res.code, "unknown");
  assertValidExplanation(res);
  assert.deepEqual(res.actions, ["open_advanced", "rescue_zip"]);

  const resEmpty = explainError("");
  assert.equal(resEmpty.code, "unknown");
});

test("Code bổ sung: no_artifact - phát hiện không tìm thấy video đầu ra", () => {
  const res1 = explainError("missing artifact: output master.mp4 not found");
  assert.equal(res1.code, "no_artifact");
  assertValidExplanation(res1);
  assert.deepEqual(res1.actions, ["resume_job", "rescue_zip"]);

  const res2 = explainError("không tìm thấy video đầu ra sau khi render");
  assert.equal(res2.code, "no_artifact");
});

test("Hỗ trợ ngữ cảnh ctx.logTail và ctx.error", () => {
  const res = explainError("generic runner error", {
    logTail: [
      "step started",
      "loading module",
      "ENOSPC: no space left on device",
    ],
  });
  assert.equal(res.code, "disk_full");
});

test("Hỗ trợ truyền job object làm tham số đầu vào", () => {
  const job = {
    error: "Process terminated",
    logTail: ["rendering frame 100", "killed: signal 9"],
  };
  const res = explainError(job);
  assert.equal(res.code, "oom");
});
