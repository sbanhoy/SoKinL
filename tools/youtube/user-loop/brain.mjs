// brain.mjs — não LLM cho Studio.
//
// Đã bỏ FOSTA 24/11/2026 (lệnh anh Long): `brainEnv()` trả `{}` để Studio dùng não mặc định,
// mọi lời gọi LLM đi qua cổng duy nhất `tools/llm/gateway.mjs` (Command Code,
// `deepseek/deepseek-v4.1-flash`). Không đọc `.agents/state/fosta.env` nữa.
//
// Luật: KHÔNG BAO GIỜ in / ghi log giá trị key. Mọi thông điệp đi ra ngoài phải qua `redact()`.

// Hằng cũ giữ lại để không vỡ import ở nơi khác; đã bỏ 24/11/2026, không dùng tới.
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
 * Não LLM cho Studio. Đã bỏ FOSTA 24/11/2026: luôn trả `{}` để Studio dùng não mặc định
 * (đi qua gateway). Giữ tham số `opts` cũ cho tương thích chỗ gọi, không đọc file nào.
 * @param {{ envFile?: string }} [opts]
 * @returns {{}}
 */
export function brainEnv(opts = {}) {
  void opts;
  return {};
}

/** Che key khỏi mọi chuỗi sẽ in ra log / Telegram / JSON tổng kết. */
export function redact(text) {
  if (!text) return "";
  return String(text)
    .replace(/\b(sk|fk|fosta|key)[-_][A-Za-z0-9._-]{6,}/gi, "***REDACTED***")
    .replace(/((?:api[_-]?key|FOSTA_KEY|token)\s*[:=]\s*)["']?[^"'\s,}]+/gi, "$1***REDACTED***");
}
