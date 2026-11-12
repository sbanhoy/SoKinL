// Dựng prompt lô 6 kit cho codex và bóc JSON codex trả về.
// Thuần, không gọi mạng, không phụ thuộc ngoài.

const DEFAULT_CHUNK_SIZE = 6;
const TOPICS_PER_KIT = 3;

function usable(value) {
  return typeof value === "string" && value.trim() !== "";
}

function textOf(value, fallback = "không rõ") {
  return usable(value) ? value.trim() : fallback;
}

/**
 * Chia danh sách kit thành lô, mặc định 6 kit một lô.
 * Không sửa mảng đầu vào; size không hợp lệ thì dùng 6.
 * @param {string[]} kitIds
 * @param {number} [size]
 * @returns {string[][]}
 */
export function chunkKits(kitIds, size = DEFAULT_CHUNK_SIZE) {
  const list = Array.isArray(kitIds) ? kitIds : [];
  const step = Number.isInteger(size) && size > 0 ? size : DEFAULT_CHUNK_SIZE;
  const chunks = [];
  for (let i = 0; i < list.length; i += step) {
    chunks.push(list.slice(i, i + step));
  }
  return chunks;
}

function formatInputs(inputs) {
  if (!Array.isArray(inputs)) return "không rõ";
  const items = inputs.filter(usable).map((item) => item.trim());
  return items.length ? items.join(", ") : "không rõ";
}

function formatKit(kit, index) {
  const lines = [
    `[${index + 1}] kitId: ${textOf(kit.id)}`,
    `    Tên: ${textOf(kit.name)}`,
    `    Phụ đề: ${textOf(kit.subtitle)}`,
    `    Loại: ${textOf(kit.kind)} | Khung: ${textOf(kit.aspect)} | Độ dài: ${textOf(kit.outputLength)}`,
    `    Nguyên liệu đầu vào: ${formatInputs(kit.inputs)}`,
    `    Skill dựng video: ${textOf(kit.skillName)}`,
  ];
  return lines.join("\n");
}

/**
 * Dựng prompt một lô kit: đủ trường của từng kit, luật viết, 4 câu bắt buộc
 * codex phải tự trả lời, và đúng một khối JSON để trả về.
 * @param {object[]} kits
 * @returns {string}
 */
export function buildBatchPrompt(kits) {
  const list = (Array.isArray(kits) ? kits : []).filter(
    (kit) => kit && typeof kit === "object" && usable(kit.id),
  );
  const ids = list.map((kit) => kit.id.trim());
  const count = list.length;

  const sections = [];

  sections.push(
    [
      "Bạn là biên tập viên kênh video dọc tiếng Việt của SoKinL AI.",
      "Việc của bạn: viết kho chủ đề cho các kit video dưới đây, mỗi kit đúng 3 chủ đề,",
      "để người dựng lấy ra quay ngay mà không phải nghĩ thêm gì.",
    ].join(" "),
  );

  sections.push(
    `LÔ NÀY CÓ ${count} KIT. Trả đúng ${count} kit, không thêm, không bớt, không đổi kitId.`,
  );

  sections.push(["KIT CẦN VIẾT CHỦ ĐỀ", list.map(formatKit).join("\n\n")].join("\n"));

  sections.push(
    [
      "LUẬT BẮT BUỘC",
      "1. Mỗi kit đúng 3 chủ đề. Ba chủ đề phải khác nhau về người xem hoặc tình huống, không na ná nhau.",
      "2. Toàn bộ nội dung là tiếng Việt có dấu. Không viết không dấu. Tên riêng và tên sản phẩm tiếng Anh được giữ nguyên.",
      "3. Tiêu đề (title) là TIÊU ĐỀ ĐĂNG YOUTUBE, viết như người ta mách nhau, không phải câu mô tả sản phẩm:",
      "   - 8-18 từ, tối đa 80 ký tự.",
      "   - Mở bằng chi tiết cụ thể: con số ('3 điều', 'Hai điều'), tên sản phẩm, món hoặc việc cụ thể.",
      "   - Kết bằng một vế khuyên/tò mò: 'mà <ai> nên biết', 'mà <ai> không nên bỏ qua', 'phải thử khi dùng ...', 'đừng ... khi chưa ...'.",
      "   - CẤM khuôn mô tả sản phẩm '<đối tượng> + <nhu cầu> + <sản phẩm>', ví dụ câu hỏng: 'Nhân viên văn phòng mua cà chua bi Đà Lạt cho bữa trưa nhanh'.",
      "   - CẤM khuôn '<tên sản phẩm> với <số> cách/bước/điều ...' (câu hỏng: 'GitHub Copilot với 3 cách viết code mà lập trình viên mới nên biết'). Muốn nêu tên sản phẩm thì đưa số lên đầu hoặc dùng dấu hai chấm: 'Ba cách dùng GitHub Copilot mà lập trình viên mới nên biết', 'Khoai lang mật Đà Lạt: hai cách nướng mà người tập luyện phải thử'.",
      "   - Ba chủ đề của CÙNG MỘT kit phải kết bằng ba vế khác kiểu: một vế 'mà <ai> nên biết', một vế 'mà <ai> không nên bỏ qua' hoặc 'phải thử', một vế 'đừng ...'. Không lặp cùng một vế kết trong cùng một kit, không lặp cùng một câu mở đầu.",
      "   - Được dùng dấu '!' tối đa một lần. Không hashtag, không emoji, không ngoặc kép, không dấu |, không viết hoa cả câu.",
      "   - Không giật tít bẩn: không số liệu bịa, không hứa 'sốc', 'kinh khủng', '100%', không bịa giải thưởng.",
      "   MẪU GIỌNG (bắt chước đúng nhịp câu, KHÔNG chép nội dung):",
      "   - 3 điều hay từ cà chua bi Đà Lạt mà dân văn phòng không nên bỏ qua",
      "   - Google passkey! Mẹo nhớ mật khẩu mà bạn nên biết",
      "   - Hai điều phải thử khi dùng tai nghe chống ồn Sony",
      '4. Không dùng chữ "kit" trong bất kỳ nội dung chủ đề nào (title, demo, beats, keywords).',
      '5. demo.sanPham phải là sản phẩm/dịch vụ cụ thể, gọi được tên: một nhãn hàng, một món hàng, một dịch vụ, một địa điểm. Không viết "sản phẩm của bạn", "một thương hiệu" hay câu chung chung.',
      "6. demo.chiTiet có đúng 2-3 mục, mỗi mục là chi tiết nhìn thấy được: giá, chất liệu, thông số, cách dùng, số đo.",
      "7. beats đúng 3 nhịp theo thứ tự mở, thân, chốt. Mỗi nhịp một câu, nói việc gì hiện ra trên hình.",
      "8. keywords 3-5 từ khoá, cụm 2-4 chữ, không trùng nhau và không lặp trong cùng một chủ đề.",
      "9. Không bịa số liệu, giải thưởng, cam kết. Cần số thì dùng số ước lượng và nói rõ là ước lượng.",
      `10. Chỉ dùng đúng các kitId đã cho: ${ids.join(", ")}. Không tự thêm kit khác.`,
    ].join("\n"),
  );

  sections.push(
    [
      "BỐN CÂU PHẢI TỰ TRẢ LỜI TRƯỚC KHI VIẾT (trả lời trong đầu, không in ra ngoài JSON)",
      "1. Ai xem video này? Ghi rõ tuổi, nghề, đang ở đâu, đang tò mò hay đang cần mua.",
      "2. Sản phẩm/dịch vụ demo nào? Gọi tên cụ thể và chọn 2-3 chi tiết nhìn thấy được.",
      "3. 3 nhịp nội dung nào làm video hữu dụng? Nhịp mở giữ chân bằng gì, nhịp thân cho thông tin gì, nhịp chốt mời người xem làm gì.",
      "4. Vì sao chủ đề này chỉ kit này làm được? Nêu thứ kit khác không có: khung hình, nguyên liệu, nhịp dựng.",
    ].join("\n"),
  );

  sections.push(
    [
      "ĐỊNH DẠNG TRẢ VỀ",
      `Trả đúng một mảng JSON, mỗi kit một object { "kitId": "...", "topics": [ ... ] }. Không bọc trong object khác, không thêm lời chào, không giải thích ngoài JSON.`,
      `Đúng ${TOPICS_PER_KIT} topic mỗi kit, đủ ${count} kitId ở trên, thứ tự nào cũng được.`,
      "",
      "[",
      "  {",
      '    "kitId": "<mã kit ở trên>",',
      '    "topics": [',
      "      {",
      '        "title": "<tiêu đề YouTube 8-18 từ, tối đa 80 ký tự, mách nhau như MẪU GIỌNG, tiếng Việt có dấu>",',
      '        "demo": {',
      '          "sanPham": "<sản phẩm/dịch vụ cụ thể>",',
      '          "chiTiet": ["<chi tiết nhìn thấy 1>", "<chi tiết nhìn thấy 2>"]',
      "        },",
      '        "beats": ["<nhịp mở>", "<nhịp thân>", "<nhịp chốt>"],',
      '        "keywords": ["<từ khoá 1>", "<từ khoá 2>", "<từ khoá 3>"]',
      "      }",
      "    ]",
      "  }",
      "]",
    ].join("\n"),
  );

  return `${sections.join("\n\n")}\n`;
}

/**
 * Bóc khối JSON codex trả về, gắn chủ đề vào đúng kitId.
 * Kit lạ bị loại im lặng; kit thiếu hoặc JSON hỏng thì trả lỗi.
 * @param {string} text
 * @param {string[]} kitIds
 * @returns {{ topicsByKit: Record<string, object[]>, errors: string[] }}
 */
export function parseBatchResponse(text, kitIds) {
  const ids = (Array.isArray(kitIds) ? kitIds : []).filter(usable).map((id) => id.trim());
  const known = new Set(ids);
  const topicsByKit = {};
  const errors = [];

  if (!usable(text)) {
    errors.push("phản hồi rỗng, không có JSON để đọc");
    return { topicsByKit, errors };
  }

  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) {
    errors.push("không tìm thấy mảng JSON trong phản hồi");
    return { topicsByKit, errors };
  }

  let parsed;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch (err) {
    errors.push(`JSON không đọc được: ${err.message}`);
    return { topicsByKit, errors };
  }

  if (!Array.isArray(parsed)) {
    errors.push('JSON phải là mảng, mỗi kit một object { "kitId", "topics" }');
    return { topicsByKit, errors };
  }

  const seen = new Set();
  for (const item of parsed) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push("bỏ qua một mục không phải object trong mảng JSON");
      continue;
    }
    const kitId = usable(item.kitId) ? item.kitId.trim() : "";
    if (!kitId) {
      errors.push("bỏ qua một mục thiếu kitId");
      continue;
    }
    if (!known.has(kitId)) continue; // kit lạ: bỏ, không tính là thiếu
    if (!Array.isArray(item.topics)) {
      errors.push(`kit "${kitId}" có topics không phải mảng`);
      seen.add(kitId);
      continue;
    }
    topicsByKit[kitId] = item.topics;
    seen.add(kitId);
  }

  for (const id of ids) {
    if (!seen.has(id)) errors.push(`thiếu kit "${id}" trong phản hồi`);
  }

  return { topicsByKit, errors };
}
