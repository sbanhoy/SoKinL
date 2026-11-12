// Client gọi gateway FOSTA (OpenAI-compatible) để codex viết chủ đề cho kho kit.
// Luật: KHÔNG in/ghi key. Mọi thông điệp lỗi đi qua `redact()` của brain.mjs.
// Không có dependency ngoài; fetch tiêm được để test offline.

import { brainEnv, redact } from "../user-loop/brain.mjs";

export const DEFAULT_TIMEOUT_MS = 180_000;
export const DEFAULT_REASONING_EFFORT = "high";

function snippet(text, max = 300) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function flattenContent(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("");
  }
  return "";
}

// Đọc một object JSON kiểu chat completions (không stream).
function textFromPayload(data) {
  const choice = Array.isArray(data?.choices) ? data.choices[0] : null;
  const flat = flattenContent(choice?.message?.content);
  if (flat) return flat;
  if (typeof choice?.text === "string") return choice.text;
  if (typeof data?.output_text === "string") return data.output_text;
  return "";
}

// Đọc phản hồi NDJSON (khi gateway stream): cộng dồn delta của từng dòng.
function textFromNdjson(raw) {
  let out = "";
  for (const line of String(raw ?? "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(":")) continue;
    const body = trimmed.startsWith("data:") ? trimmed.slice(5).trim() : trimmed;
    if (!body || body === "[DONE]") continue;
    let event;
    try {
      event = JSON.parse(body);
    } catch {
      continue;
    }
    const choice = Array.isArray(event?.choices) ? event.choices[0] : null;
    const delta =
      choice?.delta?.content ?? choice?.message?.content ?? choice?.text ?? event?.output_text;
    const flat = flattenContent(delta);
    if (flat) out += flat;
  }
  return out;
}

/**
 * Bóc phần chữ từ phản hồi gateway: JSON chuẩn trước, không được thì thử NDJSON.
 * @param {string} raw
 * @returns {string}
 */
export function extractCodexText(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return "";
  try {
    const direct = textFromPayload(JSON.parse(text));
    if (direct.trim()) return direct;
  } catch {
    // không phải JSON một khối -> thử NDJSON bên dưới
  }
  return textFromNdjson(text);
}

/**
 * Gọi codex qua gateway FOSTA, trả text thô (JSON topic-bank do codex viết).
 *
 * Gửi `reasoning_effort: "high"`. Nếu gateway trả 400 thì thử lại đúng một lần
 * không kèm trường đó (gateway cũ không nhận tham số này).
 *
 * @param {string} prompt
 * @param {{ fetchImpl?: Function, env?: Record<string,string>, timeoutMs?: number }} [opts]
 * @returns {Promise<string>}
 */
export async function callCodex(prompt, opts = {}) {
  if (typeof prompt !== "string" || prompt.trim() === "") {
    throw new Error("prompt rỗng, không có gì để gửi codex");
  }

  const env = opts.env ?? brainEnv();
  const baseUrl = String(env?.CLOUD_LLM_BASE_URL ?? "").trim();
  const model = String(env?.CLOUD_LLM_MODEL ?? "").trim();
  const apiKey = String(env?.CLOUD_LLM_API_KEY ?? "").trim();
  if (!baseUrl || !model || !apiKey) {
    throw new Error(
      "thiếu CLOUD_LLM_API_KEY / CLOUD_LLM_BASE_URL / CLOUD_LLM_MODEL (đọc .agents/state/fosta.env)",
    );
  }

  const fetchImpl = opts.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new Error("môi trường không có fetch, phải tiêm fetchImpl");
  }

  const timeoutMs =
    Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0 ? opts.timeoutMs : DEFAULT_TIMEOUT_MS;
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  const baseBody = {
    model,
    messages: [{ role: "user", content: prompt }],
  };

  let lastError = "";
  // Lần 1 có reasoning_effort; chỉ khi 400 mới thử lần 2 không có trường đó.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const body =
      attempt === 0
        ? { ...baseBody, reasoning_effort: DEFAULT_REASONING_EFFORT }
        : { ...baseBody };

    let response;
    try {
      response = await fetchImpl(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const name = err?.name;
      const reason =
        name === "TimeoutError" || name === "AbortError"
          ? `timeout sau ${timeoutMs}ms`
          : `lỗi mạng: ${err?.message ?? String(err)}`;
      throw new Error(redact(`codex ${reason}`));
    }

    let raw = "";
    try {
      raw = await response.text();
    } catch (err) {
      throw new Error(redact(`codex không đọc được phản hồi: ${err?.message ?? err}`));
    }

    if (!response.ok) {
      lastError = `codex HTTP ${response.status}: ${snippet(raw)}`;
      if (response.status === 400 && attempt === 0) continue;
      throw new Error(redact(lastError));
    }

    const text = extractCodexText(raw);
    if (!text.trim()) {
      throw new Error(redact(`codex trả về rỗng (HTTP ${response.status})`));
    }
    return text;
  }

  throw new Error(redact(lastError || "codex thất bại sau 2 lần gọi"));
}
