// Test cho route-llm.mjs — không gọi mạng: `callLlm` luôn được giả lập.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  buildRoutePrompt,
  parseRouteAnswer,
  routeWithLlm,
  clearRouteCache,
  routeCacheSize,
  kitNeedsAssets,
} from "./route-llm.mjs";
import { KITS } from "./kits.mjs";

beforeEach(() => clearRouteCache());

test("prompt hệ thống liệt kê đủ 41 kit + luật chọn theo việc", () => {
  const { system, user } = buildRoutePrompt("Shop tôi có 3 mẫu túi da mới, 199k", KITS, { hasFiles: false });
  for (const id of Object.keys(KITS)) assert.ok(system.includes(`- ${id} ·`), `thiếu kit ${id}`);
  assert.equal(Object.keys(KITS).length, 41);
  assert.match(system, /option-compare/);
  assert.match(system, /DUY NHẤT một JSON/);
  assert.match(system, /"kit"/);
  assert.match(user, /CHƯA đưa ảnh/);
  assert.ok(buildRoutePrompt("x", KITS, { hasFiles: true }).user.includes("ĐÃ đưa ảnh"));
});

test("JSON đúng → nhận; alt khác kit", async () => {
  const seen = [];
  const callLlm = async (system, user) => {
    seen.push({ system, user });
    return '{"kit":"option-compare","reason":"So sánh 3 công cụ dựng video","alt":"tech"}';
  };
  const r = await routeWithLlm("CapCut, Premiere hay AI editor cho người mới?", { callLlm });
  assert.deepEqual(r, { kit: "option-compare", reason: "So sánh 3 công cụ dựng video", alt: "tech" });
  assert.equal(seen.length, 1);
  assert.match(seen[0].user, /CapCut/);
});

test("văn bản lẫn JSON + khối markdown → vẫn lấy được", async () => {
  const callLlm = async () => 'Tôi nghĩ kit này hợp:\n```json\n{"kit": "farm", "reason": "Bán mật ong rừng"}\n```\nHết.';
  const r = await routeWithLlm("Nhà tôi bán mật ong rừng", { callLlm });
  assert.equal(r?.kit, "farm");
  assert.equal(r?.alt, "");
});

test("kit lạ ngoài registry → null", async () => {
  const callLlm = async () => '{"kit":"khong-co-kit-nay","reason":"bịa"}';
  assert.equal(await routeWithLlm("Giới thiệu Đà Lạt 2 ngày 1 đêm", { callLlm }), null);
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

test("kitNeedsAssets: kit cần ảnh vs kit không cần", () => {
  assert.equal(kitNeedsAssets("farm"), true);
  assert.equal(kitNeedsAssets("unboxing"), true);
  assert.equal(kitNeedsAssets("option-compare"), false);
  assert.equal(kitNeedsAssets("book-summary"), false);
  assert.equal(kitNeedsAssets("khong-co"), false);
});
