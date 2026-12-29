#!/usr/bin/env node
// tu_duyet_m3.mjs: vòng tự duyệt hình của DSH, người duyệt là MiniMax M3 (anh Long chốt 01/12/2026).
// BẢN THỬ NGHIỆM, nằm ngoài tools/ nên chưa đụng gateway.mjs và các bộ kiểm khoá (check-ds-only, check-gateway).
//
// Dùng:
//   node tu_duyet_m3.mjs --anh lưới1.jpg [--anh lưới2.jpg ...] --luat luat.md --ra kq.json [--hoi "câu hỏi thêm"]
//        [--caller tên] [--timeout 150000] [--canh 2400] [--hop-le "1.0s,3.0s,..."]
// Ra: kq.json = { ok, model, ms, usage, verdict | raw }. In 1 dòng tóm tắt; KHÔNG in khoá.
// Mã thoát: 0 = có verdict hợp lệ, 2 = lỗi gọi hoặc đọc không ra JSON, 3 = thiếu khoá.
//
// --hop-le: danh sách nhãn thời gian THẬT in trong lưới (luoi_khung.py biết). Nhãn M3 nêu mà không có trong danh sách
// = M3 bịa bằng chứng => ok=false, exit 2, DSH phải gọi lại (đã đo 01/12: ảnh thu nhỏ còn 1600 px thì M3 bịa nhãn 63-103 s).
// Luật dùng kết quả: verdict của M3 là ý kiến của người duyệt độc lập, KHÔNG thay bộ kiểm bằng số.
// DSH sửa theo `sua[]`, tối đa 3 vòng; hết vòng mà còn TRUOT thì ghi status=blocked, không tự báo xong.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { trichNhan } from "./nhan_m3.mjs";

export const MODEL = "MiniMaxAI/MiniMax-M3";
const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const ENV_FILE = path.join(WORKSPACE, ".agents", "state", "cmdcode.env");
const LOG = String(process.env.LLM_USAGE_LOG || path.join(WORKSPACE, ".agents", "state", "llm-usage.jsonl"));
const BASE = String(process.env.CMD_BASE_URL || "https://api.commandcode.ai/provider/v1").trim().replace(/\/+$/, "");
let MAX_SIDE = 2400; // cạnh dài tối đa của ảnh gửi đi (px); --canh để đổi. Bản thử đầu để 1600 làm ảnh bị thu nhỏ ngầm.

function readKey() {
  const fromEnv = String(process.env.CMD_API_KEY || "").trim();
  if (fromEnv) return fromEnv;
  try {
    for (const line of readFileSync(ENV_FILE, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

function parseArgs(argv) {
  const a = { anh: [], luat: "", ra: "", hoi: "", caller: "tu-duyet-m3", timeout: 150000, hopLe: "" };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--anh") a.anh.push(argv[++i]);
    else if (k === "--luat") a.luat = argv[++i];
    else if (k === "--ra") a.ra = argv[++i];
    else if (k === "--hoi") a.hoi = argv[++i];
    else if (k === "--caller") a.caller = argv[++i];
    else if (k === "--timeout") a.timeout = Number(argv[++i]);
    else if (k === "--canh") MAX_SIDE = Number(argv[++i]);
    else if (k === "--hop-le") a.hopLe = argv[++i];
    else { console.error(`tham số lạ: ${k}`); process.exit(2); }
  }
  if (!a.anh.length || !a.luat || !a.ra) {
    console.error("thiếu --anh, --luat hoặc --ra (xem đầu file)");
    process.exit(2);
  }
  return a;
}

// Thu nhỏ ảnh bằng sips (macOS) rồi mã hoá base64; ảnh lỗi thì dừng, không gửi ảnh gốc to.
function anhDataUri(file, tmp) {
  const out = path.join(tmp, path.basename(file).replace(/[^A-Za-z0-9._-]/g, "_") + ".jpg");
  execFileSync("sips", ["-Z", String(MAX_SIDE), "-s", "format", "jpeg", file, "--out", out], { stdio: "ignore" });
  return "data:image/jpeg;base64," + readFileSync(out).toString("base64");
}

function textOf(content) {
  if (Array.isArray(content)) return content.map((p) => (typeof p === "string" ? p : String(p?.text || ""))).join("\n").trim();
  return String(content ?? "").trim();
}

function jsonFrom(text) {
  const t = text.replace(/```(?:json)?/g, "");
  const i = t.indexOf("{");
  const j = t.lastIndexOf("}");
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(t.slice(i, j + 1)); } catch { return null; }
}

const SYSTEM = [
  "Bạn là người duyệt hình độc lập cho video dọc 9:16 kiểu 'minimal talking head'.",
  "Bạn KHÔNG phải người dựng và không biết người dựng đã làm gì; chỉ nhìn ảnh và áp đúng luật được đưa.",
  "Không đoán thứ không thấy trong ảnh. Không khen chung chung.",
  "Mỗi ô trong lưới có NHÃN CHỮ in dưới ô (ví dụ '9.0s'). Chỉ ô bằng đúng nhãn đó, TUYỆT ĐỐI không tự đếm số thứ tự ô (đếm sai đã được đo ở bản thử).",
  "Nếu ảnh không đủ để kết luận một luật thì ghi ket_qua = khong_ro, không bịa. Chữ nhỏ không đọc chắc thì ghi chac = thap.",
  "Giữ ngắn: bang_chung tối đa 15 từ, tối đa 8 mục trong luat.",
  "Trả ĐÚNG một khối JSON, không chữ nào ngoài JSON:",
  '{"tong":"DAT|TRUOT|KHONG_CHAC","luat":[{"id":"...","ket_qua":"dat|truot|khong_ro","o":"nhãn chữ của ô, cách nhau dấu phẩy","bang_chung":"một câu","chac":"cao|vua|thap"}],"sua":["việc cụ thể cần sửa, tối đa 5, theo thứ tự ưu tiên"]}',
].join("\n");

async function main() {
  const a = parseArgs(process.argv);
  const key = readKey();
  if (!key) { console.error("thiếu khoá Command Code (CMD_API_KEY hoặc .agents/state/cmdcode.env)"); process.exit(3); }
  const luat = (() => { try { return readFileSync(a.luat, "utf8"); } catch { return a.luat; } })();
  const tmp = mkdtempSync(path.join(os.tmpdir(), "m3-tu-duyet-"));
  const content = [{ type: "text", text: `LUẬT CẦN KIỂM:\n${luat}\n\n${a.hoi}\n\nẢnh theo thứ tự: ${a.anh.map((f) => path.basename(f)).join(", ")}` }];
  for (const f of a.anh) content.push({ type: "image_url", image_url: { url: anhDataUri(f, tmp) } });
  const body = { model: MODEL, temperature: 0.1, max_tokens: 12000, messages: [{ role: "system", content: SYSTEM }, { role: "user", content }] };

  const t0 = Date.now();
  const rec = { ok: false, model: MODEL, ms: 0, usage: null, verdict: null, raw: null, error: null };
  let status = 0;
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "CommandCode-Session-Id": globalThis.crypto.randomUUID() },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(a.timeout),
    });
    status = res.status;
    const data = await res.json().catch(() => null);
    rec.usage = data?.usage ?? null;
    const text = textOf(data?.choices?.[0]?.message?.content);
    if (!res.ok) rec.error = `http ${res.status}: ${String(data?.error?.message || "").slice(0, 160)}`;
    else if (!text) rec.error = "nội dung rỗng (finish_reason " + (data?.choices?.[0]?.finish_reason ?? "?") + ")";
    else {
      rec.verdict = jsonFrom(text);
      if (!rec.verdict) { rec.raw = text.slice(0, 1500); rec.error = "không đọc ra JSON"; }
      else {
        rec.ok = true;
        if (a.hopLe) {
          const valid = new Set(a.hopLe.split(",").map((s) => s.trim()).filter(Boolean));
          const cited = new Set();
          for (const x of rec.verdict.luat || []) for (const n of trichNhan(String(x.o || ""))) cited.add(n);
          rec.nhan_la = [...cited].filter((n) => !valid.has(n));
          if (rec.nhan_la.length) { rec.ok = false; rec.error = `M3 nêu nhãn không có trong lưới: ${rec.nhan_la.slice(0, 6).join(",")}`; }
        }
      }
    }
  } catch (e) {
    rec.error = String(e?.name === "TimeoutError" ? "timeout" : e?.message || e).replace(/\s+/g, " ").slice(0, 200);
  }
  rec.ms = Date.now() - t0;

  // Sổ chi phí dùng cùng dòng với gateway.mjs (không ghi khoá, không ghi nội dung).
  try {
    mkdirSync(path.dirname(LOG), { recursive: true });
    appendFileSync(LOG, JSON.stringify({
      at: new Date().toISOString(), caller: a.caller, model: MODEL, ok: rec.ok, status, ms: rec.ms, attempts: 1, empty: !rec.ok && /rỗng/.test(rec.error || ""),
      prompt_tokens: rec.usage?.prompt_tokens ?? null, completion_tokens: rec.usage?.completion_tokens ?? null,
      reasoning_tokens: rec.usage?.completion_tokens_details?.reasoning_tokens ?? null, error: rec.error,
    }) + "\n");
  } catch {}

  mkdirSync(path.dirname(path.resolve(a.ra)), { recursive: true });
  writeFileSync(a.ra, JSON.stringify(rec, null, 2));
  console.log(`${rec.ok ? "OK" : "LOI"} ${MODEL} ${rec.ms}ms tong=${rec.verdict?.tong ?? "-"} ${rec.error ?? ""}`.trim());
  process.exit(rec.ok ? 0 : 2);
}
main();
