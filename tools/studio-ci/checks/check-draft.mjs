#!/usr/bin/env node
// check-draft.mjs — Bộ kiểm của Claude cho simple-draft.mjs sau khi chuyển sang cổng LLM (DSH KHÔNG được sửa file này).
//   node tools/studio-ci/checks/check-draft.mjs [--live]
import http from "node:http";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const DS = "deepseek/deepseek-v4.1-flash";
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};

const src = readFileSync(SD, "utf8");
rec("tinh: import cong chung tools/llm/gateway.mjs", /llm\/gateway\.mjs/.test(src));
const gone = ["callAgyLlm", "callProxyLlm", "callCloudLlm", "callCloudEndpoint", "cloudLlmConfigured", "callCommandCodeLlm"].filter((f) => new RegExp(`\\b${f}\\b`).test(src));
rec("tinh: da bo cac ham goi model cu", gone.length === 0, gone.join(", "));
const mod = await import(pathToFileURL(SD).href);
rec("van export callGemmaChat (server/framejam/viral dang dung)", typeof mod.callGemmaChat === "function");

// callGemmaChat đi qua cổng: máy chủ giả
{
  const seen = [];
  const server = http.createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      seen.push(JSON.parse(b || "{}"));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: "xin-chao-tu-stub" } }] }));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const oldBase = process.env.CMD_BASE_URL;
  const oldKey = process.env.CMD_API_KEY;
  const tmpLog = path.join(mkdtempSync(path.join(os.tmpdir(), "draft-gw-")), "u.jsonl");
  process.env.CMD_BASE_URL = `http://127.0.0.1:${server.address().port}/v1`;
  process.env.CMD_API_KEY = "stub";
  process.env.LLM_USAGE_LOG = tmpLog;
  let out = null;
  try {
    out = await mod.callGemmaChat([{ role: "user", content: "x" }], { timeoutMs: 10000 });
  } catch (e) {
    out = "LOI: " + e.message;
  }
  await new Promise((r) => server.close(r));
  if (oldBase === undefined) delete process.env.CMD_BASE_URL;
  else process.env.CMD_BASE_URL = oldBase;
  if (oldKey === undefined) delete process.env.CMD_API_KEY;
  else process.env.CMD_API_KEY = oldKey;
  delete process.env.LLM_USAGE_LOG;
  const txt = typeof out === "string" ? out : out?.text || out?.content || JSON.stringify(out);
  rec("callGemmaChat -> cong chung -> DS", seen.length >= 1 && seen.every((s) => s.model === DS && s.max_tokens >= 6000) && /xin-chao-tu-stub/.test(txt), `${seen.length} lan, ${String(txt).slice(0, 60)}`);
}

if (process.argv.includes("--live")) {
  const URL1 = "https://vi.wikipedia.org/wiki/D%C5%A9ng_s%C4%A9_Hesman";
  const research = {
    needed: true,
    subject: "Dũng sĩ Hesman",
    queries: ["Dũng sĩ Hesman"],
    sources: [{ url: URL1, title: "Dũng sĩ Hesman – Wikipedia" }],
    facts: [
      { text: "Dũng sĩ Hesman là bộ truyện tranh Việt Nam do họa sĩ Hùng Lân sáng tác.", source: { url: URL1, title: "Dũng sĩ Hesman – Wikipedia" } },
      { text: "Bộ truyện quen thuộc với độc giả nhỏ tuổi Việt Nam vào thập niên 1990.", source: { url: URL1, title: "Dũng sĩ Hesman – Wikipedia" } },
    ],
    unknown: false,
    ms: 1,
  };
  const dir = mkdtempSync(path.join(os.tmpdir(), "draft-live-"));
  mkdirSync(path.join(dir, "data"));
  writeFileSync(path.join(dir, "data/research.json"), JSON.stringify(research, null, 2));
  const usage = path.join(dir, "usage.jsonl");
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [SD, "--project", dir, "--kit", "comic", "--prompt", "làm video về hesman", "--runtime", "30"], { encoding: "utf8", timeout: 300000, env: { ...process.env, LLM_USAGE_LOG: usage } });
  const sec = Math.round((Date.now() - t0) / 1000);
  const engine = (String(r.stdout).match(/engine: ([^·\n]+)/) || [])[1]?.trim() || "";
  rec("THAT: chay xong, engine la cong chung (khong phai fallback-regex)", r.status === 0 && /gateway|deepseek/i.test(engine) && !/fallback/.test(engine), `exit ${r.status} engine="${engine}" ${sec}s ${String(r.stderr).slice(-160)}`);
  let script = {};
  try {
    script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
  } catch {}
  const scenes = Array.isArray(script.scenes) ? script.scenes : [];
  const text = JSON.stringify(scenes);
  rec("THAT: >= 3 canh", scenes.length >= 3, String(scenes.length));
  rec("THAT: kich ban dung su that co nguon (truyện tranh / Hùng Lân)", /truyện tranh|Hùng Lân/i.test(text), text.slice(0, 160));
  rec("THAT: khong bia 'robot ghép'", !/robot ghép|ghép lại/i.test(text));
  const titles = scenes.map((s) => String(s.on_screen_text || s.title || "").trim().toLowerCase()).filter(Boolean);
  const generic = titles.filter((t) => /^(chi tiết|tổng quan|nội dung|phần \d+|giới thiệu)$/.test(t));
  rec("THAT: khong co tieu de canh chung chung", generic.length === 0, generic.join(", "));
  const facts = existsSync(path.join(dir, "data/facts.md")) ? readFileSync(path.join(dir, "data/facts.md"), "utf8") : "";
  rec("THAT: facts.md giu phan nguon tim hieu (co URL)", facts.includes(URL1), facts.slice(0, 120));
  const lines = existsSync(usage) ? readFileSync(usage, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
  rec("THAT: so llm-usage co dong cua simple-draft, model DS", lines.length >= 1 && lines.every((l) => l.model === DS), `${lines.length} dong · ${[...new Set(lines.map((l) => l.caller))].join(",")}`);
}
console.log(`check-draft: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
