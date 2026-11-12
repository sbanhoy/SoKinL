// Test offline cho client codex: không gọi mạng thật, mọi lời gọi qua fetchImpl giả.
import test from "node:test";
import assert from "node:assert/strict";
import { callCodex } from "./codex.mjs";

const KEY = "sk-live-SECRET1234567890";
const ENV = {
  CLOUD_LLM_BASE_URL: "https://codex.test/v1",
  CLOUD_LLM_MODEL: "cx/gpt-6.1-sol",
  CLOUD_LLM_API_KEY: KEY,
};
const PROMPT = "Viết kho chủ đề cho một lô kit video.";

// Phản hồi giả tối thiểu: đúng những gì callCodex được phép dùng.
function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  };
}

function chatBody(text) {
  return { choices: [{ message: { role: "assistant", content: text } }] };
}

function ndjson(parts) {
  const lines = parts.map((part) => `data: ${JSON.stringify({ choices: [{ delta: { content: part } }] })}`);
  lines.push("data: [DONE]");
  return lines.join("\n\n");
}

test("1. gọi đúng endpoint, gửi reasoning_effort high, trả text", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init, payload: JSON.parse(init.body) });
    return fakeResponse(200, chatBody("kết quả chủ đề"));
  };

  const out = await callCodex(PROMPT, { fetchImpl, env: ENV, timeoutMs: 5000 });

  assert.equal(out, "kết quả chủ đề");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://codex.test/v1/chat/completions");
  assert.equal(calls[0].payload.model, "cx/gpt-6.1-sol");
  assert.equal(calls[0].payload.reasoning_effort, "high");
  assert.equal(calls[0].payload.messages[0].content, PROMPT);
  assert.equal(calls[0].init.headers.Authorization, `Bearer ${KEY}`);
  assert.ok(calls[0].init.signal instanceof AbortSignal, "phải có signal timeout");
});

test("2. đọc được NDJSON (stream) và ghép delta thành text", async () => {
  const fetchImpl = async () => fakeResponse(200, ndjson(['{"a"', ":1", ',"b":2}']));
  const out = await callCodex(PROMPT, { fetchImpl, env: ENV });
  assert.equal(out, '{"a":1,"b":2}');
});

test("3. 400 lần đầu vì reasoning_effort thì thử lại một lần không có trường đó", async () => {
  const payloads = [];
  const fetchImpl = async (url, init) => {
    payloads.push(JSON.parse(init.body));
    if (payloads.length === 1) {
      return fakeResponse(400, { error: "unsupported parameter reasoning_effort" });
    }
    return fakeResponse(200, chatBody("ổn"));
  };

  const out = await callCodex(PROMPT, { fetchImpl, env: ENV });

  assert.equal(out, "ổn");
  assert.equal(payloads.length, 2);
  assert.equal(payloads[0].reasoning_effort, "high");
  assert.equal("reasoning_effort" in payloads[1], false);
});

test("4. 400 cả hai lần thì ném lỗi, chỉ thử lại một lần", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return fakeResponse(400, { error: "bad request" });
  };

  await assert.rejects(
    () => callCodex(PROMPT, { fetchImpl, env: ENV }),
    (err) => {
      assert.match(err.message, /400/);
      return true;
    },
  );
  assert.equal(calls, 2);
});

test("5. HTTP 500 thì ném Error có nội dung, không lộ key", async () => {
  const fetchImpl = async () =>
    fakeResponse(500, { error: `gateway chết, key ${KEY} không dùng được` });

  await assert.rejects(
    () => callCodex(PROMPT, { fetchImpl, env: ENV }),
    (err) => {
      assert.match(err.message, /500/);
      assert.ok(!err.message.includes("SECRET1234567890"), "không được lộ key");
      assert.ok(!err.message.includes(KEY), "không được lộ key");
      return true;
    },
  );
});

test("6. lỗi mạng cũng bị redact key", async () => {
  const fetchImpl = async () => {
    throw new Error(`connect ECONNREFUSED (auth ${KEY})`);
  };

  await assert.rejects(
    () => callCodex(PROMPT, { fetchImpl, env: ENV }),
    (err) => {
      assert.match(err.message, /ECONNREFUSED/);
      assert.ok(!err.message.includes("SECRET1234567890"), "không được lộ key");
      return true;
    },
  );
});

test("7. thiếu key thì báo lỗi rõ, không gọi mạng", async () => {
  let called = false;
  const fetchImpl = async () => {
    called = true;
    return fakeResponse(200, chatBody("x"));
  };

  await assert.rejects(
    () => callCodex(PROMPT, { fetchImpl, env: {} }),
    /CLOUD_LLM_API_KEY/,
  );
  assert.equal(called, false);
});

test("8. 200 nhưng nội dung rỗng thì coi là lỗi", async () => {
  const fetchImpl = async () => fakeResponse(200, chatBody("   "));
  await assert.rejects(() => callCodex(PROMPT, { fetchImpl, env: ENV }), /rỗng/);
});
