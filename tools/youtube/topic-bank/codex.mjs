// Client gọi gateway FOSTA (OpenAI-compatible) để codex viết chủ đề cho kho kit.
// Luật: KHÔNG in/ghi key. Mọi thông điệp lỗi đi qua `redact()` của brain.mjs.
// Không có dependency ngoài; fetch tiêm được để test offline.

import { brainEnv, redact } from "../user-loop/brain.mjs";

export const DEFAULT_TIMEOUT_MS = 180_000;
export const DEFAULT_REASONING_EFFORT = "high";
// Lỗi tạm thời (429/503) được thử lại tối đa ngần này lần cho mỗi status.
export const MAX_TRANSIENT_RETRIES = 3;
// Không đọc được mốc reset trong thông điệp thì chờ ngần này.
export const DEFAULT_RETRY_WAIT_MS = 45_000;
// Cộng thêm vào mốc "reset after Ns" để không đâm đúng lúc cửa sổ vừa mở.
export const RESET_AFTER_SAFETY_MS = 2_000;

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Thời gian chờ trước khi thử lại một lỗi tạm thời.
 * Đọc `reset after 42s` trong thân lỗi rồi cộng 2s an toàn; không đọc được thì 45s.
 *
 * @param {string} raw thân phản hồi lỗi (đã là chuỗi)
 * @returns {number} mili giây
 */
export function parseResetAfterMs(raw) {
  const match = /reset after\s+(\d+(?:\.\d+)?)\s*s/i.exec(String(raw ?? ""));
  if (!match) return DEFAULT_RETRY_WAIT_MS;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds < 0) return DEFAULT_RETRY_WAIT_MS;
  return Math.round(seconds * 1000) + RESET_AFTER_SAFETY_MS;
}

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
 * không kèm trường đó (gateway cũ không nhận tham số này). Nếu gateway trả 429
 * hoặc 503 (hết tài khoản tạm thời / cổng quá tải) thì chờ rồi thử lại, tối đa
 * `MAX_TRANSIENT_RETRIES` lần cho mỗi status, mỗi lần chờ gấp đôi lần trước.
 * Các 4xx khác ném lỗi ngay.
 *
 * @param {string} prompt
 * @param {{
 *   fetchImpl?: Function,
 *   env?: Record<string,string>,
 *   timeoutMs?: number,
 *   sleepImpl?: (ms: number) => Promise<void>,
 *   maxTotalWaitMs?: number,
 * }} [opts] `sleepImpl` để test không phải chờ thật; `maxTotalWaitMs` để đổi trần
 *   tổng thời gian chờ (mặc định 2 × `timeoutMs`).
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

  const sleepImpl = typeof opts.sleepImpl === "function" ? opts.sleepImpl : defaultSleep;
  // Trần tổng thời gian chờ: mặc định 2 lần timeout của một lần gọi.
  const waitBudgetMs =
    Number.isFinite(opts.maxTotalWaitMs) && opts.maxTotalWaitMs > 0
      ? opts.maxTotalWaitMs
      : timeoutMs * 2;

  const transientRetries = new Map();
  let waitSpentMs = 0;
  // Sau khi 400 vì reasoning_effort, các lần sau bỏ hẳn trường đó.
  let dropReasoningEffort = false;
  let lastError = "";

  for (;;) {
    const body = dropReasoningEffort
      ? { ...baseBody }
      : { ...baseBody, reasoning_effort: DEFAULT_REASONING_EFFORT };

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

      // 400: gateway cũ không nhận reasoning_effort -> thử lại một lần không có trường đó.
      if (response.status === 400 && !dropReasoningEffort) {
        dropReasoningEffort = true;
        continue;
      }

      // 429/503: lỗi tạm thời, chờ rồi thử lại (tối đa 3 lần cho mỗi status).
      if (response.status === 429 || response.status === 503) {
        const used = transientRetries.get(response.status) ?? 0;
        if (used < MAX_TRANSIENT_RETRIES) {
          const waitMs = parseResetAfterMs(raw) * 2 ** used;
          if (waitSpentMs + waitMs > waitBudgetMs) {
            throw new Error(
              redact(
                `${lastError} (dừng: đã chờ ${waitSpentMs}ms, chờ thêm ${waitMs}ms sẽ vượt trần ${waitBudgetMs}ms)`,
              ),
            );
          }
          transientRetries.set(response.status, used + 1);
          waitSpentMs += waitMs;
          await sleepImpl(waitMs);
          continue;
        }
      }

      throw new Error(redact(lastError));
    }

    const text = extractCodexText(raw);
    if (!text.trim()) {
      throw new Error(redact(`codex trả về rỗng (HTTP ${response.status})`));
    }
    return text;
  }
}
