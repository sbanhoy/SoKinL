// route-llm.mjs — chọn kit cho POST /api/route bằng LLM (DeepSeek V4.1 Flash trên Command-Code).
//
// VÌ SAO: `routeRequest()` (router.mjs) chọn bằng từ khoá nên câu so sánh
// "CapCut, Premiere hay AI editor cho người mới?" dính chữ "AI" là ra `tech`.
// Người dùng gõ một câu rồi studio dựng luôn ⇒ chọn sai kit là hỏng cả video.
//
// Thiết kế:
//   1. `buildRoutePrompt()` dựng prompt hệ thống từ registry `kits.mjs` (41 kit, không bịa mô tả).
//   2. `parseRouteAnswer()` chỉ nhận JSON có `kit` nằm trong danh sách kit thật.
//   3. `routeWithLlm()` gọi LLM qua hàm `callLlm` được truyền vào (test giả lập được),
//      hết giờ/lỗi/câu trả lời sai → `null` để server rơi về đường từ khoá cũ.
//      Cache RAM 500 mục / 24 giờ theo (prompt chuẩn hoá, hasFiles).
//   4. `defaultRouteLlm()` dùng đúng cấu hình Cloud của app (`preflight.envFor()` —
//      khoá trong `.agents/state/cmdcode.env`) và đúng model `deepseek/deepseek-v4.1-flash`.
//      KHÔNG in/ghi khoá ở bất kỳ đâu.
import { KITS } from "./kits.mjs";
import { envFor } from "./preflight.mjs";

export const ROUTE_MODEL = process.env.SOKINL_ROUTE_MODEL || "deepseek/deepseek-v4.1-flash";
export const ROUTE_TIMEOUT_MS = 6000;
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const CACHE_MAX = 500;
const CMD_BASE_DEFAULT = "https://api.commandcode.ai/provider/v1";

/** Kit có cần người dùng đưa ảnh/clip/linh vật trước khi dựng không. */
export function kitNeedsAssets(kitId) {
  const kit = KITS[String(kitId || "")];
  const req = Array.isArray(kit?.requiredAssets) ? kit.requiredAssets : [];
  // requiredAssets của vài kit là một câu mô tả (vd science-paper cần bài báo thật), không phải ảnh.
  return req.some((a) => /^(photos|clip|mascot)\b/i.test(String(a)));
}

function catalogue(kits) {
  const lines = [];
  for (const kit of Object.values(kits || {})) {
    const needs = kitNeedsAssets(kit.id) ? "cần ảnh/clip" : "không cần ảnh";
    lines.push(`- ${kit.id} · ${kit.name} · ${kit.subtitle || ""} · ${needs} · ${kit.outputLength || "?"}`);
  }
  return lines.join("\n");
}

/**
 * Prompt hệ thống + câu người dùng cho LLM.
 * @returns {{system: string, user: string}}
 */
export function buildRoutePrompt(prompt, kits = KITS, { hasFiles = false } = {}) {
  const text = String(prompt || "").trim();
  const system = `Bạn là bộ chọn kiểu video của SoKinL Studio. Người dùng gõ MỘT câu mô tả video họ muốn,
bạn chọn ĐÚNG MỘT kit trong danh sách 41 kit dưới đây. Chọn sai kit là video dựng sai hoàn toàn.

NGUYÊN TẮC CHỌN
1. Chọn theo VIỆC người dùng muốn làm, không theo một từ lẻ ("AI", "app", "video", "review").
2. Câu so sánh / chọn giữa 2 thứ trở lên ("A hay B", "khác nhau ở đâu", "nên chọn cái nào") → option-compare,
   kể cả khi câu có nhắc công cụ AI, phần mềm hay tên sản phẩm.
3. Bán một món hàng / shop / sản phẩm → kit bán hàng đúng loại, DÙ CHƯA CÓ ẢNH:
   nông sản, đặc sản, đồ ăn khô, quà biếu → farm; shop nhiều món, bảng giá → product-promo;
   ra mắt đúng 1 sản phẩm mới (teaser 15 giây) → product-launch; mở hộp → unboxing;
   bung máy thiết bị → app-teardown; bất động sản → property (vị trí) hoặc review (review căn).
4. Việc học/giảng dạy: lỗi tiếng Anh, ngữ pháp → english-learning; luyện nghe → english-listening;
   công thức toán/định lý → math-formula (hoặc animated-lecture, whiteboard-draw); tóm tắt sách → book-summary;
   công thức nấu ăn → food-recipe; lộ trình học → learning-path; bài giảng dài có bảng vẽ → whiteboard-draw,
   animated-lecture; khoa học/ngách → niche-explainer, science-paper.
5. Đời sống và xã hội: tin tức → news-reel; sự kiện lịch sử, tư liệu ảnh → documentary (hoặc paper-collage,
   woodcut-film, news-reel); du lịch, điểm đến → travel-spot; tuyển dụng → hiring; kể chuyện cho bé → kids-story;
   gỡ tin đồn, "tin đồn hay sự thật" → myth-busting; giải thích cơ chế một vấn đề đời sống → life-problem;
   giải mã một hệ thống/quy trình → system-decode; quy trình thủ công thay bằng AI agent → explainer.
6. Hình ảnh và chuyển động: chữ chạy theo nhạc, câu nói truyền cảm hứng → kinetic-type (hoặc beat-motion);
   demo phần mềm, web-app, SaaS → saas-demo; website tự dựng → website-build-reel; giới thiệu bản thân,
   hồ sơ cá nhân, kiến trúc sư có website → profile-intro; linh vật thương hiệu → mascot-3d;
   meme người que → stickman-meme; bản đồ tư duy nhiều nhánh → big-canvas; video tự quay, footage → footage-bum;
   hype ra mắt, kho tài nguyên → comic; giải thích công nghệ/tin công nghệ → tech; ảnh + lời kể điện ảnh →
   cinematic-explain; cắt dán tư liệu → paper-collage.
7. Người dùng CHƯA có ảnh/clip vẫn chọn kit đúng việc (ví dụ bán mật ong vẫn là farm): studio sẽ nhắc bổ sung ảnh.
   Chỉ khi hai kit cùng đúng việc mới ưu tiên kit không cần ảnh.
8. "reason" viết tiếng Việt, tối đa 20 từ, nói vì sao chọn kit đó.
9. "alt" là id của MỘT kit KHÁC, không cần ảnh, gần việc nhất (dự phòng khi thiếu ảnh);
   nếu kit đã chọn không cần ảnh thì "alt" là chuỗi rỗng "".

DANH SÁCH 41 KIT (id · tên · dùng khi nào · ảnh · độ dài)
${catalogue(kits)}

ĐỊNH DẠNG TRẢ LỜI
Chỉ trả về DUY NHẤT một JSON object trên một dòng, không markdown, không giải thích ngoài JSON:
{"kit":"<id kit>","reason":"<≤ 20 từ tiếng Việt>","alt":"<id kit không cần ảnh hoặc rỗng>"}`;

  const user = `Câu người dùng: "${text}"
Người dùng ${hasFiles ? "ĐÃ" : "CHƯA"} đưa ảnh/clip.
Chọn 1 kit trong 41 kit và trả JSON đúng định dạng.`;
  return { system, user };
}

/** Lấy JSON đầu tiên trong câu trả lời; chỉ nhận khi `kit` thuộc `validIds`. */
export function parseRouteAnswer(text, validIds) {
  const raw = String(text || "");
  const valid = validIds instanceof Set ? validIds : new Set(validIds || []);
  const candidates = [];
  for (const m of raw.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) candidates.push(m[1]);
  for (const m of raw.matchAll(/\{[\s\S]*?\}/g)) candidates.push(m[0]);
  for (const candidate of candidates) {
    let obj;
    try {
      obj = JSON.parse(candidate);
    } catch {
      continue;
    }
    if (!obj || typeof obj !== "object") continue;
    const kit = String(obj.kit ?? "").trim();
    if (!valid.has(kit)) continue;
    const altRaw = String(obj.alt ?? "").trim();
    return {
      kit,
      reason: String(obj.reason ?? "").trim().slice(0, 240),
      alt: valid.has(altRaw) && altRaw !== kit ? altRaw : "",
    };
  }
  return null;
}

/* ------------------------------------------------------------------ LLM call */

/**
 * Cấu hình Cloud cho việc chọn kit: ưu tiên Command-Code (`CMD_API_KEY`, model DeepSeek V4.1 Flash),
 * thiếu thì dùng cấu hình Cloud mà `envFor()` của app đang dựng (fosta/gemini).
 * KHÔNG trả khoá ra ngoài module này.
 */
function cloudConfig() {
  let env = {};
  try {
    env = envFor({ id: "tech" });
  } catch {}
  const key = env.CMD_API_KEY || process.env.CMD_API_KEY || "";
  if (key) {
    const base = env.CMD_BASE_URL || process.env.CMD_BASE_URL || CMD_BASE_DEFAULT;
    return { base: String(base).replace(/\/+$/, ""), key, model: ROUTE_MODEL };
  }
  const altKey = env.CLOUD_LLM_API_KEY || process.env.CLOUD_LLM_API_KEY || "";
  const altBase = env.CLOUD_LLM_BASE_URL || process.env.CLOUD_LLM_BASE_URL || "";
  if (altKey && altBase) {
    return { base: String(altBase).replace(/\/+$/, ""), key: altKey, model: env.CLOUD_LLM_MODEL || ROUTE_MODEL };
  }
  return null;
}

export function routeLlmConfigured() {
  return Boolean(cloudConfig());
}

/**
 * Đường gọi mặc định. Dùng cùng base/model/định dạng với app (`preflight.envFor` +
 * `deepseek/deepseek-v4.1-flash`, OpenAI-compatible, JSON mode). Không throw:
 * lỗi mạng/hết giờ/HTTP lỗi → null để rơi về bộ từ khoá.
 */
export async function defaultRouteLlm(system, user, { timeoutMs = ROUTE_TIMEOUT_MS } = {}) {
  const cfg = cloudConfig();
  if (!cfg) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${cfg.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.2,
        max_tokens: 1600,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const out = data?.choices?.[0]?.message?.content;
    const flat = Array.isArray(out) ? out.map((p) => p?.text || "").join("\n") : String(out || "");
    return flat.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* --------------------------------------------------------------------- cache */

const cache = new Map(); // key → { at, value }

function cacheKey(prompt, hasFiles) {
  return `${hasFiles ? 1 : 0}|${String(prompt).toLowerCase().replace(/\s+/g, " ").trim()}`;
}

export function clearRouteCache() {
  cache.clear();
}

export function routeCacheSize() {
  return cache.size;
}

function cacheGet(key, now) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (now - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  // Dùng lại thì đẩy lên cuối để LRU đúng nghĩa.
  cache.delete(key);
  cache.set(key, hit);
  return hit.value;
}

function cacheSet(key, value, now) {
  cache.delete(key);
  cache.set(key, { at: now, value });
  while (cache.size > CACHE_MAX) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

function withTimeout(promise, ms) {
  let timer;
  const guard = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([Promise.resolve(promise).catch(() => null), guard]).finally(() => clearTimeout(timer));
}

/* --------------------------------------------------------------- public API */

/**
 * Hỏi LLM nên dùng kit nào.
 * @param {string} prompt
 * @param {{hasFiles?: boolean, callLlm?: Function, timeoutMs?: number}} opts
 * @returns {Promise<{kit: string, reason: string, alt: string}|null>} null = để server dùng bộ từ khoá
 */
export async function routeWithLlm(prompt, opts = {}) {
  const text = String(prompt ?? "").trim();
  if (!text) return null;
  const hasFiles = !!opts.hasFiles;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Number(opts.timeoutMs) : ROUTE_TIMEOUT_MS;
  const now = typeof opts.now === "number" ? opts.now : Date.now();
  const key = cacheKey(text, hasFiles);
  const cached = cacheGet(key, now);
  if (cached) return cached;

  const callLlm = typeof opts.callLlm === "function" ? opts.callLlm : defaultRouteLlm;
  const validIds = Object.keys(KITS);
  const { system, user } = buildRoutePrompt(text, KITS, { hasFiles });
  let answer = null;
  try {
    answer = await withTimeout(Promise.resolve(callLlm(system, user, { timeoutMs })), timeoutMs);
  } catch {
    answer = null;
  }
  const parsed = answer ? parseRouteAnswer(answer, validIds) : null;
  if (!parsed) return null;
  cacheSet(key, parsed, now);
  return parsed;
}
