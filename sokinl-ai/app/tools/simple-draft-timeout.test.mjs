// Kit tech hỏng 3 lần ngày 22/12/2026: lượt 1 hết 180 s, callGemmaChat nuốt lỗi thành null nên
// draftProject tưởng «JSON hỏng», gọi lượt 2 thêm 180 s và bị server giết ở mốc 6 phút.
// Test đi qua cổng thật + máy chủ giả trả lời chậm (không tốn token).
// Chạy: node --test sokinl-ai/app/tools/simple-draft-timeout.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { draftProject, callGemmaChat } from "./simple-draft.mjs";

async function withStub(delayMs, run) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      seen.push(JSON.parse(raw || "{}"));
      setTimeout(() => {
        if (res.destroyed) return;
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ choices: [{ message: { content: "{}" } }] }));
      }, delayMs).unref();
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const keys = ["CMD_BASE_URL", "CMD_API_KEY", "LLM_USAGE_LOG"];
  const old = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  process.env.CMD_BASE_URL = `http://127.0.0.1:${server.address().port}/v1`;
  process.env.CMD_API_KEY = "khoa-gia";
  process.env.LLM_USAGE_LOG = path.join(mkdtempSync(path.join(os.tmpdir(), "draft-to-")), "u.jsonl");
  try {
    return await run(seen);
  } finally {
    for (const k of keys) old[k] === undefined ? delete process.env[k] : (process.env[k] = old[k]);
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
}

test("LLM hết giờ → không gọi lượt 2, rơi về bản dự phòng và vẫn ghi script.json", async () => {
  await withStub(5000, async (seen) => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "draft-to-prj-"));
    const t0 = Date.now();
    await draftProject({ dir, kit: "tech", prompt: "Vì sao Wi-Fi yếu khi đứng xa", runtime: 30, timeoutMs: 400 });
    assert.equal(seen.length, 1, `hết giờ rồi thì không gọi nữa, đã gọi ${seen.length}`);
    assert.ok(Date.now() - t0 < 3000, "không được chờ thêm một lượt");
    assert.ok(existsSync(path.join(dir, "data/script.json")));
    const q = JSON.parse(readFileSync(path.join(dir, "data/quality.json"), "utf8"));
    assert.match(JSON.stringify(q), /fallback-regex/);
    assert.equal(seen[0].reasoning_effort, "off");
  });
});

test("callGemmaChat: mặc định vẫn trả null khi lỗi; throwOnError thì ném đúng chữ timeout", async () => {
  await withStub(5000, async () => {
    const m = [{ role: "user", content: "x" }];
    assert.equal(await callGemmaChat(m, { timeoutMs: 300 }), null);
    await assert.rejects(callGemmaChat(m, { timeoutMs: 300, throwOnError: true }), /timeout/);
  });
});
