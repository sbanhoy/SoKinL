// board-fill.mjs — "điền lại bảng hình": lấy bố cục mẫu của kit, LLM điền lại toàn bộ chữ theo đề, máy kiểm rồi ghi project.
// Khung do Claude viết 24/11/2026; DSH điền thân hàm. Mô tả kit: board-specs.mjs (KHÔNG sửa).
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOARD_SPECS, FILL_KITS } from "./board-specs.mjs";
import { hedgeProblems, overclaimProblems, textUnits, unsourcedNumbers } from "./hedge.mjs";
import { sellerFacts, buildSellerFactsBlock, buildCommonKnowledgeBlock } from "./sell-facts.mjs";
import { normalizeSpokenNumbers } from "./spoken-vietnamese.mjs";
import { factsMarkdown } from "./research.mjs";

export { FILL_KITS };
const WORKSPACE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// Khoá chữ người xem thấy. Chỉ các khoá này mới thành ô.
export const DISPLAY_KEYS = new Set(["kicker", "title", "badge", "note", "text", "label", "sub", "claim", "source", "value", "unit", "cta", "highlight", "points", "sectionLabel", "headline"]);
// Không đi vào / không lấy: bố cục, mốc giờ, định danh.
export const SKIP_KEYS = new Set(["id", "type", "layout", "kind", "n", "scene", "stamp", "when", "labelWhen", "dur", "draws", "pan", "credit", "photo"]);

/** clone(x) = JSON.parse(JSON.stringify(x)). */
export function clone(x) {
  if (x === undefined) return undefined;
  return JSON.parse(JSON.stringify(x));
}

/** words(s): số từ (tách theo khoảng trắng, bỏ rỗng). */
export function words(s) {
  if (typeof s !== "string") return 0;
  const t = s.trim();
  return t === "" ? 0 : t.split(/\s+/).length;
}

/**
 * Chuẩn hoá để so trùng: NFC, chữ thường, bỏ mọi ký tự không phải \p{L}\p{N} → 1 khoảng trắng, trim.
 */
export function normText(s) {
  return String(s == null ? "" : s)
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Danh sách Ô CẦN ĐIỀN của một kit, theo thứ tự xuất hiện. Không sửa đầu vào.
 * slot = { id, where: "board"|"script", path: (string|number)[], scene, key, kind: "voice"|"display", sample,
 *          maxChars?: number (display), maxWords?: number (voice), optional: boolean, okSame: boolean }
 *
 * 1) board: nếu storyboard.meta.headline là chuỗi → slot { id:"meta.headline", path:["meta","headline"], scene:"meta", key:"headline" }.
 * 2) board: nếu storyboard.stations là mảng → với mỗi phần tử i, mỗi khoá (theo thứ tự trong object) thuộc DISPLAY_KEYS và là chuỗi
 *    → id `stations.${i}.${key}`, path ["stations", i, key], scene "stations".
 * 3) board: với mỗi cảnh sc của storyboard.scenes (chỉ số s): đi đệ quy từ path ["scenes", s], id bắt đầu bằng sc.id:
 *      - khoá thuộc SKIP_KEYS → bỏ (không đi vào).
 *      - giá trị chuỗi: lấy khi khoá thuộc DISPLAY_KEYS. RIÊNG `rumor.label` KHÔNG lấy (nhãn cố định của kit).
 *      - mảng chuỗi dưới khoá thuộc DISPLAY_KEYS (points): mỗi phần tử j là 1 slot id `${sc.id}.points.${j}`, key "points".
 *      - mảng object (draw): phần tử j đi vào với id `${sc.id}.draw.${j}`…; object con (evidence, rumor): id `${sc.id}.evidence.value`…
 *      - số/boolean → bỏ. Chuỗi rỗng → bỏ.
 *    scene của slot = sc.id; key = khoá cuối không phải số.
 * 4) script: sau các ô board, với mỗi cảnh của script.scenes, mỗi câu lines[j].text → id `${sc.id}.voice.${j}`, where "script",
 *    path ["scenes", s, "lines", j, "text"], kind "voice", key "voice".
 * Thứ tự kết quả: meta, stations, rồi từng cảnh storyboard: ô display của cảnh đó, NGAY SAU là các ô voice của cảnh cùng id trong script.
 *
 * Bỏ khỏi kết quả: slot khớp một regex của spec.static (trên id).
 * optional = có regex spec.optional khớp id; okSame = có regex spec.okSame khớp id.
 * maxChars (display): maxKey = độ dài sample lớn nhất trong các ô display CÙNG key (kể cả ô static) của kit;
 *    riêng draw (path chứa "draw"): nhãn trong ô (key label) max(8, sample.length + 2), chữ rời (key text) max(7, sample.length + 1); ô khác: min(maxKey, ceil(sample.length * 1.6) + 6). Không dưới 8.
 * maxWords (voice): words(sample) + 3, không dưới 6.
 */
export function slotsOf(spec, storyboard, script) {
  const sp = spec || {};
  const sb = storyboard && typeof storyboard === "object" ? storyboard : {};
  const scr = script && typeof script === "object" ? script : {};
  const staticRes = Array.isArray(sp.static) ? sp.static : [];
  const optionalRes = Array.isArray(sp.optional) ? sp.optional : [];
  const okSameRes = Array.isArray(sp.okSame) ? sp.okSame : [];
  const flags = (id) => ({
    optional: optionalRes.some((re) => re.test(id)),
    okSame: okSameRes.some((re) => re.test(id)),
  });
  const allDisplay = [];
  const mkDisplay = (id, p, scene, key, sample) => {
    const slot = { id, where: "board", path: p, scene, key, kind: "display", sample, ...flags(id) };
    allDisplay.push(slot);
    return slot;
  };

  const metaSlots = [];
  const stationSlots = [];
  const sceneGroups = [];

  // 1) meta.headline
  if (sb.meta && typeof sb.meta === "object" && !Array.isArray(sb.meta) && typeof sb.meta.headline === "string") {
    metaSlots.push(mkDisplay("meta.headline", ["meta", "headline"], "meta", "headline", sb.meta.headline));
  }

  // 2) stations
  if (Array.isArray(sb.stations)) {
    sb.stations.forEach((st, i) => {
      if (!st || typeof st !== "object" || Array.isArray(st)) return;
      for (const key of Object.keys(st)) {
        if (!DISPLAY_KEYS.has(key)) continue;
        const v = st[key];
        if (typeof v !== "string" || v === "") continue;
        stationSlots.push(mkDisplay(`stations.${i}.${key}`, ["stations", i, key], "stations", key, v));
      }
    });
  }

  // 2b) spec.paths: ô ghi rõ đường dẫn (kit chỉ nhạc có chữ nằm ngoài DISPLAY_KEYS: word, lines, cues[].text…). Luợt 3 đổi mẫu 21/12.
  const pathSlots = [];
  if (Array.isArray(sp.paths)) {
    const at = (root, p) => p.reduce((c, k) => (c == null || typeof c !== "object" ? undefined : c[k]), root);
    for (const ps of sp.paths) {
      if (!ps || !Array.isArray(ps.path) || typeof ps.id !== "string") continue;
      const v = at(sb, ps.path);
      if (typeof v !== "string" && typeof v !== "number") continue;
      const sl = mkDisplay(ps.id, ps.path, ps.scene || ps.id.split(".")[0], ps.key || String(ps.path[ps.path.length - 1]), String(v));
      if (typeof v === "number") sl.num = true;
      if (ps.count) sl.count = true; // cảnh chạy hiệu ứng đếm: chỉ nhận con số
      if (typeof ps.maxChars === "number") sl.fixedMax = ps.maxChars;
      if (typeof ps.prefix === "string") sl.prefix = ps.prefix;
      pathSlots.push(sl);
    }
  }

  // 3) scenes: đệ quy, bỏ SKIP_KEYS, chỉ lấy chuỗi thuộc DISPLAY_KEYS
  //    spec.pathsOnly: chỉ dùng ô trong spec.paths; quét tự động sẽ sinh ô trùng với giới hạn ngắn theo chữ mẫu («7.200» → 8 ký tự).
  (Array.isArray(sb.scenes) && !sp.pathsOnly ? sb.scenes : []).forEach((sc, si) => {
    if (!sc || typeof sc !== "object" || Array.isArray(sc)) return;
    const sid = sc.id != null ? String(sc.id) : `scene${si}`;
    const group = { sceneId: sid, display: [] };
    sceneGroups.push(group);

    const walk = (node, pathArr, rel, parentKey) => {
      if (Array.isArray(node)) {
        node.forEach((item, j) => {
          if (typeof item === "string") {
            if (parentKey != null && DISPLAY_KEYS.has(parentKey) && item !== "") {
              group.display.push(mkDisplay([sid, ...rel, j].join("."), [...pathArr, j], sid, parentKey, item));
            }
          } else if (item && typeof item === "object" && !Array.isArray(item)) {
            walk(item, [...pathArr, j], [...rel, j], parentKey);
          }
        });
        return;
      }
      if (!node || typeof node !== "object") return;
      for (const key of Object.keys(node)) {
        if (SKIP_KEYS.has(key)) continue;
        const v = node[key];
        const np = [...pathArr, key];
        const nr = [...rel, key];
        if (typeof v === "string") {
          if (!DISPLAY_KEYS.has(key) || v === "") continue;
          if (parentKey === "rumor" && key === "label") continue;
          group.display.push(mkDisplay([sid, ...nr].join("."), np, sid, key, v));
        } else if (Array.isArray(v)) {
          if (DISPLAY_KEYS.has(key) && v.every((x) => typeof x === "string")) {
            v.forEach((item, j) => {
              if (item === "") return;
              group.display.push(mkDisplay([sid, ...nr, j].join("."), [...np, j], sid, key, item));
            });
          } else {
            walk(v, np, nr, key);
          }
        } else if (v && typeof v === "object") {
          walk(v, np, nr, key);
        }
      }
    };

    walk(sc, ["scenes", si], [], null);
  });

  // 4) script: mỗi câu đọc là một ô voice
  const voiceByScene = new Map();
  const voiceOrder = [];
  (Array.isArray(scr.scenes) ? scr.scenes : []).forEach((sc, si) => {
    if (!sc || typeof sc !== "object" || Array.isArray(sc)) return;
    const sid = sc.id != null ? String(sc.id) : `scene${si}`;
    const lines = Array.isArray(sc.lines) ? sc.lines : [];
    const list = [];
    lines.forEach((line, j) => {
      const sample = line && typeof line.text === "string" ? line.text : "";
      const id = `${sid}.voice.${j}`;
      list.push({
        id,
        where: "script",
        path: ["scenes", si, "lines", j, "text"],
        scene: sid,
        key: "voice",
        kind: "voice",
        sample,
        ...flags(id),
        maxWords: Math.max(6, words(sample) + 3),
      });
    });
    voiceByScene.set(sid, list);
    voiceOrder.push({ sid, list });
  });

  // 5) giới hạn ký tự: maxKey tính trên MỌI ô display (kể cả ô static)
  const maxByKey = new Map();
  for (const sl of allDisplay) {
    const n = String(sl.sample).length;
    if (!maxByKey.has(sl.key) || n > maxByKey.get(sl.key)) maxByKey.set(sl.key, n);
  }
  const limit = (sl) => {
    if (sl.kind !== "display") return { ...sl };
    if (typeof sl.fixedMax === "number") return { ...sl, maxChars: sl.fixedMax };
    const n = String(sl.sample).length;
    let maxChars;
    if (Array.isArray(sl.path) && sl.path.includes("draw")) maxChars = sl.key === "text" ? Math.max(7, n + 1) : Math.max(8, n + 2);
    else maxChars = Math.max(8, Math.min(maxByKey.get(sl.key) ?? n, Math.ceil(n * 1.6) + 6));
    return { ...sl, maxChars };
  };
  const keep = (sl) => !staticRes.some((re) => re.test(sl.id));

  const out = [];
  for (const sl of metaSlots) if (keep(sl)) out.push(limit(sl));
  for (const sl of stationSlots) if (keep(sl)) out.push(limit(sl));
  for (const sl of pathSlots) if (keep(sl)) out.push(limit(sl));
  const seen = new Set();
  for (const g of sceneGroups) {
    seen.add(g.sceneId);
    for (const sl of g.display) if (keep(sl)) out.push(limit(sl));
    for (const v of voiceByScene.get(g.sceneId) || []) if (keep(v)) out.push(limit(v));
  }
  for (const v of voiceOrder) {
    if (seen.has(v.sid)) continue;
    for (const sl of v.list) if (keep(sl)) out.push(limit(sl));
  }
  return out;
}

/**
 * Cảnh được bỏ hẳn: giao của answer.drop (mảng) với spec.droppable (mảng). Thiếu gì → [].
 * Chỉ nhận chuỗi thuộc droppable, giữ thứ tự và bỏ trùng.
 */
export function dropList(spec, answer) {
  const droppable = spec && Array.isArray(spec.droppable) ? spec.droppable.map((x) => String(x)) : [];
  const ans = answer && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
  const wanted = Array.isArray(ans.drop) ? ans.drop : [];
  const out = [];
  for (const raw of wanted) {
    if (raw == null) continue;
    const id = String(raw);
    if (!droppable.includes(id)) continue;
    if (out.includes(id)) continue;
    out.push(id);
  }
  return out;
}

/** Ghi value vào object theo path (không tạo nhánh mới). */
export function setPath(obj, p, value) {
  if (!obj || typeof obj !== "object" || !Array.isArray(p) || p.length === 0) return;
  let cur = obj;
  for (let i = 0; i < p.length - 1; i += 1) {
    const k = p[i];
    const nxt = cur[k];
    if (nxt == null || typeof nxt !== "object") return;
    cur = nxt;
  }
  cur[p[p.length - 1]] = value;
}

const isCount = (value) => String(value).trim() !== "" && Number.isFinite(Number(String(value).replace(",", ".")));

/**
 * Điền ô vào bản sao của mẫu. answer = { title, slots: { id: text } }.
 * @returns {{ storyboard, script }} (bản sao, mẫu không đổi)
 *  - display: value = String(text).replace(/\s+/g," ").trim(). Ô thiếu trong answer.slots → coi là "".
 *  - display rỗng: xoá khoá khỏi object cha; nếu là phần tử mảng (points): bỏ phần tử đó (gom sau cùng để không lệch chỉ số);
 *    mảng points rỗng hết thì xoá luôn khoá points.
 *  - kicker/title/note/badge/cta/claim/highlight/label/text/… giữ nguyên hoa thường LLM trả, TRỪ khi sample toàn chữ hoa
 *    (sample === sample.toUpperCase() và có chữ cái) → value.toUpperCase().
 *  - voice: lines[j] = { text, ...(say !== text ? { say } : {}) } với say = normalizeSpokenNumbers(text).
 *    Ô voice rỗng → bỏ khỏi mảng CHỈ khi nó là câu cuối cùng; không thì giữ chữ " " KHÔNG được — trả lỗi ở checkFill (ô voice luôn bắt buộc).
 *  - Mỗi cảnh script: voiceover = text = các câu nối bằng " "; on_screen_text = title của cảnh cùng id trong storyboard (hoặc "").
 *  - script.title = storyboard.title = answer.title; script.meta?.title cũng vậy nếu có.
 *  - storyboard.meta: mọi giá trị chuỗi (trừ headline) đổi thành answer.title; số giữ nguyên. Không có meta thì thôi.
 */
export function applyFill(slots, storyboard, script, answer) {
  const sb = clone(storyboard && typeof storyboard === "object" ? storyboard : {});
  const sc = clone(script && typeof script === "object" ? script : {});
  const ans =
    answer && typeof answer === "object" && answer.slots && typeof answer.slots === "object" && !Array.isArray(answer.slots)
      ? answer.slots
      : {};
  const title = answer && typeof answer.title === "string" ? answer.title : "";
  const list = Array.isArray(slots) ? slots : [];
  const arrDeletes = [];
  const keyDeletes = [];
  const isUpperSample = (s) => typeof s === "string" && s === s.toUpperCase() && /\p{L}/u.test(s);

  const at = (root, p) => {
    let cur = root;
    for (const k of p) {
      if (cur == null || typeof cur !== "object") return undefined;
      cur = cur[k];
    }
    return cur;
  };

  for (const slot of list) {
    if (!slot || !Array.isArray(slot.path) || slot.path.length === 0) continue;
    const isVoice = slot.kind === "voice" || slot.where === "script";
    const raw = ans[slot.id];
    const value = raw == null ? "" : String(raw).replace(/\s+/g, " ").trim();
    const parent = at(isVoice ? sc : sb, slot.path.slice(0, -1));
    if (!parent || typeof parent !== "object") continue;
    const last = slot.path[slot.path.length - 1];

    if (isVoice) {
      if (Array.isArray(parent)) continue;
      parent.text = value;
      const say = normalizeSpokenNumbers(value);
      if (say !== value) parent.say = say;
      else delete parent.say;
      continue;
    }

    let final = value;
    if (slot.num) {
      if (isCount(value)) { parent[last] = Number(String(value).replace(",", ".")); continue; }
    }
    if (final !== "" && isUpperSample(slot.sample)) final = final.toUpperCase();
    if (final !== "" && slot.prefix && !final.startsWith(slot.prefix)) final = slot.prefix + final;
    if (final === "") {
      if (Array.isArray(parent) && typeof last === "number") {
        arrDeletes.push({ parent, index: last, ownerPath: slot.path.slice(0, -2), key: slot.path[slot.path.length - 2] });
      } else if (!Array.isArray(parent)) {
        keyDeletes.push({ parent, key: last });
      }
    } else {
      parent[last] = final;
    }
  }

  for (const d of keyDeletes) delete d.parent[d.key];
  const byArray = new Map();
  for (const d of arrDeletes) {
    if (!Array.isArray(d.parent)) continue;
    if (!byArray.has(d.parent)) byArray.set(d.parent, []);
    byArray.get(d.parent).push(d.index);
  }
  for (const [parent, idx] of byArray) {
    const uniq = [...new Set(idx)].sort((a, b) => b - a);
    for (const i of uniq) parent.splice(i, 1);
  }
  for (const d of arrDeletes) {
    if (!Array.isArray(d.parent) || d.parent.length !== 0 || typeof d.key !== "string") continue;
    const owner = at(sb, d.ownerPath) || at(sc, d.ownerPath);
    if (owner && typeof owner === "object" && !Array.isArray(owner)) delete owner[d.key];
  }

  // Bỏ các câu đọc rỗng ở CUỐI mảng (không đụng câu giữa để khỏi lệch chỉ số)
  (Array.isArray(sc.scenes) ? sc.scenes : []).forEach((scene) => {
    if (!scene || typeof scene !== "object" || !Array.isArray(scene.lines)) return;
    while (scene.lines.length) {
      const tail = scene.lines[scene.lines.length - 1];
      const t = tail && typeof tail === "object" ? tail.text : undefined;
      if (t === "") scene.lines.pop();
      else break;
    }
  });

  const boardTitle = new Map();
  (Array.isArray(sb.scenes) ? sb.scenes : []).forEach((scene) => {
    if (scene && typeof scene === "object" && scene.id != null) {
      boardTitle.set(String(scene.id), typeof scene.title === "string" ? scene.title : "");
    }
  });
  (Array.isArray(sc.scenes) ? sc.scenes : []).forEach((scene) => {
    if (!scene || typeof scene !== "object") return;
    const lines = Array.isArray(scene.lines) ? scene.lines : [];
    const joined = lines.map((l) => (l && typeof l.text === "string" ? l.text : "")).join(" ");
    scene.voiceover = joined;
    scene.text = joined;
    scene.on_screen_text = boardTitle.get(String(scene.id)) ?? "";
  });

  sb.title = title;
  sc.title = title;
  if (sc.meta && typeof sc.meta === "object" && !Array.isArray(sc.meta)) sc.meta.title = title;
  if (sb.meta && typeof sb.meta === "object" && !Array.isArray(sb.meta)) {
    for (const k of Object.keys(sb.meta)) {
      if (k === "headline") continue;
      if (typeof sb.meta[k] === "string") sb.meta[k] = title;
    }
  }

  // Cảnh người dùng bỏ hẳn: gỡ khỏi bản sao storyboard + script (answer.drop coi là đã lọc).
  const drop = Array.isArray(answer && answer.drop) ? answer.drop.map((x) => String(x)) : [];
  if (drop.length) {
    const keepScene = (scene) =>
      !(scene && typeof scene === "object" && scene.id != null && drop.includes(String(scene.id)));
    if (Array.isArray(sb.scenes)) sb.scenes = sb.scenes.filter(keepScene);
    if (Array.isArray(sc.scenes)) sc.scenes = sc.scenes.filter(keepScene);
  }
  return { storyboard: sb, script: sc };
}

/**
 * Lỗi của bản điền (string[]; rỗng = đạt). Mỗi lỗi BẮT ĐẦU bằng id ô (hoặc "title") + ": " để biết ô nào phải sửa.
 *  - answer không phải object, hoặc answer.slots không phải object → ["title: câu trả lời sai khuôn JSON"].
 *  - title rỗng hoặc > 60 ký tự → `title: thiếu tiêu đề` / `title: dài N ký tự, tối đa 60`.
 *  - ô bắt buộc rỗng/thiếu → `${id}: thiếu chữ`.
 *  - display dài quá floor(maxChars * 1.15) → `${id}: dài ${n} ký tự, tối đa ${maxChars}`.
 *  - voice quá maxWords + 2 từ → `${id}: ${n} từ, tối đa ${maxWords}`.
 *  - chép mẫu: !okSame, normText(value) === normText(sample) và (words(sample) >= 3 hoặc /\d{2,}/.test(sample)) → `${id}: còn chữ của video mẫu "${sample}"`.
 *  - trùng câu: hai ô voice khác nhau có normText bằng nhau (và ≥ 4 từ) → `${id}: lặp lại câu của ${idTruoc}` (báo ở ô sau).
 *  - số không nguồn: facts = [{ text: sourceText }, ...researchFacts]; với MỖI ô, gọi unsourcedNumbers(facts, sourceText, [value]) →
 *    `${id}: ${lỗi}`. spec.freeUnits: bỏ lỗi khi phần trong ngoặc kép đầu tiên của lỗi có từ cuối khớp spec.freeUnits,
 *    hoặc khi chỉ có số không có đơn vị (chuỗi trong ngoặc kép chỉ gồm chữ số) và spec.freeUnits tồn tại.
 *    RIÊNG ô key "n" không có. Ô evidence.value: kiểm cả value + " " + unit cùng cảnh (ô `${scene}.evidence.unit`) thay vì value một mình.
 *  - researchFacts có mục: hedgeProblems(researchFacts, [value]) và overclaimProblems(researchFacts, sourceText, [value]) cho mỗi ô → `${id}: ${lỗi}`.
 * Mỗi ô tối đa 2 lỗi. Tổng tối đa 40 lỗi.
 */
export function checkFill({ spec, slots, answer, sourceText = "", researchFacts = [] }) {
  const isPlain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  if (!isPlain(answer) || !isPlain(answer.slots)) return ["title: câu trả lời sai khuôn JSON"];
  const sp = spec && typeof spec === "object" ? spec : {};
  const list = Array.isArray(slots) ? slots : [];
  const vals = answer.slots;
  const out = [];
  const clean = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
  const freeUnits = sp.freeUnits;
  const isFreeUnit = (msg) => {
    if (!freeUnits || typeof freeUnits.test !== "function") return false;
    const m = /"([^"]*)"/.exec(msg);
    if (!m) return false;
    const phrase = m[1].trim();
    if (/^\d+$/.test(phrase)) return true;
    const last = phrase.split(/\s+/).pop().toLowerCase();
    freeUnits.lastIndex = 0;
    return freeUnits.test(last);
  };

  const title = clean(typeof answer.title === "string" ? answer.title : "");
  if (title === "") out.push("title: thiếu tiêu đề");
  else if (title.length > 60) out.push(`title: dài ${title.length} ký tự, tối đa 60`);

  const dropped = new Set(dropList(sp, answer));
  const facts = [{ text: sourceText }, ...(Array.isArray(researchFacts) ? researchFacts : [])];
  const rfacts = (Array.isArray(researchFacts) ? researchFacts : []).filter(
    (f) => f && typeof f.text === "string" && f.text !== "",
  );
  const unitOf = new Map();
  for (const sl of list) {
    if (sl && typeof sl.id === "string") unitOf.set(sl.id, clean(vals[sl.id]));
  }
  const seenVoice = new Map();
  const seenDistinct = new Map();

  for (const slot of list) {
    if (!slot || typeof slot.id !== "string") continue;
    if (out.length >= 40) break;
    const id = slot.id;
    // Cảnh đã bỏ: không kiểm gì (kể cả so lặp câu).
    if (dropped.has(String(slot.scene))) continue;
    const value = clean(vals[id]);
    const isVoice = slot.kind === "voice" || slot.where === "script";
    const sample = slot.sample == null ? "" : String(slot.sample);
    const own = [];

    if (value === "" && (isVoice || !slot.optional)) own.push(`${id}: thiếu chữ`);

    if (value !== "") {
      // Ô số đếm nhận chữ thì cảnh hiện "NaN" (22/12).
      if (slot.count && !isCount(value)) {
        own.push(`${id}: "${value}" phải là con số (chỉ chữ số)`);
      }
      if (!isVoice && typeof slot.maxChars === "number" && value.length > Math.floor(slot.maxChars * 1.15)) {
        own.push(`${id}: dài ${value.length} ký tự, tối đa ${slot.maxChars}`);
      }
      // "KHOẢNG36": LLM ghép chữ dính số để vừa ô (25/11)
      if (!isVoice && /\p{L}{3,}\d/u.test(value) && !String(sourceText).includes(value)) own.push(`${id}: chữ dính số "${value}", tách ra hoặc dùng ký hiệu (~ ≤ ≥)`);
      if (isVoice && typeof slot.maxWords === "number" && words(value) > slot.maxWords + 2) {
        own.push(`${id}: ${words(value)} từ, tối đa ${slot.maxWords}`);
      }
      if (Array.isArray(sp.ban)) {
        const hit = sp.ban.find((re) => re instanceof RegExp && re.test(value));
        if (hit) own.push(`${id}: "${value}" là chữ chép từ câu lệnh/điều kiện hoặc chữ giữ chỗ, viết nội dung thật`);
      }
      if (sp.generic?.in?.test(id) && sp.generic.re.test(value)) {
        own.push(`${id}: "${value}" chung chung, gọi đúng tên bộ phận hoặc việc nó làm`);
      }
      if (sp.headed?.in?.test(id)) {
        const head = normText(unitOf.get(id.replace(sp.headed.in, sp.headed.by)) || "");
        const full = normText(value);
        if (head && !(full.startsWith(`${head} `) && full.length > head.length + 1)) own.push(`${id}: "${value}" phải bắt đầu bằng đúng tên bộ phận ở ô short rồi viết tiếp việc nó làm`);
      }
      const group = (Array.isArray(sp.distinct) ? sp.distinct : []).findIndex((re) => re.test(id));
      if (group >= 0) {
        const key = `${group}|${normText(value)}`;
        if (seenDistinct.has(key)) own.push(`${id}: trùng chữ "${value}" với ${seenDistinct.get(key)}, mỗi ô phải khác nhau`);
        else seenDistinct.set(key, id);
      }
      if (!slot.okSame && (words(sample) >= 3 || /\d{2,}/.test(sample)) && normText(value) === normText(sample)) {
        own.push(`${id}: còn chữ của video mẫu "${sample}"`);
      }
    }

    if (isVoice && value !== "" && words(value) >= 4) {
      const key = normText(value);
      if (key) {
        const prev = seenVoice.get(key);
        if (prev) own.push(`${id}: lặp lại câu của ${prev}`);
        else seenVoice.set(key, id);
      }
    }

    if (value !== "" && slot.key !== "n") {
      let checkText = value;
      if (slot.key === "value" && id.endsWith(".evidence.value")) {
        const unit = unitOf.get(`${slot.scene}.evidence.unit`) || "";
        if (unit) checkText = `${value} ${unit}`;
      }
      for (const e of unsourcedNumbers(facts, sourceText, [checkText])) {
        if (!isFreeUnit(e)) own.push(`${id}: ${e}`);
      }
      if (rfacts.length) {
        for (const e of hedgeProblems(rfacts, [value])) own.push(`${id}: ${e}`);
        for (const e of overclaimProblems(rfacts, sourceText, [value])) own.push(`${id}: ${e}`);
      }
    }

    for (const e of own.slice(0, 2)) {
      if (out.length >= 40) break;
      out.push(e);
    }
  }
  return out;
}

/**
 * Tin nhắn cho lần viết đầu: [{role:"system"},{role:"user"}].
 * system: "Bạn viết kịch bản video ngắn tiếng Việt cho SoKinL Studio. Bố cục hình đã cố định; việc của bạn là ĐIỀN LẠI TOÀN BỘ CHỮ cho đúng đề của người dùng. Chỉ trả về DUY NHẤT một JSON hợp lệ, không markdown."
 * user lần lượt: spec.brief; `Đề của người dùng: "${prompt}"`; factsBlock (nếu có); các luật:
 *   - Lời đọc: câu nói tự nhiên, ngắn, mỗi câu một ý, các câu trong cảnh nối mạch nhau; viết số bằng chữ số, đúng chính tả, không phiên âm.
 *   - Chữ trên hình khớp câu đang đọc trong cùng cảnh; không lặp nguyên câu đọc.
 *   - "mẫu" chỉ cho thấy VAI TRÒ và độ dài của ô, thuộc đề KHÁC: không chép lại.
 *   - Không bịa số liệu, tên, năm, cam kết. Không quảng cáo quá lời ("tốt nhất", "duy nhất", "mọi", "ai cũng").
 *   - Ô ghi "(được để trống)" thì trả "" khi không có thông tin.
 * Rồi từng cảnh: dòng `## <scene>` + (roles[scene] ? ` — ${roles[scene]}` : "") và mỗi ô một dòng
 *   `- "<id>" (hình, tối đa N ký tự[, được để trống]) mẫu: "<sample>"`  hoặc  `- "<id>" (lời đọc, tối đa N từ) mẫu: "<sample>"`.
 * Cuối: `Trả về: {"title": "<tiêu đề video ≤ 60 ký tự>", "slots": {"<id>": "<chữ>", …}} với ĐỦ ${slots.length} ô.`
 */
export function buildFillMessages({ spec, slots, prompt, factsBlock = "" }) {
  const sp = spec && typeof spec === "object" ? spec : {};
  const list = Array.isArray(slots) ? slots : [];
  const roles = sp.roles && typeof sp.roles === "object" && !Array.isArray(sp.roles) ? sp.roles : {};
  const droppable = Array.isArray(sp.droppable) ? sp.droppable.map((x) => String(x)) : [];
  const droppableSet = new Set(droppable);
  const system =
    "Bạn viết kịch bản video ngắn tiếng Việt cho SoKinL Studio. Bố cục hình đã cố định; việc của bạn là ĐIỀN LẠI TOÀN BỘ CHỮ cho đúng đề của người dùng. Chỉ trả về DUY NHẤT một JSON hợp lệ, không markdown.";
  const lines = [];
  if (typeof sp.brief === "string" && sp.brief !== "") lines.push(sp.brief);
  lines.push(`Đề của người dùng: "${prompt == null ? "" : String(prompt)}"`);
  if (typeof factsBlock === "string" && factsBlock.trim() !== "") lines.push(factsBlock.trim());
  lines.push(
    "- Lời đọc: câu nói tự nhiên, ngắn, mỗi câu một ý, các câu trong cảnh nối mạch nhau; viết số bằng chữ số, đúng chính tả, không phiên âm.",
  );
  lines.push("- Chữ trên hình khớp câu đang đọc trong cùng cảnh; không lặp nguyên câu đọc.");
  lines.push('- "mẫu" chỉ cho thấy VAI TRÒ và độ dài của ô, thuộc đề KHÁC: không chép lại.');
  lines.push(
    '- Không bịa số liệu, tên, năm, cam kết. Không quảng cáo quá lời ("tốt nhất", "duy nhất", "mọi", "ai cũng").',
  );
  lines.push('- Ô ghi "(được để trống)" thì trả "" khi không có thông tin.');

  const groups = [];
  for (const sl of list) {
    if (!sl || typeof sl !== "object") continue;
    const scene = sl.scene == null ? "" : String(sl.scene);
    const last = groups[groups.length - 1];
    const g = last && last.scene === scene ? last : { scene, items: [] };
    if (!last || last.scene !== scene) groups.push(g);
    g.items.push(sl);
  }
  for (const g of groups) {
    const role = typeof roles[g.scene] === "string" && roles[g.scene] !== "" ? ` — ${roles[g.scene]}` : "";
    const dropNote = droppableSet.has(g.scene) ? " (được BỎ cả cảnh nếu người dùng không nói gì về ý này)" : "";
    lines.push(`## ${g.scene}${role}${dropNote}`);
    for (const sl of g.items) {
      const id = sl.id == null ? "" : String(sl.id);
      const sample = sl.sample == null ? "" : String(sl.sample);
      const isVoice = sl.kind === "voice" || sl.where === "script";
      if (isVoice) lines.push(`- "${id}" (lời đọc, tối đa ${sl.maxWords} từ) mẫu: "${sample}"`);
      else
        lines.push(
          `- "${id}" (hình, ${sl.count ? "CHỈ điền con số, " : ""}tối đa ${sl.maxChars} ký tự${sl.optional ? ", được để trống" : ""}) mẫu: "${sample}"`,
        );
    }
  }
  if (droppable.length) {
    lines.push(
      'Thà bỏ cảnh còn hơn viết câu rỗng kiểu "nhắn hỏi thêm" nhiều lần. Ô của cảnh đã bỏ thì không cần trả.',
    );
    lines.push(
      `Trả về: {"title": "<tiêu đề video ≤ 60 ký tự>", "slots": {"<id>": "<chữ>", …}, "drop": ["<id cảnh bỏ>", …]} với ĐỦ ${list.length} ô.`,
    );
  } else {
    lines.push(
      `Trả về: {"title": "<tiêu đề video ≤ 60 ký tự>", "slots": {"<id>": "<chữ>", …}} với ĐỦ ${list.length} ô.`,
    );
  }
  return [
    { role: "system", content: system },
    { role: "user", content: lines.join("\n") },
  ];
}

/**
 * Tin nhắn SỬA: chỉ sửa một số ô. user gồm: đề, factsBlock, TOÀN BỘ chữ hiện tại (mỗi dòng `"<id>": "<chữ>"`),
 * mục "LỖI PHẢI SỬA" (feedback hoặc danh sách errors, mỗi dòng "- "), luật như trên rút gọn,
 * giới hạn từng ô bị nêu (nếu id ô xuất hiện trong lỗi), và
 * `Chỉ trả về các ô CẦN ĐỔI: {"title": "<chỉ khi cần đổi>", "slots": {"<id>": "<chữ mới>"}}. Ô không nêu thì giữ nguyên.`
 */
export function buildPatchMessages({ spec, slots, prompt, factsBlock = "", current, problems = [] }) {
  const sp = spec && typeof spec === "object" ? spec : {};
  const list = Array.isArray(slots) ? slots : [];
  const cur = current && typeof current === "object" && !Array.isArray(current) ? current : {};
  const curSlots = cur.slots && typeof cur.slots === "object" && !Array.isArray(cur.slots) ? cur.slots : {};
  const curDrop = Array.isArray(cur.drop) ? cur.drop.map((x) => String(x)) : [];
  const curDropSet = new Set(curDrop);
  const droppable = Array.isArray(sp.droppable) ? sp.droppable : [];
  const probs = (Array.isArray(problems) ? problems : []).map((p) => String(p)).filter((p) => p.trim() !== "");
  const system =
    "Bạn viết kịch bản video ngắn tiếng Việt cho SoKinL Studio. Bố cục hình đã cố định; việc của bạn là ĐIỀN LẠI TOÀN BỘ CHỮ cho đúng đề của người dùng. Chỉ trả về DUY NHẤT một JSON hợp lệ, không markdown.";

  const lines = [];
  if (typeof sp.brief === "string" && sp.brief !== "") lines.push(sp.brief);
  lines.push(`Đề của người dùng: "${prompt == null ? "" : String(prompt)}"`);
  if (typeof factsBlock === "string" && factsBlock.trim() !== "") lines.push(factsBlock.trim());

  lines.push("Chữ hiện tại:");
  lines.push(`"title": ${JSON.stringify(typeof cur.title === "string" ? cur.title : "")}`);
  for (const sl of list) {
    if (!sl || sl.id == null) continue;
    if (curDropSet.has(String(sl.scene))) continue;
    const v = curSlots[sl.id] == null ? "" : String(curSlots[sl.id]);
    lines.push(`"${sl.id}": ${JSON.stringify(v)}`);
  }

  lines.push("LỖI PHẢI SỬA:");
  if (probs.length) for (const p of probs) lines.push(`- ${p}`);
  else lines.push("- (không có)");

  lines.push(
    "- Lời đọc tự nhiên, ngắn, mỗi câu một ý; chữ trên hình khớp câu đang đọc; không chép mẫu; không bịa số liệu, tên, năm; không quảng cáo quá lời.",
  );
  lines.push('- Ô ghi "(được để trống)" thì trả "" khi không có thông tin.');

  const mentioned = list.filter(
    (sl) => sl && typeof sl.id === "string" && probs.some((p) => p.includes(sl.id)),
  );
  if (mentioned.length) {
    lines.push("Giới hạn ô cần sửa:");
    for (const sl of mentioned) {
      const isVoice = sl.kind === "voice" || sl.where === "script";
      lines.push(`- "${sl.id}": ${isVoice ? `tối đa ${sl.maxWords} từ` : `tối đa ${sl.maxChars} ký tự`}`);
    }
  }

  if (droppable.length) {
    lines.push(
      `Chỉ trả về các ô CẦN ĐỔI: {"title": "<chỉ khi cần đổi>", "slots": {"<id>": "<chữ mới>"}, "drop": ["<id cảnh bỏ>", …]} (chỉ khi muốn đổi danh sách cảnh bỏ). Ô không nêu thì giữ nguyên.`,
    );
  } else {
    lines.push(
      `Chỉ trả về các ô CẦN ĐỔI: {"title": "<chỉ khi cần đổi>", "slots": {"<id>": "<chữ mới>"}}. Ô không nêu thì giữ nguyên.`,
    );
  }
  return [
    { role: "system", content: system },
    { role: "user", content: lines.join("\n") },
  ];
}

/** Gộp bản sửa: title = patch.title (chuỗi không rỗng) hoặc cũ; slots = { ...cũ, ...patch.slots (chỉ id có trong danh sách slots, giá trị chuỗi) }. */
export function mergeAnswer(prev, patch, slots) {
  const base = prev && typeof prev === "object" && !Array.isArray(prev) ? prev : {};
  const fix = patch && typeof patch === "object" && !Array.isArray(patch) ? patch : {};
  const out = { ...base };
  if (typeof fix.title === "string" && fix.title !== "") out.title = fix.title;
  if (Array.isArray(fix.drop)) out.drop = fix.drop;
  const ids = new Set((Array.isArray(slots) ? slots : []).map((s) => s && s.id).filter((id) => typeof id === "string"));
  const merged = { ...(base.slots && typeof base.slots === "object" && !Array.isArray(base.slots) ? base.slots : {}) };
  if (fix.slots && typeof fix.slots === "object" && !Array.isArray(fix.slots)) {
    for (const [id, v] of Object.entries(fix.slots)) {
      if (ids.has(id) && typeof v === "string") merged[id] = v;
    }
  }
  out.slots = merged;
  return out;
}

/** Đọc JSON của LLM: bỏ rào ```; lấy từ "{" đầu tới "}" cuối; JSON.parse; lỗi → null. */
export function parseAnswer(raw) {
  if (typeof raw !== "string") return null;
  const clean = raw.replace(/```[A-Za-z0-9_-]*/g, "");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    return JSON.parse(clean.slice(start, end + 1));
  } catch {
    return null;
  }
}

function readJsonMaybe(file) {
  try {
    if (!existsSync(file)) return null;
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeTextAtomic(file, text) {
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

function writeJsonAtomic(file, value) {
  writeTextAtomic(file, `${JSON.stringify(value, null, 2)}\n`);
}

/**
 * Viết nháp cho project. Ném Error (tiếng Việt, có "điền bảng hình") khi không đạt — KHÔNG ghi gì lúc đó.
 * @param generate async (messages) => string|null  (mặc định: callGemmaChat của simple-draft, import động, caller "board-fill",
 *        maxTokens 20000, timeoutMs 180000)
 * @param kitDir mặc định path.join(WORKSPACE, "kits", `kit-${kit}`)
 * 1. spec = BOARD_SPECS[kit]; không có → Error `kit ${kit} không có mô tả điền bảng hình`.
 * 2. Mẫu: storyboard + script đọc từ kitDir/data. slots = slotsOf(spec, sampleBoard, sampleScript).
 * 3. Nguồn: prompt; product (object) → sourceText = `${prompt} ${product ? JSON.stringify(product) : ""}`.
 *    mode "seller": factsBlock = buildSellerFactsBlock(sellerFacts(prompt, product)) (danh sách rỗng → ""); researchFacts = [].
 *    mode "common": factsBlock = buildCommonKnowledgeBlock(sellerFacts(prompt, product)); researchFacts = [].
 *    mode "knowledge": research = data/research.json của project (không có → null); researchFacts = facts có text;
 *      factsBlock = buildResearchPromptBlock(research) của simple-draft.mjs (import động) khi research khác null, ngược lại "".
 * 4. Trạng thái cũ: data/board-fill.json {kit,title,slots}. feedback khác rỗng và trạng thái cũ cùng kit → bắt đầu bằng buildPatchMessages
 *    (problems = [feedback]); ngược lại buildFillMessages.
 * 5. Gọi generate; parse; (sửa: mergeAnswer với bản cũ). checkFill. Còn lỗi → gọi tiếp buildPatchMessages(current, problems = lỗi), merge, kiểm lại.
 *    Tối đa 3 lần gọi generate tổng cộng. parse ra null tính là 1 lần gọi, lần sau gửi lại đúng messages trước đó.
 *    Hết lượt mà còn lỗi → Error(`điền bảng hình kit ${kit} chưa đạt: ${lỗi.slice(0,4).join("; ")}`). Chưa lần nào parse được →
 *    Error(`điền bảng hình kit ${kit}: LLM không trả lời`).
 * 6. Ghi (JSON thụt 2, ghi ra file .tmp rồi rename): data/storyboard.json = bản điền nhưng giữ khoá gốc khác của mẫu;
 *    data/script.json = { ...(script project hiện có), title, voice: (script project).voice ?? mẫu.voice, scenes, ...} — các khoá khác của project giữ nguyên;
 *    data/board-fill.json = { kit, title, slots: answer.slots, calls, at: ISO };
 *    data/cues.json = mỗi cảnh 1 cue { sfx, scene, at, vol: 0.18 }: cảnh đầu "synth-pop" at 0.12; cảnh cuối "synth-success"; giữa xoay vòng
 *      ["synth-whoosh","synth-tick"], at 0.15;
 *    data/timeline-config.json (nếu có): anchors = {} , kick = [] , drops = []; khoá khác giữ nguyên;
 *    data/facts.md: `# Facts — ${title}\n\n- Yêu cầu: ${prompt}\n` + (researchFacts.length ? `\n${factsMarkdown(research)}\n` : "");
 *    index.html (nếu có): thay nội dung <title>…</title> bằng title (escape & < >).
 * @returns {{ ok:true, adapted:true, kit, title, calls, slots: số ô, mode:"board-fill" }}
 */
export async function fillProject({ dir, kit, prompt = "", product = null, feedback = "", generate = null, kitDir = "" }) {
  const spec = BOARD_SPECS[kit];
  if (!spec) throw new Error(`kit ${kit} không có mô tả điền bảng hình`);

  const projectDir = path.resolve(dir == null ? "." : String(dir));
  const sampleDir = kitDir
    ? path.resolve(String(kitDir))
    : spec.sampleDir
      ? path.resolve(String(spec.sampleDir).replace(/^~(?=\/)/, process.env.HOME || ""))
      : path.join(WORKSPACE, "kits", `kit-${kit}`);
  const sampleBoard = readJsonMaybe(path.join(sampleDir, "data", "storyboard.json"));
  const sampleScript = readJsonMaybe(path.join(sampleDir, "data", "script.json"));
  const noScript = !sampleScript && spec.musicOnly === true;
  if (!sampleBoard || (!sampleScript && !noScript)) throw new Error(`kit ${kit} thiếu storyboard/script mẫu`);

  const slots = slotsOf(spec, sampleBoard, sampleScript);
  const promptText = prompt == null ? "" : String(prompt);
  const sourceText = `${promptText} ${product ? JSON.stringify(product) : ""}`;

  let factsBlock = "";
  let research = null;
  let researchFacts = [];
  if (spec.mode === "seller") {
    factsBlock = buildSellerFactsBlock(sellerFacts(promptText, product));
  } else if (spec.mode === "common") {
    factsBlock = buildCommonKnowledgeBlock(sellerFacts(promptText, product));
  } else if (spec.mode === "knowledge") {
    research = readJsonMaybe(path.join(projectDir, "data", "research.json"));
    if (research) {
      const { buildResearchPromptBlock } = await import("./simple-draft.mjs");
      factsBlock = buildResearchPromptBlock(research);
      researchFacts = (Array.isArray(research.facts) ? research.facts : []).filter(
        (f) => f && typeof f.text === "string" && f.text !== "",
      );
      // Tên miền từng trang để ô "source" ghi được tên nguồn ngắn (LLM chỉ thấy tiêu đề bài).
      const hosts = new Map();
      for (const f of researchFacts) {
        try {
          hosts.set(String(f.source?.title || f.source?.url), new URL(f.source.url).hostname.replace(/^www\./, ""));
        } catch {}
      }
      if (hosts.size) factsBlock += `\nTÊN TRANG NGUỒN:\n${[...hosts].map(([t, h]) => `- ${h} — ${t}`).join("\n")}`;
    }
  }

  const oldState = readJsonMaybe(path.join(projectDir, "data", "board-fill.json"));
  const fb = typeof feedback === "string" ? feedback.trim() : "";
  const resume =
    fb !== "" &&
    oldState &&
    typeof oldState === "object" &&
    !Array.isArray(oldState) &&
    oldState.kit === kit;
  let answer = resume
    ? {
        title: typeof oldState.title === "string" ? oldState.title : "",
        slots:
          oldState.slots && typeof oldState.slots === "object" && !Array.isArray(oldState.slots)
            ? { ...oldState.slots }
            : {},
      }
    : null;
  let messages = resume
    ? buildPatchMessages({ spec, slots, prompt: promptText, factsBlock, current: answer, problems: [fb] })
    : buildFillMessages({ spec, slots, prompt: promptText, factsBlock });

  if (typeof generate !== "function") {
    const { chat } = await import("../../../tools/llm/gateway.mjs");
    generate = async (msgs) => {
      const res = await chat({
        caller: "board-fill",
        messages: msgs,
        json: true,
        maxTokens: 20000,
        timeoutMs: 300000,
        attempts: 2,
      });
      if (!res?.ok) throw new Error(res?.error || `HTTP ${res?.status ?? 0}`);
      return res.text;
    };
  }

  let calls = 0;
  let solved = null;
  let sawAnswer = false;
  let lastErrors = [];
  const failReasons = [];
  while (calls < 3) {
    calls += 1;
    let raw = null;
    let callErr = "";
    try {
      raw = await generate(messages);
    } catch (err) {
      raw = null;
      callErr = err?.message ? String(err.message) : String(err || "lỗi không rõ");
    }
    if (callErr) {
      failReasons.push(`lượt ${calls}: ${callErr}`);
      continue;
    }
    const parsed = parseAnswer(raw);
    if (!parsed) {
      failReasons.push(`lượt ${calls}: rỗng/không parse được JSON`);
      continue;
    }
    sawAnswer = true;
    answer = answer ? mergeAnswer(answer, parsed, slots) : parsed;
    const errors = checkFill({ spec, slots, answer, sourceText, researchFacts });
    if (errors.length === 0) {
      solved = answer;
      break;
    }
    lastErrors = errors;
    messages = buildPatchMessages({ spec, slots, prompt: promptText, factsBlock, current: answer, problems: errors });
  }
  if (!solved) {
    if (!sawAnswer) {
      const detail = failReasons.length ? ` (${failReasons.join("; ")})` : "";
      throw new Error(`điền bảng hình kit ${kit}: LLM không trả lời${detail}`);
    }
    throw new Error(`điền bảng hình kit ${kit} chưa đạt: ${lastErrors.slice(0, 4).join("; ")}`);
  }

  const answerForFill = { ...solved, drop: dropList(spec, solved) };
  const filled = applyFill(slots, sampleBoard, sampleScript, answerForFill);
  const dataDir = path.join(projectDir, "data");
  mkdirSync(dataDir, { recursive: true });
  writeJsonAtomic(path.join(dataDir, "storyboard.json"), filled.storyboard);

  if (noScript) {
    writeJsonAtomic(path.join(dataDir, "board-fill.json"), { kit, title: solved.title, slots: solved.slots, drop: answerForFill.drop, calls, at: new Date().toISOString() });
    const meta = filled.storyboard && filled.storyboard.meta;
    if (meta && typeof meta === "object" && typeof meta.note === "string") meta.note = solved.title;
    writeJsonAtomic(path.join(dataDir, "storyboard.json"), filled.storyboard);
    writeTextAtomic(path.join(dataDir, "facts.md"), `# Facts — ${solved.title}\n\n- Yêu cầu: ${promptText}\n- Video chỉ nhạc, không nêu số liệu ngoài lời người dùng.\n`);
    const ip = path.join(projectDir, "index.html");
    if (existsSync(ip)) {
      const html = readFileSync(ip, "utf8");
      const t = String(solved.title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const r = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${t}</title>`);
      if (r !== html) writeTextAtomic(ip, r);
    }
    return { ok: true, adapted: true, kit, title: solved.title, calls, slots: slots.length, mode: "board-fill" };
  }
  const existingScript = readJsonMaybe(path.join(dataDir, "script.json"));
  const baseScript =
    existingScript && typeof existingScript === "object" && !Array.isArray(existingScript) ? existingScript : {};
  const nextScript = {
    ...clone(baseScript),
    title: solved.title,
    voice: baseScript.voice ?? sampleScript.voice,
    scenes: Array.isArray(filled.script.scenes) ? filled.script.scenes : [],
  };
  writeJsonAtomic(path.join(dataDir, "script.json"), nextScript);

  writeJsonAtomic(path.join(dataDir, "board-fill.json"), {
    kit,
    title: solved.title,
    slots: solved.slots,
    drop: answerForFill.drop,
    calls,
    at: new Date().toISOString(),
  });

  const boardScenes = Array.isArray(filled.storyboard.scenes) ? filled.storyboard.scenes : [];
  const middleSfx = ["synth-whoosh", "synth-tick"];
  const cues = boardScenes.map((sc, i) => {
    const sceneId = sc && sc.id != null ? String(sc.id) : `s${String(i + 1).padStart(2, "0")}`;
    let sfx = "synth-success";
    let at = 0.15;
    if (i === 0) {
      sfx = "synth-pop";
      at = 0.12;
    } else if (i < boardScenes.length - 1) {
      sfx = middleSfx[(i - 1) % middleSfx.length];
    }
    return { sfx, scene: sceneId, at, vol: 0.18 };
  });
  writeJsonAtomic(path.join(dataDir, "cues.json"), cues);

  const timelinePath = path.join(dataDir, "timeline-config.json");
  const timeline = readJsonMaybe(timelinePath);
  if (timeline && typeof timeline === "object" && !Array.isArray(timeline)) {
    writeJsonAtomic(timelinePath, { ...timeline, anchors: {}, kick: [], drops: [] });
  }

  const factsText =
    `# Facts — ${solved.title}\n\n- Yêu cầu: ${promptText}\n` +
    (researchFacts.length ? `\n${factsMarkdown(research)}\n` : "");
  writeTextAtomic(path.join(dataDir, "facts.md"), factsText);

  const indexPath = path.join(projectDir, "index.html");
  if (existsSync(indexPath)) {
    const html = readFileSync(indexPath, "utf8");
    const safeTitle = String(solved.title)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const replaced = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
    if (replaced !== html) writeTextAtomic(indexPath, replaced);
  }

  return {
    ok: true,
    adapted: true,
    kit,
    title: solved.title,
    calls,
    slots: slots.length,
    mode: "board-fill",
  };
}

// CLI: node board-fill.mjs --project <dir> --kit <id> --prompt "<câu>" [--feedback "<lỗi>"] [--product '<json>'] (bỏ qua --patch, --runtime)
// In 1 dòng `board-fill: <kit> · <n> ô · <calls> lượt · "<title>"`, exit 0. Lỗi: in message ra stderr, exit 1.
async function runCli() {
  const argv = process.argv.slice(2);
  const take = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const project = take("--project");
  const kit = take("--kit");
  const prompt = take("--prompt");
  if (project === undefined || kit === undefined || prompt === undefined) {
    process.stderr.write(
      'usage: node board-fill.mjs --project <dir> --kit <id> --prompt "<câu>" [--feedback "<lỗi>"] [--product \'<json>\']\n',
    );
    process.exitCode = 1;
    return;
  }

  const feedback = take("--feedback") ?? "";
  let product = null;
  const rawProduct = take("--product");
  if (rawProduct !== undefined) {
    try {
      product = JSON.parse(rawProduct);
    } catch {
      process.stderr.write("board-fill: --product phải là JSON hợp lệ\n");
      process.exitCode = 1;
      return;
    }
  }

  try {
    const result = await fillProject({ dir: project, kit, prompt, product, feedback });
    process.stdout.write(
      `board-fill: ${result.kit} · ${result.slots} ô · ${result.calls} lượt · "${result.title}"\n`,
    );
  } catch (err) {
    process.stderr.write(`${err && err.message ? err.message : err}\n`);
    process.exitCode = 1;
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await runCli();
