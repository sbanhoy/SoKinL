#!/usr/bin/env node
// gui-cap.mjs — gửi từng cặp hiệu chuẩn qua Telegram, mỗi lần một cặp, chờ anh chọn.
//
//   node bench/rubric-video-9x16/tham-my/gui-cap.mjs next        # gửi cặp kế tiếp
//   node bench/rubric-video-9x16/tham-my/gui-cap.mjs next --dry  # xem sẽ gửi cặp nào
//   node bench/rubric-video-9x16/tham-my/gui-cap.mjs chon A      # ghi kết quả cặp vừa gửi
//   node bench/rubric-video-9x16/tham-my/gui-cap.mjs chon HOA
//   node bench/rubric-video-9x16/tham-my/gui-cap.mjs tien-do     # xem đã chấm bao nhiêu
//
// Gửi 3 tin: ảnh 8 khung (4 trái = A, 4 phải = B), rồi A.mp4, rồi B.mp4.
// Ưu tiên cặp thật trước, cặp dự phòng (khác chủ đề) sau cùng.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE = "bench/rubric-video-9x16/tham-my";
const MD = path.join(BASE, "DANH-SACH-30-CAP.md");
const STATE = path.join(BASE, "cap", ".tien-do.json");

const readState = () => { try { return JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { return { sent: [], last: null, ketQua: {} }; } };
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 1));

const tg = (args) => { try { return execFileSync("bash", ["tools/tg.sh", ...args], { encoding: "utf8" }); } catch (e) { return String(e.stdout || e.message); } };

const rows = () => {
  const out = [];
  let real = true, skipped = false;
  for (const l of fs.readFileSync(MD, "utf8").split("\n")) {
    if (/^## Cặp dự phòng/.test(l)) { real = false; continue; }
    if (/^## Cặp thật/.test(l)) { real = true; continue; }
    if (/^## Cặp trùng/.test(l)) { skipped = true; continue; }
    if (/^## /.test(l)) { skipped = false; continue; }
    if (!/^\| \d+ \|/.test(l) || skipped) continue;
    const cells = l.split("|").slice(1, -1).map((x) => x.trim());
    out.push({ n: cells[0], topic: cells[1], a: cells[2].replace(/`/g, ""), b: cells[3].replace(/`/g, ""), real, line: l, cells });
  }
  return out;
};

const cmd = process.argv[2] || "tien-do";
const st = readState();

if (cmd === "tien-do") {
  const all = rows(), done = Object.keys(st.ketQua).length;
  console.log(`đã chấm ${done}/${all.length} cặp (thật: ${all.filter((r) => r.real).length})`);
  process.exit(0);
}

if (cmd === "next") {
  const all = rows();
  const todo = all.filter((r) => !st.sent.includes(r.n)).sort((x, y) => (x.real === y.real ? +x.n - +y.n : x.real ? -1 : 1));
  if (!todo.length) { console.log("hết cặp. Chạy thu-hoach-cap.mjs để nhặt thêm."); process.exit(0); }
  const p = todo[0];
  const dir = path.join(BASE, "cap", "cap-" + p.n);
  if (process.argv.includes("--dry")) { console.log("sẽ gửi cap-" + p.n, p.topic, p.real ? "(thật)" : "(dự phòng)"); process.exit(0); }
  console.log(tg(["file", path.join(dir, "sheet.jpg"), `Cặp ${p.n}/${all.length} · ${p.topic}${p.real ? "" : " (dự phòng)"} — 4 khung trái là A, 4 khung phải là B. Trả lời: A, B hoặc HÒA`]).trim());
  // Telegram bot giới hạn 50MB: bản nào quá lớn thì gửi bản nén, giữ nguyên độ phân giải
  const sendable = (file, tag) => {
    const real = fs.realpathSync(file), mb = fs.statSync(real).size / 1048576;
    if (mb <= 45) return file;
    const out = `/tmp/cap-${p.n}-${tag}-send.mp4`;
    console.log(`  (${tag} ${mb.toFixed(0)}MB, nén để gửi)`);
    execFileSync("ffmpeg", ["-v", "error", "-i", real, "-c:v", "libx264", "-crf", "26", "-preset", "veryfast", "-c:a", "aac", "-b:a", "128k", out, "-y"]);
    return out;
  };
  console.log(tg(["file", sendable(path.join(dir, "A.mp4"), "A"), `Cặp ${p.n} — bản A`]).trim());
  console.log(tg(["file", sendable(path.join(dir, "B.mp4"), "B"), `Cặp ${p.n} — bản B`]).trim());
  st.sent.push(p.n); st.last = p.n; writeState(st);
  console.log(`đã gửi cap-${p.n} (${p.real ? "cặp thật" : "dự phòng"}). Chấm: node ... gui-cap.mjs chon A`);
  process.exit(0);
}

if (cmd === "chon") {
  const v = (process.argv[3] || "").toUpperCase();
  if (!["A", "B", "HOA", "HÒA"].includes(v)) { console.error("chọn A, B hoặc HOA"); process.exit(2); }
  if (!st.last) { console.error("chưa gửi cặp nào"); process.exit(2); }
  const val = v === "HOA" || v === "HÒA" ? "HÒA" : v;
  const all = rows();
  const p = all.find((r) => r.n === st.last);
  const line = [p.cells[0], ...p.cells.slice(1, -1), val].join(" | ");
  const txt = fs.readFileSync(MD, "utf8").split("\n").map((l) => (l === p.line ? "| " + line + " |" : l)).join("\n");
  fs.writeFileSync(MD, txt);
  st.ketQua[st.last] = val; writeState(st);
  // đếm trùng trên cặp thật
  const realRows = all.filter((r) => r.real).map((r) => r.n);
  const scored = realRows.filter((n) => st.ketQua[n]);
  const plain = ["A", "B"].includes(val) ? val : null;
  const top = plain === "A" ? p.a : plain === "B" ? p.b : null;
  console.log(`ghi cap-${st.last} = ${val}. Đã chấm ${Object.keys(st.ketQua).length}/${all.length}`);
  if (top) console.log(`bản anh chọn: ${top}`);
  console.log(`cặp thật đã chấm: ${scored.length}/${realRows.length}`);
  process.exit(0);
}

console.error("dùng: next | chon A|B|HOA | tien-do");
process.exit(2);
