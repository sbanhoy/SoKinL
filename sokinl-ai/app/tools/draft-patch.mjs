// draft-patch.mjs — VIẾT LẠI KHOANH VÙNG sau khi duyệt nội dung chặn: chỉ sửa đúng cảnh/câu bị bắt, giữ nguyên phần còn lại.
// Khung do Claude viết 15/11/2026 (anh Long duyệt "Làm luôn"); DSH điền thân hàm. Bộ kiểm: tools/studio-ci/checks/check-draft-patch.mjs
//
// Vì sao: đề "pin chai" dựng thật 3 lần 15/11 — mỗi lần duyệt chặn, studio cho simple-draft viết LẠI TOÀN BỘ kịch bản,
// bản mới sửa chỗ bị bắt nhưng sinh khẳng định MỚI không nguồn ("sạc nhanh chỉ nóng lúc đầu", "mọi máy", "mỏng, nhẹ"…)
// → lại bị chặn. Cách mới: giữ bản LLM trước (data/draft-parsed.json), gửi LLM đúng các lỗi + cảnh bị trích, nhận về
// CHỈ các cảnh đã sửa, ghép vào bản cũ, rồi chạy tiếp hậu xử lý như thường.

// Trường được phép sửa trong một cảnh. Mọi trường khác (id, motion_preset, sfx_cue…) giữ nguyên dù LLM trả về.
export const PATCH_FIELDS = ["voiceover", "on_screen_text", "board"];
// Câu mở đầu system prompt (bộ kiểm và chat giả nhận diện lượt sửa khoanh vùng bằng cụm này).
export const PATCH_MARKER = "Bạn SỬA KHOANH VÙNG kịch bản đã có";

/**
 * Đọc JSON lỏng từ chữ LLM: bỏ khối ```json … ``` nếu có; thử JSON.parse cả chuỗi (đã trim);
 * hỏng thì lấy đoạn từ dấu "{" ĐẦU TIÊN tới dấu "}" CUỐI CÙNG rồi JSON.parse; vẫn hỏng hoặc không phải object → null.
 */
export function parseJsonLoose(raw) {
  if (typeof raw !== "string") return null;
  const asObject = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null);
  let text = raw.trim();
  const fence = text.match(/```[a-zA-Z]*\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  try {
    const direct = asObject(JSON.parse(text));
    if (direct) return direct;
  } catch {
    // thử lại bằng cách cắt đoạn {...} bên dưới
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return asObject(JSON.parse(text.slice(start, end + 1)));
  } catch {
    return null;
  }
}

/**
 * Id các cảnh có chứa câu bị bộ duyệt TRÍCH trong feedback: string[] theo thứ tự cảnh, không trùng.
 *  - Câu trích = mọi đoạn trong "…", '…', “…” dài ≥ 6 ký tự; mỗi đoạn lại tách theo " / " (bộ duyệt hay ghi "A / B").
 *  - norm(s) = lowercase NFC, bỏ ký tự U+2060, thay ,.;:!?()"'“”‘’ bằng " ", gộp khoảng trắng, trim.
 *  - Chữ của cảnh = norm(voiceover + " " + on_screen_text + " " + mọi chuỗi nằm trong board (đi đệ quy, nối " ")).
 *  - Cảnh bị trích khi có câu trích q (đã norm, dài ≥ 6) mà: chữ cảnh chứa q; hoặc (q dài > 24 và chữ cảnh chứa 24 ký tự đầu của q);
 *    hoặc q có ≥ 4 từ và ≥ 70% số từ KHÁC NHAU của q nằm trong tập từ của chữ cảnh (bộ duyệt hay trích lệch vài chữ:
 *    "Mỗi lần như vậy, một ít ion…" cho câu "Mỗi lần sạc, một ít ion…").
 * scenes: mảng cảnh { id, voiceover, on_screen_text, board }; feedback: chuỗi lỗi của bộ duyệt.
 */
export function flaggedSceneIds(scenes, feedback) {
  const norm = (s) =>
    String(s ?? "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/\u2060/g, "")
      .replace(/[,.;:!?()"'“”‘’]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const collect = (v, out) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) for (const item of v) collect(item, out);
    else if (v && typeof v === "object") for (const val of Object.values(v)) collect(val, out);
    return out;
  };
  const sceneText = (sc) => {
    if (!sc || typeof sc !== "object") return "";
    return norm([sc.voiceover ?? "", sc.on_screen_text ?? "", ...collect(sc.board, [])].join(" "));
  };

  const quotes = [];
  const re = /"([^"]{6,})"|'([^']{6,})'|“([^”]{6,})”/g;
  for (const m of String(feedback ?? "").matchAll(re)) {
    const raw = m[1] ?? m[2] ?? m[3] ?? "";
    for (const part of raw.split(" / ")) {
      const q = norm(part);
      if (q.length >= 6) quotes.push(q);
    }
  }
  if (quotes.length === 0) return [];

  const hits = (text) => {
    const set = new Set(text.split(" "));
    return quotes.some((q) => {
      if (text.includes(q)) return true;
      if (q.length > 24 && text.includes(q.slice(0, 24))) return true;
      const qs = [...new Set(q.split(" "))];
      return qs.length >= 4 && qs.filter((w) => set.has(w)).length >= 0.7 * qs.length;
    });
  };

  const ids = [];
  for (const sc of Array.isArray(scenes) ? scenes : []) {
    if (!sc || typeof sc !== "object") continue;
    if (!hits(sceneText(sc))) continue;
    const id = String(sc.id);
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

/**
 * Ghép bản sửa vào bản cũ: { parsed, changed }.
 *  - parsed = bản sao sâu của prev (structuredClone), KHÔNG sửa prev.
 *  - Với mỗi p trong patches (mảng; bỏ phần tử không phải object): tìm cảnh trong parsed.scenes có String(id) === String(p.id);
 *    không thấy → bỏ; allowedIds khác rỗng mà không chứa String(p.id) → bỏ (chống LLM viết lại cảnh không bị bắt).
 *  - Chỉ chép các trường trong PATCH_FIELDS: voiceover/on_screen_text phải là chuỗi khác rỗng (sau trim); board phải là object/mảng.
 *    Giá trị khác cũ (so JSON.stringify) mới tính là đổi.
 *  - changed = id các cảnh thật sự đổi (không trùng, theo thứ tự gặp).
 */
export function mergePatch(prev, patches, allowedIds = []) {
  const parsed = structuredClone(prev);
  const changed = [];
  if (!parsed || !Array.isArray(parsed.scenes)) return { parsed, changed };
  const allow = Array.isArray(allowedIds) ? allowedIds.map(String) : [];
  for (const p of Array.isArray(patches) ? patches : []) {
    if (!p || typeof p !== "object" || Array.isArray(p)) continue;
    const id = String(p.id);
    if (allow.length && !allow.includes(id)) continue;
    const scene = parsed.scenes.find((s) => s && typeof s === "object" && String(s.id) === id);
    if (!scene) continue;
    let touched = false;
    for (const f of PATCH_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(p, f)) continue;
      const v = p[f];
      let next;
      if (f === "board") {
        if (!v || typeof v !== "object") continue;
        next = structuredClone(v);
      } else {
        if (typeof v !== "string" || v.trim() === "") continue;
        next = v.trim();
      }
      if (JSON.stringify(scene[f]) === JSON.stringify(next)) continue;
      scene[f] = next;
      touched = true;
    }
    if (touched && !changed.includes(id)) changed.push(id);
  }
  return { parsed, changed };
}

/**
 * Messages cho lượt sửa khoanh vùng: [{ role: "system", content }, { role: "user", content }].
 *  system: bắt đầu ĐÚNG bằng PATCH_MARKER, rồi các luật (mỗi luật 1 dòng, bắt đầu "- "):
 *    - Chỉ sửa câu/chữ bị bộ duyệt bắt; mọi câu khác GIỮ NGUYÊN từng chữ.
 *    - Cách sửa: bỏ chi tiết không có nguồn, hoặc nói lại đúng chữ của sự thật nguồn (giữ từ giới hạn như "khoảng", "có thể", "như").
 *    - Không thêm chi tiết, con số, so sánh hay khẳng định mới.
 *    - Giữ độ dài câu gần như cũ (chênh ≤ 3 từ) để không lệch nhịp đọc.
 *    - Trả về CHỈ JSON {"scenes":[{"id":"…","voiceover":"…","on_screen_text":"…","board":{…}}]}, chỉ gồm cảnh có sửa và chỉ các trường có sửa.
 *  user (theo thứ tự): factsBlock (nếu có); "LỖI BỘ DUYỆT BẮT:\n" + feedback; nếu flagged khác rỗng thì
 *    "CẢNH CẦN SỬA: " + flagged.join(", ") + " (chỉ sửa các cảnh này)"; "KỊCH BẢN HIỆN TẠI (JSON):\n" +
 *    JSON.stringify(prev.scenes.map(s => ({ id: s.id, voiceover: s.voiceover, on_screen_text: s.on_screen_text, board: s.board })), null, 1).
 */
export function buildPatchMessages({ prev, feedback = "", factsBlock = "", flagged = [] } = {}) {
  const rules = [
    "Chỉ sửa câu/chữ bị bộ duyệt bắt; mọi câu khác GIỮ NGUYÊN từng chữ.",
    'Cách sửa: bỏ chi tiết không có nguồn, hoặc nói lại đúng chữ của sự thật nguồn (giữ từ giới hạn như "khoảng", "có thể", "như").',
    "Không thêm chi tiết, con số, so sánh hay khẳng định mới.",
    "Giữ độ dài câu gần như cũ (chênh ≤ 3 từ) để không lệch nhịp đọc.",
    'Trả về CHỈ JSON {"scenes":[{"id":"…","voiceover":"…","on_screen_text":"…","board":{…}}]}, chỉ gồm cảnh có sửa và chỉ các trường có sửa.',
  ];
  const system = [PATCH_MARKER + ".", ...rules.map((r) => "- " + r)].join("\n");

  const scenes = Array.isArray(prev?.scenes) ? prev.scenes : [];
  const ids = Array.isArray(flagged) ? flagged : [];
  const parts = [];
  if (factsBlock) parts.push(String(factsBlock));
  if (feedback) parts.push("LỖI BỘ DUYỆT BẮT:\n" + String(feedback));
  if (ids.length) parts.push("CẢNH CẦN SỬA: " + ids.join(", ") + " (chỉ sửa các cảnh này)");
  parts.push(
    "KỊCH BẢN HIỆN TẠI (JSON):\n" +
      JSON.stringify(
        scenes.map((s) => ({
          id: s?.id,
          voiceover: s?.voiceover,
          on_screen_text: s?.on_screen_text,
          board: s?.board,
        })),
        null,
        1
      )
  );

  return [
    { role: "system", content: system },
    { role: "user", content: parts.filter(Boolean).join("\n\n") },
  ];
}

/**
 * Một lượt sửa khoanh vùng: { parsed, changed } hoặc null (để simple-draft rơi về viết lại toàn bộ).
 *  ids = flaggedSceneIds(prev.scenes, feedback); messages = buildPatchMessages({ prev, feedback, factsBlock, flagged: ids });
 *  raw = await generate(messages) (ném lỗi → null); data = parseJsonLoose(raw); data?.scenes không phải mảng → null;
 *  kết quả = mergePatch(prev, data.scenes, ids); changed rỗng → null; ngược lại trả kết quả.
 *  prev không có mảng scenes ≥ 1 cảnh → null (không gọi generate).
 *  THÊM 15/11 (lỗi máy soát còn sót ở cảnh bộ duyệt không trích):
 *  - extraFeedback: chuỗi lỗi máy soát (vd "MÁY SOÁT THÊM (sửa luôn):\ncảnh s4: …"); alsoFlag: id cảnh máy soát bắt.
 *  - ids (cảnh được sửa) = flaggedSceneIds(prev.scenes, feedback) nối thêm các id trong alsoFlag chưa có (giữ thứ tự: bộ duyệt trước);
 *    NHƯNG nếu flaggedSceneIds rỗng mà feedback (trim) khác rỗng → ids = [] (lỗi bộ duyệt không định vị được → cho sửa mọi cảnh);
 *    flaggedSceneIds rỗng và feedback rỗng → ids = alsoFlag.
 *  - messages = buildPatchMessages({ prev, feedback: [feedback, extraFeedback] bỏ phần rỗng nối "\n", factsBlock, flagged: ids }).
 */
export async function patchDraft({ prev, feedback = "", extraFeedback = "", factsBlock = "", generate, alsoFlag = [] } = {}) {
  const scenes = Array.isArray(prev?.scenes) ? prev.scenes : [];
  if (scenes.length < 1) return null;
  const flagged = flaggedSceneIds(scenes, feedback);
  const extras = (Array.isArray(alsoFlag) ? alsoFlag : []).map(String);
  let ids;
  if (flagged.length === 0 && String(feedback ?? "").trim() !== "") ids = [];
  else {
    ids = [...flagged];
    for (const id of extras) if (!ids.includes(id)) ids.push(id);
  }
  const joined = [feedback, extraFeedback]
    .filter((s) => String(s ?? "").trim() !== "")
    .join("\n");
  const messages = buildPatchMessages({ prev, feedback: joined, factsBlock, flagged: ids });
  let raw;
  try {
    raw = await generate(messages);
  } catch {
    return null;
  }
  const data = parseJsonLoose(raw);
  if (!data || !Array.isArray(data.scenes)) return null;
  const result = mergePatch(prev, data.scenes, ids);
  if (!result || !Array.isArray(result.changed) || result.changed.length === 0) return null;
  return result;
}
