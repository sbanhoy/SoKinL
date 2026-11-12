// Chọn chủ đề tất định từ kho, đánh dấu đã dùng, ghép câu đề bài cho não viết kịch bản.
// Thuần, không gọi mạng, không phụ thuộc ngoài.

function topicsOf(bank, kitId) {
  const kit = bank?.kits?.[kitId];
  if (!kit || !Array.isArray(kit.topics) || kit.topics.length === 0) return null;
  return kit.topics;
}

/**
 * Chọn chủ đề cho một ca: mục chưa dùng đầu tiên theo thứ tự mảng.
 * Hết chủ đề chưa dùng thì trả mục có usedAt cũ nhất với exhausted = true.
 * @param {object} bank
 * @param {string} kitId
 * @returns {{ entry: object, index: number, exhausted: boolean } | null}
 */
export function pickTopic(bank, kitId) {
  const topics = topicsOf(bank, kitId);
  if (topics === null) return null;

  // Chủ đề mới sinh chưa có status, coi như chưa dùng.
  const freshIndex = topics.findIndex((t) => !t || t.status !== "used");
  if (freshIndex !== -1) {
    return { entry: topics[freshIndex], index: freshIndex, exhausted: false };
  }

  let oldestIndex = 0;
  let oldestAt = Number.POSITIVE_INFINITY;
  topics.forEach((t, index) => {
    const ts = Date.parse(t?.usedAt ?? "");
    const value = Number.isFinite(ts) ? ts : 0;
    if (value < oldestAt) {
      oldestAt = value;
      oldestIndex = index;
    }
  });

  return { entry: topics[oldestIndex], index: oldestIndex, exhausted: true };
}

/**
 * Trả bản kho mới đã đánh dấu chủ đề là đã dùng. Không sửa bank gốc.
 * @param {object} bank
 * @param {string} kitId
 * @param {number} index
 * @param {{ at?: string, shift?: string, videoPath?: string }} [opts]
 * @returns {object}
 */
export function markTopicUsed(bank, kitId, index, { at, shift, videoPath } = {}) {
  const out = {
    ...(bank ?? {}),
    kits: { ...(bank?.kits ?? {}) },
  };

  const kit = out.kits[kitId];
  if (!kit || !Number.isInteger(index)) return out;
  const topics = Array.isArray(kit.topics) ? kit.topics : null;
  if (!topics || index < 0 || index >= topics.length) return out;

  const nextKit = structuredClone(kit);
  const used = nextKit.topics[index];
  const stamp = at || new Date().toISOString();

  used.status = "used";
  used.usedAt = stamp;
  if (shift) used.usedShifts = [...(used.usedShifts ?? []), shift];
  if (videoPath) used.videoPaths = [...(used.videoPaths ?? []), videoPath];

  out.kits[kitId] = nextKit;
  out.updatedAt = stamp;
  return out;
}

function shiftLine(shift) {
  if (shift === "06h") {
    return "Ca 06h kể chuyện: mở bằng một tình huống thật của người xem, kể tiếp mạch đến hết và không chốt bán.";
  }
  if (shift === "17h") {
    return "Ca 17h chốt lợi ích: mở bằng lợi ích rõ nhất, rồi chốt bằng lời mời hành động cụ thể.";
  }
  return "Giữ giọng kể tự nhiên, mỗi nhịp một ý, không lan sang chủ đề khác.";
}

/**
 * Ghép câu đề bài tiếng Việt cho não viết kịch bản.
 * @param {object} entry Topic
 * @param {{ shift?: string, dayIndex?: number }} [opts]
 * @returns {string}
 */
export function topicPrompt(entry, { shift, dayIndex } = {}) {
  const title = entry?.title ?? "";
  const sanPham = entry?.demo?.sanPham ?? "";
  const chiTiet = Array.isArray(entry?.demo?.chiTiet) ? entry.demo.chiTiet.filter(Boolean) : [];
  const beats = Array.isArray(entry?.beats) ? entry.beats.filter(Boolean) : [];
  const keywords = Array.isArray(entry?.keywords) ? entry.keywords.filter(Boolean) : [];

  const parts = [];
  if (Number.isInteger(dayIndex) && dayIndex > 0) parts.push(`Ngày ${dayIndex}:`);
  parts.push(`Chủ đề: ${title}.`);
  parts.push(`Sản phẩm/dịch vụ cụ thể: ${sanPham}${chiTiet.length ? ` (${chiTiet.join(", ")})` : ""}.`);
  if (beats.length) {
    const list = beats.map((beat, i) => `(${i + 1}) ${beat}`).join(" ");
    parts.push(`Ba nhịp nội dung bắt buộc: ${list}.`);
  }
  if (keywords.length) parts.push(`Từ khoá phải có mặt: ${keywords.join(", ")}.`);
  parts.push(shiftLine(shift));

  return parts.join(" ");
}
