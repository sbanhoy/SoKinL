// error-map.mjs: Chuyển đổi mã lỗi thô thành thông điệp tiếng Việt dễ hiểu và danh sách hành động xử lý.
// Thuần Node.js (ESM), không phụ thuộc thư viện ngoài.

/**
 * Tập hợp các action id hợp lệ được phép xuất hiện trong kết quả explainError.
 * Không chứa HTML, không emoji.
 */
export const ALLOWED_ACTIONS = new Set([
  "retry_step",
  "resume_job",
  "open_advanced",
  "export_capcut",
  "rescue_zip",
  "reduce_duration",
  "free_disk",
  "wait_queue",
]);

/**
 * Bảng mẫu nhận dạng lỗi theo thứ tự ưu tiên cố định (PATTERNS).
 * Bao gồm đủ 16 mã từ thiết kế §6, cộng thêm no_artifact, low_ram và fallback unknown.
 */
export const PATTERNS = [
  {
    code: "lesson_draft_failed",
    match: /chưa viết được bài tiếng Anh theo đề/i,
    title: "Chưa viết được bài theo đề này",
    detail: "Máy viết nhiều lượt vẫn chưa đạt bộ kiểm. Bấm «Dựng lại từ đầu» để viết lượt mới, hoặc ghi rõ câu sai trong đề, ví dụ: I need informations.",
    actions: ["rescue_zip"],
  },
  {
    // Không phải lỗi: kit có cổng duyệt, job dừng chờ người xem khung hình (server.mjs requireKitReview).
    code: "needs_review",
    match: /đang chờ duyệt nội dung và hình trước khi xuất video/i,
    title: "Chờ bạn duyệt trước khi xuất video",
    detail: "Khung hình đã dựng xong. Xem lại nội dung và hình, duyệt cổng A và B rồi chạy tiếp.",
    actions: ["resume_job", "rescue_zip"],
  },
  {
    code: "disk_full",
    match: /ENOSPC|No space left/i,
    title: "Hết dung lượng ổ đĩa",
    detail: "Máy chủ hết dung lượng đĩa. Xoá bớt project cũ hoặc tải bản cứu hộ rồi thử lại.",
    actions: ["free_disk", "rescue_zip"],
  },
  {
    code: "icloud_stall",
    match: /Resource deadlock avoided/i,
    title: "Tắc nghẽn đồng bộ tệp hệ thống",
    detail: "Hệ thống gặp tắc nghẽn tạm thời khi đồng bộ tệp. Vui lòng bấm thử lại bước này.",
    actions: ["retry_step"],
  },
  {
    code: "missing_tool",
    match: /ENOENT.*(?:ffmpeg|ffprobe|node|python3)|(?:ffmpeg|ffprobe|node|python3).*(?:ENOENT|not found)/i,
    title: "Thiếu công cụ xử lý hệ thống",
    detail: "Không tìm thấy công cụ thực thi trên máy chủ. Mở cài đặt nâng cao để kiểm tra môi trường.",
    actions: ["open_advanced"],
  },
  {
    code: "queue_lock_timeout",
    match: /timeout:\s*chờ hyperframes lock|chờ hyperframes lock quá lâu/i,
    title: "Quá thời gian chờ khoá kết xuất",
    detail: "Hệ thống bận do tiến trình kết xuất khác đang chiếm khoá. Hãy tiếp tục công việc khi máy rảnh.",
    actions: ["resume_job"],
  },
  {
    code: "voice_lock",
    match: /generate-voiceover\.lock/i,
    title: "Tiến trình lồng tiếng bị khoá",
    detail: "Tệp khoá tạo giọng đọc trước đó chưa được giải phóng. Bấm thử lại bước để dọn khoá.",
    actions: ["retry_step"],
  },
  {
    code: "render_crash",
    match: /(?:hyperframes|snapshot-scenes).*(?:exit code|crash|SIG|sự cố|lỗi|failed)/i,
    title: "Bộ kết xuất video gặp sự cố",
    detail: "Tiến trình kết xuất khung hình bị dừng đột ngột. Bấm tiếp tục công việc hoặc thử lại bước.",
    actions: ["resume_job", "retry_step"],
  },
  {
    code: "render_crash",
    match: /exit code\s*[1-9]\d*.*(?:hyperframes|snapshot-scenes)/i,
    title: "Lỗi kết xuất khung hình",
    detail: "Tiến trình chụp khung hình trả về mã lỗi. Hãy bấm tiếp tục công việc hoặc thử lại bước này.",
    actions: ["resume_job", "retry_step"],
  },
  {
    code: "music_missing",
    match: /missing music|bgm\.flac/i,
    title: "Thiếu tệp âm thanh nền",
    detail: "Không tìm thấy tệp âm thanh nền của dự án. Vui lòng bổ sung nhạc nền hoặc tải bản cứu hộ.",
    actions: ["retry_step", "rescue_zip"],
  },
  {
    code: "draft_invalid",
    match: /validate-script\.py|invalid_draft/i,
    title: "Kịch bản nháp chưa đúng khuôn kit",
    detail: "Tiêu đề hoặc thời lượng kịch bản vượt giới hạn của kit. Mở phần nâng cao để rút ngắn tiêu đề hoặc bớt cảnh rồi chạy lại.",
    actions: ["open_advanced"],
  },
  {
    code: "gate_failed",
    match: /require-review|gate\s*[ABC]|review fail|review-(script|ui)\.py/i,
    title: "Cổng review chưa đạt — video chưa được duyệt",
    detail: "Script review của kit báo lỗi. Mở phần nâng cao xem review/content-review.md (nội dung) hoặc review/ui-review.md (giao diện); sửa đúng dòng được chỉ rồi chạy lại bước review.",
    actions: ["open_advanced"],
  },
  {
    code: "llm_down",
    match: /ECONNREFUSED.*9788|9788.*ECONNREFUSED|\bagy\b|504\s*Gateway|LLM\s*(?:down|error)/i,
    title: "Dịch vụ trí tuệ nhân tạo gián đoạn",
    detail: "Không thể kết nối đến máy chủ mô hình ngôn ngữ. Hãy thử lại bước này sau giây lát.",
    actions: ["retry_step"],
  },
  {
    code: "tts_down",
    match: /edge-tts|gtts|say\s+-v/i,
    title: "Dịch vụ chuyển giọng nói gián đoạn",
    detail: "Kết nối dịch vụ giọng đọc bị lỗi hoặc quá tải. Vui lòng bấm thử lại bước tạo giọng.",
    actions: ["retry_step"],
  },
  {
    code: "oom",
    match: /SIGKILL|signal\s*9|\bkilled\b|out of memory|heap out of memory/i,
    title: "Tràn bộ nhớ RAM hệ thống",
    detail: "Tiến trình bị ngắt do thiếu hụt bộ nhớ RAM. Giảm thời lượng video hoặc mở cấu hình nâng cao.",
    actions: ["reduce_duration", "open_advanced"],
  },
  {
    code: "timeout",
    match: /step timeout|job timeout|timed out/i,
    title: "Quá thời gian xử lý",
    detail: "Thời gian xử lý vượt quá giới hạn cho phép. Hãy tiếp tục công việc hoặc rút ngắn thời lượng.",
    actions: ["resume_job", "reduce_duration"],
  },
  {
    code: "queue_full",
    match: /\b429\b|queue_full|hàng đợi đầy/i,
    title: "Hàng đợi xử lý đã đầy",
    detail: "Hệ thống đang quá tải số lượng hàng đợi. Vui lòng giữ kết nối và chờ đến lượt.",
    actions: ["wait_queue"],
  },
  {
    code: "client_busy",
    match: /\b409\b|client_busy|quá giới hạn client/i,
    title: "Vượt giới hạn tác vụ đồng thời",
    detail: "Thiết bị của bạn đang có quá nhiều tác vụ xử lý cùng lúc. Vui lòng chờ tác vụ trước.",
    actions: ["wait_queue"],
  },
  {
    code: "cancelled",
    match: /\bcancelled\b|bị huỷ|hủy bỏ/i,
    title: "Tác vụ đã được huỷ bỏ",
    detail: "Công việc đã dừng xử lý theo yêu cầu của người dùng hoặc hệ thống.",
    actions: [],
  },
  {
    code: "no_artifact",
    match: /no artifact|missing artifact|output not found|không tìm thấy video đầu ra|artifact không tồn tại/i,
    title: "Không tìm thấy tệp video đầu ra",
    detail: "Tiến trình xong nhưng tệp video không tồn tại trên đĩa. Thử tiếp tục công việc hoặc tải bản cứu hộ.",
    actions: ["resume_job", "rescue_zip"],
  },
  {
    code: "low_ram",
    match: /low_ram|RAM dưới ngưỡng/i,
    title: "Bộ nhớ RAM khả dụng thấp",
    detail: "Máy chủ thiếu bộ nhớ để nhận tác vụ nặng. Vui lòng chờ trong hàng đợi để giải phóng tài nguyên.",
    actions: ["wait_queue"],
  },
  {
    code: "unknown",
    match: /.*/,
    title: "Sự cố xử lý chưa xác định",
    detail: "Phát sinh lỗi không lường trước. Mở phần nâng cao để tra cứu log hoặc tải bản cứu hộ dữ liệu.",
    actions: ["open_advanced", "rescue_zip"],
  },
];

/**
 * Phân tích lỗi thô từ job error và log đuôi để đưa ra mã lỗi, tiêu đề, hướng dẫn hành động.
 * @param {string|object} rawText - Chuỗi lỗi hoặc object job
 * @param {object} [ctx={}] - Ngữ cảnh kèm logTail hoặc error bổ sung
 * @returns {{code: string, title: string, detail: string, actions: string[]}}
 */
export function explainError(rawText, ctx = {}) {
  let combined = "";

  if (typeof rawText === "string") {
    combined = rawText;
  } else if (rawText && typeof rawText === "object") {
    combined = String(rawText.error || rawText.message || "");
    if (rawText.logTail) {
      const tail = Array.isArray(rawText.logTail)
        ? rawText.logTail.slice(-20).join("\n")
        : String(rawText.logTail);
      combined += "\n" + tail;
    }
  }

  if (ctx && typeof ctx === "object") {
    if (ctx.logTail) {
      const tail = Array.isArray(ctx.logTail)
        ? ctx.logTail.slice(-20).join("\n")
        : String(ctx.logTail);
      combined += "\n" + tail;
    }
    if (ctx.error) {
      combined += "\n" + String(ctx.error);
    }
  }

  // Quét qua các pattern theo thứ tự ưu tiên
  for (const pattern of PATTERNS) {
    if (pattern.code === "unknown") continue;
    if (pattern.match && pattern.match.test(combined)) {
      return {
        code: pattern.code,
        title: pattern.title,
        detail: pattern.detail,
        actions: [...pattern.actions],
      };
    }
  }

  // Mẫu mặc định unknown
  const fallback = PATTERNS.find((p) => p.code === "unknown") || {
    code: "unknown",
    title: "Sự cố xử lý chưa xác định",
    detail: "Phát sinh lỗi không lường trước. Mở phần nâng cao để tra cứu log hoặc tải bản cứu hộ dữ liệu.",
    actions: ["open_advanced", "rescue_zip"],
  };

  return {
    code: fallback.code,
    title: fallback.title,
    detail: fallback.detail,
    actions: [...fallback.actions],
  };
}

export default explainError;
