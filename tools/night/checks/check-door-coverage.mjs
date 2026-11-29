#!/usr/bin/env node
// Bộ kiểm: mọi dòng CẤM trong AGENTS.md phải có cửa cho phép.
// Tác giả: DSH (chỉ huy), 29/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-door-coverage.mjs [--file AGENTS.md]
//
// Vì sao có bộ kiểm này: repo system_prompts_leaks (Anthropic, OpenAI, Google) cho thấy
// cấm luôn đi kèm cửa cho phép. Cấm trần trụi thì agent không biết khi nào được làm,
// nên nó hoặc đứng im, hoặc lách. Đợt 28/11 để lọt 2 dòng cấm không cửa.
//
// Định nghĩa "dòng cấm" (hẹp, cố ý): dòng bắt đầu bằng "- " VÀ 22 ký tự đầu sau "- "
// chứa CẤM|Cấm|Không|KHÔNG|Đừng. Định nghĩa rộng (mọi dòng chứa chữ "không") đếm cả
// câu khẳng định và thổi số lên 47 — đừng dùng lại định nghĩa đó.
//
// In PASS/FAIL từng dòng, dòng cuối `KẾT LUẬN: PASS|FAIL`.
// Exit 0 = xanh, 1 = có dòng cấm thiếu cửa, 2 = sai tham số/thiếu file/hỏng định nghĩa.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..", "..");

const DOOR = new RegExp(
  [
    "trừ khi",
    "chỉ khi",
    "chỉ dùng",
    "được phép",
    "ngoại lệ",
    "nếu không",
    "khi nào",
    "thay vì",
    "không áp",
    "chỉ đổi khi",
    "chỉ[^.;]{0,25}khi", // "chỉ chạy chồng khi...", "chỉ mở khi..."
  ].join("|"),
  "i"
);

const BAN = /\b(CẤM|Cấm|Không|KHÔNG|Đừng)\b/;

function docFile(file) {
  return fs.readFileSync(file, "utf8").split("\n");
}

// Trả về danh sách dòng cấm theo định nghĩa hẹp.
function timDongCam(lines) {
  const out = [];
  lines.forEach((l, i) => {
    const t = l.trim();
    if (!t.startsWith("- ")) return;
    if (!BAN.test(t.slice(2, 24))) return;
    out.push({ n: i + 1, text: t });
  });
  return out;
}

// Tự kiểm: định nghĩa phải bắt được dòng cấm thật và phải không khớp cửa trên dòng không có cửa.
function tuKiem() {
  const giaCam = "- Không được làm điều này vì nó hỏng hẳn mọi thứ trong hệ thống.";
  const giaCua = "- Không được làm điều này, trừ khi anh duyệt rõ trong tin nhắn.";
  const batCam = giaCam.trim().startsWith("- ") && BAN.test(giaCam.trim().slice(2, 24));
  const batCua = giaCua.trim().startsWith("- ") && BAN.test(giaCua.trim().slice(2, 24));
  if (!batCam) {
    console.error("LỖI: định nghĩa không bắt được dòng cấm giả — bộ kiểm vô dụng.");
    return "khong-bat-duoc-cam";
  }
  if (DOOR.test(giaCam)) {
    console.error("LỖI: cửa khớp sai trên dòng không có cửa — bộ kiểm vô dụng.");
    return "cua-khop-sai";
  }
  if (!batCua || !DOOR.test(giaCua)) {
    console.error("LỖI: không nhận ra cửa ở dòng có cửa — bộ kiểm vô dụng.");
    return "khong-nhan-ra-cua";
  }
  return null;
}

function main(argv) {
  let file = path.join(WS, "AGENTS.md");
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--file") file = path.resolve(argv[++i] || "");
    else if (argv[i] === "-h" || argv[i] === "--help") {
      console.log("node tools/night/checks/check-door-coverage.mjs [--file AGENTS.md]");
      return 0;
    } else {
      console.error(`tham số lạ: ${argv[i]}`);
      return 2;
    }
  }
  if (!fs.existsSync(file)) {
    console.error(`không thấy file: ${file}`);
    return 2;
  }

  const loiTuKiem = tuKiem();
  if (loiTuKiem) return 2;

  const lines = docFile(file);
  const cam = timDongCam(lines);
  const thieu = cam.filter((c) => !DOOR.test(c.text));

  for (const c of cam) {
    const ok = DOOR.test(c.text);
    console.log(`${ok ? "PASS" : "FAIL"} L${c.n}: ${c.text.slice(0, 96)}`);
  }
  console.log(
    `dòng cấm: ${cam.length} | có cửa: ${cam.length - thieu.length} | thiếu cửa: ${thieu.length}`
  );
  const pass = cam.length > 0 && thieu.length === 0;
  console.log(`KẾT LUẬN: ${pass ? "PASS" : "FAIL"}`);
  return pass ? 0 : 1;
}

process.exit(main(process.argv.slice(2)));
