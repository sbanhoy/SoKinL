#!/usr/bin/env node
// tools/llm/look.mjs — cho DSH "nhìn" một ảnh bằng model chính (task c17-overlays2).
//
//   node tools/llm/look.mjs <ảnh.jpg|png> "<câu hỏi>"
//
// Ảnh được thu về ≤ 2000 px cạnh dài (ffmpeg, q≈3) rồi gửi base64 dạng `image_url` qua `chat()` của
// tools/llm/gateway.mjs (caller `look`). In câu trả lời ra stdout. Không ghi gì vào workspace.
//
// Vì sao có file này: phiên DSH headless không tự `read_image` được (hồ sơ chưa khai báo ảnh), còn
// DeepSeek 4.1 Flash qua cổng đọc đúng ảnh chụp khung (tiêu đề, chữ bị cắt, logo cũ).
//
// Exit 0 = có câu trả lời. Exit 1 = lỗi cổng/ffmpeg. Exit 2 = thiếu tham số.

import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const MAX_EDGE = 2000;

function die(msg, code = 1) {
  process.stderr.write(`look: ${msg}\n`);
  process.exit(code);
}

const [image, question] = process.argv.slice(2);
if (!image || !question) die('dùng: node tools/llm/look.mjs <ảnh.jpg|png> "<câu hỏi>"', 2);
const src = path.resolve(image);
if (!existsSync(src)) die(`không thấy ảnh: ${src}`);
if (!statSync(src).isFile()) die(`không phải file: ${src}`);

const tmp = mkdtempSync(path.join(os.tmpdir(), "look-"));
let sent = src;
try {
  // Chuẩn hoá về JPEG ≤ 2000 px mỗi cạnh. Ảnh nhỏ vẫn đi qua ffmpeg để chắc chắn là JPEG hợp lệ.
  const small = path.join(tmp, "small.jpg");
  const r = spawnSync(
    "ffmpeg",
    ["-v", "error", "-y", "-i", src, "-vf", `scale='min(${MAX_EDGE},iw)':'min(${MAX_EDGE},ih)':force_original_aspect_ratio=decrease`, "-q:v", "3", small],
    { encoding: "utf8", timeout: 60000 }
  );
  if (r.status !== 0 || !existsSync(small)) die(`ffmpeg không đọc được ảnh: ${String(r.stderr || r.error || "").trim().slice(-300)}`);
  sent = small;

  const b64 = readFileSync(sent).toString("base64");
  const { chat } = await import(pathToFileURL(path.join(WS, "tools", "llm", "gateway.mjs")).href);
  const res = await chat({
    caller: "look",
    timeoutMs: 150000,
    attempts: 2,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: question },
          { type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}` } },
        ],
      },
    ],
  });
  if (!res.ok) die(`cổng LLM lỗi: ${res.error || "không rõ"} (status ${res.status}, ${res.attempts} lần)`);
  process.stdout.write(`${String(res.text || "").trim()}\n`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
