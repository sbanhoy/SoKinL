// board-specs.mjs — mô tả từng kit "điền lại bảng hình" (Claude viết 24/11/2026; DSH không sửa).
//
// Vì sao: kit K1 giữ nguyên chữ của video mẫu ở mọi đề (đo 388 chuỗi). Thay vì vá từng trường, ta lấy BỐ CỤC mẫu của kit
// (storyboard + số câu đọc mỗi cảnh) làm khuôn, LLM điền lại TOÀN BỘ chữ theo đề. Máy kiểm đủ ô, đủ ngắn, không chép mẫu, số có nguồn.
//
// mode:  "knowledge" = tìm hiểu có nguồn trước khi viết; "seller" = chỉ dùng điều người dùng nói;
//        "common" = điều người dùng nói + kiến thức phổ thông (tên bộ phận, bộ phận đó làm gì), vẫn cấm số liệu và thương hiệu.
// generic:  chữ chung chung không được đứng một mình trong các ô khớp generic.in (vd «Bộ phận», «Bên trong»).
// pathsOnly: chỉ điền các ô ghi trong paths, không quét thêm ô từ storyboard mẫu.
// headed:   ô khớp headed.in phải bắt đầu bằng chữ của ô headed.by và còn viết tiếp (kit tách tên và việc từ một câu).
// distinct: mỗi regex là một nhóm ô; chữ trong nhóm phải khác nhau.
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

  // Lượt 3 đổi video mẫu (21/12/2026): 2 kit chỉ nhạc, chữ nằm ở word/lines/cues → khai báo đường dẫn từng ô (paths).
  "kinetic-type": {
    mode: "seller",
    musicOnly: true,
    brief: "Chữ động 15 giây theo nhạc, 5 cảnh, KHÔNG có lời đọc: chữ là nhân vật chính. Viết thông điệp của người dùng thành 5 nhịp chữ thật ngắn, mạnh, dễ đọc trong 2,5 giây. Không chép nguyên câu lệnh; không thêm điều kiện, luật hay chữ 'không bịa' lên hình; không bịa số liệu, phần trăm, giá.",
    roles: {
      "kt-hook": "Từ mở 1–2 chữ, đập vào mắt (word)",
      "kt-quote": "Hai dòng chữ nối nhau (lines.0, lines.1), mỗi dòng 2–3 từ, ≤ 10 ký tự, đọc liền thành một ý (vd 'MỘT CÂU' / 'MỘT VIDEO')",
      "kt-number": "Một con số ĐẾM ĐƯỢC có sẵn trong lời người dùng (vd 1 tấm ảnh → value 1, suffix ' ẢNH' có dấu cách đầu); lời người dùng KHÔNG có số thì value để trống (không tự đặt số), suffix = cụm 1–2 từ mạnh, label nói nốt ý (vd suffix 'XEM KỸ', label 'trước khi trả tiền'); label = cụm 2–4 từ TRỌN Ý nói con số đó đủ để làm gì (vd 'là đủ bắt đầu'), không bỏ lửng",
      "kt-payoff": "Câu chốt 2–4 từ, ≤ 14 ký tự, nói lợi ích (vd 'Bán ngay hôm nay'), không lặp lời dặn của người dùng",
      "kt-outro": "Tên thương hiệu/kết đúng lời người dùng (word)",
    },
    paths: [
      { id: "kt-hook.word", path: ["scenes", 0, "word"], maxChars: 12 },
      { id: "kt-quote.lines.0", path: ["scenes", 1, "lines", 0], maxChars: 10 },
      { id: "kt-quote.lines.1", path: ["scenes", 1, "lines", 1], maxChars: 10 },
      { id: "kt-number.value", path: ["scenes", 2, "numbers", 0, "value"], maxChars: 3, count: true },
      { id: "kt-number.suffix", path: ["scenes", 2, "numbers", 0, "suffix"], maxChars: 8, prefix: " " },
      { id: "kt-outro.word", path: ["scenes", 4, "word"], maxChars: 14 },
    ],
    static: [/^kt-(hook|quote|number|payoff)\.kicker$/],
    optional: [/^kt-number\.value$/],
    okSame: [/^kt-outro\.(kicker|word)$/, /^kt-number\.value$/],
    freeUnits: /^(ảnh|tấm|câu|video|lần|bước|giây|chạm)$/i,
    ban: [/kết bằng/i, /không bịa/i, /theo nhạc/i, /chữ động/i, /\d+\s*giây/i],
  },
  "beat-motion": {
    mode: "seller",
    musicOnly: true,
    brief: "Motion 20 giây cắt theo nhịp nhạc, 6 khung chữ, KHÔNG lời đọc. Mỗi khung ≤ 4 từ, chữ in hoa, xuống dòng bằng \\n khi trên 2 từ. Kể đúng đề của người dùng theo thứ tự khung (vd giới thiệu → từng món → lời mời). Không chép câu lệnh, không ghi điều kiện như 'nhạc có giấy phép', 'motion 20 giây' lên hình; không bịa giá.",
    roles: {
      "cues": "cues.0 mở đề; cues.1–4 mỗi khung MỘT món cụ thể có tên thật (vd CACAO QUẾ, LATTE GỪNG; người dùng không nêu tên thì tự đặt tên món đồ uống Noel phổ biến, không ghi giá); cues.5 kết: tên quán chung chung hoặc lời mời ghé; kicker giữ dạng 'NN / 06'",
    },
    paths: [0, 1, 2, 3, 4, 5].map((i) => ({ id: `cues.${i}.text`, scene: "cues", path: ["cues", i, "text"], maxChars: 22 })),
    static: [],
    optional: [],
    okSame: [],
    ban: [/MÓN\s*(NOEL\s*)?\d/i, /giấy phép/i, /\d+\s*giây/i, /theo nhịp/i, /motion/i, /không bịa/i],
  },
  // Lượt 3 đổi mẫu 21/12: kit template-copy, mẫu nằm trong skill; chữ ở khoá riêng (author, quote, concept…) → paths.
  "book-summary": {
    mode: "knowledge",
    sampleDir: "~/.claude/skills/sokinl-book-summary-9x16/template",
    brief: "Tóm tắt MỘT cuốn sách có thật thành 6 cảnh: mở bằng một câu nổi tiếng hoặc tên một nguyên tắc ghi đúng nguyên văn trong sách → vấn đề người xem gặp → 3 ý chính (mỗi ý: ý, ví dụ đời thường, việc làm ngay) → chốt. Tên sách, tác giả phải đúng; không bịa trích dẫn, số trang, năm hay số liệu. Ví dụ đời thường đúng bối cảnh người dùng nói (vd giao tiếp với khách hàng).",
    roles: {
      "s01-hook": "title = tên sách; author = tác giả; quote = tên một nguyên tắc hoặc câu nổi tiếng NGUYÊN VĂN của sách (không bịa câu); source = tên phần/nguyên tắc chứa câu đó, không bịa số trang",
      "s02-stakes": "tag = nhãn 2–4 từ; stakes = câu hỏi chạm vấn đề người xem",
      "s03-idea1": "Ý 1: concept = 'Tên ý: giải thích'; example = tình huống đời thường; action = việc làm ngay",
      "s04-idea2": "Ý 2", "s05-idea3": "Ý 3",
      "s06-action": "header = nhãn; doThis = một việc làm hôm nay; cta; bookTitle = tên sách; author = tác giả; outro = câu kết ngắn",
    },
    paths: [
      { id: "s01-hook.bookname", path: ["scenes", 0, "title"], maxChars: 32 },
      { id: "s01-hook.author", path: ["scenes", 0, "author"], maxChars: 28 },
      { id: "s01-hook.quote", path: ["scenes", 0, "quote"], maxChars: 110 },
      { id: "s02-stakes.tag", path: ["scenes", 1, "tag"], maxChars: 24 },
      { id: "s02-stakes.stakes", path: ["scenes", 1, "stakes"], maxChars: 110 },
      ...[2, 3, 4].flatMap((i) => ["concept", "example", "action"].map((k) => ({ id: `s0${i + 1}-idea${i - 1}.${k}`, scene: `s0${i + 1}-idea${i - 1}`, path: ["scenes", i, k], maxChars: 120 }))),
      ...["header", "doThis", "bookTitle", "author", "outro"].map((k) => ({ id: `s06-action.${k}`, scene: "s06-action", path: ["scenes", 5, k], maxChars: k === "doThis" ? 110 : 40 })),
    ],
    static: [/^s01-hook\.title$/], optional: [/\.source$/],
    okSame: [/\.cta$/, /^s06-action\.header$/],
  },
  // tiep31 (21/12/2026): 7 kit làm lại template đọc nội dung từ data; spec do tác tử viết (tmp/doi-video-mau/specs/<kit>.md), chỉ huy ghép.
  "math-formula": {
    mode: "knowledge",
    brief: "Giải thích MỘT công thức: hiện từng phần, bóc 4 phần có vòng khoanh, một hình thanh chia phần, thay số. Ký hiệu viết chữ tiếng Việt có dấu. Số minh hoạ không có nguồn thì ghi 'Ví dụ' (picture.note, kicker cảnh s04/s05).",
    roles: {
      "s01-hook": "Điều người xem hay làm sai với công thức này", "s03-boc": "Câu 1–4 lần lượt nói 4 phần có ring",
      "s04-hinh": "picture.total = tổng; parts.0/1 = hai khúc (nhãn kèm %); note = 'Ví dụ: <phép tính>'",
      "s05-so": "3 câu: giả định số, phép tính, kiểm lại", "s06-chot": "Khi nào dùng / khi nào không; cta",
    },
    paths: [
      ...[0, 2, 3, 5].flatMap((i) => ["text", "label", "name", "value"].map((k) => ({ id: `formula.${i}.${k}`, scene: "s03-boc", path: ["formula", "blocks", i, k], maxChars: k === "value" ? 40 : 18 }))),
      ...[0, 1, 3, 4].map((i) => ({ id: `numbers.${i}.text`, scene: "s05-so", path: ["numbers", i, "text"], maxChars: 28 })),
    ],
    static: [/^s0[23]-[\w-]+\.kicker$/, /^s06-chot\.kicker$/], optional: [/\.note$/],
    okSame: [/^s0[45]-[\w-]+\.kicker$/, /\.cta$/],
  },
  "niche-explainer": {
    mode: "knowledge",
    brief: "Giải thích ngắn MỘT ngách, 5 cảnh: hook → vì sao → ba mảnh (3 widget) → một lỗi phổ biến → việc làm ngay. Số trên hình chỉ lấy từ SỰ THẬT CÓ NGUỒN; không có nguồn thì value ghi 1–3 từ khoá, không bịa số.",
    roles: {
      "s01-hook": "kicker = từ ngách nguyên văn (≤ 4 từ); title = vấn đề người xem gặp; note = câu lật ngược ngắn",
      "s02-why": "title = nguyên nhân gốc; card.label = đại lượng đổi dần trong cảnh (vd NHIỆT ĐỘ NƯỚC PHA)",
      "s03-pieces": "title = ba mảnh gộp ngắn (vd NƯỚC, THỜI GIAN Ủ, VỊ)",
      "s04-mistake": "MỘT lỗi phổ biến; card.label = nhãn phép so sánh",
      "s05-now": "Một việc làm được ngay; card.value = số có nguồn hoặc từ khoá; card.sub = cách làm 1 câu; cta",
    },
    static: [/^s0[2-5]-\w+\.kicker$/], optional: [/\.note$/, /\.unit$/, /\.sub$/], okSame: [/\.cta$/, /\.unit$/],
    paths: [
      { id: "s01-hook.bubble", path: ["scenes", 0, "bubble"], maxChars: 22 },
      ...[0, 1, 2].map((j) => ({ id: `s02-why.card.ticks.${j}`, path: ["scenes", 1, "card", "ticks", j], scene: "s02-why", maxChars: 16 })),
      ...[0, 1].map((j) => ({ id: `s04-mistake.card.rows.${j}.name`, path: ["scenes", 3, "card", "rows", j, "name"], scene: "s04-mistake", maxChars: 16 })),
      ...["label", "value", "unit", "sub"].map((k) => ({ id: `widgets.0.${k}`, path: ["widgets", 0, k], scene: "s03-pieces", maxChars: 30 })),
      ...["label", "note"].map((k) => ({ id: `widgets.1.${k}`, path: ["widgets", 1, k], scene: "s03-pieces", maxChars: 44 })),
      ...[0, 1].map((j) => ({ id: `widgets.1.rows.${j}.name`, path: ["widgets", 1, "rows", j, "name"], scene: "s03-pieces", maxChars: 16 })),
      ...["label", "sub"].map((k) => ({ id: `widgets.2.${k}`, path: ["widgets", 2, k], scene: "s03-pieces", maxChars: 44 })),
    ],
  },
  "science-paper": {
    mode: "knowledge",
    brief: "Giải thích MỘT bài báo khoa học thật đúng đề. Tên bài, tác giả, năm, tạp chí, DOI phải đúng bài gốc. Mọi số trên biểu đồ và lời đọc phải nằm trong SỰ THẬT CÓ NGUỒN; không có số thì để trống ô được trống, không bịa. Nêu cỡ mẫu và giới hạn; không nói 'chứng minh'.",
    roles: {
      "s01-hook": "Câu hỏi đời thường của đề; cite = thẻ bài gốc (title = tên bài nguyên văn, sub = tác giả, badge = năm, source = tạp chí + tập + trang, note = 'DOI …')",
      "s02-formula": "Câu hỏi nghiên cứu, trước bài này người ta chưa biết gì",
      "s03-boc": "Cách làm: cỡ mẫu, chia nhóm, liều, cách đo",
      "s04-hinh": "charts = biểu đồ kết quả; label = tên nhóm/điều kiện; value = số đúng bài gốc, viết kiểu Việt (6,50); unit = đơn vị bài gốc",
      "s05-so": "numbers = 2–3 dòng số chốt (cỡ mẫu, chênh lệch chính)",
      "s06-chot": "Lời khuyên đúng kết luận tác giả; note = giới hạn; cta = đọc bài gốc qua DOI",
    },
    static: [/^s01-hook\.cite\.title$/],
    optional: [/\.note$/, /\.cite\.note$/],
    okSame: [/\.cite\.kicker$/, /^s06-chot\.cta$/, /^s0[2-6]-\w+\.kicker$/],
    paths: [{ id: "paper.title", path: ["scenes", 0, "cite", "title"], scene: "s01-hook", key: "title", maxChars: 110 }],
  },
  // 22/12/2026 (anh Long duyệt): đề ngắn «bung máy pha cà phê» từng ra 5 lớp «Bộ phận»/«Bên trong» vì "seller" cấm nói điều ngoài đề.
  "app-teardown": {
    mode: "common", musicOnly: true, pathsOnly: true,
    brief: "Video 15 giây bung MỘT thiết bị, 5 cảnh, chỉ nhạc. Tên bộ phận + chức năng ngắn của từng bộ phận. Người dùng không kể bộ phận thì tự chọn 5 bộ phận phổ thông mà loại máy đó thường có. KHÔNG nêu thương hiệu, KHÔNG giá, KHÔNG thông số/con số trừ khi người dùng đưa có nguồn. Chữ tiếng Việt có dấu.",
    roles: {
      "at-hero": "name = tên loại thiết bị (2–5 từ, không thương hiệu); category = 1 câu ngắn mời xem bên trong, không đếm số bộ phận; price để trống nếu người dùng không nói giá",
      "at-exploded": "5 bộ phận KHÁC NHAU từ ngoài vào trong; short = tên ĐẦY ĐỦ của bộ phận, 1–3 từ; label = chép đúng short rồi viết tiếp việc nó làm, bắt đầu bằng động từ (vd short «Cảm biến nhiệt», label «Cảm biến nhiệt đo nhiệt độ nồi»)",
      "at-hud": "4 dòng, 4 bộ phận khác nhau: label = tên bộ phận 1–2 từ; value = việc bộ phận đó làm, bắt đầu bằng động từ, 2–4 từ, không số; readout = tiêu đề cảnh 3–4 từ, không lặp tên máy (vd «Ai làm việc gì», «Khi máy chạy»)",
      "at-detail": "2 cận cảnh: title = tên bộ phận 1–3 từ; desc = bộ phận đó làm gì (≤ 40 ký tự)",
      "at-outro": "badge = nhãn 2–4 từ; tagline = 1 câu kết ≤ 40 ký tự",
    },
    paths: [
      { id: "at-hero.name", path: ["scenes", 0, "name"], maxChars: 28 },
      { id: "at-hero.category", path: ["scenes", 0, "category"], maxChars: 34 },
      { id: "at-hero.price", path: ["scenes", 0, "price"], maxChars: 18 },
      ...[0, 1, 2, 3, 4].flatMap((i) => [
        { id: `at-exploded.layers.${i}.label`, scene: "at-exploded", path: ["scenes", 1, "layers", i, "label"], maxChars: 34 },
        { id: `at-exploded.layers.${i}.short`, scene: "at-exploded", path: ["scenes", 1, "layers", i, "short"], maxChars: 14 }]),
      { id: "at-hud.readout", path: ["scenes", 2, "readout"], maxChars: 16 },
      ...[0, 1, 2, 3].flatMap((i) => [
        { id: `at-hud.specs.${i}.label`, scene: "at-hud", path: ["scenes", 2, "specs", i, "label"], maxChars: 12 },
        { id: `at-hud.specs.${i}.value`, scene: "at-hud", path: ["scenes", 2, "specs", i, "value"], maxChars: 18 },
        { id: `at-hud.specs.${i}.unit`, scene: "at-hud", path: ["scenes", 2, "specs", i, "unit"], maxChars: 8 }]),
      ...[0, 1].flatMap((i) => [
        { id: `at-detail.cuts.${i}.title`, scene: "at-detail", path: ["scenes", 3, "cuts", i, "title"], maxChars: 16 },
        { id: `at-detail.cuts.${i}.desc`, scene: "at-detail", path: ["scenes", 3, "cuts", i, "desc"], maxChars: 40 }]),
      { id: "at-outro.badge", path: ["scenes", 4, "badge"], maxChars: 26 },
      { id: "at-outro.tagline", path: ["scenes", 4, "tagline"], maxChars: 40 },
    ],
    static: [/^at-(hero|exploded|hud|detail)\.kicker$/],
    optional: [/^at-hero\.price$/, /\.unit$/],
    okSame: [/^at-outro\.(badge|tagline)$/],
    generic: {
      in: /^at-(exploded\.layers\.\d\.(label|short)|hud\.specs\.\d\.(label|value)|detail\.cuts\.\d\.title)$/,
      re: /^((các|một|những|từng)\s+)?(bộ phận|linh kiện|chi tiết|bên trong|bên ngoài|trong máy|máy|thiết bị|lớp|phần|làm gì|làm việc gì)(\s+(số\s+)?(\d+|một|hai|ba|bốn|năm|máy|khác|này|bên trong|trong máy|bên ngoài|của máy|làm gì))*$/iu,
    },
    headed: { in: /^(at-exploded\.layers\.\d)\.label$/, by: "$1.short" },
    distinct: [/^at-exploded\.layers\.\d\.short$/, /^at-hud\.specs\.\d\.label$/, /^at-hud\.specs\.\d\.value$/, /^at-detail\.cuts\.\d\.title$/],
    ban: [/\d+\s*(nm|tops|tb\/s|bar|w|ml|lít|đ|₫)/i, /không bịa/i, /thương hiệu/i],
  },
  "property": {
    mode: "seller",
    musicOnly: true,
    sampleDir: "~/.claude/skills/sokinl-property-9x16/template",
    brief: "Video vị trí 30 giây, chỉ nhạc: ảnh → bản đồ tuyến thật (OSM) từ ĐIỂM MINH HOẠ tới Ga Văn Quán, 0,9 km (số km máy tự tính, không viết lại). Viết chữ theo đề của người dùng. Không ghi giá thuê/bán; không nhận là tin cho thuê/bán thật; không nêu tên phố, phường hay số liệu người dùng không nói; không viết số phút.",
    roles: {
      "title": "kicker = nhãn nhỏ (vd 'VÍ DỤ MINH HOẠ · ...'); line1 = chủ đề ≤ 32 ký tự in hoa; line2 = câu hỏi/lời hứa ngắn ≤ 24 ký tự, không số",
      "photos": "cap = 1 tiêu chí/ý ứng với ảnh, dạng 'Tiêu chí N · ...'",
      "stations": "stations.0.name = tên điểm xuất phát, có chữ 'minh hoạ' nếu không phải địa điểm thật người dùng nói",
      "labels": "labels.dest = 2–4 từ hiện dưới tên điểm đến khi tuyến chạy tới (lý do điểm đến quan trọng với đề)",
    },
    paths: [
      { id: "title.kicker", path: ["title", "kicker"], maxChars: 40 },
      { id: "title.line1", path: ["title", "line1"], maxChars: 32 },
      { id: "title.line2", path: ["title", "line2"], maxChars: 24 },
      { id: "photos.0.cap", path: ["photos", 0, "cap"], maxChars: 48 },
      { id: "photos.1.cap", path: ["photos", 1, "cap"], maxChars: 48 },
      { id: "stations.0.name", path: ["stations", 0, "name"], maxChars: 22 },
      { id: "labels.dest", path: ["labels", "dest"], maxChars: 20 },
    ],
    static: [], optional: [],
    okSame: [/^stations\.0\.name$/, /^labels\.dest$/],
    ban: [/giá\s*thuê/i, /triệu|tỷ|\/\s*tháng/i, /chính chủ/i, /cho thuê ngay/i, /\d+\s*phút/i, /\d+\s*giây/i],
  },
  "review": {
    // 21/12/2026: kit Review nhà = tour căn hộ từ footage (tools/house-review/tour). Chỉ điền chữ hook + thẻ kết;
    // nhãn thiết bị gắn toạ độ trên footage nên người dùng đặt bằng ảnh lưới, không sinh từ đề.
    mode: "knowledge", musicOnly: true, sampleDir: "~/.claude/skills/sokinl-house-review-9x16/template",
    brief: "Video tour căn hộ ~40 giây từ footage người dùng quay. Điền: hook (kicker = loại căn ngắn, vd «Căn hộ 2PN · 2WC»; ten = tên dự án/căn kết thúc bằng dấu chấm; phu = khu vực), thẻ kết (kicker, ten, 4–7 dòng tick là THIẾT BỊ/TIỆN NGHI người dùng nêu trong đề, mỗi dòng ≤ 28 ký tự; cta mời hẹn xem). Chỉ ghi thứ đề nêu; không bịa hãng, giá, diện tích, view, «cao cấp».",
    paths: [
      { id: "hook.kicker", path: ["hook", "kicker"], maxChars: 34 },
      { id: "hook.ten", path: ["hook", "ten"], maxChars: 16 },
      { id: "hook.phu", path: ["hook", "phu"], maxChars: 40 },
      { id: "ket.kicker", path: ["ket", "kicker"], maxChars: 40 },
      { id: "ket.ten", path: ["ket", "ten"], maxChars: 16 },
      { id: "ket.cta", path: ["ket", "cta"], maxChars: 32 },
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ id: `ket.ds.${i}`, scene: "ket", path: ["ket", "ds", i], maxChars: 28 })),
    ],
    static: [], optional: [/^hook\.phu$/, /^ket\.ds\.[4-6]$/], okSame: [/^ket\.cta$/],
    ban: [/diamond sky/i, /vạn phúc/i, /bosch/i, /\d+\s*(tỷ|triệu)/i],
  },

  "stickman-meme": {
    mode: "seller", musicOnly: true,
    brief: "Meme người que 8 giây lặp vòng, 2 nhân vật ở quầy (khách a, người bán b), MỘT twist ở biển treo. Chữ ngắn, đời thường, có dấu. Không số liệu, không chép câu lệnh, không ghi '8 giây', 'meme' lên hình.",
    roles: { "text": "Dòng chữ lớn ≤ 24 ký tự, gợi tình huống", "lines": "lines.0 = câu đầu của khách (a); lines.1 = người quầy đáp ngắn (b); lines.2 = khách hỏi tiếp (a)", "sign": "Câu chốt bẻ lái ≤ 28 ký tự, in hoa" },
    paths: [
      { id: "text.value", scene: "text", path: ["text", "value"], maxChars: 24 },
      { id: "lines.0.text", scene: "lines", path: ["lines", 0, "text"], maxChars: 24 },
      { id: "lines.1.text", scene: "lines", path: ["lines", 1, "text"], maxChars: 18 },
      { id: "lines.2.text", scene: "lines", path: ["lines", 2, "text"], maxChars: 24 },
      { id: "sign.text", scene: "sign", path: ["sign", "text"], maxChars: 28 },
    ],
    static: [], optional: [/^lines\.2\.text$/], okSame: [],
    ban: [/\d+\s*giây/i, /meme/i, /không bịa/i],
  },
  // tiep31 (21/12/2026): food-recipe dựng từ storyboard.json mẫu («Trứng chiên cà chua»); Studio chỉ viết lại lời đọc
  // nên video ra tên món/bước của mẫu trong khi giọng đọc món khác. Điền lại mọi ô chữ của storyboard theo đề.
  "food-recipe": {
    mode: "knowledge",
    sampleDir: "~/.claude/skills/sokinl-food-recipe-9x16/template",
    brief: "Công thức MỘT món, 7 cảnh: món → thời gian/khẩu phần → 3 bước (mỗi bước: việc làm, định lượng, thời gian) → món hoàn thành + mẹo → lưu lại. Định lượng và thời gian là đề xuất của công thức, viết nhất quán giữa các ô (chip = tổng). Không claim sức khoẻ, không nói calo, không bịa nguồn gốc món.",
    roles: {
      "s01-hero": "dish = tên món đúng đề; tag = nhãn ngắn (vd CÔNG THỨC 3 BƯỚC)",
      "s02-meta": "dish = tên món; chip = 'N BƯỚC · X PHÚT · Y NGƯỜI' khớp các bước; minutes = X (số, đúng tổng thời gian 3 bước); servings = Y (số, đúng chip)",
      "s03-step1": "title = tên bước in hoa ≤ 22 ký tự; text = việc làm 1 câu; quantity = định lượng ngắn, mỗi lượng kèm tên nguyên liệu (vd '4 trứng · 400ml sữa tươi'), không để số trơ; time = thời gian bước",
      "s04-step2": "như bước 1", "s05-step3": "như bước 1",
      "s06-finale": "dish = tên món; callout = cách ăn/cách dọn ngắn; tip = 'Mẹo: …'",
      "s07-cta": "action = 2–4 từ (vd Lưu để làm); sub = câu mời ngắn",
    },
    paths: [
      ...[0, 1, 5].map((i) => ({ id: `${["s01-hero", "s02-meta", "", "", "", "s06-finale"][i]}.dish`, path: ["scenes", i, "dish"], maxChars: 26 })),
      { id: "s01-hero.tag", path: ["scenes", 0, "tag"], maxChars: 22 },
      { id: "s02-meta.chip", path: ["scenes", 1, "chip"], maxChars: 30 },
      // tiep31g: ô số của cảnh meta (minutes, servings) trước giữ số mẫu 10/2 → lệch chip «45 PHÚT · 4 NGƯỜI».
      { id: "s02-meta.minutes", path: ["scenes", 1, "minutes"] },
      { id: "s02-meta.servings", path: ["scenes", 1, "servings"] },
      ...[2, 3, 4].flatMap((i) => [["quantity", 34], ["time", 12]].map(([k, m]) => ({ id: `s0${i + 1}-step${i - 1}.${k}`, scene: `s0${i + 1}-step${i - 1}`, path: ["scenes", i, k], maxChars: m }))),
      { id: "s06-finale.callout", path: ["scenes", 5, "callout"], maxChars: 26 },
      { id: "s06-finale.tip", path: ["scenes", 5, "tip"], maxChars: 44 },
      { id: "s07-cta.action", path: ["scenes", 6, "action"], maxChars: 18 },
    ],
    freeUnits: /^(ml|gam|g|gram|kg|phút|giờ|tiếng|quả|trái|thìa|muỗng|chén|bát|người|bước|lần|độ|lít|củ|cây|lát|miếng)$/i,
    static: [], optional: [/\.tip$/],
    okSame: [/^s01-hero\.tag$/, /^s07-cta\.(action|sub)$/],
    ban: [/calo|kcal|giảm cân|tốt cho sức khoẻ|chữa/i, /trứng chiên cà chua/i],
  },
  // 22/12/2026: trước đó Studio không đưa mô tả của người dùng vào kit này, đề nào cũng ra bài mẫu. Kit đọc chữ ở data/storyboard.json.
  "saas-demo": {
    mode: "seller",
    musicOnly: true,
    sampleDir: "~/.claude/skills/sokinl-motion-saas-demo-9x16",
    brief: "Demo MỘT phần mềm/web-app, chỉ nhạc, chữ ngắn trên hình cạnh ảnh chụp giao diện thật. Chỉ dùng điều người dùng nói về phần mềm; không bịa tính năng, số liệu, số khách hàng, giá, đánh giá.",
    roles: {
      "hook": "kicker = tên phần mềm (đúng như người dùng viết); title = việc người xem làm được, một câu ngắn",
      "feature-1": "title = tên bước/tính năng đầu (2-4 từ); text = làm gì, được gì, một câu",
      "feature-2": "bước/tính năng thứ hai, như trên",
      "feature-3": "bước/tính năng thứ ba; người dùng chỉ nói hai thì bỏ cảnh. Liên hệ, dùng thử, mua hàng KHÔNG phải tính năng: để ở cảnh cta",
      "cta": "sub = phần mềm này cho ai/để làm gì; cta = lời mời 2-4 từ; note = địa chỉ web hoặc kênh liên hệ người dùng nói (không nói thì để trống)",
    },
    paths: [
      { id: "hook.kicker", path: ["scenes", 0, "kicker"], maxChars: 24 },
      { id: "hook.title", path: ["scenes", 0, "title"], maxChars: 36 },
      ...[1, 2, 3].flatMap((i) => [
        { id: `feature-${i}.title`, path: ["scenes", i, "title"], maxChars: 20 },
        { id: `feature-${i}.text`, path: ["scenes", i, "text"], maxChars: 56 },
      ]),
      { id: "cta.sub", path: ["scenes", 4, "sub"], maxChars: 56 },
      { id: "cta.cta", path: ["scenes", 4, "cta"], maxChars: 20 },
      { id: "cta.note", path: ["scenes", 4, "note"], maxChars: 32 },
    ],
    pathsOnly: true,
    droppable: ["feature-3"],
    static: [], optional: [/^cta\.note$/],
    okSame: [/^cta\.cta$/],
    distinct: [/^feature-\d\.title$/],
  },
};

/** Kit đi đường "điền lại bảng hình" (viết bằng board-fill.mjs, có tìm hiểu + duyệt nội dung). */
export const FILL_KITS = new Set(Object.keys(BOARD_SPECS));
