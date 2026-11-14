#!/usr/bin/env node
// check-research.mjs — Bộ kiểm của Claude cho sokinl-ai/app/tools/research.mjs (DSH KHÔNG được sửa file này).
//   node tools/studio-ci/checks/check-research.mjs [--live]
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const R = path.join(WS, "sokinl-ai/app/tools/research.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
let mod;
try {
  mod = await import(pathToFileURL(R).href);
} catch (e) {
  rec("import research.mjs", false, e.message);
  console.log("check-research: FAIL");
  process.exit(1);
}
const { planResearch, research, factsMarkdown } = mod;
rec("export planResearch, research, factsMarkdown", [planResearch, research, factsMarkdown].every((f) => typeof f === "function"));
const src = readFileSync(R, "utf8");
rec("tinh: goi LLM qua cong chung tools/llm/gateway.mjs", /llm\/gateway\.mjs/.test(src) && !/chat\/completions|commandcode\.ai/.test(src));

// ---------- giả lập ----------
const PAGE_URL = "https://example.org/hesman";
const fakeFetch = (log) => async (url) => {
  const u = String(url);
  log.push(u);
  const ok = (body, type = "text/html") => new Response(body, { status: 200, headers: { "content-type": type } });
  if (u.includes("wikipedia.org/w/api.php") && u.includes("list=search")) return ok(JSON.stringify({ query: { search: [{ title: "Dũng sĩ Hesman", pageid: 1 }] } }), "application/json");
  if (u.includes("wikipedia.org/w/api.php")) return ok(JSON.stringify({ query: { pages: { 1: { title: "Dũng sĩ Hesman", extract: "Dũng sĩ Hesman là bộ truyện tranh Việt Nam của họa sĩ Hùng Lân, ra đời cuối thập niên 1980." } } } }), "application/json");
  if (u.includes("duckduckgo.com")) return ok(`<a class="result__a" href="//duckduckgo.com/l/?uddg=${encodeURIComponent(PAGE_URL)}">Hesman</a>`);
  if (u.startsWith(PAGE_URL)) return ok("<html><body><p>Hesman là nhân vật siêu anh hùng trong truyện tranh Việt.</p><script>evil()</script></body></html>");
  return new Response("not found", { status: 404 });
};
const fakeChat = (plan, extract, seen) => async ({ caller, messages, json }) => {
  const text = messages.map((m) => (typeof m.content === "string" ? m.content : JSON.stringify(m.content))).join("\n");
  seen.push({ caller, json, len: text.length, text });
  if (/truy vấn|queries|cần tìm hiểu|needed/i.test(text) && seen.length === 1) return { ok: true, text: JSON.stringify(plan) };
  return { ok: true, text: JSON.stringify(extract) };
};

{
  const fl = [];
  const seen = [];
  const r = await research("làm video về hesman", {
    kitId: "comic",
    fetchImpl: fakeFetch(fl),
    chat: fakeChat({ needed: true, subject: "Dũng sĩ Hesman", queries: ["Dũng sĩ Hesman"], reason: "chủ thể lạ" }, { facts: [{ text: "Hesman là truyện tranh Việt của họa sĩ Hùng Lân", source_index: 0 }, { text: "Fact khong nguon", source_index: 99 }], unknown: false }, seen),
  });
  rec("gia lap: needed=true, co nguon", r?.needed === true && Array.isArray(r.sources) && r.sources.length >= 1, JSON.stringify(r?.sources)?.slice(0, 160));
  const srcUrls = new Set((r?.sources || []).map((s) => s.url));
  rec("gia lap: moi fact deu tro toi 1 nguon da doc (fact source_index sai bi bo)", Array.isArray(r?.facts) && r.facts.length === 1 && r.facts.every((f) => srcUrls.has(f.source?.url || f.url)), JSON.stringify(r?.facts)?.slice(0, 200));
  const hosts = [...new Set(fl.map((u) => new URL(u).hostname))];
  const okHost = (h) => /(^|\.)wikipedia\.org$/.test(h) || /(^|\.)duckduckgo\.com$/.test(h) || h === "example.org";
  rec("gia lap: chi tai tu wikipedia/duckduckgo/trang ket qua", fl.length > 0 && hosts.every(okHost), hosts.join(","));
  rec("gia lap: van ban gui LLM khong chua <script>", !seen.some((s) => /<script|evil\(\)/.test(s.text)));
  rec("gia lap: goi LLM co caller", seen.length >= 1 && seen.every((s) => typeof s.caller === "string" && s.caller.length > 0));
  const md = factsMarkdown(r);
  rec("factsMarkdown co tieu de + URL nguon", /##/.test(md) && [...srcUrls].some((u) => md.includes(u)), md.slice(0, 120));
}
{
  const fl = [];
  const r = await research("làm cái gì đó vui vui về con mèo nhà tôi", { kitId: "comic", fetchImpl: fakeFetch(fl), chat: fakeChat({ needed: false, subject: "con mèo nhà người dùng", queries: [], reason: "chuyện riêng" }, { facts: [] }, []) });
  rec("gia lap: needed=false -> khong tai trang nao", r?.needed === false && fl.length === 0, `${fl.length} lan tai`);
}
{
  const r = await research("làm video về xyz", {
    kitId: "comic",
    fetchImpl: async () => {
      throw new Error("mat mang");
    },
    chat: fakeChat({ needed: true, subject: "xyz", queries: ["xyz"] }, { facts: [] }, []),
  });
  rec("gia lap: mat mang -> unknown=true, facts rong, khong nem loi", r?.unknown === true && Array.isArray(r.facts) && r.facts.length === 0);
}

// ---------- CLI ghi file ----------
{
  const dir = tmpDir("research-cli-");
  mkdirSync(path.join(dir, "data"));
  writeFileSync(path.join(dir, "data/facts.md"), "# Facts cũ\n- giữ nguyên dòng này\n");
  const r = spawnSync(process.execPath, [R, "--project", dir, "--prompt", "làm cái gì đó vui vui về con mèo nhà tôi", "--kit", "comic"], { encoding: "utf8", timeout: 90000 });
  rec("CLI chay xong (exit 0)", r.status === 0, (r.stderr || "").slice(-200));
  rec("CLI ghi data/research.json", existsSync(path.join(dir, "data/research.json")));
  const f = existsSync(path.join(dir, "data/facts.md")) ? readFileSync(path.join(dir, "data/facts.md"), "utf8") : "";
  rec("CLI giu nguyen noi dung facts.md cu", f.includes("- giữ nguyên dòng này"));
}

// ---------- gọi thật ----------
if (process.argv.includes("--live")) {
  const cases = [
    { q: "làm video về hesman", kit: "comic", needed: true, minFacts: 2 },
    { q: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", kit: "tech", needed: true, minFacts: 2 },
    { q: "làm cái gì đó vui vui về con mèo nhà tôi", kit: "comic", needed: false, minFacts: 0 },
  ];
  for (const c of cases) {
    const t0 = Date.now();
    let r = null;
    try {
      r = await research(c.q, { kitId: c.kit, timeoutMs: 60000 });
    } catch (e) {
      r = { error: e.message };
    }
    const ms = Date.now() - t0;
    const urls = new Set((r?.sources || []).map((s) => s.url));
    const ok = r?.needed === c.needed && (r?.facts?.length || 0) >= c.minFacts && (r?.facts || []).every((f) => urls.has(f.source?.url || f.url)) && ms <= 70000;
    rec(`THAT: ${c.q}`, ok, `needed=${r?.needed} facts=${r?.facts?.length} nguon=${urls.size} ${ms} ms ${r?.error || ""}`);
    if (r?.facts?.length) console.log("      vd: " + String(r.facts[0].text).slice(0, 140) + " | " + (r.facts[0].source?.url || r.facts[0].url));
  }
}
console.log(`check-research: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
