#!/usr/bin/env node
// check-dedupe.mjs — Bộ kiểm của Claude cho chặn nộp trùng + sổ chọn kiểu (DSH KHÔNG được sửa file này).
//   node tools/studio-ci/checks/check-dedupe.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};

let m;
try {
  m = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/submit-dedupe.mjs")).href);
} catch (e) {
  rec("import sokinl-ai/app/submit-dedupe.mjs", false, e.message);
  console.log("check-dedupe: FAIL");
  process.exit(1);
}
const { normalizePrompt, dedupeKey, createSubmitDedupe } = m;
rec("export du 3 ham", [normalizePrompt, dedupeKey, createSubmitDedupe].every((f) => typeof f === "function"));

// normalizePrompt
rec("chuan hoa: trim + gop khoang trang + chu thuong", normalizePrompt("  Làm  VIDEO\n về   Hesman ") === "làm video về hesman", JSON.stringify(normalizePrompt("  Làm  VIDEO\n về   Hesman ")));
rec("chuan hoa: NFC (to hop dau) ", normalizePrompt("về") === normalizePrompt("về"));

// dedupeKey
const k1 = dedupeKey({ clientId: "c1", prompt: "làm video về hesman", kit: "comic", style: "a", hasFiles: false });
const k2 = dedupeKey({ clientId: "c1", prompt: "  LÀM video về  hesman ", kit: "comic", style: "a", hasFiles: false });
rec("key giong nhau khi cau chi khac hoa/thuong/khoang trang", typeof k1 === "string" && k1 === k2);
rec("khac clientId -> khac key", k1 !== dedupeKey({ clientId: "c2", prompt: "làm video về hesman", kit: "comic", style: "a", hasFiles: false }));
rec("khac kit -> khac key", k1 !== dedupeKey({ clientId: "c1", prompt: "làm video về hesman", kit: "tech", style: "a", hasFiles: false }));
rec("khac style -> khac key", k1 !== dedupeKey({ clientId: "c1", prompt: "làm video về hesman", kit: "comic", style: "b", hasFiles: false }));
rec("co file -> null (khong chan)", dedupeKey({ clientId: "c1", prompt: "x", kit: "comic", hasFiles: true }) === null);
rec("thieu clientId -> null", dedupeKey({ clientId: "", prompt: "x", kit: "comic", hasFiles: false }) === null);
rec("cau rong -> null", dedupeKey({ clientId: "c1", prompt: "   ", kit: "comic", hasFiles: false }) === null);
rec("key khong chua nguyen van cau (bam hoac rut gon)", typeof k1 === "string" && !k1.includes("làm video về hesman"));

// createSubmitDedupe
let t = 1_000_000;
const d = createSubmitDedupe({ ttlMs: 120000, max: 3, now: () => t });
d.remember("a", { v: 1 });
rec("nho va tra lai trong han", d.get("a")?.v === 1);
t += 119000;
rec("van con o giay 119", d.get("a")?.v === 1);
t += 2000;
rec("het han sau 120 s", d.get("a") === undefined);
d.remember("b", 1);
d.remember("c", 2);
d.remember("e", 3);
d.remember("f", 4);
rec("gioi han max: muc cu nhat bi bo", d.size() <= 3 && d.get("b") === undefined && d.get("f") === 4, `size=${d.size()}`);

// tĩnh trong server.mjs
const s = readFileSync(path.join(WS, "sokinl-ai/app/server.mjs"), "utf8");
rec("server.mjs import submit-dedupe.mjs", /from\s+["']\.\/submit-dedupe\.mjs["']/.test(s));
const block = (re) => {
  const i = s.search(re);
  if (i < 0) return "";
  const j = s.indexOf("\nroute(", i + 10);
  return s.slice(i, j < 0 ? undefined : j);
};
const qs = block(/route\("POST", \/\^\\\/api\\\/quickstart\$\//);
const abld = block(/route\("POST", \/\^\\\/api\\\/projects\\\/\(\[a-z0-9-\]\+\)\\\/auto-build\$\//);
const rt = block(/route\("POST", \/\^\\\/api\\\/route\$\//);
rec("quickstart dung dedupe va tra co deduped", qs.length > 0 && /dedupeKey\(/.test(qs) && /deduped/.test(qs), `${qs.length} ky tu`);
rec("auto-build tra job dang chay neu da co (deduped)", abld.length > 0 && /deduped/.test(abld), `${abld.length} ky tu`);
rec("/api/route ghi .studio/route-log.jsonl", rt.length > 0 && /route-log\.jsonl/.test(rt + s.slice(0, 4000)) && /source/.test(rt), `${rt.length} ky tu`);

console.log(`check-dedupe: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
