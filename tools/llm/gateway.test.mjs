// tools/llm/gateway.test.mjs — kiểm cổng bằng máy chủ giả, không tốn token.
//   node --test tools/llm/gateway.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const { MODEL, chat } = await import("./gateway.mjs");

const KEY = "khoa-gia-kiem-thu";
const SECRET = "noi-dung-tin-nhan-khong-duoc-ghi-so";

function stub(plan) {
  const seen = [];
  let i = 0;
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      let body = {};
      try {
        body = JSON.parse(raw || "{}");
      } catch {}
      seen.push({ url: req.url, auth: req.headers.authorization, session: req.headers["commandcode-session-id"], body });
      const step = plan[Math.min(i, plan.length - 1)];
      i += 1;
      const timer = setTimeout(() => {
        if (res.destroyed) return;
        res.writeHead(step.status, { "Content-Type": "application/json" });
        res.end(JSON.stringify(step.body));
      }, step.delay || 0);
      if (typeof timer.unref === "function") timer.unref();
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, seen, base: `http://127.0.0.1:${server.address().port}/v1` });
    });
  });
}

function reply(content = '{"x":1}', usage) {
  const body = { choices: [{ finish_reason: "stop", message: { content } }] };
  if (usage) body.usage = usage;
  return { status: 200, body };
}

const EMPTY = {
  status: 200,
  body: {
    choices: [{ finish_reason: "length", message: { content: "", reasoning_content: "..." } }],
    usage: { prompt_tokens: 10, completion_tokens: 6000 },
  },
};
const E500 = { status: 500, body: { error: { message: "stub 500" } } };
const E403 = { status: 403, body: { error: { message: "stub 403" } } };
const SLOW = { status: 200, delay: 2000, body: { choices: [{ finish_reason: "stop", message: { content: "cham" } }] } };

function setup() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "gw-test-"));
  const log = path.join(dir, "llm-usage.jsonl");
  process.env.LLM_USAGE_LOG = log;
  process.env.CMD_API_KEY = KEY;
  return { dir, log };
}

async function teardown(server) {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
}

test("gửi đúng model, sàn max_tokens 6000, JSON mode, Bearer", async () => {
  setup();
  const { server, seen, base } = await stub([reply()]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-gui", messages: [{ role: "user", content: "xin chào" }], json: true, maxTokens: 1000 });
    assert.equal(r.ok, true);
    assert.equal(r.text, '{"x":1}');
    assert.equal(seen.length, 1);
    assert.equal(seen[0].body.model, MODEL);
    assert.equal(seen[0].body.max_tokens, 6000);
    assert.equal(seen[0].body.response_format.type, "json_object");
    assert.equal(seen[0].auth, `Bearer ${KEY}`);
    assert.equal(seen[0].url, "/v1/chat/completions");
  } finally {
    await teardown(server);
  }
});

test("content rỗng thì thử lại, lần 2 được", async () => {
  setup();
  const { server, seen, base } = await stub([EMPTY, reply()]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-rong", messages: [{ role: "user", content: "hỏi" }] });
    assert.equal(r.ok, true);
    assert.equal(r.attempts, 2);
    assert.equal(seen.length, 2);
  } finally {
    await teardown(server);
  }
});

test("content rỗng mãi thì hết đúng số lượt", async () => {
  setup();
  const { server, seen, base } = await stub([EMPTY]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-rong-mai", messages: [{ role: "user", content: "hỏi" }], attempts: 3 });
    assert.equal(r.ok, false);
    assert.equal(r.attempts, 3);
    assert.equal(r.status, 200);
    assert.match(String(r.error), /empty content/);
    assert.equal(seen.length, 3);
  } finally {
    await teardown(server);
  }
});

test("HTTP 403 dừng ngay, không thử lại", async () => {
  setup();
  const { server, seen, base } = await stub([E403]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-403", messages: [{ role: "user", content: "hỏi" }] });
    assert.equal(r.ok, false);
    assert.equal(r.status, 403);
    assert.equal(r.attempts, 1);
    assert.equal(seen.length, 1);
  } finally {
    await teardown(server);
  }
});

test("HTTP 500 thì thử lại rồi được", async () => {
  setup();
  const { server, seen, base } = await stub([E500, reply()]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-500", messages: [{ role: "user", content: "hỏi" }] });
    assert.equal(r.ok, true);
    assert.equal(r.attempts, 2);
    assert.equal(seen.length, 2);
  } finally {
    await teardown(server);
  }
});

test("model khác bị chặn trước khi gọi mạng", async () => {
  setup();
  const { server, seen, base } = await stub([reply()]);
  process.env.CMD_BASE_URL = base;
  try {
    await assert.rejects(
      chat({ caller: "test-model", messages: [{ role: "user", content: "hỏi" }], model: "google/gemini-3.8-flash" }),
      /chỉ dùng/,
    );
    assert.equal(seen.length, 0);
  } finally {
    await teardown(server);
  }
});

test("timeoutMs là deadline tổng, hết giờ thì dừng", async () => {
  setup();
  const { server, seen, base } = await stub([SLOW]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-deadline", messages: [{ role: "user", content: "hỏi" }], timeoutMs: 400 });
    assert.equal(r.ok, false);
    assert.ok(r.ms < 1500, `mất ${r.ms} ms`);
    assert.equal(r.attempts, 1);
    assert.equal(seen.length, 1);
  } finally {
    await teardown(server);
  }
});

test("sổ ghi đúng 1 dòng, đủ trường, không lộ khoá/nội dung", async () => {
  const { log } = setup();
  const usage = { prompt_tokens: 11, completion_tokens: 22, completion_tokens_details: { reasoning_tokens: 9 } };
  const { server, base } = await stub([reply('{"ok":true}', usage)]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-so", messages: [{ role: "user", content: SECRET }] });
    assert.equal(r.ok, true);
    assert.equal(r.usage.reasoning_tokens, 9);
    const raw = readFileSync(log, "utf8");
    const lines = raw.trim().split("\n").filter(Boolean);
    assert.equal(lines.length, 1);
    const row = JSON.parse(lines[0]);
    for (const key of ["at", "caller", "model", "ok", "status", "ms", "attempts", "empty", "prompt_tokens", "completion_tokens", "reasoning_tokens", "error"]) {
      assert.ok(key in row, `thiếu trường ${key}`);
    }
    assert.equal(row.caller, "test-so");
    assert.equal(row.model, MODEL);
    assert.equal(row.completion_tokens, 22);
    assert.equal(row.reasoning_tokens, 9);
    assert.equal(raw.includes(KEY), false);
    assert.equal(raw.includes(SECRET), false);
  } finally {
    await teardown(server);
  }
});

const TOOLS = [
  {
    type: "function",
    function: {
      name: "read_file",
      description: "đọc một file",
      parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] },
    },
  },
];

function toolReply() {
  return {
    status: 200,
    body: {
      choices: [
        {
          finish_reason: "tool_calls",
          message: {
            content: null,
            tool_calls: [
              { id: "call_1", type: "function", function: { name: "read_file", arguments: '{"path":"AGENTS.md"}' } },
            ],
          },
        },
      ],
      usage: { prompt_tokens: 5, completion_tokens: 6 },
    },
  };
}

test("có tools thì gửi tools + tool_choice auto, trả toolCalls", async () => {
  setup();
  const { server, seen, base } = await stub([toolReply()]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-tools", messages: [{ role: "user", content: "đọc file" }], tools: TOOLS });
    assert.equal(r.ok, true);
    assert.equal(r.text, "");
    assert.equal(seen.length, 1);
    assert.deepEqual(seen[0].body.tools, TOOLS);
    assert.equal(seen[0].body.tool_choice, "auto");
    assert.equal(r.toolCalls.length, 1);
    assert.equal(r.toolCalls[0].id, "call_1");
    assert.equal(r.toolCalls[0].function.name, "read_file");
    assert.equal(r.toolCalls[0].function.arguments, '{"path":"AGENTS.md"}');
  } finally {
    await teardown(server);
  }
});

test("không tools thì không gửi tools/tool_choice, toolCalls rỗng", async () => {
  setup();
  const { server, seen, base } = await stub([reply()]);
  process.env.CMD_BASE_URL = base;
  try {
    const r = await chat({ caller: "test-khong-tools", messages: [{ role: "user", content: "chào" }] });
    assert.equal(r.ok, true);
    assert.equal(r.text, '{"x":1}');
    assert.equal(seen.length, 1);
    assert.equal("tools" in seen[0].body, false);
    assert.equal("tool_choice" in seen[0].body, false);
    assert.deepEqual(r.toolCalls, []);
  } finally {
    await teardown(server);
  }
});

test("reasoning: truyền thì gửi reasoning_effort, không truyền thì không gửi, sai giá trị thì chặn", async () => {
  setup();
  const { server, seen, base } = await stub([reply()]);
  process.env.CMD_BASE_URL = base;
  const messages = [{ role: "user", content: "hỏi" }];
  try {
    await chat({ caller: "test-reasoning", messages, reasoning: "off" });
    await chat({ caller: "test-reasoning", messages });
    assert.equal(seen[0].body.reasoning_effort, "off");
    assert.equal("reasoning_effort" in seen[1].body, false);
    await assert.rejects(chat({ caller: "test-reasoning", messages, reasoning: "none" }), /reasoning/);
    assert.equal(seen.length, 2);
  } finally {
    await teardown(server);
  }
});

test("mã phiên: thử lại giữ nguyên, cuộc gọi khác mã khác, truyền vào thì dùng đúng", async () => {
  setup();
  const { server, seen, base } = await stub([E500, reply(), reply(), reply()]);
  process.env.CMD_BASE_URL = base;
  const messages = [{ role: "user", content: "a" }];
  await chat({ caller: "t", messages });
  await chat({ caller: "t", messages });
  await chat({ caller: "t", messages, sessionId: "phien-co-san" });
  await teardown(server);
  assert.equal(seen.length, 4);
  assert.match(seen[0].session, /^[0-9a-f-]{36}$/);
  assert.equal(seen[1].session, seen[0].session);
  assert.notEqual(seen[2].session, seen[0].session);
  assert.equal(seen[3].session, "phien-co-san");
});
