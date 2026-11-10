// brain.mjs — dựng biến môi trường "não LLM" cho Studio từ `.agents/state/fosta.env`.
//
// Studio đọc `CLOUD_LLM_PROVIDER/BASE_URL/API_KEY/MODEL`. Não thật là gateway FOSTA
// (`https://codex.fosta.app/v1`, model `cx/gpt-6.1-sol`) — xem §7.5 của thiết kế.
// Thiếu key thì trả `{}` để Studio giữ nguyên não mặc định (Command-Code).
//
// Luật: KHÔNG BAO GIỜ in / ghi log giá trị key. Mọi thông điệp đi ra ngoài phải qua `redact()`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DEFAULT_ENV_FILE = path.join(ROOT, ".agents", "state", "fosta.env");

export const FOSTA_BASE_URL = "https://codex.fosta.app/v1";
export const FOSTA_MODEL = "cx/gpt-6.1-sol";

/**
 * Parse nội dung file kiểu `.env`: bỏ comment `#`, bỏ dòng trống, `KEY=value` (giá trị có thể
 * chứa dấu `=`), cắt nháy đơn/nháy kép hai đầu.
 * @param {string} text
 * @returns {Record<string,string>}
 */
export function parseEnvText(text) {
  const out = {};
  for (const rawLine of String(text ?? "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/**
 * Não LLM cho Studio.
 * @param {{ envFile?: string }} [opts]
 * @returns {{CLOUD_LLM_PROVIDER:string,CLOUD_LLM_BASE_URL:string,CLOUD_LLM_API_KEY:string,CLOUD_LLM_MODEL:string}|{}}
 */
export function brainEnv(opts = {}) {
  const envFile = opts.envFile ? path.resolve(opts.envFile) : DEFAULT_ENV_FILE;
  let text;
  try {
    text = fs.readFileSync(envFile, "utf8");
  } catch {
    return {};
  }
  const key = parseEnvText(text).FOSTA_KEY;
  if (!key) return {};
  return {
    CLOUD_LLM_PROVIDER: "openai",
    CLOUD_LLM_BASE_URL: FOSTA_BASE_URL,
    CLOUD_LLM_API_KEY: key,
    CLOUD_LLM_MODEL: FOSTA_MODEL,
  };
}

/** Che key khỏi mọi chuỗi sẽ in ra log / Telegram / JSON tổng kết. */
export function redact(text) {
  if (!text) return "";
  return String(text)
    .replace(/\b(sk|fk|fosta|key)[-_][A-Za-z0-9._-]{6,}/gi, "***REDACTED***")
    .replace(/((?:api[_-]?key|FOSTA_KEY|token)\s*[:=]\s*)["']?[^"'\s,}]+/gi, "$1***REDACTED***");
}
