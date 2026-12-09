// submit-dedupe.mjs — chặn nộp trùng ở MÁY CHỦ cho POST /api/quickstart.
// Nút trên trang chỉ khoá được tab đang bấm; 2 tab / bấm lại sau lỗi vẫn tới đây.
// Nguyên tắc: chỉ chặn khi CÙNG clientId + CÙNG câu (sau chuẩn hoá) + CÙNG kit/style + KHÔNG có file.
// Không giữ nguyên văn câu trong key: chỉ trả sha256 nên log/response không lộ nội dung người dùng.
import { createHash } from "node:crypto";

/** NFC → trim → gộp mọi khoảng trắng thành 1 dấu cách → chữ thường. */
export function normalizePrompt(s) {
  return String(s ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/**
 * Tách tiền tố lịch trình ("Ngày N: Chủ đề: ...") khỏi prompt/tiêu đề.
 */
export function stripSchedulePrefix(raw) {
  const norm = String(raw ?? "").trim();
  const dayMatch = norm.match(/^Ngày\s*(\d+)\s*:/i);
  const dayIndex = dayMatch ? Number.parseInt(dayMatch[1], 10) : null;
  let prompt = norm;
  while (true) {
    const next = prompt.replace(/^(?:Ngày\s*\d+\s*:\s*|Chủ\s*đề\s*:\s*)+/i, "").trim();
    if (next === prompt) break;
    prompt = next;
  }
  return { dayIndex, prompt };
}

/**
 * Khoá chống nộp trùng. Trả null (không chặn) khi thiếu clientId, khi có file,
 * hoặc khi câu rỗng sau chuẩn hoá. Ngược lại trả sha256 của `clientId|kit|style|câu`.
 */
export function dedupeKey({ clientId, prompt, kit = "", style = "", hasFiles = false } = {}) {
  const client = String(clientId ?? "").trim();
  if (!client) return null;
  if (hasFiles) return null;
  const text = normalizePrompt(prompt);
  if (!text) return null;
  return createHash("sha256").update([client, String(kit ?? ""), String(style ?? ""), text].join("|")).digest("hex");
}

/**
 * Sổ nhớ có hạn: get(key) / remember(key, value) / size().
 * - Hết hạn sau ttlMs (mặc định 120 s) tính từ lúc remember.
 * - Vượt max (mặc định 500) thì bỏ mục cũ nhất.
 */
export function createSubmitDedupe({ ttlMs = 120000, max = 500, now = () => Date.now() } = {}) {
  const map = new Map(); // key -> { at, value }

  const dropExpired = (ts) => {
    for (const [k, entry] of map) {
      if (ts - entry.at >= ttlMs) map.delete(k);
    }
  };

  return {
    get(key) {
      const entry = map.get(key);
      if (!entry) return undefined;
      if (now() - entry.at >= ttlMs) {
        map.delete(key);
        return undefined;
      }
      return entry.value;
    },
    remember(key, value) {
      const ts = now();
      dropExpired(ts);
      map.delete(key); // đưa mục vừa nhớ xuống cuối hàng đợi (mới nhất)
      map.set(key, { at: ts, value });
      while (map.size > max) {
        const oldest = map.keys().next().value;
        map.delete(oldest);
      }
    },
    size() {
      return map.size;
    },
  };
}
