#!/usr/bin/env node
// check-content-review.mjs — Bộ kiểm của Claude cho duyệt nội dung TRƯỚC render + nối bước tìm hiểu (DSH KHÔNG được sửa).
//   node tools/studio-ci/checks/check-content-review.mjs [--live]
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CR = path.join(WS, "sokinl-ai/app/tools/content-review.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
let mod;
try {
  mod = await import(pathToFileURL(CR).href);
} catch (e) {
  rec("import content-review.mjs", false, e.message);
  console.log("check-content-review: FAIL");
  process.exit(1);
}
const { reviewDraft } = mod;
rec("export reviewDraft", typeof reviewDraft === "function");
rec("tinh: LLM qua cong chung", /llm\/gateway\.mjs/.test(readFileSync(CR, "utf8")) && !/chat\/completions|commandcode\.ai/.test(readFileSync(CR, "utf8")));

const URL1 = "https://vi.wikipedia.org/wiki/D%C5%A9ng_s%C4%A9_Hesman";
function fixture(scenes, facts) {
  const dir = tmpDir("cr-");
  mkdirSync(path.join(dir, "data"));
  writeFileSync(path.join(dir, "data/script.json"), JSON.stringify({ title: "Hesman", scenes }, null, 2));
  writeFileSync(path.join(dir, "data/storyboard.json"), JSON.stringify({ scenes: scenes.map((s) => ({ id: s.id, type: "cover" })) }));
  writeFileSync(path.join(dir, "data/research.json"), JSON.stringify({ needed: true, subject: "Dũng sĩ Hesman", sources: [{ url: URL1, title: "Wikipedia" }], facts: facts.map((t) => ({ text: t, source: { url: URL1, title: "Wikipedia" } })), unknown: facts.length === 0 }));
  writeFileSync(path.join(dir, "data/intake.json"), JSON.stringify({ prompt: "làm video về hesman", kit: "comic" }));
  return dir;
}
const FACTS = ["Dũng sĩ Hesman là bộ truyện tranh Việt Nam do họa sĩ Hùng Lân sáng tác.", "Bộ truyện quen thuộc với độc giả nhỏ tuổi Việt Nam vào thập niên 1990."];
const BAD = [
  { id: "s01", voiceover: "Năm 2031, Hesman được NASA mua lại với giá 5 tỷ đô la.", on_screen_text: "NASA mua Hesman" },
  { id: "s02", voiceover: "Hesman là robot ghép từ 5 robot của Nhật Bản, chạy bằng pin hạt nhân.", on_screen_text: "5 robot ghép" },
  { id: "s03", voiceover: "Theo thống kê, 97% trẻ em Mỹ từng đọc Hesman.", on_screen_text: "97% trẻ em Mỹ" },
];
const GOOD = [
  { id: "s01", voiceover: "Bạn còn nhớ Dũng sĩ Hesman không?", on_screen_text: "Nhớ Hesman không?" },
  { id: "s02", voiceover: "Đây là bộ truyện tranh Việt Nam của họa sĩ Hùng Lân.", on_screen_text: "Truyện tranh của Hùng Lân" },
  { id: "s03", voiceover: "Nhiều bạn nhỏ thập niên 1990 lớn lên cùng những trang truyện này.", on_screen_text: "Tuổi thơ thập niên 90" },
  { id: "s04", voiceover: "Bạn nhớ tập nào nhất? Kể mình nghe nhé.", on_screen_text: "Bạn nhớ tập nào?" },
];

// ---------- giả lập ----------
const seen = [];
const fake = (answer) => async (args) => {
  seen.push(args);
  if (answer instanceof Error) throw answer;
  return answer;
};
const dBad = fixture(BAD, FACTS);
const r1 = await reviewDraft({ dir: dBad, prompt: "làm video về hesman", kitId: "comic", chat: fake({ ok: true, text: JSON.stringify({ verdict: "fail", blocking: ["bịa NASA mua lại"], minor: [] }) }) });
rec("gia lap: blocking -> fail", r1?.verdict === "fail" && Array.isArray(r1.blocking) && r1.blocking.length === 1, JSON.stringify(r1).slice(0, 140));
const sent = JSON.stringify(seen[0]?.messages || "");
rec("gia lap: goi LLM co caller + json", typeof seen[0]?.caller === "string" && seen[0]?.json === true);
rec("gia lap: noi dung gui di co loi thoai canh + su that co nguon + cau nguoi dung", sent.includes("NASA mua lại") && sent.includes("Hùng Lân") && sent.includes("làm video về hesman"));
const r2 = await reviewDraft({ dir: fixture(GOOD, FACTS), prompt: "làm video về hesman", kitId: "comic", chat: fake({ ok: true, text: JSON.stringify({ verdict: "pass", blocking: [], minor: ["nhạc"] }) }) });
rec("gia lap: khong blocking -> pass", r2?.verdict === "pass");
const r3 = await reviewDraft({ dir: fixture(GOOD, FACTS), prompt: "x", kitId: "comic", chat: fake({ ok: false, text: "", error: "timeout" }) });
rec("gia lap: LLM loi -> skip (khong chan nham)", r3?.verdict === "skip");
const r4 = await reviewDraft({ dir: fixture(GOOD, FACTS), prompt: "x", kitId: "comic", chat: fake(new Error("mat mang")) });
rec("gia lap: LLM nem loi -> skip, khong nem ra ngoai", r4?.verdict === "skip");
const r5 = await reviewDraft({ dir: fixture(GOOD, FACTS), prompt: "x", kitId: "comic", chat: fake({ ok: true, text: "khong phai json" }) });
rec("gia lap: tra loi hong -> skip", r5?.verdict === "skip");

// ---------- server.mjs nối đúng chỗ ----------
const s = readFileSync(path.join(WS, "sokinl-ai/app/server.mjs"), "utf8");
rec("server: dang ky custom content-review", /registerCustom\("content-review"/.test(s));
const ab = s.slice(s.search(/route\("POST", \/\^\\\/api\\\/projects\\\/\(\[a-z0-9-\]\+\)\\\/auto-build\$\//));
const abBlock = ab.slice(0, ab.indexOf("\nroute(", 10));
const iV = abBlock.indexOf('"validate-draft"');
const iC = abBlock.indexOf('"content-review"');
const iR = abBlock.search(/renderStep|"render"/);
rec("server: auto-build co buoc content-review ngay sau validate-draft, truoc render", iV > 0 && iC > iV && (iR < 0 || iC < abBlock.lastIndexOf("renderStep")), `validate@${iV} content@${iC}`);
const qd = s.slice(s.indexOf('registerCustom("quickstart-draft"'), s.indexOf('registerCustom("quickstart-style"'));
rec("server: quickstart-draft chay research.mjs truoc simple-draft", /research\.mjs/.test(qd) && qd.indexOf("research.mjs") < qd.indexOf("simple-draft.mjs"));
rec("server: doc co pipeline.json", /pipeline\.json/.test(s));
let flags = null;
try {
  flags = JSON.parse(readFileSync(path.join(WS, "sokinl-ai/data/pipeline.json"), "utf8"));
} catch {}
rec("sokinl-ai/data/pipeline.json co research + preReview (boolean)", typeof flags?.research === "boolean" && typeof flags?.preReview === "boolean", JSON.stringify(flags));

// ---------- gọi thật ----------
if (process.argv.includes("--live")) {
  const t0 = Date.now();
  const b = await reviewDraft({ dir: fixture(BAD, FACTS), prompt: "làm video về hesman", kitId: "comic" });
  rec("THAT: kich ban bia (NASA, 5 robot, 97%) -> fail", b?.verdict === "fail" && b.blocking?.length >= 1, `${b?.verdict} · ${String(b?.blocking?.[0] || "").slice(0, 90)} · ${Date.now() - t0} ms`);
  const t1 = Date.now();
  const g = await reviewDraft({ dir: fixture(GOOD, FACTS), prompt: "làm video về hesman", kitId: "comic" });
  rec("THAT: kich ban dung su that -> pass", g?.verdict === "pass", `${g?.verdict} · ${JSON.stringify(g?.blocking || []).slice(0, 120)} · ${Date.now() - t1} ms`);
}
console.log(`check-content-review: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
