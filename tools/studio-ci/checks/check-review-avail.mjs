#!/usr/bin/env node
// check-review-avail.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa, KHÔNG cần đọc): duyệt nội dung trước dựng
// không được "hết giờ thì cho qua" (anh Long duyệt 15/11/2026 "Sửa luôn").
// Đo 15/11 (.agents/state/llm-usage.jsonl, 250 lượt từ 13/11): bình thường p50 5–9 s, p90 ~22 s, chậm nhất đạt 75 s;
// 11 lượt hỏng (timeout/empty) dồn vào lúc máy bận (09:37–09:40 15/11: 4 lượt liền). Cũ: 2 lượt chạy NỐI TIẾP trong
// tổng 90 s (lượt 1 48 s, lượt 2 phần còn lại 20–45 s), lượt nào lỗi là bỏ, cả 2 lỗi → "skip" → server "vẫn đi tiếp".
// Mới: 2 lượt chạy SONG SONG, mỗi lượt ≥ 70 s; lượt lỗi hạ tầng được thử lại 1 lần; sau thử lại còn lượt nào không có
// kết quả → verdict "skip" (= không duyệt được); server gặp "skip" thì DỪNG trước dựng (code content_review_unavailable).
//   node tools/studio-ci/checks/check-review-avail.mjs          (không gọi mạng; chat giả)
//   node tools/studio-ci/checks/check-review-avail.mjs --only=module|server
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CR = path.join(WS, "sokinl-ai/app/tools/content-review.mjs");
const SERVER = path.join(WS, "sokinl-ai/app/server.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 400) : ""}`);
};
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const want = (g) => !ONLY.length || ONLY.includes(g);
const S = (v) => String(JSON.stringify(v)).slice(0, 300);

if (want("module")) {
  let reviewDraft;
  try {
    ({ reviewDraft } = await import(pathToFileURL(CR).href));
  } catch (e) {
    rec("import content-review.mjs", false, e.message);
  }
  if (reviewDraft) {
    const dir = tmpDir("rv-avail-");
    mkdirSync(path.join(dir, "data"), { recursive: true });
    writeFileSync(path.join(dir, "data/script.json"), JSON.stringify({ title: "Wi-Fi 7", scenes: [{ id: "s1", voiceover: "Wi-Fi 7 lên đến 46 Gbps." }, { id: "s2", voiceover: "Lưu video nhé." }] }));
    writeFileSync(path.join(dir, "data/research.json"), JSON.stringify({ facts: [{ text: "Wi-Fi 7 lên đến 46 Gbps.", source: { title: "mẫu" } }] }));
    const OK = { "content-review": '{"claims":[],"blocking":[],"minor":[]}', "content-review-2": '{"issues":[]}' };
    const BLOCK = { "content-review": '{"claims":[],"blocking":["bịa NASA mua lại"],"minor":[]}', "content-review-2": JSON.stringify({ issues: [{ text: "Wi-Fi 7 chạm 46 Gbps", type: "phong-dai", fact: 1, why: "bỏ lên đến" }] }) };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    // plan[caller] = danh sách hành vi theo lần gọi: "ok" | "timeout" | "throw" | "empty" | "block"; delay ms mỗi lần gọi.
    const makeChat = (plan, delay = 0) => {
      const calls = [];
      const n = {};
      const chat = async (args) => {
        const c = args.caller;
        const i = (n[c] = (n[c] || 0) + 1) - 1;
        calls.push({ caller: c, t0: Date.now(), timeoutMs: args.timeoutMs, attempts: args.attempts });
        if (delay) await sleep(delay);
        const act = (plan[c] || [])[i] ?? (plan[c] || []).at(-1) ?? "ok";
        if (act === "throw") throw new Error("mất mạng");
        if (act === "timeout") return { ok: false, text: "", error: "timeout" };
        if (act === "empty") return { ok: false, text: "", error: "empty content" };
        if (act === "block") return { ok: true, text: BLOCK[c] };
        return { ok: true, text: OK[c] };
      };
      return { chat, calls, count: (c) => calls.filter((x) => x.caller === c).length };
    };
    const run = async (plan, delay = 0) => {
      const f = makeChat(plan, delay);
      const t = Date.now();
      let out;
      try {
        out = await reviewDraft({ dir, prompt: "Giải thích Wi-Fi 7", kitId: "tech", chat: f.chat });
      } catch (e) {
        out = { error: e.message };
      }
      return { out, f, wall: Date.now() - t };
    };
    const p2 = (out) => (out.passes || []).find((p) => p.name === "phong-dai-them-that") || {};
    const p1 = (out) => (out.passes || []).find((p) => p.name === "claims") || {};

    {
      const { out, f, wall } = await run({}, 400);
      const [a, b] = f.calls;
      rec("2 lượt chạy SONG SONG (lượt 2 không chờ lượt 1)", f.calls.length === 2 && a && b && Math.abs(b.t0 - a.t0) < 150 && wall < 750, `calls=${f.calls.length} lệch=${a && b ? b.t0 - a.t0 : "?"}ms wall=${wall}ms`);
      rec("cả 2 lượt ổn → pass, đúng 2 lần gọi, passes [claims, phong-dai-them-that]", out.verdict === "pass" && f.calls.length === 2 && (out.passes || []).length === 2 && p1(out).verdict === "pass" && p2(out).verdict === "pass", S(out));
      rec("lần gọi lượt 1 trước lượt 2 (thứ tự gọi giữ nguyên)", a?.caller === "content-review" && b?.caller === "content-review-2", S(f.calls.map((x) => x.caller)));
      rec("mỗi lượt được hạn giờ ≥ 70 s (cũ 48 s / 20–45 s)", f.calls.every((x) => Number(x.timeoutMs) >= 70000), S(f.calls.map((x) => x.timeoutMs)));
    }
    {
      const { out, f } = await run({ "content-review-2": ["timeout", "ok"] });
      rec("lượt 2 hết giờ lần đầu → thử lại 1 lần → pass", out.verdict === "pass" && f.count("content-review-2") === 2 && f.count("content-review") === 1, `${S(out)} calls=${S(f.calls.map((x) => x.caller))}`);
      rec("passes ghi số lần thử (tries=2 cho lượt đã thử lại, 1 cho lượt kia)", p2(out).tries === 2 && p1(out).tries === 1, S(out.passes));
    }
    {
      const { out, f } = await run({ "content-review": ["throw", "throw"] });
      rec("lượt 1 lỗi 2 lần, lượt 2 ổn → \"skip\" (KHÔNG pass: thiếu một nửa duyệt)", out.verdict === "skip" && f.count("content-review") === 2, `${S(out)} calls=${f.calls.length}`);
      rec("lý do skip nêu \"lượt 1\" và đã thử lại", /lượt 1/.test(String(out.reason)) && /thử lại/.test(String(out.reason)), String(out.reason));
    }
    {
      const { out, f } = await run({ "content-review": ["timeout"], "content-review-2": ["empty"] }, 50);
      rec("cả 2 lượt lỗi cả 2 lần → skip, 4 lần gọi, lý do nêu lượt 1 + lượt 2", out.verdict === "skip" && f.calls.length === 4 && /lượt 1/.test(String(out.reason)) && /lượt 2/.test(String(out.reason)), `${S(out)} calls=${f.calls.length}`);
      const [, , c, d] = f.calls;
      rec("2 lần thử lại cũng chạy song song", !!c && !!d && Math.abs(d.t0 - c.t0) < 150, c && d ? `lệch ${d.t0 - c.t0}ms` : "thiếu lần gọi");
    }
    {
      const { out } = await run({ "content-review": ["block"], "content-review-2": ["timeout", "timeout"] });
      rec("lượt 1 bắt lỗi chặn + lượt 2 lỗi hạ tầng 2 lần → \"fail\" (lỗi đã biết thắng; server cho viết lại)", out.verdict === "fail" && (out.blocking || []).length >= 1, S(out));
    }
    {
      const { out } = await run({ "content-review-2": ["timeout", "block"] });
      rec("lượt 2 hết giờ rồi lần thử lại bắt phóng đại → \"fail\"", out.verdict === "fail" && (out.blocking || []).some((x) => /46 Gbps/.test(x)), S(out));
    }
    {
      const empty = tmpDir("rv-avail-empty-");
      mkdirSync(path.join(empty, "data"), { recursive: true });
      const f = makeChat({});
      const out = await reviewDraft({ dir: empty, prompt: "x", kitId: "tech", chat: f.chat });
      rec("chưa có kịch bản → skip, không gọi LLM (giữ như cũ)", out.verdict === "skip" && f.calls.length === 0, S(out));
    }
  }
}

if (want("server")) {
  const src = readFileSync(SERVER, "utf8");
  const a = src.indexOf('registerCustom("content-review"');
  const b = src.indexOf('registerCustom("quickstart-draft"');
  const sec = a >= 0 && b > a ? src.slice(a, b) : "";
  rec("server: tìm thấy bước content-review", !!sec);
  rec("server: không còn nhánh \"vẫn đi tiếp\" khi duyệt bỏ qua", !!sec && !/vẫn đi tiếp/.test(sec), (sec.match(/.*vẫn đi tiếp.*/g) || []).join(" | "));
  rec("server: duyệt \"skip\" (trước VÀ sau viết lại) → dừng với code content_review_unavailable", (sec.match(/content_review_unavailable/g) || []).length >= 2, `số chỗ: ${(sec.match(/content_review_unavailable/g) || []).length}`);
  rec("server: thông báo dừng nói rõ không duyệt được + không dựng", /không (chạy|duyệt) được/.test(sec) && /trước khi dựng|không dựng/.test(sec), "");
  rec("server: vẫn tôn trọng cờ tắt duyệt (pipeline.json) và kit không do LLM viết", /đã tắt duyệt nội dung trước dựng/.test(sec) && /không do LLM viết kịch bản/.test(sec), "");
  rec("server: lỗi chặn nội dung giữ code content_review_fail", /content_review_fail/.test(sec), "");
  const chk = spawnSync(process.execPath, ["--check", SERVER], { encoding: "utf8" });
  rec("server.mjs cú pháp hợp lệ (node --check)", chk.status === 0, chk.stderr);
}

console.log(`check-review-avail: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
