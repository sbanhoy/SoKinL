// Schema + validator cho kho chủ đề kit video.
// Thuần, không gọi mạng, không phụ thuộc ngoài.

export const TOPIC = Object.freeze({
  MIN_WORDS: 8,
  MAX_WORDS: 14,
  // Trần tiêu đề YouTube: 100 ký tự, trừ hậu tố brand " | SoKinL Studio" (16) còn 84; đặt 80 cho an toàn.
  MAX_CHARS: 80,
  BEATS: 3,
  KEYWORDS_MIN: 3,
  KEYWORDS_MAX: 5,
});

// Số chủ đề bắt buộc cho một kit (không đưa vào TOPIC để giữ đúng hình dạng brief).
const TOPICS_PER_KIT = 3;
const KIT_PATTERN = /kit/;

/**
 * Chuẩn hoá chuỗi để so trùng: bỏ dấu, về chữ thường, gộp khoảng trắng,
 * bỏ ký tự không phải chữ/số.
 */
export function normalizeText(s) {
  if (typeof s !== "string") return "";
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Đếm số từ theo khoảng trắng. */
export function countWords(s) {
  if (typeof s !== "string") return 0;
  const trimmed = s.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/** Có dấu tiếng Việt hay không (dấu thanh/dấu mũ hoặc chữ đ). */
export function hasVietnamese(s) {
  if (typeof s !== "string") return false;
  if (/[đĐ]/.test(s)) return true;
  return /[\u0300-\u036f]/.test(s.normalize("NFD"));
}

function isNonEmptyString(v) {
  return typeof v === "string" && v.trim() !== "";
}

function hasKitWord(v) {
  if (typeof v !== "string") return false;
  return KIT_PATTERN.test(normalizeText(v));
}

function duplicateTitle(topic, seenTitles) {
  if (!isNonEmptyString(topic?.title) || !Array.isArray(seenTitles)) return null;
  const key = normalizeText(topic.title);
  if (!key) return null;
  for (const other of seenTitles) {
    if (typeof other !== "string") continue;
    if (normalizeText(other) === key) return other;
  }
  return null;
}

/**
 * Kiểm một chủ đề.
 * @param {object} topic
 * @param {{ kitId: string, seenTitles?: string[] }} ctx
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateTopic(topic, { kitId, seenTitles = [] } = {}) {
  const errors = [];

  if (!topic || typeof topic !== "object" || Array.isArray(topic)) {
    return { ok: false, errors: ["chủ đề phải là object"] };
  }

  // title
  if (!isNonEmptyString(topic.title)) {
    errors.push("thiếu title (chuỗi khác rỗng)");
  } else {
    const words = countWords(topic.title);
    if (words < TOPIC.MIN_WORDS || words > TOPIC.MAX_WORDS) {
      errors.push(
        `title phải ${TOPIC.MIN_WORDS}-${TOPIC.MAX_WORDS} từ, đang có ${words} từ`,
      );
    }
    if (topic.title.trim().length > TOPIC.MAX_CHARS) {
      errors.push(
        `title tối đa ${TOPIC.MAX_CHARS} ký tự, đang có ${topic.title.trim().length}`,
      );
    }
    if (!hasVietnamese(topic.title)) {
      errors.push("title phải là tiếng Việt có dấu");
    }
    const dup = duplicateTitle(topic, seenTitles);
    if (dup !== null) {
      errors.push(`title trùng với chủ đề đã có: "${dup}"`);
    }
  }

  // demo
  const demo = topic.demo;
  if (!demo || typeof demo !== "object" || Array.isArray(demo)) {
    errors.push("thiếu demo (object có sanPham và chiTiet)");
  } else {
    if (!isNonEmptyString(demo.sanPham)) {
      errors.push("demo.sanPham phải là chuỗi khác rỗng");
    }
    if (!Array.isArray(demo.chiTiet)) {
      errors.push("demo.chiTiet phải là mảng");
    } else {
      const details = demo.chiTiet.filter(isNonEmptyString);
      if (details.length < 2) {
        errors.push(`demo.chiTiet phải có ít nhất 2 mục, đang có ${details.length}`);
      }
      if (details.length !== demo.chiTiet.length) {
        errors.push("demo.chiTiet có mục rỗng hoặc không phải chuỗi");
      }
    }
  }

  // beats
  if (!Array.isArray(topic.beats)) {
    errors.push(`beats phải là mảng đúng ${TOPIC.BEATS} nhịp`);
  } else {
    if (topic.beats.length !== TOPIC.BEATS) {
      errors.push(
        `beats phải đúng ${TOPIC.BEATS} nhịp, đang có ${topic.beats.length} nhịp`,
      );
    }
    const emptyBeat = topic.beats.findIndex((b) => !isNonEmptyString(b));
    if (emptyBeat !== -1) {
      errors.push(`beats[${emptyBeat}] rỗng hoặc không phải chuỗi`);
    }
  }

  // keywords
  if (!Array.isArray(topic.keywords)) {
    errors.push(`keywords phải là mảng ${TOPIC.KEYWORDS_MIN}-${TOPIC.KEYWORDS_MAX} từ khoá`);
  } else {
    if (
      topic.keywords.length < TOPIC.KEYWORDS_MIN ||
      topic.keywords.length > TOPIC.KEYWORDS_MAX
    ) {
      errors.push(
        `keywords phải ${TOPIC.KEYWORDS_MIN}-${TOPIC.KEYWORDS_MAX} từ khoá, đang có ${topic.keywords.length}`,
      );
    }
    const emptyKeyword = topic.keywords.findIndex((k) => !isNonEmptyString(k));
    if (emptyKeyword !== -1) {
      errors.push(`keywords[${emptyKeyword}] rỗng hoặc không phải chuỗi`);
    }
  }

  // Không được chứa từ "kit" trong nội dung chủ đề.
  const contentFields = [];
  if (typeof topic.title === "string") contentFields.push(["title", topic.title]);
  if (demo && typeof demo === "object" && !Array.isArray(demo)) {
    if (typeof demo.sanPham === "string") contentFields.push(["demo.sanPham", demo.sanPham]);
    if (Array.isArray(demo.chiTiet)) {
      demo.chiTiet.forEach((v, i) => {
        if (typeof v === "string") contentFields.push([`demo.chiTiet[${i}]`, v]);
      });
    }
  }
  if (Array.isArray(topic.beats)) {
    topic.beats.forEach((v, i) => {
      if (typeof v === "string") contentFields.push([`beats[${i}]`, v]);
    });
  }
  if (Array.isArray(topic.keywords)) {
    topic.keywords.forEach((v, i) => {
      if (typeof v === "string") contentFields.push([`keywords[${i}]`, v]);
    });
  }
  for (const [field, value] of contentFields) {
    if (hasKitWord(value)) {
      errors.push(`${field} không được chứa từ "kit"`);
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Kiểm cả bộ chủ đề của một kit.
 * @param {any[]} list
 * @param {{ kitId: string, otherTitles?: string[] }} ctx
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateKitTopics(list, { kitId, otherTitles = [] } = {}) {
  if (!Array.isArray(list)) {
    return { ok: false, errors: [`kit ${kitId}: danh sách chủ đề phải là mảng`] };
  }

  const errors = [];
  if (list.length !== TOPICS_PER_KIT) {
    errors.push(
      `kit ${kitId}: phải đúng ${TOPICS_PER_KIT} chủ đề, đang có ${list.length}`,
    );
  }

  const titles = list
    .map((t) => (isNonEmptyString(t?.title) ? t.title : null))
    .filter((t) => t !== null);

  list.forEach((topic, index) => {
    // Chỉ so với kho kit khác ở đây; trùng trong cùng kit do vòng bên dưới bắt.
    const result = validateTopic(topic, { kitId, seenTitles: otherTitles });
    for (const err of result.errors) {
      errors.push(`chủ đề #${index + 1}: ${err}`);
    }
  });

  // Trùng ngay trong cùng kit (validateTopic chỉ thấy các title đứng trước).
  const seenKeys = new Map();
  titles.forEach((title, index) => {
    const key = normalizeText(title);
    if (!key) return;
    if (seenKeys.has(key)) {
      errors.push(
        `kit ${kitId}: chủ đề #${index + 1} trùng đề bài với chủ đề #${seenKeys.get(key)} ("${title}")`,
      );
    } else {
      seenKeys.set(key, index + 1);
    }
  });

  return { ok: errors.length === 0, errors };
}
