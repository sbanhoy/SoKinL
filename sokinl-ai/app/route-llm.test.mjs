// Test cho route-llm.mjs — không gọi mạng: `callLlm` luôn được giả lập.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildRoutePrompt,
  parseRouteAnswer,
  routeWithLlm,
  defaultRouteLlm,
  clearRouteCache,
  routeCacheSize,
  kitNeedsAssets,
  routableKitIds,
  ROUTE_EXCLUDE,
  ROUTE_TIMEOUT_MS,
  ROUTE_MAX_TOKENS,
} from "./route-llm.mjs";
import { KITS, HIDDEN_KITS } from "./kits.mjs";

// Sổ token của cổng ghi vào run dir của task (write_scope), không đụng .agents/state thật.
const RUN_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".agents", "runs", "c15-migrate-a");
mkdirSync(RUN_DIR, { recursive: true });
const USAGE_LOG = path.join(RUN_DIR, "llm-usage-test.jsonl");
process.env.LLM_USAGE_LOG = USAGE_LOG;

beforeEach(() => clearRouteCache());

test("prompt hệ thống liệt kê kit thường + luật chọn theo việc, bỏ khu thử nghiệm", () => {
  const { system, user } = buildRoutePrompt("Shop tôi có 3 mẫu túi da mới, 199k", KITS, { hasFiles: false });
  const ids = routableKitIds(KITS);
  assert.equal(Object.keys(KITS).length, 41);
  const n = 39 - HIDDEN_KITS.size;
  assert.equal(ids.length, n);
  for (const id of HIDDEN_KITS) assert.ok(!system.includes(`- ${id} ·`), `không được liệt kê kit tạm ẩn ${id}`);
  for (const id of ids) assert.ok(system.includes(`- ${id} ·`), `thiếu kit ${id}`);
  for (const id of ROUTE_EXCLUDE) {
    assert.ok(!system.includes(`- ${id} ·`), `không được liệt kê kit thử nghiệm ${id}`);
    assert.ok(!new RegExp(`(^|[^a-z-])${id}([^a-z-]|$)`, "m").test(system), `prompt còn nhắc ${id}`);
  }
  assert.ok(system.includes(`danh sách ${n} kit`));
  assert.ok(system.includes(`DANH SÁCH ${n} KIT`));
  assert.match(system, /option-compare/);
  assert.match(system, /DUY NHẤT một JSON/);
  assert.match(system, /"kit"/);
  assert.match(system, /"confidence"/);
  assert.match(system, /không mặc định "tech"/i);
  assert.match(user, /CHƯA đưa ảnh/);
  assert.ok(user.includes(`1 kit trong ${n} kit`));
  assert.ok(buildRoutePrompt("x", KITS, { hasFiles: true }).user.includes("ĐÃ đưa ảnh"));
});

test("JSON đúng → nhận; alt khác kit", async () => {
  const seen = [];
  const callLlm = async (system, user) => {
    seen.push({ system, user });
    return '{"kit":"option-compare","reason":"So sánh 3 công cụ dựng video","alt":"tech","confidence":"high"}';
  };
  const r = await routeWithLlm("CapCut, Premiere hay AI editor cho người mới?", { callLlm });
  assert.deepEqual(r, {
    kit: "option-compare",
    reason: "So sánh 3 công cụ dựng video",
    alt: "tech",
    confidence: "high",
  });
  assert.equal(seen.length, 1);
  assert.match(seen[0].user, /CapCut/);
});

test("văn bản lẫn JSON + khối markdown → vẫn lấy được", async () => {
  const callLlm = async () => 'Tôi nghĩ kit này hợp:\n```json\n{"kit": "farm", "reason": "Bán mật ong rừng"}\n```\nHết.';
  const r = await routeWithLlm("Nhà tôi bán mật ong rừng", { callLlm });
  assert.equal(r?.kit, "farm");
  assert.equal(r?.alt, "");
  // Model không khai confidence → "low", không tự nhận chắc chắn.
  assert.equal(r?.confidence, "low");
  assert.equal(parseRouteAnswer('{"kit":"comic","confidence":"HIGH"}', Object.keys(KITS))?.confidence, "high");
  assert.equal(parseRouteAnswer('{"kit":"comic","confidence":"cao"}', Object.keys(KITS))?.confidence, "low");
});

test("kit lạ ngoài registry → null", async () => {
  const callLlm = async () => '{"kit":"khong-co-kit-nay","reason":"bịa"}';
  assert.equal(await routeWithLlm("Giới thiệu Đà Lạt 2 ngày 1 đêm", { callLlm }), null);
});

test("kit khu Thử nghiệm: không nhận ở kit lẫn alt, routeWithLlm trả null", async () => {
  const ids = Object.keys(KITS);
  const q = "làm cái gì đó vui vui về con mèo nhà tôi";
  for (const id of ROUTE_EXCLUDE) {
    assert.equal(parseRouteAnswer(JSON.stringify({ kit: id, reason: "thu", confidence: "high" }), ids), null);
    const r = await routeWithLlm(`${q} ${id} ${Date.now()}`, {
      callLlm: async () => JSON.stringify({ kit: id, reason: "thu", alt: "", confidence: "high" }),
    });
    assert.equal(r, null);
  }
  for (const id of ROUTE_EXCLUDE) {
    const ok = parseRouteAnswer(JSON.stringify({ kit: "comic", reason: "thu", alt: id, confidence: "high" }), ids);
    assert.equal(ok?.kit, "comic");
    assert.equal(ok?.alt, "");
  }
});

test("JSON hỏng / trả rỗng → null", async () => {
  assert.equal(await routeWithLlm("Tin tức: bão số 9", { callLlm: async () => "không biết" }), null);
  assert.equal(await routeWithLlm("Tin tức: bão số 9", { callLlm: async () => "" }), null);
  assert.equal(await routeWithLlm("Tin tức: bão số 9", { callLlm: async () => null }), null);
});

test("quá giờ → null (không treo)", async () => {
  const t0 = Date.now();
  const callLlm = () => new Promise(() => {});
  const r = await routeWithLlm("Demo phần mềm quản lý kho", { callLlm, timeoutMs: 40 });
  assert.equal(r, null);
  assert.ok(Date.now() - t0 < 1500);
});

test("callLlm throw → null", async () => {
  const callLlm = async () => {
    throw new Error("mạng hỏng");
  };
  assert.equal(await routeWithLlm("Mở hộp iPhone 17", { callLlm }), null);
});

test("cache: lần 2 cùng câu không gọi lại LLM", async () => {
  let calls = 0;
  const callLlm = async () => {
    calls += 1;
    return '{"kit":"tech","reason":"Giải thích công nghệ"}';
  };
  const a = await routeWithLlm("Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", { callLlm });
  const b = await routeWithLlm("Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", { callLlm });
  assert.deepEqual(a, b);
  assert.equal(calls, 1);
  assert.equal(routeCacheSize(), 1);
  // hasFiles khác là một khoá cache khác.
  await routeWithLlm("Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", { callLlm, hasFiles: true });
  assert.equal(calls, 2);
});

test("cache: kết quả null KHÔNG được cache", async () => {
  let calls = 0;
  const callLlm = async () => {
    calls += 1;
    return '{"kit":"nope"}';
  };
  await routeWithLlm("Kể chuyện Thánh Gióng cho bé 5 tuổi", { callLlm });
  await routeWithLlm("Kể chuyện Thánh Gióng cho bé 5 tuổi", { callLlm });
  assert.equal(calls, 2);
  assert.equal(routeCacheSize(), 0);
});

test("parseRouteAnswer chỉ nhận id hợp lệ", () => {
  const ids = Object.keys(KITS);
  assert.equal(parseRouteAnswer('{"kit":"hiring","reason":"Tuyển dụng"}', ids)?.kit, "hiring");
  assert.equal(parseRouteAnswer('{"kit":"UNBOXING"}', ids), null); // đúng chữ hoa vẫn sai id
  assert.equal(parseRouteAnswer("không có json", ids), null);
  assert.equal(parseRouteAnswer('{"kit":"tech","alt":"tech"}', ids)?.alt, "");
});

test("hạn giờ 20 giây + max_tokens sàn 6000, không gán process.env khi nạp module", async () => {
  assert.equal(ROUTE_TIMEOUT_MS, 20000);
  assert.ok(ROUTE_MAX_TOKENS >= 6000);
  // server.mjs import ROUTE_TIMEOUT_MS; module không được bơm env như đường vòng cũ.
  delete process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS;
  const fresh = await import(`./route-llm.mjs?fresh=${Date.now()}`);
  assert.equal(process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS, undefined);
  assert.equal(fresh.ROUTE_TIMEOUT_MS, 20000);
  assert.deepEqual([...fresh.ROUTE_EXCLUDE].sort(), ["footage-bum", "stickman-meme"]);
  assert.deepEqual(fresh.routableKitIds(KITS).sort(), Object.keys(KITS).filter((id) => !fresh.ROUTE_EXCLUDE.has(id) && !HIDDEN_KITS.has(id)).sort());
});

test("defaultRouteLlm: content rỗng lần 1 → gọi lại lần 2, trả JSON", async () => {
  const realFetch = globalThis.fetch;
  const realKey = process.env.CMD_API_KEY;
  let calls = 0;
  process.env.CMD_API_KEY = "test-key";
  globalThis.fetch = async () => {
    calls += 1;
    const body =
      calls === 1
        ? { choices: [{ message: { content: "", reasoning_content: "nghĩ dài" }, finish_reason: "length" }] }
        : { choices: [{ message: { content: '{"kit":"comic","confidence":"high"}', reasoning_content: "ok" } }] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  try {
    const out = await defaultRouteLlm("s", "u", { timeoutMs: 8000 });
    assert.equal(out, '{"kit":"comic","confidence":"high"}');
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = realFetch;
    if (realKey === undefined) delete process.env.CMD_API_KEY;
    else process.env.CMD_API_KEY = realKey;
  }
});

test("defaultRouteLlm: 429 rồi 200 → thử lại; 401 → dừng ngay 1 lần", async () => {
  const realFetch = globalThis.fetch;
  const realKey = process.env.CMD_API_KEY;
  process.env.CMD_API_KEY = "test-key";
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) return new Response('{"error":"rate"}', { status: 429 });
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"kit":"comic"}' } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  try {
    assert.equal(await defaultRouteLlm("s", "u", { timeoutMs: 8000 }), '{"kit":"comic"}');
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = realFetch;
    if (realKey === undefined) delete process.env.CMD_API_KEY;
    else process.env.CMD_API_KEY = realKey;
  }

  let denied = 0;
  globalThis.fetch = async () => {
    denied += 1;
    return new Response('{"error":"bad key"}', { status: 401 });
  };
  process.env.CMD_API_KEY = "test-key";
  try {
    assert.equal(await defaultRouteLlm("s", "u", { timeoutMs: 8000 }), null);
    assert.equal(denied, 1);
  } finally {
    globalThis.fetch = realFetch;
    if (realKey === undefined) delete process.env.CMD_API_KEY;
    else process.env.CMD_API_KEY = realKey;
  }
});

test("defaultRouteLlm: đi qua cổng chung (DS, JSON mode, sàn 6000 token, sổ ghi caller=route-llm)", async () => {
  const realFetch = globalThis.fetch;
  const realKey = process.env.CMD_API_KEY;
  process.env.CMD_API_KEY = "test-key";
  let body = null;
  globalThis.fetch = async (_url, init) => {
    body = JSON.parse(String(init.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"kit":"comic"}' } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  try {
    assert.equal(await defaultRouteLlm("s", "u", { timeoutMs: 8000, maxTokens: 1200 }), '{"kit":"comic"}');
  } finally {
    globalThis.fetch = realFetch;
    if (realKey === undefined) delete process.env.CMD_API_KEY;
    else process.env.CMD_API_KEY = realKey;
  }
  assert.equal(body.model, "deepseek/deepseek-v4.1-flash");
  assert.deepEqual(body.response_format, { type: "json_object" });
  assert.ok(body.max_tokens >= 6000, "cổng phải nâng sàn max_tokens lên 6000");
  assert.equal(body.messages[0].role, "system");
  assert.ok(existsSync(USAGE_LOG));
  const lines = readFileSync(USAGE_LOG, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const line = lines[lines.length - 1];
  assert.equal(line.caller, "route-llm");
  assert.equal(line.model, "deepseek/deepseek-v4.1-flash");
  assert.equal(line.ok, true);
});

test("kitNeedsAssets: kit cần ảnh vs kit không cần", () => {
  assert.equal(kitNeedsAssets("farm"), true);
  assert.equal(kitNeedsAssets("unboxing"), true);
  assert.equal(kitNeedsAssets("option-compare"), false);
  assert.equal(kitNeedsAssets("book-summary"), false);
  assert.equal(kitNeedsAssets("khong-co"), false);
});
