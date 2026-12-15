// Cầu nối "trí tuệ học hỏi từng ngày": đọc sổ não của Studio
// (.agents/state/sokinl-intelligence-ledger.json) và bơm bài học + điểm YouTube Public
// vào system prompt của mọi lần sinh kịch bản.
//
// Luật: thiếu/sai sổ não thì KHÔNG được làm chết việc dựng kịch bản — trả prompt gốc.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WORKSPACE_ROOT =
  process.env.SOKINL_WORKSPACE ||
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

export const LEDGER_FILE = path.join(WORKSPACE_ROOT, ".agents/state/sokinl-intelligence-ledger.json");
export const MAX_LESSONS = 5;

/** Thang điểm nội lực mà kịch bản phải nhắm tới (khớp scoringRubric trong sổ não). */
export const INTERNAL_LAWS = [
  {
    id: "inspiration",
    weight: 2.0,
    title: "TRUYỀN CẢM HỨNG + THUYẾT PHỤC BẰNG BẰNG CHỨNG THẬT (2.0 điểm)",
    rules: [
      "Mở bằng một cảnh thật: con số thật, mất mát thật, sai lầm thật của người xem — không mở bằng định nghĩa.",
      "Mỗi luận điểm phải kèm bằng chứng cụ thể (số đo, giá tiền, thời gian, tên bước làm). CẤM bịa số, bịa testimonial, bịa giải thưởng.",
      "Câu trước phải bán câu sau: người xem nghe câu 1 xong buộc phải nghe câu 2.",
      "Kết bằng một việc làm được ngay hôm nay (không phải lời kêu gọi chung chung).",
    ],
  },
  {
    id: "clarity",
    weight: 1.5,
    title: "GIẢN DỊ DỄ HIỂU (1.5 điểm)",
    rules: [
      "Mỗi câu thoại ≤ 12 từ, một ý một câu; đọc lên là hiểu ngay lần đầu, không cần tua lại.",
      "Dùng từ đời thường thay thuật ngữ; buộc phải dùng thuật ngữ thì giải thích bằng so sánh trong cùng câu.",
      "Chữ màn hình 3–6 từ, không lặp lại nguyên câu thoại.",
      "CẤM từ đệm rỗng: 'giải pháp toàn diện', 'đột phá', 'tối ưu vượt trội', 'hàng đầu Việt Nam'.",
    ],
  },
];

let cache = { mtimeMs: -1, data: null };

/** Đọc sổ não, có cache theo mtime. Lỗi → null (không ném). */
export function readLedgerSafe(file = LEDGER_FILE) {
  try {
    const st = fs.statSync(file);
    if (cache.data && cache.mtimeMs === st.mtimeMs) return cache.data;
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    cache = { mtimeMs: st.mtimeMs, data };
    return data;
  } catch {
    return null;
  }
}

export function forTestsResetCache() {
  cache = { mtimeMs: -1, data: null };
}

function scoreOf(ledger, kitId) {
  const byKit = ledger?.youtubeByKit?.[kitId]?.subtotal;
  const all = ledger?.youtubePublicPerformance?.subtotal;
  const pick = Number.isFinite(byKit) ? byKit : Number.isFinite(all) ? all : null;
  return pick === null ? null : Number(pick.toFixed(2));
}

/** Chọn ≤ maxLessons bài học gần nhất: bài của đúng kit trước, rồi tới kit khác. */
export function pickLessons(ledger, { kitId, maxLessons = MAX_LESSONS } = {}) {
  const all = Array.isArray(ledger?.dailyLessonsLearned) ? ledger.dailyLessonsLearned : [];
  if (!all.length) return [];
  const own = [];
  const others = [];
  for (let i = all.length - 1; i >= 0; i--) {
    const l = all[i];
    if (kitId && l.kitId === kitId) own.push(l);
    else others.push(l);
  }
  return [...own, ...others].slice(0, maxLessons);
}

function asText(rule) {
  if (Array.isArray(rule)) return rule.map((r) => String(r).trim()).filter(Boolean).join(" ");
  return rule ? String(rule) : "";
}

function lessonLine(lesson) {
  const rule =
    asText(lesson.aiEvolutionRuleForNextRun) ||
    lesson.note ||
    lesson.v1Score?.note ||
    (lesson.abEvaluation ? "A/B đã chọn bản thắng; giữ bố cục sạch và nhịp dứt khoát." : "") ||
    "Giữ nhịp hook 3 giây đầu và bằng chứng thật ở từng cảnh.";
  const score =
    lesson.internalScore60 ?? lesson.abEvaluation?.winner?.internalScore60 ?? lesson.v1Score?.total;
  const head = [lesson.date, lesson.kitId, Number.isFinite(Number(score)) && score !== undefined ? `${score}/6` : ""]
    .filter(Boolean)
    .join(" · ");
  return `- ${head ? head + ": " : ""}${String(rule).replace(/\s+/g, " ").trim()}`;
}

/** Khối văn bản bơm vào system prompt. Luôn trả về chuỗi (rỗng nếu sổ não trống). */
export function buildLearningBlock(ledger, { kitId, maxLessons = MAX_LESSONS } = {}) {
  const lessons = pickLessons(ledger, { kitId, maxLessons });
  const score = scoreOf(ledger, kitId);
  const updatedAt =
    ledger?.youtubePublicPerformance?.computedAt || ledger?.loopConfig?.lastMetricsAt || "chưa có";
  const hasData = lessons.length > 0 || score !== null || Boolean(ledger);
  if (!hasData) return "";

  const lines = [];
  lines.push("HỌC TỪ DỮ LIỆU THẬT CỦA KÊNH (SoKinL AI tự cập nhật mỗi ngày):");
  if (score !== null) {
    lines.push(
      `- Điểm YouTube Public của kit «${kitId || "toàn kênh"}»: ${score.toFixed(2)}/4.0 (cập nhật ${updatedAt}).`,
    );
    lines.push(
      "- Video điểm cao = video giữ người xem bằng hook cụ thể + bằng chứng thật; hãy lặp lại công thức đó, đừng đoán.",
    );
  } else {
    lines.push("- Chưa có điểm YouTube Public cho kit này: viết để tối đa hoá hook và bằng chứng, lát nữa sẽ đo.");
  }
  if (lessons.length) {
    lines.push(`- ${lessons.length} bài học gần nhất (mới nhất ở cuối):`);
    for (const l of lessons) lines.push(lessonLine(l));
  }
  lines.push("");
  lines.push("LUẬT NỘI LỰC BẮT BUỘC (3.5/6.0 điểm — không được bỏ):");
  for (const law of INTERNAL_LAWS) {
    lines.push(`${law.title}`);
    for (const r of law.rules) lines.push(`  · ${r}`);
  }
  lines.push("- Nếu bài học ở trên mâu thuẫn với hướng dẫn chung, ƯU TIÊN bài học (đó là dữ liệu thật của kênh).");
  return lines.join("\n");
}

/** Bọc prompt gốc: chèn khối bài học ngay trước khi gọi LLM. */
export function injectLearning(basePrompt, { kitId, ledger, maxLessons = MAX_LESSONS } = {}) {
  const data = ledger === undefined ? readLedgerSafe() : ledger;
  if (!data) return basePrompt;
  const block = buildLearningBlock(data, { kitId, maxLessons });
  if (!block) return basePrompt;
  return `${basePrompt}\n\n${block}`;
}
