// Test offline cho bước ground chủ đề: không gọi mạng, không chạy ffmpeg thật.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildSubjectPrompt,
  parseSubjectPayload,
  readSubjectCache,
  writeSubjectCache,
  callVision,
  groundSubject,
} from "./subject.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "subject-"));

test("1. prompt hỏi đúng thứ cần và đòi JSON", () => {
  const p = buildSubjectPrompt("Bán nông sản");
  assert.match(p, /Bán nông sản/);
  assert.match(p, /san_pham/);
  assert.match(p, /chi_tiet/);
  assert.match(p, /JSON/i);
});

test("2. bóc JSON thuần", () => {
  const r = parseSubjectPayload('{"san_pham":"mít Thái","chi_tiet":["múi vàng","vỏ gai","bày mâm"]}');
  assert.equal(r.sanPham, "mít Thái");
  assert.deepEqual(r.chiTiet, ["múi vàng", "vỏ gai", "bày mâm"]);
});

test("3. bóc JSON bị bọc ```json và có chữ thừa", () => {
  const r = parseSubjectPayload('Đây là kết quả:\n```json\n{"san_pham":"mít","chi_tiet":["a"]}\n```\nHết.');
  assert.equal(r.sanPham, "mít");
  assert.deepEqual(r.chiTiet, ["a"]);
});

test("4. rác / thiếu san_pham thì trả null", () => {
  assert.equal(parseSubjectPayload("không có json"), null);
  assert.equal(parseSubjectPayload(""), null);
  assert.equal(parseSubjectPayload('{"chi_tiet":["a"]}'), null);
  assert.equal(parseSubjectPayload("{hỏng json}"), null);
});

test("5. cache đọc/ghi theo kit, file hỏng thì coi như rỗng", () => {
  const dir = tmp();
  const file = path.join(dir, "cache.json");
  assert.deepEqual(readSubjectCache(file), {});
  writeSubjectCache(file, "farm", { sanPham: "mít Thái", chiTiet: ["múi vàng"], at: "t1" });
  writeSubjectCache(file, "tech", { sanPham: "router Wi-Fi", chiTiet: [], at: "t2" });
  const all = readSubjectCache(file);
  assert.equal(all.farm.sanPham, "mít Thái");
  assert.equal(all.tech.sanPham, "router Wi-Fi");

  const broken = path.join(dir, "broken.json");
  fs.writeFileSync(broken, "{không phải json");
  assert.deepEqual(readSubjectCache(broken), {});
});

test("6. có cache thì KHÔNG gọi vision, KHÔNG chạy ffmpeg", async () => {
  const dir = tmp();
  const file = path.join(dir, "cache.json");
  writeSubjectCache(file, "farm", { sanPham: "mít Thái", chiTiet: ["múi vàng"], at: "t1" });
  let visionCalls = 0;
  let frameCalls = 0;
  const r = await groundSubject("farm", {
    cacheFile: file,
    callVisionImpl: async () => {
      visionCalls++;
      return "{}";
    },
    framesImpl: () => {
      frameCalls++;
      return [];
    },
  });
  assert.equal(r.sanPham, "mít Thái");
  assert.equal(r.fromCache, true);
  assert.equal(visionCalls, 0);
  assert.equal(frameCalls, 0);
});

test("7. chưa cache: không có khung hình thì trả null, không gọi vision", async () => {
  const dir = tmp();
  let visionCalls = 0;
  const r = await groundSubject("farm", {
    cacheFile: path.join(dir, "cache.json"),
    framesImpl: () => [],
    callVisionImpl: async () => {
      visionCalls++;
      return "{}";
    },
  });
  assert.equal(r, null);
  assert.equal(visionCalls, 0);
});

test("8. chưa cache + có khung hình: gọi vision, ghi cache, lần sau đọc cache", async () => {
  const dir = tmp();
  const file = path.join(dir, "cache.json");
  const r = await groundSubject("farm", {
    cacheFile: file,
    framesImpl: () => ["/tmp/fake-1.png", "/tmp/fake-2.png"],
    callVisionImpl: async () => '{"san_pham":"mít Thái","chi_tiet":["múi vàng","vỏ gai"]}',
    now: () => "2026-11-11T00:00:00.000Z",
  });
  assert.equal(r.sanPham, "mít Thái");
  assert.equal(r.fromCache, false);
  const cached = readSubjectCache(file);
  assert.equal(cached.farm.sanPham, "mít Thái");
  assert.equal(cached.farm.at, "2026-11-11T00:00:00.000Z");

  let visionCalls = 0;
  const again = await groundSubject("farm", {
    cacheFile: file,
    framesImpl: () => ["/tmp/fake-1.png"],
    callVisionImpl: async () => {
      visionCalls++;
      return "{}";
    },
  });
  assert.equal(again.fromCache, true);
  assert.equal(visionCalls, 0);
});

test("9. vision lỗi hoặc trả rác thì trả null, KHÔNG ghi cache", async () => {
  const dir = tmp();
  const file = path.join(dir, "cache.json");
  const boom = await groundSubject("farm", {
    cacheFile: file,
    framesImpl: () => ["/tmp/fake-1.png"],
    callVisionImpl: async () => {
      throw new Error("HTTP 500");
    },
  });
  assert.equal(boom, null);
  assert.deepEqual(readSubjectCache(file), {});

  const junk = await groundSubject("farm", {
    cacheFile: file,
    framesImpl: () => ["/tmp/fake-1.png"],
    callVisionImpl: async () => "xin chào, tôi không trả JSON",
  });
  assert.equal(junk, null);
  assert.deepEqual(readSubjectCache(file), {});
});

test("10. callVision đi qua gateway: caller yt-subject, ảnh base64 trong content, trả text", async () => {
  const dir = tmp();
  const img = path.join(dir, "frame.png");
  fs.writeFileSync(img, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  let seen = null;
  const text = await callVision([img], "mô tả sản phẩm", {
    chatImpl: async (opts) => {
      seen = opts;
      return { ok: true, text: '{"san_pham":"mít Thái","chi_tiet":["múi vàng"]}' };
    },
  });
  assert.match(text, /mít Thái/);
  assert.equal(seen.caller, "yt-subject");
  assert.equal(seen.messages[0].role, "user");
  assert.equal(seen.messages[0].content[0].type, "text");
  assert.equal(seen.messages[0].content[0].text, "mô tả sản phẩm");
  assert.equal(seen.messages[0].content[1].type, "image_url");
  assert.match(seen.messages[0].content[1].image_url.url, /^data:image\/png;base64,/);
  assert.equal(fs.existsSync(img), true);
});

test("11. gateway ok=false thì callVision ném lỗi thường, groundSubject trả null", async () => {
  const dir = tmp();
  const img = path.join(dir, "frame.png");
  fs.writeFileSync(img, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  await assert.rejects(
    () => callVision([img], "mô tả", { chatImpl: async () => ({ ok: false, status: 500, error: "HTTP 500", text: "" }) }),
    (err) => err instanceof Error && /HTTP 500/.test(err.message),
  );
  const file = path.join(dir, "cache.json");
  const r = await groundSubject("farm", {
    cacheFile: file,
    framesImpl: () => [img],
    callVisionImpl: callVision,
  });
  assert.equal(r, null);
  assert.deepEqual(readSubjectCache(file), {});
});
