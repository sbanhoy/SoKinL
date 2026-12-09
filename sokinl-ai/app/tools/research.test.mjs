// research.test.mjs — test khoá hành vi module research, không gọi mạng/LLM thật.
import test from "node:test";
import assert from "node:assert/strict";
import { planResearch, research, factsMarkdown } from "./research.mjs";

const PAGE_URL = "https://example.org/hesman";
const ok = (body, type = "text/html") => new Response(body, { status: 200, headers: { "content-type": type } });
const fakeFetch = (log) => async (url) => {
  const u = String(url);
  log.push(u);
  if (u.includes("wikipedia.org/w/api.php") && u.includes("list=search")) {
    return ok(JSON.stringify({ query: { search: [{ title: "Dũng sĩ Hesman", pageid: 1 }] } }), "application/json");
  }
  if (u.includes("wikipedia.org/w/api.php")) {
    return ok(JSON.stringify({ query: { pages: { 1: { title: "Dũng sĩ Hesman", extract: "Dũng sĩ Hesman là bộ truyện tranh Việt Nam của họa sĩ Hùng Lân, ra đời cuối thập niên 1980." } } } }), "application/json");
  }
  if (u.includes("duckduckgo.com")) return ok(`<a class="result__a" href="//duckduckgo.com/l/?uddg=${encodeURIComponent(PAGE_URL)}">Hesman</a>`);
  if (u.startsWith(PAGE_URL)) return ok("<html><body><p>Hesman là nhân vật siêu anh hùng trong truyện tranh Việt.</p><script>evil()</script></body></html>");
  return new Response("not found", { status: 404 });
};
const fakeChat = (plan, extract, seen) => async ({ caller, messages, json }) => {
  const text = messages.map((m) => (typeof m.content === "string" ? m.content : JSON.stringify(m.content))).join("\n");
  seen.push({ caller, json, text });
  if (seen.length === 1) return { ok: true, text: JSON.stringify(plan) };
  return { ok: true, text: JSON.stringify(extract) };
};

test("planResearch: chuyện riêng thì needed=false, không gọi LLM", async () => {
  let called = 0;
  const chat = async () => {
    called++;
    return { ok: true, text: '{"needed":true,"subject":"x","queries":["x"]}' };
  };
  const p = await planResearch("làm video về con mèo nhà tôi", { kitId: "comic", chat });
  assert.equal(p.needed, false);
  assert.deepEqual(p.queries, []);
  assert.equal(called, 0);
});

test("planResearch: cắt queries còn tối đa 3 và bỏ trùng", async () => {
  const chat = async () => ({ ok: true, text: JSON.stringify({ needed: true, subject: "Hesman", queries: ["a", "b", "a", "c", "d"], reason: "lạ" }) });
  const p = await planResearch("làm video về hesman", { kitId: "comic", chat });
  assert.equal(p.needed, true);
  assert.deepEqual(p.queries, ["a", "b", "c"]);
  assert.equal(p.subject, "Hesman");
});

test("research: chỉ giữ fact có source_index hợp lệ, fact trỏ đúng nguồn đã đọc", async () => {
  const fl = [];
  const seen = [];
  const r = await research("làm video về hesman", {
    kitId: "comic",
    fetchImpl: fakeFetch(fl),
    chat: fakeChat(
      { needed: true, subject: "Dũng sĩ Hesman", queries: ["Dũng sĩ Hesman"], reason: "chủ thể lạ" },
      { facts: [{ text: "Hesman là truyện tranh Việt của họa sĩ Hùng Lân", source_index: 0 }, { text: "Fact bịa", source_index: 99 }], unknown: false },
      seen,
    ),
  });
  assert.equal(r.needed, true);
  assert.equal(r.facts.length, 1);
  assert.match(r.facts[0].text, /Hùng Lân/);
  assert.ok(r.sources.some((s) => s.url === r.facts[0].source.url));
  assert.equal(r.sources.length, new Set(r.sources.map((s) => s.url)).size);
  assert.ok(fl.every((u) => /wikipedia\.org|duckduckgo\.com|example\.org/.test(new URL(u).hostname)));
  assert.ok(seen.every((s) => s.caller && typeof s.caller === "string"));
  assert.ok(!seen.some((s) => /<script|evil\(\)/.test(s.text)));
});

test("research: needed=false thì không tải trang nào, facts rỗng", async () => {
  const fl = [];
  const seen = [];
  const r = await research("viết về sản phẩm của tôi", {
    kitId: "comic",
    fetchImpl: fakeFetch(fl),
    chat: fakeChat({ needed: false, subject: "sản phẩm của tôi", queries: [], reason: "đã đủ" }, { facts: [] }, seen),
  });
  assert.equal(r.needed, false);
  assert.equal(fl.length, 0);
  assert.deepEqual(r.facts, []);
});

test("research: mất mạng thì unknown=true, facts rỗng, không ném lỗi", async () => {
  const r = await research("làm video về xyz", {
    kitId: "comic",
    fetchImpl: async () => {
      throw new Error("mất mạng");
    },
    chat: fakeChat({ needed: true, subject: "xyz", queries: ["xyz"] }, { facts: [] }, []),
  });
  assert.equal(r.unknown, true);
  assert.deepEqual(r.facts, []);
  assert.ok(r.ms >= 0);
});

test("factsMarkdown: có tiêu đề ngày và URL nguồn từng dòng", () => {
  const md = factsMarkdown({
    facts: [{ text: "Hesman là truyện tranh Việt", source: { url: "https://vi.wikipedia.org/wiki/Hesman", title: "Dũng sĩ Hesman" } }],
  });
  assert.match(md, /^## Tìm hiểu tự động \(\d{4}-\d{2}-\d{2}\)/);
  assert.match(md, /^- Hesman là truyện tranh Việt — Nguồn: Dũng sĩ Hesman \(https:\/\/vi\.wikipedia\.org\/wiki\/Hesman\)$/m);
});

test("factsMarkdown: không có fact vẫn có tiêu đề, không bịa", () => {
  const md = factsMarkdown({ facts: [] });
  assert.match(md, /^## /);
  assert.ok(!md.includes("Nguồn:"));
});
