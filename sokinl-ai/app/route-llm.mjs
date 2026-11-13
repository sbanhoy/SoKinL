// route-llm.mjs — chọn kit cho POST /api/route bằng LLM (DeepSeek V4.1 Flash trên Command-Code).
//
// VÌ SAO: `routeRequest()` (router.mjs) chọn bằng từ khoá nên câu so sánh
// "CapCut, Premiere hay AI editor cho người mới?" dính chữ "AI" là ra `tech`.
// Người dùng gõ một câu rồi studio dựng luôn ⇒ chọn sai kit là hỏng cả video.
//
// Thiết kế:
//   1. `buildRoutePrompt()` dựng prompt hệ thống từ registry `kits.mjs` (bỏ khu thử nghiệm, không bịa mô tả).
//   2. `parseRouteAnswer()` chỉ nhận JSON có `kit` nằm trong danh sách kit thật,
//      trừ kit khu "Thử nghiệm" (`ROUTE_EXCLUDE`).
//   3. `routeWithLlm()` gọi LLM qua hàm `callLlm` được truyền vào (test giả lập được),
//      hết giờ/lỗi/câu trả lời sai → `null` để server rơi về đường từ khoá cũ.
//      Cache RAM 500 mục / 24 giờ theo (prompt chuẩn hoá, hasFiles).
//   4. `defaultRouteLlm()` dùng đúng cấu hình Cloud của app (`preflight.envFor()` —
//      khoá trong `.agents/state/cmdcode.env`) và đúng model `deepseek/deepseek-v4.1-flash`.
//      KHÔNG in/ghi khoá ở bất kỳ đâu.
import { KITS } from "./kits.mjs";
import { envFor } from "./preflight.mjs";

export const ROUTE_MODEL = process.env.SOKINL_ROUTE_MODEL || "deepseek/deepseek-v4.1-flash";
// [c14-route-fix] 6000 ms quá ngắn cho model có phần suy nghĩ: đo thật ca "làm video về hesman"
// mất 4,3–9,0 giây (reasoning 1055–2704 ký tự), nên máy chủ cắt giữa lúc nghĩ → null → bộ từ khoá
// chọn `tech`. Nới mặc định 20 giây; server đặt số khác qua SOKINL_ROUTE_LLM_TIMEOUT_MS.
export const ROUTE_TIMEOUT_MS = 20000;
// Khớp khu "Thử nghiệm" ở `web/kit-groups.js`: footage-bum cần clip tự quay,
// stickman-meme meme 1:1 8 giây chưa đạt G3. Bộ chọn tự động không được đưa ra
// (prompt), không được nhận (kit/alt) hai kit này.
export const ROUTE_EXCLUDE = new Set(["footage-bum", "stickman-meme"]);
// Sàn cứng 6000: dưới mức đó `reasoning_content` ăn hết `max_tokens`, `content` rỗng
// (finish_reason "length"). Mặc định 8000 cho câu mơ hồ nghĩ lâu; đổi bằng SOKINL_ROUTE_MAX_TOKENS.
export const ROUTE_MAX_TOKENS = Math.max(6000, Number(process.env.SOKINL_ROUTE_MAX_TOKENS) || 8000);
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

/** Id kit mà bộ chọn tự động được phép đưa ra/nhận: bỏ khu "Thử nghiệm". */
export function routableKitIds(kits = KITS) {
  return Object.keys(kits || {}).filter((id) => !ROUTE_EXCLUDE.has(id));
}

function catalogue(kits) {
  const lines = [];
  for (const id of routableKitIds(kits)) {
    const kit = kits[id] || {};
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
  const choices = routableKitIds(kits);
  const count = choices.length;
  const system = `Bạn là bộ chọn kiểu video của SoKinL Studio. Người dùng gõ MỘT câu mô tả video họ muốn,
bạn chọn ĐÚNG MỘT kit trong danh sách ${count} kit dưới đây. Chọn sai kit là video dựng sai hoàn toàn.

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
   bản đồ tư duy nhiều nhánh → big-canvas;
   hype ra mắt, kho tài nguyên → comic; giải thích công nghệ/tin công nghệ → tech; ảnh + lời kể điện ảnh →
   cinematic-explain; cắt dán tư liệu → paper-collage.
7. Người dùng CHƯA có ảnh/clip vẫn chọn kit đúng việc (ví dụ bán mật ong vẫn là farm): studio sẽ nhắc bổ sung ảnh.
   Chỉ khi hai kit cùng đúng việc mới ưu tiên kit không cần ảnh.
8. "reason" viết tiếng Việt, tối đa 20 từ, nói vì sao chọn kit đó.
9. "alt" là id của MỘT kit KHÁC, không cần ảnh, gần việc nhất (dự phòng khi thiếu ảnh);
   nếu kit đã chọn không cần ảnh thì "alt" là chuỗi rỗng "".
10. Câu mơ hồ / chủ thể lạ: KHÔNG biết chủ thể là gì thì TUYỆT ĐỐI không mặc định "tech".
   Tên truyện, nhân vật truyện tranh/phim, kỷ niệm, con người, quê hương, vật nuôi → nhóm KỂ CHUYỆN:
   kids-story, comic, animated-lecture, paper-collage, woodcut-film, documentary, cinematic-explain,
   travel-spot. Chỉ chọn tech khi chủ đề đúng là công nghệ / phần mềm / thiết bị / AI.
   Ví dụ: "làm video về Doraemon" (nhân vật truyện tranh) → comic, KHÔNG phải tech;
   "video về làng tôi" → travel-spot hoặc documentary; "kể chuyện bà tôi thời bao cấp" → documentary;
   "con chó nhà tôi" → comic hoặc kids-story.
11. "confidence": "high" khi câu nói rõ việc và kit chắc chắn; "low" khi câu mơ hồ, thiếu chủ thể/định dạng.

DANH SÁCH ${count} KIT (id · tên · dùng khi nào · ảnh · độ dài)
${catalogue(kits)}

ĐỊNH DẠNG TRẢ LỜI
Chỉ trả về DUY NHẤT một JSON object trên một dòng, không markdown, không giải thích ngoài JSON:
{"kit":"<id kit>","reason":"<≤ 20 từ tiếng Việt>","alt":"<id kit không cần ảnh hoặc rỗng>","confidence":"high"|"low"}`;

  const user = `Câu người dùng: "${text}"
Người dùng ${hasFiles ? "ĐÃ" : "CHƯA"} đưa ảnh/clip.
Chọn 1 kit trong ${count} kit và trả JSON đúng định dạng.`;
  return { system, user };
}

/** Lấy JSON đầu tiên trong câu trả lời; chỉ nhận khi `kit` thuộc `validIds` và không ở khu thử nghiệm. */
export function parseRouteAnswer(text, validIds) {
  const raw = String(text || "");
  const valid = validIds instanceof Set ? validIds : new Set(validIds || []);
  // Kit khu "Thử nghiệm" coi như kit lạ: không nhận ở `kit` lẫn `alt`.
  const allowed = (id) => valid.has(id) && !ROUTE_EXCLUDE.has(id);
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
    if (!allowed(kit)) continue;
    const altRaw = String(obj.alt ?? "").trim();
    // Thiếu/sai "confidence" thì coi là "low": không nhận mức chắc chắn khi model không khai.
    const confidence = String(obj.confidence ?? "").trim().toLowerCase() === "high" ? "high" : "low";
    return {
      kit,
      reason: String(obj.reason ?? "").trim().slice(0, 240),
      alt: allowed(altRaw) && altRaw !== kit ? altRaw : "",
      confidence,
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
 * Một lần gọi model. Trả `{text, retryable}`: `retryable=false` là lỗi cấu hình/quyền (401, 403, 400…),
 * thử lại chỉ tốn thời gian; `true` là lỗi tạm (mạng, quá giờ, 429, >= 500, content rỗng).
 */
async function callRouteModel(cfg, system, user, timeoutMs, maxTokens) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Math.max(1, timeoutMs));
  try {
    const res = await fetch(`${cfg.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.2,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) {
      // 429 và >= 500 là lỗi tạm; 4xx khác (401, 403, 400) là sai khoá/quyền/tham số: dừng ngay.
      return { text: "", retryable: res.status === 429 || res.status >= 500, status: res.status };
    }
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {}
    const out = data?.choices?.[0]?.message?.content;
    const flat = Array.isArray(out) ? out.map((p) => p?.text || "").join("\n") : String(out || "");
    const text = flat.trim();
    // Content rỗng = phần suy nghĩ ăn hết max_tokens (finish_reason "length"): thử lại là đáng.
    return { text, retryable: !text, status: res.status };
  } catch (err) {
    return { text: "", retryable: true, status: 0, error: err?.name === "AbortError" ? "timeout" : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Đường gọi mặc định. Dùng cùng base/model/định dạng với app (`preflight.envFor` +
 * `deepseek/deepseek-v4.1-flash`, OpenAI-compatible, JSON mode). Không throw:
 * lỗi mạng/hết giờ/HTTP lỗi → null để rơi về bộ từ khoá.
 * Thử lại 1 lần (tối đa 2 lần gọi) khi content rỗng / lỗi mạng / 429 / >= 500, nhưng tổng thời gian
 * không vượt `timeoutMs` — mỗi lần chỉ được dùng phần thời gian còn lại.
 */
export async function defaultRouteLlm(system, user, { timeoutMs = ROUTE_TIMEOUT_MS, maxTokens = ROUTE_MAX_TOKENS } = {}) {
  const cfg = cloudConfig();
  if (!cfg) return null;
  const budget = Number.isFinite(Number(timeoutMs)) ? Math.max(1000, Number(timeoutMs)) : ROUTE_TIMEOUT_MS;
  const deadline = Date.now() + budget;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const left = deadline - Date.now();
    if (left < 1500) break;
    const out = await callRouteModel(cfg, system, user, left, maxTokens);
    if (out.text) return out.text;
    if (!out.retryable) return null;
  }
  return null;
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
 * @returns {Promise<{kit: string, reason: string, alt: string, confidence: "high"|"low"}|null>}
 *   null = để server dùng bộ từ khoá (hết giờ / lỗi mạng / JSON sai / kit lạ).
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
  const validIds = routableKitIds(KITS);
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
