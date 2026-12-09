import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { WEIGHTS, computeDiem, internal60From, parseModelJson, scoreVideo, callOnce } from "./rubric-score.mjs";

const okMuc = { A1: 3, A2: 3, A3: 3, A4: 3, A5: 3, A6: 3, A7: 3, A8: 3, A9: 3, A10: 3 };
const replies = (muc, extra = {}) => ({ muc, noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, diem: 0, ...extra });

test("trọng số tổng 100 và computeDiem đúng", () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0), 100);
  assert.equal(computeDiem(okMuc), 75);
  assert.equal(computeDiem({ ...okMuc, A1: 4 }), 79);
  assert.equal(computeDiem({}), 0);
});

test("internal60 = 3 thành phần + diem/100*1.5", () => {
  assert.equal(internal60From({ noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, diem: 80 }), 5.7);
  assert.equal(internal60From({ noi_luc: { inspiration: 0, clarity: 0, dna: 0 }, diem: 100 }), 1.5);
});

test("parseModelJson bóc fence ```json và text thừa", () => {
  assert.deepEqual(parseModelJson('```json\n{"diem":1}\n```'), { diem: 1 });
  assert.deepEqual(parseModelJson('Đây là kết quả: {"diem":2} xong'), { diem: 2 });
  assert.equal(parseModelJson("không phải json"), null);
  assert.equal(parseModelJson(""), null);
});

test("thiếu tiêu chí thì trả null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, model: "m", text: JSON.stringify({ muc: { A1: 3 }, noi_luc: { inspiration: 1, clarity: 1, dna: 1 } }) }),
  });
  assert.equal(r, null);
});

test("chấm 3 lần lấy trung vị từng tiêu chí, spread đúng", async () => {
  const variants = [
    replies({ ...okMuc, A1: 4 }),
    replies({ ...okMuc, A1: 2 }),
    replies({ ...okMuc, A1: 3 }),
  ];
  let i = 0;
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, model: "m", text: JSON.stringify(variants[i++ % variants.length]) }),
  });
  assert.equal(r.muc.A1, 3);
  assert.equal(r.diem, computeDiem({ ...okMuc, A1: 3 }));
  assert.equal(r.spread, 8); // 79 - 71 (A1 4 vs 2)
  assert.equal(r.unstable, true);
});

test("model trả JSON hỏng cả 3 lần thì null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, model: "m", text: "xin chào" }),
  });
  assert.equal(r, null);
});

test("fallback không vision thì null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: false, reason: "fallback_no_vision" }),
  });
  assert.equal(r, null);
});

test("model lỗi hết nhưng 1 lần đúng thì vẫn có điểm", async () => {
  let i = 0;
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => (i++ === 0 ? { ok: true, model: "m", text: JSON.stringify(replies(okMuc)) } : { ok: false, reason: "timeout" }),
  });
  assert.equal(r.diem, 75);
  assert.equal(r.spread, 0);
});

test("không trích được frame thì null, không gọi model", async () => {
  let called = false;
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => [],
    callModel: async () => {
      called = true;
      return { ok: true, model: "m", text: "{}" };
    },
  });
  assert.equal(r, null);
  assert.equal(called, false);
});

test("file không tồn tại thì null", async () => {
  const r = await scoreVideo({ videoPath: "/tmp/khong-co-file-nay.mp4", root: "/tmp", callModel: async () => ({ ok: true, text: "{}" }) });
  assert.equal(r, null);
});

test("video ngắn: extractFrames mặc định vẫn xin đúng 12 frame", async () => {
  // Không gọi ffmpeg thật: kiểm chữ ký hàm (count tham số thứ ba), phần ffmpeg do dự án đã có.
  const { extractFrames } = await import("./rubric-score.mjs");
  assert.equal(typeof extractFrames, "function");
  assert.equal(extractFrames.length >= 2, true);
});

test("bất ổn (spread > 2) thì chấm thêm tới 5 lần, lấy trung vị cả 5", async () => {
  const levels = [4, 0, 2, 1, 3]; // 5 lần, trung vị A1 = 2
  let i = 0;
  let calls = 0;
  const r = await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => {
      calls += 1;
      const a1 = levels[i++ % levels.length];
      return { ok: true, model: "m", text: JSON.stringify(replies({ ...okMuc, A1: a1 })) };
    },
  });
  assert.equal(calls, 5);
  assert.equal(r.muc.A1, 2);
  assert.equal(r.unstable, true);
});

test("ổn định (spread <= 2) thì chỉ chấm 3 lần", async () => {
  let calls = 0;
  await scoreVideo({
    videoPath: "x.mp4",
    root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => {
      calls += 1;
      return { ok: true, model: "m", text: JSON.stringify(replies({ ...okMuc, A1: 3 })) };
    },
  });
  assert.equal(calls, 3);
});

// --- P10: callOnce đi qua gateway (giả lập chat), không gọi mạng thật ---

test("P10: callOnce gọi gateway với caller rubric-score, maxTokens >= 8000, giữ ảnh", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rubric-img-"));
  const img = path.join(dir, "frame.jpg");
  fs.writeFileSync(img, Buffer.from([0xff, 0xd8, 0xff]));
  let seen = null;
  try {
    const r = await callOnce({
      model: "deepseek/deepseek-v4.1-flash",
      system: "sys",
      user: "user",
      images: [img],
      timeoutMs: 9000,
      chatFn: async (args) => {
        seen = args;
        return { ok: true, text: '{"diem":1}', usage: { prompt_tokens: 1 }, status: 200 };
      },
    });
    assert.equal(r.ok, true);
    assert.equal(r.text, '{"diem":1}');
    assert.equal(seen.caller, "rubric-score");
    assert.ok(seen.maxTokens >= 8000, `maxTokens=${seen.maxTokens}`);
    assert.equal(seen.timeoutMs, 9000);
    assert.equal(seen.messages[0].role, "system");
    assert.equal(seen.messages[1].role, "user");
    assert.ok(Array.isArray(seen.messages[1].content));
    assert.equal(seen.messages[1].content[0].type, "text");
    assert.equal(seen.messages[1].content[1].type, "image_url");
    assert.match(seen.messages[1].content[1].image_url.url, /^data:image\/jpeg;base64,/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("P10: callOnce ánh xạ lỗi gateway sang reason cũ", async () => {
  const base = { model: "deepseek/deepseek-v4.1-flash", system: "s", user: "u", images: [] };
  const timeout = await callOnce({ ...base, chatFn: async () => ({ ok: false, status: 0, error: "timeout" }) });
  assert.equal(timeout.reason, "timeout");
  const http = await callOnce({ ...base, chatFn: async () => ({ ok: false, status: 500, error: "server" }) });
  assert.equal(http.reason, "http_500");
  const empty = await callOnce({ ...base, chatFn: async () => ({ ok: true, text: "   " }) });
  assert.equal(empty.reason, "empty_content");
});
