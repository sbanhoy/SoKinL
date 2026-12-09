// board-specs.mjs — mô tả từng kit "điền lại bảng hình" (Claude viết 24/11/2026; DSH không sửa).
//
// Vì sao: kit K1 giữ nguyên chữ của video mẫu ở mọi đề (đo 388 chuỗi). Thay vì vá từng trường, ta lấy BỐ CỤC mẫu của kit
// (storyboard + số câu đọc mỗi cảnh) làm khuôn, LLM điền lại TOÀN BỘ chữ theo đề. Máy kiểm đủ ô, đủ ngắn, không chép mẫu, số có nguồn.
//
// mode:  "knowledge" = tìm hiểu có nguồn trước khi viết; "seller" = chỉ dùng điều người dùng nói.
// static:   ô giữ nguyên chữ mẫu (nhãn chung của kit), không đưa LLM.
// optional: ô được để trống "" khi không có dữ kiện (kit tự ẩn phần đó).
// okSame:   ô được phép trùng chữ mẫu (câu chung chung, không dính đề mẫu).
// droppable: cảnh được bỏ hẳn khi người dùng không nói gì về ý đó (answer.drop).
// freeUnits: đơn vị của số do người viết tự đề xuất (kế hoạch), không cần nguồn.
export const BOARD_SPECS = {
  "hiring": {
    mode: "seller",
    brief: "Tin tuyển dụng 6 cảnh cho MỘT vị trí. Chỉ dùng thông tin người tuyển đã nói. Thiếu lương, quyền lợi, hạn nộp thì KHÔNG bịa: để trống ô được phép trống, hoặc mời ứng viên nhắn hỏi.",
    roles: {
      "s01-hook": "Vị trí đang tuyển + nơi làm; badge = mức lương (trống nếu không nói); note = quyền lợi nổi bật nhất (trống nếu không nói)",
      "s02-viec": "Việc chính: CHỈ những việc người tuyển nêu; không nêu thì bỏ cảnh, không tự liệt kê việc của chức danh",
      "s03-yeucau": "Yêu cầu với ứng viên",
      "s04-quyenloi": "Quyền lợi",
      "s05-cachnop": "Cách nộp, kênh nộp, hạn nộp",
      "s06-chot": "Chốt: kicker = nhãn 1–3 từ; title = tên vị trí hoặc lời mời; KHÔNG nói phỏng vấn/nhận việc nếu người tuyển không nói; cta = hành động duy nhất",
    },
    droppable: ["s02-viec", "s03-yeucau", "s04-quyenloi"],
    static: [/^s0[1-5]-\w+\.kicker$/],
    optional: [/\.badge$/, /\.note$/, /\.highlight$/, /\.points\.[12]$/],
    okSame: [/^s02-viec\.title$/, /^s04-quyenloi\.title$/, /^s06-chot\.(cta|note)$/, /^s05-cachnop\.title$/],
  },
  "product-launch": {
    mode: "seller",
    brief: "Teaser 15 giây ra mắt MỘT sản phẩm, 5 nhịp. Chỉ dùng thông tin người bán nói; không bịa công dụng, bảo hành, thời gian giao, thông số.",
    roles: {
      "s01-hook": "Nỗi khó chịu sản phẩm này xử lý, nói theo kết quả người mua muốn; note = tên sản phẩm",
      "s02-friction": "Chuyện thường ngày khiến người ta cần sản phẩm này, suy thẳng từ công dụng người bán nói (bỏ cảnh nếu người bán không nói công dụng)",
      "s03-reveal": "Cách sản phẩm xử lý + 1–3 lợi ích (đúng lời người bán)",
      "s04-price": "badge = GIÁ đúng như người bán nói (không nói giá thì ghi 'NHẮN HỎI GIÁ'); note = bảo hành/giao hàng nếu có",
      "s05-cta": "Một lời gọi hành động, đúng kênh người bán nói",
    },
    droppable: ["s02-friction"],
    static: [/^s0[145]-\w+\.kicker$/],
    optional: [/\.note$/, /\.points\.[12]$/],
    okSame: [/^s02-friction\.kicker$/, /^s04-price\.title$/, /^s05-cta\.(title|cta|voice\.0)$/],
  },
  "learning-path": {
    mode: "knowledge",
    brief: "Lộ trình 4 mốc từ chưa biết tới đạt MỘT mục tiêu. Mỗi mốc một việc làm được, đo được. Lộ trình là gợi ý tham khảo, không hứa kết quả.",
    roles: {
      "s01-hook": "Từ đâu đến đâu + tổng thời gian (badge = tổng thời gian); note = nhịp học mỗi tuần",
      "s02-tuan12": "Mốc 1: kicker ghi 'MỐC 1 · <thời gian>'", "s03-tuan34": "Mốc 2", "s04-tuan56": "Mốc 3",
      "s05-tuan78": "Mốc 4: đích; cta mời lưu lại",
    },
    static: [], optional: [/\.points\.2$/],
    okSame: [/^s05-tuan78\.cta$/, /\.badge$/, /^s01-hook\.kicker$/, /^s0[2345]-tuan\d+\.kicker$/, /\.points\.0$/],
    freeUnits: /^(tuần|buổi|phút|ngày|giờ|lần|tháng|bài|câu|từ|trang|hiệp|trên|mỗi|%)$/,
  },
  "myth-busting": {
    mode: "knowledge",
    brief: "Đính chính MỘT lời đồn bằng 2 bằng chứng. Lời đồn nêu đúng một lần. Bằng chứng phải lấy từ SỰ THẬT CÓ NGUỒN; ô source ghi đúng tên nguồn trong danh sách.",
    roles: {
      "s01-hook": "Nói thẳng sự thật (khẳng định thuận)",
      "s02-rumor": "title = CHỦ ĐỀ của lời đồn (vd NƯỚC ĐÁ SAU ĂN), không nói phổ biến/quen thuộc/ai cũng nghe; rumor.text = điều nhiều người đang tin mà nguồn cho thấy SAI, 1 câu (tem SAI dán lên câu này). Đề là câu hỏi \"X có hại/tốn/… không\" thì lời đồn là vế mà nguồn bác bỏ; nguồn chỉ bác một phần thì lấy cách nói cực đoan (\"luôn\", \"chắc chắn\") của vế đó. note = vì sao sai",
      "s03-nhiet": "Bằng chứng 1: evidence.value = con số có nguồn viết gọn kèm đơn vị, dùng ký hiệu thay chữ rào (vd \"~36–37°C\", \"≤ 2 lần\"), hoặc 1–2 từ khoá nếu nguồn không có số; không ghép chữ dính số; unit = đơn vị (trống nếu value là chữ); claim = câu khẳng định; source = TÊN TRANG NGUỒN ngắn (vd tên báo, tên miền), không chép tiêu đề bài",
      "s04-vong": "Bằng chứng 2: như trên, khác bằng chứng 1",
      "s05-close": "Chốt lại sự thật + việc nên làm; source = các nguồn đã dùng; cta",
    },
    static: [/^s0[2345]-\w+\.kicker$/], optional: [/\.source$/, /\.unit$/],
    okSame: [/\.cta$/, /^s02-rumor\.voice\.1$/, /\.unit$/],
  },
  "system-decode": {
    mode: "knowledge",
    brief: "Giải mã MỘT hệ thống/quy trình thành các trạm nối tiếp ĐÚNG THỨ TỰ trong nguồn (hình có 5 ô). Hình tô đỏ và phóng to ô 04: xếp trạm sao cho ô 04 là khâu mà NGUỒN nhấn mạnh (giữ lại, kiểm tra, quyết định, hay chờ). Chỉ nói những gì nguồn nói: không tự nói 'hay kẹt', 'hay hỏng', 'phải chờ', quan hệ nhân quả hay hậu quả mà nguồn không có. Không đọc con số '5 trạm'; nói 'từng trạm', 'chặng này'.",
    roles: {
      "stations": "5 trạm theo thứ tự thật; label = tên trạm, sub = việc ở trạm đó (đúng nguồn). stations.3.badge = 1–2 từ ≤ 9 ký tự gắn lên ô 04 (vd 'THEN CHỐT', 'GIỮ LẠI'; chỉ ghi 'KẸT' khi nguồn nói)",
      "s01-hook": "Mở: thứ này đi từ đâu tới đâu, qua từng trạm",
      "s02-tram1": "Trạm 01", "s03-tram2": "Trạm 02", "s04-tram34": "Trạm 03 và 04",
      "s05-tram5": "Trạm 05", "s06-sai-thu-tu": "Một điều nguồn nói về sai sót, giới hạn hoặc điều cần lưu ý (hình băng chuyền rung nhẹ); nguồn không có thì nhắc lại vì sao các trạm phải nối tiếp, bằng chính việc của từng trạm; kicker = nhãn 1–4 từ khớp ý",
      "s07-vi-sao": "Nhìn kỹ ô 04: nguồn nói gì về khâu này; kicker = nhãn 1–4 từ", "s08-chot": "Tóm lại cả hành trình + một việc người xem làm được; cta",
    },
    static: [/^s01-hook\.kicker$/, /^s08-chot\.kicker$/], optional: [],
    okSame: [/\.cta$/, /^s0[2-5]-[\w-]+\.kicker$/],
  },
  "whiteboard-draw": {
    mode: "knowledge",
    brief: "Vẽ bảng 2 cảnh: MỘT thứ gồm đúng 3 phần, rồi chuyện gì xảy ra khi bỏ phần 2 và phần 3. Hình giữ nguyên: 3 ô chữ xếp dọc + ngoặc gom; cảnh 2 gạch chéo ô 2 và ô 3, mũi tên xuống vòng tròn ghi hậu quả.",
    roles: {
      "s01-ba-phan": "draw.0–2.label = tên 3 phần; draw.3.text = vài chi tiết của phần ba, cách nhau dấu chấm giữa; draw.5.text = '= <TÊN CÁI CHUNG>'. Câu đọc 3, 4, 5 nói lần lượt phần một, hai, ba",
      "s02-thieu-mot-phan": "draw.4.text = hậu quả khi thiếu (1–2 từ ngắn, có dấu cách giữa hai từ, vd LỖ, HỤT, MẤT LÃI). Câu đọc 2, 3 nói về phần 2 và phần 3 bị bỏ; câu 6, 7 nói hậu quả; 2 câu cuối nói cách làm đúng",
    },
    static: [], optional: [], okSame: [],
  },
  "animated-lecture": {
    mode: "knowledge",
    brief: "Bài giảng hoạt hình 12 cảnh: mở đầu (2) → phần 1 (3) → phần 2 (3) → phần 3 (2) → chốt (2). Chủ đề chia thành đúng 3 BƯỚC/Ý lớn. Mỗi ô vẽ là cụm từ ngắn khớp câu đang đọc. Hình (gạch chéo = sai/bỏ, dấu tích = đúng/xong, mũi tên = dẫn tới, thước = đo, lưới = lịch/bảng) giữ nguyên, chữ phải hợp với hình.",
    roles: {
      "meta": "headline = 3 ý lớn cách nhau ' · '",
      "s01-hook": "Vấn đề người xem gặp", "s02-map": "3 bước/ý lớn (draw.0–2.label)",
      "s03-chia-nho": "Phần 1", "s04-mot-buoi": "Phần 1 (ô tích = nên, gạch chéo = không nên)", "s05-cat-doi": "Phần 1",
      "s06-dau-hieu": "Phần 2", "s07-ghi-lai": "Phần 2", "s08-do-de-hieu": "Phần 2",
      "s09-sua-mot-cho": "Phần 3", "s10-cham-ma-ro": "Phần 3", "s11-recap": "Nhắc lại 3 ý", "s12-cta": "Việc làm ngay",
    },
    static: [], optional: [],
    okSame: [/\.sectionLabel$/, /^s09-sua-mot-cho\.draw\.[0-3]\.label$/],
  },
};

/** Kit đi đường "điền lại bảng hình" (viết bằng board-fill.mjs, có tìm hiểu + duyệt nội dung). */
export const FILL_KITS = new Set(Object.keys(BOARD_SPECS));
