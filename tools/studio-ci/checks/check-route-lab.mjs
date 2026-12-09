#!/usr/bin/env node
// check-route-lab.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa file này). Không gọi LLM thật.
// 1) Bộ chọn kiểu tự động không được đưa ra / không được nhận kit khu "Thử nghiệm" (footage-bum, stickman-meme).
// 2) Không được sửa process.env bên trong route-llm.mjs; server.mjs lấy hạn giờ mặc định từ ROUTE_TIMEOUT_MS.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const LAB = ["footage-bum", "stickman-meme"];
let fail = 0;
const rec = (name, ok, detail = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};
const strip = (s) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((l) => (l.trim().startsWith("//") ? "" : l))
    .join("\n");

const routeSrc = strip(readFileSync(path.join(WS, "sokinl-ai/app/route-llm.mjs"), "utf8"));
const serverSrc = strip(readFileSync(path.join(WS, "sokinl-ai/app/server.mjs"), "utf8"));
rec("route-llm.mjs khong gan process.env", !/process\.env\.[A-Z_]+\s*=[^=]/.test(routeSrc) && !/process\.env\[[^\]]+\]\s*=[^=]/.test(routeSrc));
const fn = serverSrc.match(/function routeLlmTimeoutMs\(\)\s*\{[\s\S]*?\n\}/);
rec("server.mjs: routeLlmTimeoutMs mac dinh lay ROUTE_TIMEOUT_MS (khong con 6000)", !!fn && /ROUTE_TIMEOUT_MS/.test(fn[0]) && !/\b6000\b/.test(fn[0]), fn ? "" : "khong thay ham");
rec("server.mjs import ROUTE_TIMEOUT_MS tu route-llm.mjs", /import\s*\{[^}]*ROUTE_TIMEOUT_MS[^}]*\}\s*from\s*["']\.\/route-llm\.mjs["']/.test(serverSrc));

delete process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS;
const mod = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/route-llm.mjs")).href);
rec("import route-llm.mjs khong dat SOKINL_ROUTE_LLM_TIMEOUT_MS", process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS === undefined);

let seenSystem = "";
const fake = (answer) => async (system) => {
  seenSystem = String(system || "");
  return answer;
};
const ans = (kit) => JSON.stringify({ kit, reason: "thu", alt: "", confidence: "high" });
const r0 = await mod.routeWithLlm("kiem tra lab 0 " + Date.now(), { hasFiles: false, callLlm: fake(ans("comic")), timeoutMs: 3000 });
rec("kit thuong van nhan (comic)", r0?.kit === "comic", JSON.stringify(r0)?.slice(0, 120));
const inPrompt = LAB.filter((id) => new RegExp(`(^|[^a-z-])${id}([^a-z-]|$)`).test(seenSystem));
rec("prompt he thong khong nhac kit thu nghiem", seenSystem.length > 200 && inPrompt.length === 0, inPrompt.length ? "con: " + inPrompt.join(", ") : `${seenSystem.length} ky tu`);
for (const id of LAB) {
  const r = await mod.routeWithLlm(`kiem tra lab ${id} ${Date.now()}`, { hasFiles: false, callLlm: fake(ans(id)), timeoutMs: 3000 });
  rec(`LLM tra ${id} -> khong nhan`, !r || r.kit !== id, JSON.stringify(r)?.slice(0, 120));
}
console.log(`check-route-lab: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
