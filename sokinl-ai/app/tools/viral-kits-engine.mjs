import { buildProjectFlowPlan, KIT_FLOW_STRATEGY } from "./google-flow-router.mjs";
/**
 * viral-kits-engine.mjs — Hệ thống Viral hóa & Định hướng Nội dung Chuyên biệt cho TOÀN BỘ 40 Kit trên SoKinL Studio.
 *
 * Áp dụng triết lý "Quy Luật Content Việt" + "Sản Phẩm Có Bản Sắc" (chuẩn đã thành công trên `kids-story`):
 *   1. Gửi riêng cho 1 người cụ thể qua Zalo (cấm "Xin chào mọi người / các bạn ơi").
 *   2. Hook 3 giây đầu mở vòng tò mò bằng âm thanh tượng thanh, con số thật (tiền đồng, phút, km, %),
 *      nỗi đau sát sườn hoặc nghịch lý trực diện.
 *   3. Câu trước bán câu sau: mỗi cảnh chỉ hé lộ vừa đủ để cảnh tiếp theo trở nên bắt buộc phải xem.
 *   4. Gỡ nghi ngờ đúng lúc (giây 6–12): chặn ngay lý do người xem định lướt đi bằng 1 câu thực tế.
 *   5. Cơ chế đặc trưng theo từng Kit (Signature Mechanic):
 *      - kids-story: Điệp khúc có vần (Refrain) lặp >= 2 lần (cảnh 3 & 6) + Call & Response + Đố bé tối nay.
 *      - farm / product-promo / product-launch / unboxing: Hàng thật giá thật, quy ra bữa ăn/lần dùng, chốt Zalo rõ ràng.
 *      - tech / system-decode / app-teardown / saas-demo: Mổ cơ chế + điểm nghẽn (bottleneck) + thông số quy đổi.
 *      - option-compare / myth-busting: Đặt lên bàn cân / Đóng dấu SAI lời đồn + 2 bằng chứng có nguồn + Khung quyết định.
 *      - food-recipe / learning-path / whiteboard-draw / math-formula / animated-lecture: Định lượng chính xác từng bước,
 *        mốc tuần tự kiểm được ngay, công thức gắn với tiền thật/đời thật.
 *      - travel-spot / property / review: Lịch trình theo buổi / Số km & số phút thực tế / Giá tham khảo kèm tháng + Lưu ý xương máu.
 *      - book-summary / science-paper / cinematic-explain / paper-collage / woodcut-film / documentary / news-reel:
 *        Mở bằng 1 chi tiết/trích dẫn đắt giá, dẫn chứng có nguồn/tác giả, kết bằng 1 việc làm trong 24h hoặc trả lời câu hỏi lớn.
 */

import fs from "node:fs";
import path from "node:path";
import { KIT_TITLE_MAX, sanitizeExplainerScript, trimAtWord, trimTitleSemantically } from "./draft-validate.mjs";

const readJsonSafe = (p, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

const writeJsonAtomic = (p, obj) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + "\n");
  fs.renameSync(tmp, p);
};

/* ============================================================================
   1. BẢN ĐỒ ĐỊNH HƯỚNG VIRAL CHO TOÀN BỘ 40 KIT (KIT_VIRAL_DNA)
   ============================================================================ */
export const KIT_VIRAL_DNA = {
  "kids-story": {
    id: "kids-story",
    name: "Kể chuyện thiếu nhi",
    cat: "story",
    audience: "Phụ huynh mở cho con 3–8 tuổi nghe trước giờ đi ngủ (Dual-Audience: cuốn cả bé lẫn bố mẹ)",
    hookRule: "Mở 3s bằng từ tượng thanh (Ùm, Lộp bộp, Cốc cốc, Xoẹt) + hình ảnh/câu hỏi kỳ thú; CẤM mở bằng 'Ngày xửa ngày xưa'",
    progressionRule: "7 cảnh sách tranh theo nhịp 3 thử thách (Rule of Three) + câu điệp khúc có vần (Refrain) lặp nguyên văn ở cảnh 3 và cảnh 6",
    doubtRemover: "Giọng đọc ấm áp, từ vựng đơn giản cho bé 3–6 tuổi, không thuyết giáo khô khan",
    payoffRule: "Bài học nhẹ nhàng <= 18 từ + 1 câu 'Đố bé tối nay' để bé trò chuyện cùng bố mẹ trước khi ngủ",
    sceneCount: 7,
    voice: "Ngọc Linh",
  },
  "english-learning": {
    id: "english-learning",
    name: "Dạy con tiếng Anh",
    cat: "edu",
    audience: "Phụ huynh có con 6–11 tuổi hoặc người Việt hay dịch từng chữ từ tiếng Việt sang tiếng Anh",
    hookRule: "Đưa ngay câu tiếng Anh sai mà 90% người Việt nói mỗi ngày lên giây đầu tiên (ví dụ: 'I am agree', 'I very like')",
    progressionRule: "Chỉ ra vì sao dịch word-by-word bị sai -> Câu chuẩn bản xứ + phiên âm IPA + từ nhấn trọng âm -> Ghép vào hội thoại thật",
    doubtRemover: "Giải thích bằng mẹo 5 giây không dùng thuật ngữ ngữ pháp phức tạp",
    payoffRule: "1 câu đố điền từ 3 giây cuối video để bố mẹ và con đọc to theo ngay",
    sceneCount: 6,
    voice: null,
  },
  "farm": {
    id: "farm",
    name: "Bán nông sản",
    cat: "sell",
    audience: "Người nội trợ, dân văn phòng muốn mua nông sản/đặc sản thật tận vườn, sợ hàng pha trộn hoặc ngâm thuốc",
    hookRule: "Mở bằng khoảnh khắc thu hoạch thật tại vườn/bếp sáng nay + 1 chi tiết cảm quan (mùi thơm, độ giòn, giọt mật đặc)",
    progressionRule: "Cảnh 1 Hook cảm quan -> Cảnh 2 Nguồn gốc vườn & mẻ mới -> Cảnh 3 Cận cảnh chất lượng thật -> Cảnh 4 Cách dùng/bảo quản -> Cảnh 5 Giá tham khảo + Nhắn Zalo",
    doubtRemover: "Gỡ ngay nỗi sợ hàng pha/hàng cũ bằng cam kết kiểm hàng thực tế và mốc ngày thu hoạch",
    payoffRule: "Báo giá rõ ràng kèm mốc tháng/năm và lời mời nhắn Zalo giữ phần mẻ hôm nay",
    sceneCount: 5,
    voice: "Ngọc Huyền",
  },
  "tech": {
    id: "tech",
    name: "Giải thích công nghệ",
    cat: "edu",
    audience: "Người dùng phổ thông hoặc dân công nghệ muốn hiểu bản chất 1 công nghệ/thiết bị trong 60 giây mà không bị ngợp thuật ngữ",
    hookRule: "Mở bằng 1 con số chênh lệch thực tế hoặc nghịch lý (ví dụ: 'Nhanh hơn 2,4 lần nhưng tốn ít pin hơn nhờ đâu?')",
    progressionRule: "Hook nghịch lý -> Cơ chế lõi vẽ thành sơ đồ luồng 2–3 bước -> Thông số thực tế quy ra trải nghiệm hàng ngày -> Khi nào nên/không nên nâng cấp -> Chốt + Nguồn",
    doubtRemover: "Quy mọi thông số (MHz, nm, TOPS, W) ra thứ người xem cảm nhận được (số phút sạc, độ trễ, tiền điện)",
    payoffRule: "1 quy tắc chọn mua trong 1 câu + trích dẫn nguồn chuẩn xác",
    sceneCount: 5,
    voice: "Hải Đăng",
  },
  "option-compare": {
    id: "option-compare",
    name: "So sánh lựa chọn",
    cat: "edu",
    audience: "Người đang phân vân giữa 3–4 lựa chọn, sợ mua nhầm món đắt mà không hợp nhu cầu",
    hookRule: "Đặt thẳng 3–4 lựa chọn lên bàn cân ngay giây 1 kèm cảnh báo 'Chọn nhầm là tốn gấp đôi thời gian/tiền bạc'",
    progressionRule: "Cảnh 1 Bàn cân -> Cảnh 2..4 Điểm ăn tiền & điểm yếu chí mạng của từng lựa chọn -> Cảnh cuối Khung quyết định 'Nếu bạn X chọn A, nếu Y chọn B'",
    doubtRemover: "Không khen tất cả: mỗi lựa chọn đều chỉ rõ 1 nhược điểm thật để giữ niềm tin tuyệt đối",
    payoffRule: "Chốt dứt khoát 1 cái tên đáng xuống tiền nhất cho người mới",
    sceneCount: 5,
    voice: "Hải Đăng",
  },
  "explainer": {
    id: "explainer",
    name: "Giải thích quy trình",
    cat: "edu",
    audience: "Chủ hộ kinh doanh, quản lý hoặc người làm nghề đang mất 1–2 tiếng mỗi tối làm việc thủ công lặp đi lặp lại",
    hookRule: "Chỉ thẳng cảnh làm tay cực nhọc mỗi tối (chép sổ nợ, tổng hợp đơn, nhắn từng khách) và số giờ bị đốt",
    progressionRule: "3 bước làm tay dễ sai sót -> Điểm chuyển giao cho phần mềm/AI -> 3 bước tự động hóa đối chiếu Trước vs Sau",
    doubtRemover: "Khẳng định không cần biết lập trình hay đổi quy trình phức tạp, dùng ngay trên điện thoại",
    payoffRule: "Con số giờ/tiền tiết kiệm được mỗi tháng + việc đầu tiên áp dụng ngay hôm nay",
    sceneCount: 6,
    voice: "Thiện Minh",
  },
  "comic": {
    id: "comic",
    name: "Truyện tranh ra mắt",
    cat: "story",
    audience: "Khách hàng trẻ, cộng đồng theo dõi thương hiệu cần một màn thông báo ra mắt bùng nổ, không nhàm chán",
    hookRule: "Khung 1 mở bằng tình huống kịch tính + chữ tượng thanh halftone (BÙM! XOẸT! KHOAN ĐÃ!)",
    progressionRule: "Khung 1 Sự cố/Ngóng chờ -> Khung 2 Hé lộ vũ khí mới -> Khung 3 Cú nổ thông số/số lượng -> Khung 4 Chốt ngày giờ mở bán",
    doubtRemover: "Nhịp cắt nhanh theo beat 110 BPM, mỗi khung đúng 1 thông tin đắt giá",
    payoffRule: "Câu khẩu hiệu ngắn gọn + mốc thời gian/số lượng giới hạn",
    sceneCount: 4,
    voice: "Thanh Bình",
  },
  "product-promo": {
    id: "product-promo",
    name: "Quảng cáo shop",
    cat: "sell",
    audience: "Khách lướt nhanh TikTok/Reels muốn xem mẫu mới, phom dáng thật và giá tiền ngay trong 15–20 giây",
    hookRule: "Đưa mẫu đẹp nhất + mức giá sốc hợp lý lên ngay khung đầu tiên (không chào hỏi, không logo rườm rà)",
    progressionRule: "Lướt nhanh 3–5 mẫu/góc cận chất liệu -> Nhấn điểm khác biệt lớn nhất -> Bảng giá rõ ràng -> Chốt kênh đặt",
    doubtRemover: "Cam kết hình chụp thật tại shop, báo đúng giá ngay trên màn hình không bắt 'inbox giá'",
    payoffRule: "Tag giá nổi bật + lời nhắc nhắn Zalo/Shopee chọn màu trước khi hết size",
    sceneCount: 5,
    voice: "Thùy Dung",
  },
  "profile-intro": {
    id: "profile-intro",
    name: "Giới thiệu hồ sơ",
    cat: "story",
    audience: "Đối tác, khách hàng B2B hoặc nhà tuyển dụng cần đánh giá năng lực thực chiến của chuyên gia trong 40 giây",
    hookRule: "Định vị ngay trong 3 giây: 'Ai + Bao nhiêu năm kinh nghiệm + Giải quyết bài toán gì tốt nhất'",
    progressionRule: "Định vị nghề nghiệp -> 3 cột mốc năm kèm con số thành tựu kiểm chứng được -> Triết lý làm nghề -> Liên hệ hợp tác",
    doubtRemover: "Nói bằng con số công trình/dự án thật và nguồn đối chiếu, không dùng tính từ tự khen sáo rỗng",
    payoffRule: "Thông tin liên hệ/website trang trọng ở khung kết 16:9",
    sceneCount: 5,
    voice: null,
  },
  "big-canvas": {
    id: "big-canvas",
    name: "Bản đồ tư duy lớn",
    cat: "edu",
    audience: "Người học, người làm việc trí óc muốn nhìn thấy toàn cảnh 1 chủ đề phức tạp trên 1 tờ giấy duy nhất",
    hookRule: "Mở bằng câu hỏi: 'Vì sao đọc hàng chục bài rời rạc vẫn không hiểu bức tranh tổng thể của X?'",
    progressionRule: "Tâm bản đồ (Luận đề trung tâm) -> Camera đi theo nét bút vẽ lần lượt 4–6 nhánh màu -> Thu phóng toàn cảnh kết nối các nhánh",
    doubtRemover: "Mỗi nhánh chỉ giữ 1 từ khóa + 1 con số thực tế để nhìn 3 giây là nhớ cấu trúc",
    payoffRule: "Zoom out toàn bộ bản đồ tư duy ở 3 giây cuối để người xem chụp màn hình/lưu video lại",
    sceneCount: 6,
    voice: "Hải Đăng",
  },
  "life-problem": {
    id: "life-problem",
    name: "Giải thích vấn đề cuộc sống",
    cat: "edu",
    audience: "Người dân đô thị, người đi làm quan tâm tới hạ tầng, quy hoạch, giá cả, bảo hiểm, thủ tục sát sườn túi tiền",
    hookRule: "Mở bằng câu hỏi gắn liền với con số gây ngạc nhiên trong đời sống (ví dụ: '19,7 km mà có tới 14 ga', 'Vì sao vé máy bay nội địa đắt hơn đi Thái?')",
    progressionRule: "6 nhịp: Hook câu hỏi số liệu -> Bối cảnh không gian/bản đồ đêm -> Câu đố con số -> Bóc tách cơ chế thật sự -> Đối chiếu 2 góc nhìn -> Câu chốt nhớ lâu",
    doubtRemover: "Mọi con số đều gắn nguồn chính thống trong facts.md, giải thích trung lập bằng cơ chế kinh tế/hạ tầng",
    payoffRule: "1 câu đúc kết sắc sảo giúp người xem hiểu ngay bản chất khi đi qua tuyến đường/vấn đề đó",
    sceneCount: 6,
    voice: "Thiện Minh",
  },
  "property": {
    id: "property",
    name: "Vị trí BĐS",
    cat: "sell",
    audience: "Người mua nhà ở thật hoặc nhà đầu tư cần biết chính xác từ dự án đi tới chỗ làm/trường học/metro mất bao nhiêu phút",
    hookRule: "Mở bằng tọa độ thực tế + con số phút di chuyển thật tới trục giao thông chính (cấm viết 'vị trí kim cương/đắc địa')",
    progressionRule: "Ảnh thực tế dự án -> Bản đồ tuyến đường thật -> Điểm dừng 1 (Metro/Trục chính: X km · Y phút) -> Điểm dừng 2 (Chợ/Trường/Khu CNC) -> Chốt kết nối",
    doubtRemover: "Hiển thị rõ số km và số phút đo trên tuyến đường thực tế thay vì vẽ đường chim bay",
    payoffRule: "Tóm tắt 3 kết nối đắt giá nhất trong 1 khung hình cuối",
    sceneCount: 5,
    voice: null,
  },
  "review": {
    id: "review",
    name: "Review nhà",
    cat: "sell",
    audience: "Người đang tìm mua/thuê căn hộ, muốn thấy căn thật và thiết bị thật trước khi hẹn xem",
    hookRule: "Tên căn/dự án + loại căn trong 3 giây đầu, đặt trên cảnh đẹp nhất của footage",
    progressionRule: "Hook tên căn -> đi qua từng phòng theo footage -> thẻ kết: danh sách thiết bị nhìn thấy + lời mời hẹn xem",
    doubtRemover: "Chỉ nêu thứ nhìn thấy trong video; giá, diện tích chỉ khi có nguồn + ngày",
    payoffRule: "Mời hẹn xem căn, kèm cách liên hệ người dùng cung cấp",
    sceneCount: 6,
    voice: null,
  },
  "kinetic-type": {
    id: "kinetic-type",
    name: "Chữ động theo nhạc",
    cat: "story",
    audience: "Người lướt mạng xã hội bị thu hút bởi nhịp phách mạnh, câu chữ sắc lẹm và con số giật mình trong 15 giây",
    hookRule: "Khung 1 (`kt-hook`): Đập đúng 2–3 từ khóa cực mạnh chiếm trọn tâm màn hình (ví dụ: 'MUA RẺ', 'ĐỪNG BẬN RỘN')",
    progressionRule: "5 nhịp 96 BPM: `kt-hook` (2–3 từ) -> `kt-quote` (2 dòng đối lập) -> `kt-number` (1 con số biết nói) -> `kt-payoff` (cú lật tư duy) -> `kt-outro`",
    doubtRemover: "Tối đa 5 từ mỗi dòng, tương phản cực đại để xem không bật tiếng vẫn bị cuốn tới giây cuối",
    payoffRule: "Câu chốt 1 dòng găm thẳng vào trí nhớ người xem",
    sceneCount: 5,
    voice: null,
  },
  "saas-demo": {
    id: "saas-demo",
    name: "Chạy thử phần mềm",
    cat: "sell",
    audience: "Chủ shop, chủ doanh nghiệp SME muốn thấy phần mềm chạy thật trên màn hình chứ không muốn nghe lời quảng cáo chung chung",
    hookRule: "Mở bằng cảnh lỗi/chậm khi làm tay -> Chuyển ngay sang giao diện phần mềm xử lý xong trong 3 giây",
    progressionRule: "Nỗi đau vận hành -> Tính năng 1 (Tổng quan trực quan) -> Tính năng 2 (Thao tác tự động) -> Tính năng 3 (Báo cáo tức thì) -> Con số giờ/chi phí tiết kiệm",
    doubtRemover: "Quay/chụp trực tiếp màn hình giao diện thật, con trỏ chuột chỉ đúng nút bấm dễ hiểu",
    payoffRule: "Con số kết quả thực tế + lời mời dùng thử ngay hôm nay",
    sceneCount: 5,
    voice: "Mai Anh",
  },
  "app-teardown": {
    id: "app-teardown",
    name: "Bung máy",
    cat: "sell",
    audience: "Người mê đồ công nghệ, khách hàng muốn soi tận ruột linh kiện bên trong trước khi xuống tiền mua thiết bị",
    hookRule: "Cảnh 1 (`at-hero`): Packshot sản phẩm sắc nét kèm câu hỏi 'Bên trong lớp vỏ này có gì mà chịu tải/chống ồn tốt thế?'",
    progressionRule: "5 cảnh 96 BPM: `at-hero` (Packshot) -> `at-exploded` (Tách 4 lớp linh kiện Z-axis) -> `at-macro` (Soi cận cảnh 1 linh kiện đắt nhất) -> `at-specs` (3 thông số kỹ thuật thật) -> `at-outro`",
    doubtRemover: "Khoe đúng tên chất liệu, chip, lõi đồng/titanium và thông số đo kiểm thật",
    payoffRule: "Bảng 3 thông số kỹ thuật ăn tiền nhất + mức giá niêm yết",
    sceneCount: 5,
    voice: null,
  },
  "footage-bum": {
    id: "footage-bum",
    name: "Video tự quay",
    cat: "story",
    audience: "Chuyên gia, chủ kênh cá nhân, chủ shop tự quay talking-head muốn giữ nhịp nhanh, không giây chết, có thẻ bum nổi bật",
    hookRule: "Cắt thẳng vào câu nói đắt giá nhất trong 2.5 giây đầu (loại bỏ hoàn toàn đoạn lấy hơi, 'ờ à', 'xin chào')",
    progressionRule: "Câu mở đầu đánh trúng nỗi đau -> Luận điểm 1 kèm thẻ bum số liệu -> Luận điểm 2 kèm ví dụ thật -> Bài học rút ra -> Câu hỏi thảo luận",
    doubtRemover: "Thẻ bum neo thông minh ở vùng an toàn (<480px hoặc >1220px), tuyệt đối không che mặt người nói",
    payoffRule: "Nhấn mạnh từ khóa cốt lõi trên phụ đề karaoke và mời người xem để lại góc nhìn",
    sceneCount: 5,
    voice: "footage",
  },
  "unboxing": {
    id: "unboxing",
    name: "Mở hộp sản phẩm",
    cat: "sell",
    audience: "Khách mua hàng online muốn tận mắt thấy hộp hàng thật, phụ kiện đi kèm và chất lượng hoàn thiện trước khi đặt",
    hookRule: "Nhịp 1 (0–3s): Cảnh rạch seal/mở nắp hộp thật kèm câu mồi 'Bỏ ra X nghìn mở hộp xem bên trong có đúng như lời đồn?'",
    progressionRule: "4 nhịp chuẩn: Mở niêm phong hộp -> Bày toàn bộ phụ kiện bên trong -> Soi cận 3 chi tiết/thông số đắt giá nhất -> Báo giá & kênh đặt hàng",
    doubtRemover: "Dùng ảnh chụp thật tại bàn đóng hàng của shop để khách yên tâm 'nhận hàng y hình'",
    payoffRule: "Tổng kết 3 món nhận được trong hộp + mức giá + nhắn Zalo/Shopee",
    sceneCount: 4,
    voice: "Thùy Dung",
  },
  "food-recipe": {
    id: "food-recipe",
    name: "Món ăn 30 giây",
    cat: "edu",
    audience: "Người nội trợ, người đi làm bận rộn muốn nhìn thấy món ngon hoàn chỉnh ngay giây đầu và công thức nấu chuẩn từng gram/phút",
    hookRule: "Cảnh 1 (`hero`): Đưa ngay đĩa món ăn thành phẩm nóng hổi, bóng đẹp lên giây 0 kèm thời gian nấu (ví dụ: 'Thịt kho trứng mềm rục trong 15 phút')",
    progressionRule: "Đúng 7 cảnh: `hero` (Thành phẩm) -> `meta` (3 bước · X phút · Y người ăn) -> `step1` (Sơ chế/Ướp kèm số gram/muỗng) -> `step2` (Chế biến kèm lửa & số phút) -> `step3` (Hoàn thiện + mẹo nhỏ) -> `finale` (Thưởng thức nóng) -> `cta` (Lưu công thức)",
    doubtRemover: "Tuyệt đối không viết 'một ít', 'vừa đủ': mọi bước đều ghi rõ bao nhiêu gram, mấy muỗng canh, nấu mấy phút",
    payoffRule: "Mẹo 1 dòng giúp món ăn không bị đắng/khô + lời mời lưu ngay công thức để chiều nay ra bếp",
    sceneCount: 7,
    voice: "Hải Đăng",
  },
  "book-summary": {
    id: "book-summary",
    name: "Tóm tắt sách 90 giây",
    cat: "edu",
    audience: "Người đi làm, người yêu sách muốn nắm trọn 3 tư tưởng đắt giá nhất của một cuốn sách và áp dụng ngay trong 24 giờ",
    hookRule: "Cảnh 1 (`hook`): Mở bằng 1 câu trích dẫn nguyên văn đắt giá nhất (<= 25 từ) từ cuốn sách",
    progressionRule: "6 cảnh: `hook` (Trích dẫn <= 25 từ) -> `stakes` (Nỗi đau thực tế của người xem) -> `idea1` (Bài học 1 + ví dụ đời thường) -> `idea2` (Bài học 2 + ví dụ) -> `idea3` (Bài học 3 + ví dụ) -> `action` (1 việc nhỏ làm được ngay trong 24h + credit tên sách & tác giả)",
    doubtRemover: "Không tóm tắt lan man cả cuốn sách; mỗi ý đều gắn với một tình huống đời thường tại Việt Nam",
    payoffRule: "1 hành động cụ thể mất dưới 5 phút tối nay + ghi rõ tên sách và tác giả theo Điều 25 Luật SHTT",
    sceneCount: 6,
    voice: "Hải Đăng",
  },
  "travel-spot": {
    id: "travel-spot",
    name: "Điểm đến du lịch",
    cat: "story",
    audience: "Người chuẩn bị đi du lịch cuối tuần cần một lịch trình 2 ngày chia sẵn Sáng – Chiều – Tối hợp lý, vừa sức, không bị chặt chém",
    hookRule: "Cảnh 1 (`s01-hook`): Khung hình đẹp nhất của điểm đến + tổng thời gian & điểm đặc sắc nhất",
    progressionRule: "7 cảnh: `s01-hook` (Điểm nhấn) -> `s02-overview` (Định vị di chuyển & thời điểm đẹp nhất) -> `s03-day1-am` (Sáng Ngày 1 + lý do đi sớm) -> `s04-day1-pm` (Chiều Ngày 1 + góc ngắm hoàng hôn) -> `s05-day2-am` (Sáng Ngày 2) -> `s06-day2-pm` (Chiều Ngày 2 + ẩm thực) -> `s07-note` (1 lưu ý thực tế xương máu)",
    doubtRemover: "Mỗi điểm dừng nêu rõ vì sao nên đi vào khung giờ đó (tránh nắng, vắng đoàn khách, ánh sáng đẹp)",
    payoffRule: "1 kinh nghiệm thực tế (mang giày gì, đi giờ nào) khiến người xem phải bấm Lưu video ngay",
    sceneCount: 7,
    voice: "Ngọc Huyền",
  },
  "hiring": {
    id: "hiring",
    name: "Tuyển dụng",
    cat: "sell",
    audience: "Ứng viên đang tìm việc thật cần biết ngay: làm việc gì, ở đâu, lương bao nhiêu một tháng, có bao ăn không và nộp cho ai",
    hookRule: "Cảnh 1 (`s01-hook`): Hiện rõ Vị trí tuyển + Khoảng thu nhập thật ngay trong 3 giây đầu (cấm giấu lương hoặc ghi 'lương thỏa thuận hấp dẫn')",
    progressionRule: "6 cảnh: `s01-hook` (Vị trí + Mức lương + Địa điểm) -> `s02-tasks` (3 đầu việc hàng ngày) -> `s03-reqs` (3 yêu cầu đo kiểm được) -> `s04-perks` (Quyền lợi thật: ăn ca, phụ cấp, thử việc) -> `s05-apply` (Cách ứng tuyển đơn giản) -> `s06-cta` (Hạn nhận & Số liên hệ)",
    doubtRemover: "Yêu cầu viết cụ thể thứ kiểm tra được (sức khỏe, ca làm, kỹ năng), không viết khẩu hiệu 'chăm chỉ, nhiệt huyết'",
    payoffRule: "Nhắn thẳng Zalo hoặc gọi số điện thoại nhận việc trước ngày hạn chót",
    sceneCount: 6,
    voice: "Hải Đăng",
  },
  "learning-path": {
    id: "learning-path",
    name: "Lộ trình học",
    cat: "edu",
    audience: "Người mới bắt đầu (con số 0) muốn chinh phục 1 kỹ năng/mục tiêu cụ thể nhưng hay bỏ cuộc vì không biết tuần đầu làm gì",
    hookRule: "Cảnh 1 (`s01-hook`): Nêu rõ mục tiêu đo được + Tổng số tuần + Cam kết mỗi tuần chỉ cần X buổi (ví dụ: 'Từ 0 đến chạy 5km trong 8 tuần')",
    progressionRule: "5 cảnh: `s01-hook` (Mục tiêu & Tổng số tuần) -> `s02-tuan12` (Mốc 1: Khởi động cực dễ) -> `s03-tuan34` (Mốc 2: Nâng nhịp có kiểm soát) -> `s04-tuan56` (Mốc 3: Vượt ngưỡng bền) -> `s05-tuan78` (Mốc 4: Cán đích + Cách tự đo kết quả)",
    doubtRemover: "Mốc Tuần 1–2 được thiết kế nhẹ nhàng (15–20 phút) để ai cũng làm được ngay hôm nay mà không sợ quá sức",
    payoffRule: "Chỉ số tự kiểm tra cuối mỗi chặng + lời mời lưu lộ trình về tập theo từng tuần",
    sceneCount: 5,
    voice: "Thanh Bình",
  },
  "myth-busting": {
    id: "myth-busting",
    name: "Gỡ hiểu lầm",
    cat: "edu",
    audience: "Người tiêu dùng, người quan tâm sức khỏe/công nghệ đang hoang mang vì một lời đồn truyền miệng phổ biến",
    hookRule: "Cảnh 1 (`s01-hook`): Phát biểu thẳng SỰ THẬT khẳng định thuận trong <= 12 từ để chặn đứng hiểu lầm ngay lập tức",
    progressionRule: "5 cảnh: `s01-hook` (Sự thật cốt lõi) -> `s02-rumor` (Nêu lời đồn đúng 1 lần + Đóng dấu đỏ SAI) -> `s03-ev1` (Bằng chứng 1: Con số + Nguồn uy tín) -> `s04-ev2` (Bằng chứng 2: Cơ chế thực tế) -> `s05-close` (Nhắc lại sự thật + lời khuyên hành động)",
    doubtRemover: "Dẫn nguồn chính thống mở kiểm chứng được và giải thích đúng cơ chế vật lý/sinh học",
    payoffRule: "Nhắc lại câu sự thật ngắn gọn lần 2 để người xem nhớ đúng và gửi video cho người thân",
    sceneCount: 5,
    voice: "Minh Đức",
  },
  "product-launch": {
    id: "product-launch",
    name: "Ra mắt sản phẩm",
    cat: "sell",
    audience: "Khách hàng bận rộn: chỉ cho bạn đúng 15 giây để chứng minh sản phẩm mới giải quyết được 1 nỗi đau hàng ngày của họ",
    hookRule: "Cảnh 1 (`s01-hook`): Gọi thẳng tên sự bất tiện/nỗi đau xảy ra mỗi ngày trong 3 giây (ví dụ: 'Chiên xong, cả nhà ám mùi dầu')",
    progressionRule: "5 cảnh 15 giây: `s01-hook` (Nỗi đau 3s) -> `s02-friction` (Cái giá phải trả mỗi ngày) -> `s03-reveal` (1 cơ chế giải quyết triệt để + 3 điểm mạnh) -> `s04-price` (Mức giá ra mắt) -> `s05-cta` (1 kênh đặt hàng duy nhất)",
    doubtRemover: "Không tham nhồi nhét: đúng 1 nỗi đau, 1 cơ chế, 1 mức giá, 1 nút hành động",
    payoffRule: "Mức giá rõ ràng trên màn hình + CTA nhắn Zalo nhận ưu đãi mở bán",
    sceneCount: 5,
    voice: "Hải Đăng",
  },
  "english-listening": {
    id: "english-listening",
    name: "Luyện nghe tiếng Anh",
    cat: "edu",
    audience: "Người học tiếng Anh giao tiếp trình độ A2–B1 muốn luyện phản xạ nghe qua tình huống ngắn 40 giây mỗi ngày",
    hookRule: "Cảnh 1 (`s01-cover`): Nêu rõ chủ đề tình huống đời sống + Trình độ A2/B1 + Thử thách 'Nghe 5 câu và trả lời 1 câu hỏi cuối bài'",
    progressionRule: "8 cảnh: `s01-cover` (Bìa bài nghe) -> `s02-l1`..`s06-l5` (5 câu tiếng Anh nối thành câu chuyện ngắn, hiện chữ Anh trước, nghĩa Việt sau) -> `s07-q` (Câu hỏi trắc nghiệm A/B/C) -> `s08-a` (Đáp án đúng)",
    doubtRemover: "Tốc độ đọc chuẩn 150 từ/phút, câu ngắn <= 14 từ dùng cùng 1 thì ngữ pháp để người nghe không bị ngợp",
    payoffRule: "Câu hỏi phản xạ ở cảnh 7 kích thích người xem bình luận đáp án A/B/C trước khi cảnh 8 lật mở",
    sceneCount: 8,
    voice: "Samantha (en-US)",
  },
  "system-decode": {
    id: "system-decode",
    name: "Giải mã hệ thống",
    cat: "edu",
    audience: "Người làm vận hành, kỹ thuật, kinh doanh hoặc người tò mò muốn biết 1 hệ thống thực tế chạy qua mấy trạm và hay tắc ở đâu",
    hookRule: "Mở bằng câu hỏi trực diện: 'Một đơn hàng / quy trình X đi qua 5 trạm nào, và vì sao 80% sự cố đều kẹt ở đúng trạm số 4?'",
    progressionRule: "Mở toàn cảnh băng chuyền 5 trạm (`stations[]`) -> Cho luồng chạy thử từ Trạm 01 đến Trạm 03 -> Đèn đỏ báo KẸT tại Trạm 04 (`bottleneck: true`) -> Giải thích cơ chế gây nghẽn -> Cách gỡ nút thắt",
    doubtRemover: "Hiển thị cả 5 trạm ngay từ đầu (các trạm chưa tới để mờ) để người xem nắm toàn bộ dây chuyền",
    payoffRule: "Chỉ ra đúng 1 thao tác kiểm soát ở trạm nghẽn giúp thông suốt toàn hệ thống",
    sceneCount: 6,
    voice: "Thanh Bình",
  },
  "whiteboard-draw": {
    id: "whiteboard-draw",
    name: "Vẽ tay bảng trắng",
    cat: "edu",
    audience: "Chủ quán, người đi làm, học viên muốn hiểu một công thức kinh doanh/kỹ năng qua nét vẽ tay trực quan trên bảng trắng",
    hookRule: "Mở bằng sai lầm mất tiền phổ biến nhất (ví dụ: 'Tính giá vốn chỉ cộng tiền nguyên liệu: bán đắt hàng mà cuối tháng vẫn lỗ!')",
    progressionRule: "Nét bút than vẽ từng khối (`rect`, `brace`, `note`) khớp đúng nhịp câu đọc -> Khoanh màu đỏ gạch vào khoản chi phí/sai lầm hay bị bỏ quên -> Giữ trọn sơ đồ trên bảng",
    doubtRemover: "Tối đa 5 hình vẽ và <= 12 từ viết tay mỗi cảnh, nhìn sơ đồ 3 giây là tự nhẩm tính được",
    payoffRule: "Giữ nguyên sơ đồ hoàn chỉnh ở 3 giây cuối để người xem chụp lại áp dụng ngay",
    sceneCount: 3,
    voice: "Thanh Bình",
  },
  "beat-motion": {
    id: "beat-motion",
    name: "Motion theo nhịp nhạc",
    cat: "story",
    audience: "Khán giả trẻ, người xem intro sự kiện/ra mắt cần năng lượng thị giác bùng nổ khớp từng tiếng trống (beat-sync)",
    hookRule: "Beat 0 (`intro`): Đập cụm từ 2–3 chữ cỡ đại tương phản cao ngay phách đầu tiên",
    progressionRule: "6 khung chữ (<= 4 từ/khung) cắt chính xác trên lưới beat 0 / 8 / 16 / 24 / 32 / 40: `intro` -> `build` -> `build` -> `drop` -> `drop` -> `outro`",
    doubtRemover: "Không dùng câu dài: mỗi khung là một nhát cắt thị giác dứt khoát theo phách nhạc",
    payoffRule: "Cú drop ở beat 24–32 bung thông điệp chính và chốt tên thương hiệu ở beat 40",
    sceneCount: 6,
    voice: null,
  },
  "math-formula": {
    id: "math-formula",
    name: "Giải thích công thức toán",
    cat: "edu",
    audience: "Học sinh, sinh viên, người học tài chính cá nhân sợ nhìn công thức khô khan, cần thấy ý nghĩa thật của từng ký hiệu",
    hookRule: "Cảnh 1 (`mf-hook`): Đặt câu hỏi thực tế gắn với tiền bạc/đời sống trước khi hiện công thức (ví dụ: 'Vì sao lãi kép 10 năm đầu nhìn rất chậm nhưng 10 năm sau lại vọt gấp 3?')",
    progressionRule: "6 cảnh: `mf-hook` (Câu hỏi thực tế) -> `mf-formula` (Hiện công thức KaTeX) -> `mf-break` (Bóc từng ký hiệu `tokens[]` bằng tiếng Việt đời thường) -> `mf-picture` (Đồ thị/Hình học minh họa) -> `mf-numbers` (Thay con số tiền thật vào tính) -> `mf-close` (Bài học cốt lõi)",
    doubtRemover: "Mỗi ký hiệu toán học đều được dịch ngay sang 1 từ đời thường (Vốn gốc, Tốc độ nhân, Số năm chờ)",
    payoffRule: "Ví dụ thay số cụ thể (triệu đồng / năm) để người xem tự tính được cho chính mình",
    sceneCount: 6,
    voice: "Thanh Bình",
  },
  "niche-explainer": {
    id: "niche-explainer",
    name: "Giải thích ngắn theo ngách",
    cat: "edu",
    audience: "Người mới bước vào một thú vui hoặc nghề chuyên sâu (chạy bộ, pha chế, thủy sinh, in 3D, chăm xe) hay mắc lỗi cơ bản",
    hookRule: "Cảnh 1 (`s01-hook`): Bắt đúng triệu chứng ai mới tập cũng gặp (ví dụ: 'Chạy 5km lần đầu, sao ai cũng hụt hơi ở cây số thứ hai?')",
    progressionRule: "5 cảnh: `s01-hook` (Triệu chứng quen thuộc + Lật ngộ nhận) -> `s02-why` (Cơ chế thật sự đằng sau) -> `s03-pieces` (3 mẹo/thông số cụ thể đo được ngay) -> `s04-mistake` (1 lỗi kinh điển người mới hay làm) -> `s05-close` (Chốt 1 nguyên tắc nhớ nằm lòng)",
    doubtRemover: "Cho con số chuẩn xác (pace 6 phút/km, nhiệt độ, số phút khởi động) thay vì khuyên chung chung 'hãy cố gắng'",
    payoffRule: "1 bài test 30 giây để người xem thử ngay vào buổi tập/lần làm tiếp theo",
    sceneCount: 5,
    voice: "Thanh Bình",
  },
  "stickman-meme": {
    id: "stickman-meme",
    name: "Meme động người que",
    cat: "story",
    audience: "Cộng đồng mạng, dân văn phòng, chủ shop muốn đăng clip vuông 8 giây hài hước, tự lặp mượt mà để kéo bình luận đồng cảm",
    hookRule: "Giây 0.3: Hiện ngay dòng chữ ngắn <= 4 từ trúng tim đen (ví dụ: 'LƯƠNG VỀ RỒI', 'ĐỊNH NGỦ SỚM', 'KHÁCH HỎI GIÁ')",
    progressionRule: "6 nhịp 8 giây: `idle` (0s) -> `open` (1.15s: Hào hứng mở ra) -> `out` (1.95s: Sự thật phũ phàng ập tới) -> `twist` (4.5s: Cú bẻ lái hài hước) -> `back` (5.7s) -> `reset` (6.9s: Nối mượt về đầu video)",
    doubtRemover: "Không cần đọc chữ dài: nét vẽ người que biểu cảm + cú twist ở giây 4.5 tự gây cười",
    payoffRule: "Vòng lặp 8 giây liền mạch khiến người xem xem lại 2–3 lần và tag bạn bè vào bình luận",
    sceneCount: 1,
    voice: null,
  },
  "science-paper": {
    id: "science-paper",
    name: "Giải thích bài báo khoa học",
    cat: "edu",
    audience: "Người yêu khoa học, sức khỏe, năng suất muốn biết một nghiên cứu thật sự đã thí nghiệm thế nào và kết quả ra sao",
    hookRule: "Mở bằng câu hỏi thực nghiệm + kết quả chênh lệch rõ rệt giữa 2 nhóm trong nghiên cứu",
    progressionRule: "Câu hỏi nghiên cứu -> Thiết kế thí nghiệm (Cỡ mẫu N, chia nhóm thế nào) -> Biểu đồ kết quả từng bước -> Giới hạn của nghiên cứu (không thổi phồng) -> Ứng dụng thực tế & Trích dẫn tác giả/năm",
    doubtRemover: "Nêu rõ cỡ mẫu N và giới hạn áp dụng của bài báo, tuyệt đối không dùng câu vô căn cứ 'khoa học chứng minh 100%'",
    payoffRule: "1 thay đổi thói quen có cơ sở khoa học + đầy đủ nguồn trích dẫn",
    sceneCount: 6,
    voice: "Thanh Bình",
  },
  "cinematic-explain": {
    id: "cinematic-explain",
    name: "Clip giải thích điện ảnh",
    cat: "edu",
    audience: "Người xem yêu thích vẻ đẹp điện ảnh, muốn hiểu 1 hiện tượng tự nhiên/đời sống trong 30 giây qua khung hình giàu cảm xúc",
    hookRule: "Cảnh 1 (`s01-hook`): Câu hỏi hiện tượng giàu chất thơ/thị giác ngay giây đầu (ví dụ: 'Vì sao bầu trời lúc hoàng hôn lại nhuộm đỏ rực?')",
    progressionRule: "5 cảnh 30 giây: `s01-hook` (Câu hỏi hiện tượng) -> `s02-mechanism` (Cơ chế vật lý bước 1) -> `s03-result` (Cơ chế bước 2 & hệ quả thị giác) -> `s04-chot` (Tên nguyên lý đồng thuận) -> `s05-outro` (Dư âm & câu hỏi mở)",
    doubtRemover: "Giải thích cơ chế khoa học bằng ngôn từ giản dị, giàu hình ảnh, không dùng công thức rắc rối",
    payoffRule: "1 câu chốt ngắn gọn để mỗi lần nhìn thấy hiện tượng đó ngoài đời là nhớ ngay cơ chế",
    sceneCount: 5,
    voice: "Thanh Bình",
  },
  "paper-collage": {
    id: "paper-collage",
    name: "Tư liệu cắt dán giấy",
    cat: "edu",
    audience: "Khán giả thích phong cách giải thích điều tra kiểu Vox: lần theo đường dây đỏ nối từng mắt xích nhân quả trên nền giấy kraft",
    hookRule: "Cảnh 1 (`s01-hook`): Đặt câu hỏi truy vết hành trình ('Một vỏ chai nhựa / tờ hóa đơn của bạn thực sự đi về đâu sau khi rời tay bạn?')",
    progressionRule: "8–12 mảnh cắt giấy nối nhau bằng sợi dây đỏ: Điểm xuất phát -> Các trạm biến đổi trung gian -> Con dấu đỏ đóng vào nút thắt quan trọng nhất -> Đích đến cuối cùng",
    doubtRemover: "Mỗi mảnh giấy chỉ mang 1 nhãn <= 5 từ và 1 câu giải thích nhân quả trực tiếp",
    payoffRule: "Câu chốt 'Vậy thì sao?' giúp người xem nhìn sự vật quen thuộc bằng con mắt hoàn toàn mới",
    sceneCount: 8,
    voice: "Thanh Bình",
  },
  "woodcut-film": {
    id: "woodcut-film",
    name: "Phim tranh khắc biên tập",
    cat: "story",
    audience: "Khán giả chiều sâu yêu thích triết học, lịch sử, văn hóa với nhịp kể trầm tĩnh trên nền tranh khắc gỗ sepia cổ điển",
    hookRule: "Mở bằng một nghịch lý lịch sử hoặc câu hỏi triết học sâu sắc (ví dụ: 'Điều gì đã dạy con người biết chờ đợi? Không phải lời dạy, mà là lửa.')",
    progressionRule: "Luận điểm mở đầu -> Bối cảnh khởi nguyên -> Luận cứ 1 -> Luận cứ 2 -> Luận cứ 3 -> Phản đề (Góc nhìn ngược lại) -> Chiêm nghiệm kết thúc",
    doubtRemover: "Nhịp đọc chậm rãi (<= 2.6 từ/giây), câu văn giàu nhạc tính và tiết chế, không dùng khẩu hiệu sáo rỗng",
    payoffRule: "Một suy ngẫm lắng đọng ở cảnh cuối khiến người xem muốn nghe lại lần hai",
    sceneCount: 8,
    voice: "Thanh Bình",
  },
  "animated-lecture": {
    id: "animated-lecture",
    name: "Bài giảng hoạt hình",
    cat: "edu",
    audience: "Học viên, người tự học cần một người thầy hoạt hình đứng cạnh bảng giấy vừa giảng vừa vẽ sơ đồ từng bước dễ hiểu",
    hookRule: "Mở bằng lý do thật sự khiến người học hay bỏ cuộc giữa chừng ('Không phải vì bạn lười, mà vì bước đầu tiên đang bị chia quá to')",
    progressionRule: "Mở đầu gỡ tâm lý -> Section 1: Chia nhỏ -> Section 2: Đo lường bằng con số -> Section 3: Sửa đúng chỗ lệch -> Tóm tắt toàn bảng",
    doubtRemover: "Nhân vật chỉ tay đến đâu nét vẽ SVG hiện ra trên bảng đến đó, chữ trên bảng <= 6 từ",
    payoffRule: "1 câu gói trọn bài giảng + 1 việc làm thử ngay trong 10 phút tới",
    sceneCount: 6,
    voice: "Thanh Bình",
  },
  "mascot-3d": {
    id: "mascot-3d",
    name: "Linh vật 3D thương hiệu",
    cat: "sell",
    audience: "Khách hàng của thương hiệu: nhận diện ngay tính cách linh vật 3D và câu khẩu hiệu (tagline) chỉ trong 14 giây",
    hookRule: "Giây 0–3: Linh vật 3D bước vào vùng sáng studio 3 đèn kèm chuyển động đặc trưng bắt mắt",
    progressionRule: "Xuất hiện ấn tượng -> Động tác biểu cảm đặc trưng -> Xoay khoe khối 3D mượt mà -> Đứng dáng chuẩn kèm Logo & Tagline <= 7 từ",
    doubtRemover: "Ánh sáng Rim/Key/Fill làm nổi khối rõ ràng ngay cả trên màn hình điện thoại nhỏ",
    payoffRule: "Khung cuối giữ tĩnh 1.5s với Tagline <= 7 từ sắc gọn để làm ảnh bìa thương hiệu",
    sceneCount: 4,
    voice: null,
  },
  "news-reel": {
    id: "news-reel",
    name: "Bản tin ảnh dọc",
    cat: "story",
    audience: "Người đọc tin nhanh trên TikTok/Reels muốn nắm trọn 1 sự kiện nóng (Cái gì, Ở đâu, Khi nào, Diễn biến ra sao) trong 45 giây",
    hookRule: "3 giây đầu là Headline báo chí: nói thẳng sự kiện gì, ở đâu, mốc thời gian nào — tuyệt đối không chào hỏi dạo đầu",
    progressionRule: "Headline sự kiện -> Mốc diễn biến 1 -> Mốc diễn biến 2 -> Mốc diễn biến 3 -> Con số/Tác động thực tế -> Trạng thái xác nhận hiện tại",
    doubtRemover: "Mỗi khung ảnh đều có thanh tiêu đề cố định trên đỉnh và dòng credit nguồn rõ ràng ở góc dưới",
    payoffRule: "Tóm tắt tác động trực tiếp nhất tới người xem và nguồn dẫn chính thống",
    sceneCount: 6,
    voice: "Thanh Bình",
  },
  "documentary": {
    id: "documentary",
    name: "Phim tư liệu",
    cat: "story",
    audience: "Khán giả yêu thích phim tư liệu lịch sử/đời sống: đi từ một chi tiết nhỏ bé mắt thấy tai nghe để trả lời một câu hỏi lớn",
    hookRule: "Hồi 1 (Mở): Bắt đầu bằng 1 chi tiết vật lý cụ thể (vệt gỉ sét trên dầm cầu, tiếng còi tàu, bức ảnh cũ) rồi đặt 1 câu hỏi xuyên suốt",
    progressionRule: "5 hồi tư liệu: Hồi 1 (Chi tiết mở) -> Hồi 2 (Bối cảnh & Câu hỏi lớn) -> Hồi 3 (3 mốc lịch sử có bằng chứng) -> Hồi 4 (Hệ quả & Mặt trái) -> Hồi 5 (Đóng lại câu hỏi mở đầu)",
    doubtRemover: "Mọi mốc năm tháng và con số đều đối chiếu từ hồ sơ lưu trữ thật trong facts.md, giọng đọc trầm lắng",
    payoffRule: "Trả lời trọn vẹn câu hỏi đã mở ở Hồi 1 bằng hình ảnh đối xứng giàu cảm xúc",
    sceneCount: 8,
    voice: "Thiện Minh",
  },
};

/** Trả về khối chỉ dẫn Viral chuyên biệt cho từng Kit để nhúng vào System Prompt của LLM. */
export function getKitViralPromptBlock(kitId = "farm") {
  const dna = KIT_VIRAL_DNA[kitId] || KIT_VIRAL_DNA.farm;
  return `
ĐỊNH HƯỚNG VIRAL CHUYÊN BIỆT CHO BỘ KIT "${dna.name.toUpperCase()}" (${dna.id}):
- Khán giả mục tiêu (Viết như gửi riêng qua Zalo cho đúng 1 người này): ${dna.audience}
- Luật Hook 3 giây đầu: ${dna.hookRule}
- Mạch dẫn dắt (Câu trước bán câu sau): ${dna.progressionRule}
- Gỡ nghi ngờ đúng lúc: ${dna.doubtRemover}
- Cái kết / Payoff đắt giá: ${dna.payoffRule}`;
}

/* ============================================================================
   2. KHO KỊCH BẢN VIRAL MẪU CHUẨN BROADCAST CHO TỪNG KIT (CURATED PRESETS)
   ============================================================================ */

export const KIDS_STORY_PRESETS = [
  {
    match: /kiến.*bồ câu|bo cau/i,
    title: "Kiến Nhỏ Và Bồ Câu Trắng",
    parentHook: "Truyện 60s · Dạy Bé Biết Giúp Đỡ Bạn",
    source: "Ngụ ngôn cổ điển – public domain, bản kể tự viết",
    character: { name: "Kiến Nhỏ", desc: "Chú kiến nâu nhỏ xíu, nhanh nhẹn và rất biết ơn bạn bè", color: "#FFFDF5", accent: "#FFB74D" },
    refrain: "Bạn giúp mình, mình giúp bạn nhé!",
    moral: "Giúp đỡ bạn bè lúc khó khăn sẽ nhận lại tình bạn thật đẹp.",
    scenes: [
      { id: "s01-hook", type: "hook-character", transition: "none", title: "Tiếng Kêu Bên Suối", caption: "Kiến Nhỏ Gặp Nạn", lines: ["Ùm! Tiếng nước suối reo vang dưới nắng sớm.", "Ai đang bám vào cọng cỏ nhỏ xíu mà kêu cứu thế kia? Chính là bạn Kiến Nhỏ bị trượt chân xuống dòng nước mát!"] },
      { id: "s02-problem", type: "problem", transition: "fade", title: "Dòng Nước Cuốn Nhanh", caption: "Nước Chảy Xiết Quá", lines: ["Nước suối chảy rì rào cuốn Kiến Nhỏ trôi xa bờ.", "Đôi chân bé xíu đạp nước bì bõm mà vẫn chưa vào được tới đám cỏ xanh."] },
      { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Chiếc Lá Cứu Hộ", caption: "Chiếc Lá Xanh Rơi Xuống", refrain: "Bạn giúp mình, mình giúp bạn nhé!", lines: ["Vèo! Từ trên cành cây cao, chị Bồ Câu Trắng thả xuống một chiếc lá xanh làm thuyền. Kiến Nhỏ trèo lên chiếc lá khô ráo và reo vang: Bạn giúp mình, mình giúp bạn nhé!"] },
      { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Nguy Hiểm Rình Rập", caption: "Bồ Câu Đang Ngủ Say", lines: ["Vài hôm sau, chị Bồ Câu đang đậu trên cành cây lim dim ngủ. Dưới gốc cây, một bác thợ săn đang rón rén giương lưới lên mà chị Bồ Câu chẳng hề hay biết."] },
      { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Cú Đốt Kịp Thời", caption: "Kiến Nhỏ Cứu Bạn", lines: ["Kiến Nhỏ nhìn thấy liền chạy thật nhanh tới, cắn một cái thật kêu vào ngón chân bác thợ săn. Bác giật mình làm rơi tấm lưới, thế là Bồ Câu Trắng vỗ cánh phạch phạch bay vút lên trời xanh!"] },
      { id: "s06-refrain", type: "refrain", transition: "fade", title: "Cùng Đọc To Nào", caption: "Mình Giúp Bạn Nhé", refrain: "Bạn giúp mình, mình giúp bạn nhé!", lines: ["Bé ơi, mình cùng đọc thật to câu thần chú tình bạn với Kiến Nhỏ và Bồ Câu nào!", "Bạn giúp mình, mình giúp bạn nhé!"] },
      { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Tối Nay", caption: "Biết Ơn Và Giúp Đỡ", outro: true, lines: ["Bài học cho bé: Giúp đỡ bạn bè lúc khó khăn sẽ nhận lại tình bạn thật đẹp.", "Đố bé tối nay: Hôm nay ở lớp hay ở nhà, bé đã giúp ai một việc nhỏ chưa? Kể cho bố mẹ nghe trước khi ngủ nhé!"] },
    ],
  },
  {
    match: /bánh chưng|banh chung|bánh dày|lang liêu/i,
    title: "Sự Tích Bánh Chưng Bánh Dày",
    parentHook: "Truyện 60s · Lòng Hiếu Thảo Dịp Tết",
    source: "Truyện dân gian VN – public domain, bản kể tự viết",
    character: { name: "Lang Liêu", desc: "Chàng hoàng tử hiền lành, chăm chỉ trồng lúa và yêu thương cha mẹ", color: "#FFFDF5", accent: "#81C784" },
    refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!",
    moral: "Món quà quý giá nhất là món quà làm từ sự chăm chỉ và lòng hiếu thảo.",
    scenes: [
      { id: "s01-hook", type: "hook-character", transition: "none", title: "Mùi Thơm Đêm Tết", caption: "Nồi Bánh Sôi Sùng Sục", lines: ["Ùng ục, ùng ục! Giữa đêm mùa xuân ấm áp, nồi bánh gì đang sôi thơm lừng cả gian bếp nhỏ thế nhỉ?", "Đó là gian bếp của hoàng tử Lang Liêu hiền lành và chăm chỉ."] },
      { id: "s02-problem", type: "problem", transition: "fade", title: "Thử Thách Của Vua Cha", caption: "Tìm Món Quà Quý", lines: ["Vua Hùng muốn tìm món ăn ý nghĩa nhất để dâng lên tổ tiên dịp năm mới.", "Các hoàng tử khác lên rừng xuống biển tìm ngọc ngà, còn Lang Liêu chỉ có cánh đồng lúa nếp vàng ươm do chính tay mình trồng."] },
      { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Giấc Mơ Kỳ Diệu", caption: "Gạo Nếp Quý Nhất", refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!", lines: ["Đêm ấy, vị thần trong mơ mỉm cười bảo rằng không gì quý bằng hạt gạo nuôi sống con người. Lang Liêu tỉnh dậy, nâng niu từng hạt nếp trắng ngần và nhủ thầm: Hạt gạo thơm dẻo, gói trọn tấm lòng!"] },
      { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Bánh Vuông Bánh Tròn", caption: "Tượng Trưng Trời Đất", lines: ["Chàng lấy lá dong xanh gói gạo nếp, đậu xanh và thịt thành chiếc bánh chưng vuông vức như mặt đất, rồi giã nếp chín nặn thành chiếc bánh dày trắng tròn như bầu trời."] },
      { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Món Quà Đẹp Nhất", caption: "Vua Cha Cảm Động", lines: ["Khi mở lớp lá dong xanh mướt ra, mùi nếp mới quyện với đậu xanh thơm ngát cả sân chầu. Vua Hùng nếm thử, gật đầu khen ngợi tấm lòng hiếu thảo và trao ngôi báu cho Lang Liêu."] },
      { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Đọc Cùng Nào", caption: "Gói Trọn Tấm Lòng", refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!", lines: ["Bé ơi, mỗi khi ăn miếng bánh chưng ngày Tết, mình cùng đọc vang câu này nhé:", "Hạt gạo thơm dẻo, gói trọn tấm lòng!"] },
      { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Cho Bé", caption: "Chăm Chỉ Và Hiếu Thảo", outro: true, lines: ["Bài học cho bé: Món quà quý giá nhất là món quà làm từ sự chăm chỉ và lòng hiếu thảo.", "Đố bé tối nay: Bé thích chiếc bánh chưng hình vuông hay chiếc bánh dày hình tròn hơn? Kể cho bố mẹ nghe nhé!"] },
    ],
  },
  {
    match: /kẹo bông|keo bong|bé sò|be so/i,
    title: "Bé Sò Và Cây Kẹo Bông Gòn",
    parentHook: "Truyện 60s · Lần Đầu Bé Biết Chia Sẻ",
    source: "Truyện thiếu nhi tự viết – bản quyền SoKinL Studio",
    character: { name: "Bé Sò", desc: "Bé trai bốn tuổi, tóc xoăn tít, mắt tròn xoe và rất thích khám phá", color: "#FFF3E0", accent: "#FFB74D" },
    refrain: "Kẹo bông gòn, ngọt như mây!",
    moral: "Món ngọt ngon nhất là món mình chia cho người khác.",
    scenes: [
      { id: "s01-hook", type: "hook-character", transition: "none", title: "Đám Mây Rơi Xuống Phố", caption: "Mây Rơi Xuống Phố", lines: ["Ơ kìa! Một đám mây hồng đang lơ lửng ngay giữa phố, trên tay một chú thế kia?", "Bé Sò bốn tuổi tròn mắt nhìn, chân bước theo đám mây mà quên cả nắm tay mẹ."] },
      { id: "s02-problem", type: "problem", transition: "fade", title: "Mây Gì Mà Thơm Thế", caption: "Mây Gì Mà Thơm Thế", lines: ["Mẹ cúi xuống bảo: đó là kẹo bông gòn, làm từ đường trắng quay tơ.", "Sò chưa từng nếm thử bao giờ, chỉ thấy nó phồng lên như một cục mây hồng thơm lừng."] },
      { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Mẹ Mua Một Cây", caption: "Mẹ Mua Một Cây", refrain: "Kẹo bông gòn, ngọt như mây!", lines: ["Mẹ mỉm cười mua cho Sò một cây kẹo to bằng cả cái đầu.", "Sò nâng niu như cầm một đám mây thật, reo lên: Kẹo bông gòn, ngọt như mây!"] },
      { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Tan Ngay Trong Miệng", caption: "Tan Ngay Trong Miệng", lines: ["Sò cắn một miếng nhỏ, kẹo tan ra như tuyết, ngọt đến mức Sò phải nhắm tịt mắt lại.", "Ngọt quá, mà cây kẹo thì vẫn còn nguyên, cứ như phép màu chẳng vơi đi."] },
      { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Bẻ Nửa Cho Em", caption: "Bẻ Nửa Cho Em", lines: ["Bên cạnh, một em nhỏ đứng nhìn cây kẹo, nuốt nước miếng một cái thật to.", "Sò nhìn em, rồi nhìn mẹ. Mẹ gật đầu. Sò bẻ đôi cây kẹo, đưa nửa to hơn cho em."] },
      { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Đọc Cùng Sò Nào", caption: "Cùng Đọc Với Sò Nhé", refrain: "Kẹo bông gòn, ngọt như mây!", lines: ["Em nhỏ cười toe, hai đứa cùng cầm kẹo đi dưới nắng.", "Bé ơi, mình cùng đọc thật to câu thần chú ngọt ngào với Sò nhé: Kẹo bông gòn, ngọt như mây!"] },
      { id: "s07-moral", type: "moral", transition: "rise", title: "Đố Bé Tối Nay", caption: "Món Ngọt Của Sự Chia Sẻ", outro: true, lines: ["Bài học cho bé: Món ngọt ngon nhất là món mình chia cho người khác.", "Đố bé trước giờ đi ngủ: nếu hôm nay bé được một cây kẹo bông gòn thật to, bé sẽ bẻ cho ai đầu tiên?"] },
    ],
  },
  {
    match: /đánh răng|đi ngủ|lười|gấu con/i,
    title: "Gấu Con Và Chiếc Bàn Chải Phép Thuật",
    parentHook: "Truyện 60s · Giúp Bé Tự Giác Trước Giờ Ngủ",
    source: "Truyện thiếu nhi tự viết – bản quyền SoKinL Studio",
    character: { name: "Gấu Bông", desc: "Chú gấu nâu má phúng phính, thích ăn mật ong ngọt ngào", color: "#FFFDF5", accent: "#90CAF9" },
    refrain: "Chải trên, chải dưới, răng trắng tinh tươm!",
    moral: "Giữ hàm răng sạch sẽ mỗi tối giúp bé có nụ cười xinh và ngủ thật ngon.",
    scenes: [
      { id: "s01-hook", type: "hook-character", transition: "none", title: "Tiếng Gõ Cửa Đêm", caption: "Ai Gõ Cửa Phòng Gấu?", lines: ["Cốc, cốc, cốc! Đã chín giờ tối rồi, ai đang nhảy nhót trên bệ rửa mặt nhà bạn Gấu Bông thế kia?", "À, thì ra là bạn Bàn Chải Xanh đang vẫy tay gọi Gấu Bông đấy!"] },
      { id: "s02-problem", type: "problem", transition: "fade", title: "Hũ Mật Ong Ngọt", caption: "Gấu Bông Buồn Ngủ Quá", lines: ["Hôm nay Gấu Bông vừa ăn một thìa mật ong vàng óng thơm lừng.", "Cơn buồn ngủ kéo đến làm hai mắt Gấu cứ díp lại, Gấu định trèo lên giường ngủ luôn mà quên mất hàm răng."] },
      { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Bọt Tuyết Thơm Mát", caption: "Bàn Chải Lên Tiếng", refrain: "Chải trên, chải dưới, răng trắng tinh tươm!", lines: ["Bỗng bạn Bàn Chải Xanh đội một chiếc mũ kem đánh răng thơm mùi dâu tây rồi hát vang: Chải trên, chải dưới, răng trắng tinh tươm!"] },
      { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Đuổi Sâu Răng Đi", caption: "Bọt Kem Lấp Lánh", lines: ["Gấu Bông thích quá liền cầm Bàn Chải Xanh lên. Xoẹt, xoẹt, xoẹt! Những bong bóng bọt trắng mịn cuốn trôi hết vụn mật ong còn bám trong kẽ răng."] },
      { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Nụ Cười Tỏa Sáng", caption: "Hàm Răng Trắng Bóng", lines: ["Súc miệng ục ục bằng dòng nước mát, Gấu Bông soi gương cười toe toét. Cả hàm răng sáng lấp lánh như những vì sao nhỏ trên bầu trời đêm!"] },
      { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Hát Cùng Gấu", caption: "Răng Trắng Tinh Tươm", refrain: "Chải trên, chải dưới, răng trắng tinh tươm!", lines: ["Bé ơi, trước khi lên giường đắp chăn ấm, mình cùng hô to câu thần chú với Gấu Bông nào!", "Chải trên, chải dưới, răng trắng tinh tươm!"] },
      { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Cho Bé", caption: "Tự Giác Mỗi Tối", outro: true, lines: ["Bài học cho bé: Giữ hàm răng sạch sẽ mỗi tối giúp bé có nụ cười xinh và ngủ thật ngon.", "Đố bé tối nay: Tối nay bé đã đánh răng cùng bạn bàn chải của mình chưa? Khoanh tay khoe hàm răng xinh với bố mẹ nào!"] },
    ],
  },
];

export const DEFAULT_KIDS_STORY_PRESET = {
  title: "Củ Cải Trắng",
  parentHook: "Truyện 60s · Rèn Tính Biết Quan Tâm Chia Sẻ",
  source: "Truyện dân gian VN – public domain, bản kể tự viết",
  character: { name: "Thỏ Trắng", desc: "Bé thỏ trắng lông mềm, tốt bụng và luôn nghĩ tới bạn bè", color: "#FFFFFF", accent: "#F8BBD0" },
  refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!",
  moral: "Biết yêu thương và sẻ chia sẽ mang lại niềm vui ấm áp cho tất cả mọi người.",
  scenes: [
    { id: "s01-hook", type: "hook-character", transition: "none", title: "Củ Cải Trắng", caption: "Ai Gõ Cửa Giữa Đêm Đông?", lines: ["Lộp bộp, lộp bộp! Giữa đêm đông tuyết rơi trắng xóa, ai vừa rón rén đặt một củ cải trắng tròn trĩnh trước cửa nhà Thỏ Trắng thế nhỉ?", "Cùng mở trang sách nhỏ xem điều kỳ diệu gì vừa xảy ra nhé!"] },
    { id: "s02-problem", type: "problem", transition: "fade", title: "Cánh Rừng Mùa Đông", caption: "Tuyết Phủ Kín Lối Đi", lines: ["Sáng hôm ấy, gió bấc thổi vù vù qua những tán thông già.", "Tuyết trắng phủ dày che lấp hết cỏ non, bụng của Thỏ Trắng kêu ọt ọt vì đói."] },
    { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Hai Củ Cải Ngọt", caption: "Đào Được Hai Củ Cải", refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!", lines: ["Sột soạt! Dưới gốc cây sồi, Thỏ Trắng đào được tới hai củ cải trắng giòn tan. Ăn một củ đã no bụng, Thỏ ôm củ cải còn lại và reo lên: Trời lạnh rồi, mình cùng chia sẻ nhé!"] },
    { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Món Quà Bí Mật", caption: "Đặt Quà Trên Bàn Bạn Dê", lines: ["Thỏ Trắng chạy sang nhà bạn Dê Con. Thấy Dê Con đi vắng, Thỏ khẽ đặt củ cải lên bàn gỗ rồi vui vẻ chạy về nhà."] },
    { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Vòng Tròn Yêu Thương", caption: "Củ Cải Đi Trọn Một Vòng", lines: ["Dê Con về thấy củ cải liền mang tặng Hươu Sao. Hươu Sao lại thương Thỏ Trắng, bèn mang chính củ cải ấy đặt lại bên giường lúc Thỏ đang ngủ say!"] },
    { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Đọc Cùng Thỏ Nào", caption: "Mình Cùng Chia Sẻ Nhé", refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!", lines: ["Sáng tỉnh dậy thấy củ cải quay về, cả ba người bạn ôm nhau cười khúc khích. Bé ơi, mình cùng đọc thật to với Thỏ Trắng nào:", "Trời lạnh rồi, mình cùng chia sẻ nhé!"] },
    { id: "s07-moral", type: "moral", transition: "rise", title: "Đố Bé Tối Nay", caption: "Yêu Thương Và Chia Sẻ", outro: true, lines: ["Bài học cho bé: Biết yêu thương và sẻ chia sẽ mang lại niềm vui ấm áp cho tất cả mọi người.", "Đố bé trước giờ đi ngủ: Nếu tối nay có hai chiếc bánh thơm phức, bé sẽ tặng chiếc thứ hai cho ai trong nhà mình nhỉ?"] },
  ],
};

/**
 * Kho kịch bản Viral Curated cho các Kit chuyên biệt trên Studio:
 * Khi người dùng bấm vào các gợi ý (ideas) trên giao diện hoặc khi LLM offline,
 * hệ thống dựng ngay kịch bản Viral chuẩn 100% cấu trúc thay vì cắt chữ thô.
 */
export const SPECIALIZED_KIT_PRESETS = {
  "farm": [
    {
      match: /chôm chôm|chom chom|mật ong|xoài|nông sản/i,
      title: "Chôm Chôm Nhãn Long Khánh Vừa Hái Sáng Nay — Giòn Tróc Hạt 45k/kg",
      meta: { product: "Chôm chôm nhãn Long Khánh", price: "45.000đ/kg", channel: "Nhắn Zalo đặt hàng" },
      scenes: [
        { id: "s01", kicker: "HÁI TẠI VƯỜN SÁNG NAY", title: "CHÔM CHÔM NHÃN GIÒN TRÓC HẠT", lines: ["Sáng nay nhà vườn Long Khánh vừa cắt mẻ chôm chôm nhãn chín đỏ cành, bóc vỏ ra cùi dày trắng trong, cắn một miếng giòn sần sật và tróc hạt ngay!"] },
        { id: "s02", kicker: "CHÍN TỰ NHIÊN TRÊN CÂY", title: "KHÔNG NHÚNG THUỐC · CÀNH LÁ CÒN TƯƠI", lines: ["Mỗi chùm đều để chín tự nhiên trên cây già, cuống lá còn xanh tươi nguyên sương sớm chứ tuyệt đối không phải hàng ủ chín ép."] },
        { id: "s03", kicker: "VỊ NGỌT THANH ĐẶC TRƯNG", title: "CÙI DÀY RÁO NƯỚC · KHÔNG DÍNH VỎ", lines: ["Chôm chôm nhãn trái nhỏ vừa tay nhưng cùi cực kỳ ráo nước, vị ngọt thanh thơm lừng, trẻ con hay người lớn ăn đều mê."] },
        { id: "s04", kicker: "ĐÓNG THÙNG THOÁNG KHÍ", title: "BẢO QUẢN NGĂN MÁT TƯƠI 5 NGÀY", lines: ["Về tới nhà anh chị chỉ cần cắt rời từng trái bỏ hộp thoáng trong ngăn mát tủ lạnh là giữ nguyên độ giòn ngọt suốt năm ngày."] },
        { id: "s05", kicker: "GIÁ TẠI VƯỜN HÔM NAY", title: "45.000Đ/KG · NHẮN ZALO GIỮ ĐƠN", lines: ["Giá nhà vườn hôm nay chỉ bốn mươi lăm nghìn một cân, anh chị nhắn Zalo ngay để em cân phần mẻ vừa cắt sáng nay giao tận nhà nhé!"] },
      ],
    },
  ],
  "tech": [
    {
      match: /wi-fi 7|wifi 7|chip 3nm|5nm/i,
      title: "Wi-Fi 7 Khác Wi-Fi 6 Ở Đâu Mà Nhanh Gấp 2,4 Lần & Không Nghẽn Mạng?",
      meta: { source: "Wi-Fi Alliance (IEEE 802.11be)" },
      scenes: [
        { id: "s01", kicker: "GIẢI MÃ CÔNG NGHỆ", title: "WI-FI 7 NHANH GẤP 2,4 LẦN NHỜ ĐÂU?", lines: ["Vì sao cùng một gói cước mạng ở nhà, đổi sang chuẩn Wi-Fi 7 lại tải file nhanh gấp hai phẩy bốn lần và chơi game không còn giật lag?"] },
        { id: "s02", kicker: "ĐỘ RỘNG KÊNH 320 MHZ", title: "MỞ RỘNG CAO TỐC TỪ 160 LÊN 320 MHZ", lines: ["Thứ nhất, Wi-Fi 7 mở rộng làn đường truyền dữ liệu từ một trăm sáu mươi mê-ga-héc trên Wi-Fi 6 lên gấp đôi thành ba trăm hai mươi mê-ga-héc."] },
        { id: "s03", kicker: "CÔNG NGHỆ MLO ĐA BĂNG TẦN", title: "GỘP CẢ 3 BĂNG TẦN 2.4 · 5 · 6 GHZ", lines: ["Thứ hai là tính năng MLO: thay vì bắt điện thoại chỉ được đi trên một băng tần, thiết bị được gộp cả hai băng tần năm và sáu ghi-ga-héc cùng lúc."] },
        { id: "s04", kicker: "NÊN NÂNG CẤP KHI NÀO?", title: "KHI NHÀ CÓ >15 THIẾT BỊ HOẶC XEM 4K/8K", lines: ["Tuy nhiên nếu bạn chỉ lướt web bằng gói mạng một trăm mê-ga-bít thì Wi-Fi 6 vẫn dư sức; Wi-Fi 7 chỉ phát huy hết lực khi nhà có nhiều thiết bị hoặc truyền file nặng."] },
        { id: "s05", kicker: "NGUỒN: WI-FI ALLIANCE", title: "LƯU LẠI ĐỂ CHỌN ROUTER ĐÚNG CHUẨN", lines: ["Theo chuẩn IEEE 802.11be của Wi-Fi Alliance, hãy kiểm tra điện thoại có hỗ trợ MLO không trước khi xuống tiền mua router mới. Lưu video để đối chiếu nhé."] },
      ],
    },
  ],
  "option-compare": [
    {
      match: /capcut|premiere|ai editor|dựng video/i,
      title: "So Sánh CapCut, Premiere Và AI Editor — Người Mới Nên Chọn Cái Nào?",
      scenes: [
        { id: "s01", kicker: "ĐẶT LÊN BÀN CÂN", title: "CAPCUT · PREMIERE · AI EDITOR", lines: ["Mới bắt đầu làm video ngắn năm nay thì nên chọn CapCut, Premiere hay công cụ AI tự dựng để không bỏ cuộc sau ba ngày?"] },
        { id: "s02", kicker: "LỰA CHỌN 01 · CAPCUT", title: "CAPCUT: 15 PHÚT LÀM QUEN · DỄ NHẤT", lines: ["CapCut mạnh ở kho phụ đề tự động và hiệu ứng bắt trend trong mười lăm phút, nhưng dễ bị trùng màu với hàng nghìn kênh khác."] },
        { id: "s03", kicker: "LỰA CHỌN 02 · PREMIERE", title: "PREMIERE: CHỈNH SÂU · CẦN MÁY KHỎE", lines: ["Premiere kiểm soát từng khung hình và âm thanh chuyên nghiệp, nhưng đòi hỏi máy cấu hình cao và mất cả tháng học cắt ghép."] },
        { id: "s04", kicker: "LỰA CHỌN 03 · SO KINL AI STUDIO", title: "AI STUDIO: TỪ Ý TƯỞNG RA MP4 TRONG 2 PHÚT", lines: ["Còn bộ kit AI Studio tự động hóa từ kịch bản, giọng đọc đến đồ họa chuyển động theo chuẩn riêng, không cần kéo thả từng thanh timeline."] },
        { id: "s05", kicker: "KHUNG QUYẾT ĐỊNH", title: "LÀM PHIM CHỌN PREMIERE · LÀM KÊNH NHANH CHỌN AI", lines: ["Chốt nhanh: làm phim chuyên sâu hãy học Premiere, cắt vlog nhanh dùng CapCut, còn muốn ra video đều đặn mỗi ngày từ ý tưởng thì chọn ngay AI Studio nhé."] },
      ],
    },
  ],
  "explainer": [
    {
      match: /sổ tay|công nợ|tự động|nhắc khách/i,
      title: "Từ Ghi Sổ Tay 2 Tiếng Mỗi Tối Sang Quy Trình Tự Động 3 Bước",
      scenes: [
        { id: "s01", kicker: "CẢNH LÀM TAY MỖI TỐI", title: "MẤT 2 TIẾNG CỘNG SỔ & DÒ ĐƠN", lines: ["Mỗi tối đóng cửa hàng lại phải ngồi còng lưng hai tiếng cộng sổ tay, dò từng tin nhắn xem khách nào chưa chuyển khoản?"] },
        { id: "s02", kicker: "BƯỚC 1 LÀM TAY", title: "CHÉP ĐƠN TỪ TIN NHẮN SANG SỔ GIẤY", lines: ["Làm thủ công bước một: vừa nhìn điện thoại vừa chép tay vào sổ, chỉ cần sót một dòng là lệch tồn kho cả tuần."] },
        { id: "s03", kicker: "BƯỚC 2 LÀM TAY", title: "CUỐI THÁNG BẤM MÁY TÍNH ĐỐI SOÁT", lines: ["Bước hai: cuối tháng lật từng trang giấy cộng công nợ, chữ mờ chữ nhòe không nhớ đơn nào đã thu."] },
        { id: "s04", kicker: "PHẦN MỀM LÀM THAY", title: "TỰ GOM ĐƠN & CẬP NHẬT TỒN KHO TỨC THÌ", lines: ["Khi chuyển sang quy trình tự động: ngay lúc chốt đơn, hệ thống tự ghi nhận công nợ và trừ tồn kho trong một giây."] },
        { id: "s05", kicker: "NHẮC LỊCH TỰ ĐỘNG", title: "ĐẾN HẠN TỰ BÁO · KHÔNG SỢ QUÊN", lines: ["Đến đúng ngày hẹn thanh toán, hệ thống tự tổng hợp phiếu đối soát rõ ràng gửi cho khách mà bạn không cần mở sổ."] },
        { id: "s06", kicker: "KẾT QUẢ THỰC TẾ", title: "TIẾT KIỆM 45 GIỜ/THÁNG · 0 SAI SÓT", lines: ["Giải phóng trọn vẹn hai tiếng mỗi tối cho gia đình và chấm dứt cảnh thất thoát công nợ ngay từ tháng này."] },
      ],
    },
  ],
  "comic": [
    {
      match: /12 mẫu|khai trương|ra mắt|mới/i,
      title: "BÙM! Chính Thức Ra Mắt Bộ Sưu Tập 12 Mẫu Mới Tuần Này",
      scenes: [
        { id: "s01", kicker: "KHUNG 01 · TÍN HIỆU KHẨN", title: "CẢ THÁNG NAY KHÁCH HỎI KHI NÀO CÓ?", lines: ["Suốt ba tuần qua hộp thư của shop nổ tung vì câu hỏi: bao giờ bộ sưu tập mới mới chính thức lên kệ?"] },
        { id: "s02", kicker: "KHUNG 02 · LỘ DIỆN", title: "XOẸT! 12 THIẾT KẾ MỚI HOÀN TOÀN", lines: ["Không để bạn chờ thêm nữa: mười hai phiên bản mới tinh vừa chính thức xuất xưởng với chất liệu nâng cấp toàn diện!"] },
        { id: "s03", kicker: "KHUNG 03 · ĐIỂM NỔ", title: "BÙM! CHỐNG NƯỚC · GIỮ PHOM GẤP 2 LẦN", lines: ["Bùm! Từng đường kim và lớp phủ mới giúp giữ phom cứng cáp gấp hai lần mà nhẹ tênh khi mang cả ngày."] },
        { id: "s04", kicker: "KHUNG 04 · MỞ BÁN", title: "CHỈ 100 SUẤT ĐẦU TIÊN CÓ QUÀ TẶNG", lines: ["Mở bán chính thức từ tám giờ tối nay, nhắn tin ngay lập tức để lấy một trong một trăm suất quà tặng mở màn nhé!"] },
      ],
    },
  ],
  "product-promo": [
    {
      match: /túi da|áo hè|199k|shop/i,
      title: "Lên Kệ 5 Mẫu Mới Về Tại Shop — Phom Đẹp Giá Chỉ Từ 199K",
      scenes: [
        { id: "s01", kicker: "HÀNG MỚI VỀ HÔM NAY", title: "5 MẪU MỚI · GIÁ CHỈ 199K", lines: ["Vừa khui kiện năm mẫu mới đẹp xuất sắc tại shop sáng nay, mức giá mở bán đồng giá chỉ một trăm chín mươi chín nghìn!"] },
        { id: "s02", kicker: "CHẤT LIỆU CẬN CẢNH", title: "DA MỀM CHỐNG XƯỚC · KHÓA ĐỒNG SÁNG", lines: ["Soi cận cảnh bề mặt chất liệu mềm mịn, chống trầy xước và đường may viền cực kỳ sắc sảo."] },
        { id: "s03", kicker: "PHỐI ĐỒ ĐA NĂNG", title: "ĐI LÀM HAY ĐI CHƠI ĐỀU HỢP", lines: ["Ngăn chứa rộng rãi đựng vừa điện thoại, ví tiền và đồ cá nhân, phối đồ đi làm hay dạo phố đều sang."] },
        { id: "s04", kicker: "ĐỦ 3 MÀU DỄ PHỐI", title: "ĐEN CỔ ĐIỂN · KEM ẤM · NÂU TÂY", lines: ["Có sẵn đủ ba tông màu đen cổ điển, kem ấm và nâu tây tôn da nhất mùa này."] },
        { id: "s05", kicker: "CHỐT ĐƠN NHANH", title: "199.000Đ · NHẮN ZALO CHỌN MÀU NGAY", lines: ["Chỉ một trăm chín mươi chín nghìn một mẫu, nhắn Zalo ngay cho shop để chọn màu bạn thích trước khi hết lô đầu nhé!"] },
      ],
    },
  ],
  "profile-intro": [
    {
      match: /kiến trúc sư|làm mộc|hồ sơ|năm nghề/i,
      title: "Hồ Sơ Năng Lực Chuyên Gia — 12 Năm Thực Chiến & 40 Công Trình",
      scenes: [
        { id: "s01", kicker: "HỒ SƠ NĂNG LỰC 16:9", title: "12 NĂM THIẾT KẾ & THI CÔNG THỰC CHIẾN", lines: ["Mười hai năm đồng hành cùng các công trình dân dụng và thương mại, tập trung vào giải pháp tối ưu ánh sáng và gió tự nhiên."] },
        { id: "s02", kicker: "CỘT MỐC 2014–2018", title: "KHỞI ĐẦU TỪ XƯỞNG THỰC ĐỊA", lines: ["Giai đoạn hai nghìn mười bốn đến hai nghìn mười tám: trực tiếp giám sát thi công hai mươi công trình nhà phố tại Thành phố Hồ Chí Minh."] },
        { id: "s03", kicker: "CỘT MỐC 2019–2023", title: "HOÀN THIỆN HƠN 40 DỰ ÁN TRỌN GÓI", lines: ["Giai đoạn tiếp theo: bàn giao hơn bốn mươi dự án biệtự và không gian làm việc đúng tiến độ cam kết một trăm phần trăm."] },
        { id: "s04", kicker: "TRIẾT LÝ LÀM NGHỀ", title: "BẢN VẼ ĐẸP PHẢI Ở SƯỚNG & BỀN 20 NĂM", lines: ["Nguyên tắc bất dịch của chúng tôi: một bản vẽ tốt phải giúp gia chủ ở thoáng mát, dễ bảo trì và bền vững sau hai mươi năm sử dụng."] },
        { id: "s05", kicker: "KẾT NỐI HỢP TÁC", title: "LIÊN HỆ TƯ VẤN PHƯƠNG ÁN THIẾT KẾ", lines: ["Rất mong được lắng nghe bài toán không gian của anh chị để cùng kiến tạo công trình tiếp theo."] },
      ],
    },
  ],
  "property": [
    {
      match: /sunview|metro|long thành|him lam|bđs/i,
      title: "Thực Tế Đường Đi Từ Dự Án Tới Ga Metro & Khu Trung Tâm Mất Bao Nhiêu Phút?",
      scenes: [
        { id: "s01", kicker: "ĐO KHOẢNG CÁCH THẬT", title: "TỪ CĂN HỘ RA GA METRO MẤT BAO LÂU?", lines: ["Đừng nghe quảng cáo đường chim bay: đây là lộ trình thực tế đo bằng số cây số và số phút di chuyển từ cổng dự án."] },
        { id: "s02", kicker: "TUYẾN 01 · GA METRO", title: "4,2 KM · 8 PHÚT DI CHUYỂN TRỤC CHÍNH", lines: ["Từ dự án chạy thẳng ra trục Phạm Văn Đồng tới ga Metro Bình Thái đúng bốn phẩy hai cây số, hết khoảng tám phút đi xe."] },
        { id: "s03", kicker: "TUYẾN 02 · CHỢ & TRƯỜNG HỌC", title: "BÁN KÍNH 1,5 KM ĐỦ TRƯỜNG & SIÊU THỊ", lines: ["Trong bán kính một phẩy năm cây số quanh khu căn hộ có đầy đủ chợ dân sinh, trường tiểu học và siêu thị mở cửa cả ngày."] },
        { id: "s04", kicker: "TUYẾN 03 · VÀO QUẬN 1", title: "22 PHÚT VỀ TỚI TRUNG TÂM THÀNH PHỐ", lines: ["Kết nối thẳng đại lộ lớn giúp cư dân đi làm về trung tâm thành phố chỉ mất hơn hai mươi phút ngoài giờ cao điểm."] },
        { id: "s05", kicker: "TỔNG KẾT VỊ TRÍ", title: "NHẮN ZALO NHẬN ĐỊNH VỊ & XEM NHÀ THẬT", lines: ["Nhắn Zalo ngay để mình gửi định vị bản đồ và dẫn bạn đi trải nghiệm thực tế cung đường này vào cuối tuần nhé!"] },
      ],
    },
  ],
  "review": [
    {
      match: /sunview|vinhomes|masteri|chung cư|review/i,
      title: "Review Khách Quan Căn Hộ — Quy Mô, Tiện Ích & Giá Tham Khảo/m²",
      scenes: [
        { id: "s01", kicker: "REVIEW BĐS KHÁCH QUAN", title: "MỨC GIÁ 32 TRIỆU/M² ĐỔI LẠI ĐƯỢC GÌ?", lines: ["Ở tầm tài chính trên dưới hai tỷ đồng tại Thủ Đức, mức giá tham khảo ba mươi hai triệu một mét vuông tại dự án này có thực sự đáng mua ở thật?"] },
        { id: "s02", kicker: "BẢN ĐỒ KẾT NỐI", title: "RA ĐẠI LỘ PHẠM VĂN ĐỒNG 5 PHÚT", lines: ["Về vị trí, khu căn hộ nằm sát trục kết nối ra đại lộ Phạm Văn Đồng khoảng năm phút di chuyển, thuận tiện đi Bình Thạnh và sân bay."] },
        { id: "s03", kicker: "4 SỐ LIỆU QUY MÔ", title: "1,6 HA · 4 BLOCK · 1.603 CĂN HỘ", lines: ["Dự án rộng một phẩy sáu héc-ta gồm bốn tòa tháp cao mười tám tầng với một nghìn sáu trăm linh ba căn hộ đã bàn giao sổ hồng."] },
        { id: "s04", kicker: "TIỆN ÍCH & NHƯỢC ĐIỂM", title: "CÓ HỒ BƠI, CÔNG VIÊN BỜ SÔNG · HẦM XE ĐÔNG GIỜ CAO ĐIỂM", lines: ["Điểm cộng là khuôn viên cây xanh ven sông thoáng mát và phí quản lý thấp; điểm trừ cần lưu ý là hầm gửi xe khá đông vào khung giờ bảy giờ tối."] },
        { id: "s05", kicker: "GIÁ THAM KHẢO 11/2026", title: "31–33 TRIỆU/M² · CĂN 2PN TỪ 1,85 TỶ", lines: ["Cập nhật tháng mười một năm hai nghìn hai mươi sáu: giá chuyển nhượng tham khảo dao động ba mươi mốt đến ba mươi ba triệu một mét vuông."] },
        { id: "s06", kicker: "ĐỐI TƯỢNG PHÙ HỢP", title: "HỢP GIA ĐÌNH TRẺ MUA Ở THẬT TÀI CHÍNH VỪA PHẢI", lines: ["Tổng kết lại, đây là lựa chọn thực dụng cho gia đình trẻ cần căn hộ hai phòng ngủ có sẵn pháp lý. Lưu video để đối chiếu khi đi xem nhà nhé."] },
      ],
    },
  ],
  "saas-demo": [
    {
      match: /quản lý kho|chăm sóc khách|chấm công|phần mềm|demo/i,
      title: "Demo Phần Mềm Quản Lý Bán Hàng & Tồn Kho Trên 1 Màn Hình Duy Nhất",
      scenes: [
        { id: "s01", kicker: "NỖI ĐAU QUẢN LÝ RỜI RẠC", title: "ĐƠN MỘT NƠI · TỒN KHO MỘT NẺO?", lines: ["Bán hàng trên ba kênh mà vẫn phải mở từng tab cộng tay khiến shop liên tục báo nhầm hàng còn hàng hết?"] },
        { id: "s02", kicker: "TÍNH NĂNG 01 · TỔNG QUAN", title: "ĐỒNG BỘ TỒN KHO TỨC THÌ TRÊN 1 MÀN HÌNH", lines: ["Nhìn vào màn hình tổng quan: ngay khi có một đơn chốt trên sàn hay Zalo, số lượng tồn kho tự động trừ đồng bộ ở tất cả các kênh trong một giây."] },
        { id: "s03", kicker: "TÍNH NĂNG 02 · ĐÓNG GÓI", title: "IN PHIẾU GIAO & QUÉT MÃ CHỐNG NHẦM", lines: ["Ở tab Đơn hàng, nhân viên kho chỉ cần bấm chọn hàng loạt và in năm mươi phiếu gửi hàng chỉ bằng hai cú nhấp chuột."] },
        { id: "s04", kicker: "TÍNH NĂNG 03 · BÁO CÁO LÃI LỖ", title: "TỰ TRỪ GIÁ VỐN & PHÍ SÀN RA LÃI THỰC", lines: ["Cuối ngày, bảng Báo cáo tự động trừ giá vốn và phí vận chuyển để hiện rõ lợi nhuận ròng của từng mặt hàng."] },
        { id: "s05", kicker: "HIỆU QUẢ ĐO LƯỜNG ĐƯỢC", title: "TIẾT KIỆM 2 GIỜ/NGÀY · DÙNG THỬ MIỄN PHÍ", lines: ["Giúp chủ shop tiết kiệm trọn hai giờ đối soát mỗi tối. Bấm đăng ký trải nghiệm giao diện thực tế ngay hôm nay nhé!"] },
      ],
    },
  ],
  "app-teardown": [
    {
      match: /tai nghe|sạc nhanh|gan 65w|bàn phím/i,
      title: "Bung Máy Soi Linh Kiện Bên Trong — 4 Lớp Cấu Tạo & 3 Thông Số Thật",
      scenes: [
        { id: "at-hero", type: "at-hero", kicker: "01 / 05 — TEARDOWN", title: "BÊN TRONG LỚP VỎ CÓ GÌ?", lines: ["Cùng bung mở toàn bộ các lớp cấu tạo bên trong để xem thiết bị này được gia công phần cứng như thế nào."] },
        { id: "at-exploded", type: "at-exploded", kicker: "02 / 05 — EXPLODED VIEW", title: "BÓC TÁCH 4 LỚP LINH KIỆN TRỤC Z", lines: ["Từ lớp vỏ hợp kim CNC bên ngoài, khung tản nhiệt kép cho tới cụm bảng mạch chủ và lõi năng lượng mật độ cao."] },
        { id: "at-macro", type: "at-macro", kicker: "03 / 05 — MACRO SCAN", title: "SOI CẬN CẢNH VI MẠCH & TẢN NHIỆT", lines: ["Phóng cận cảnh vào cụm chip điều khiển trung tâm với lớp keo dẫn nhiệt phủ kín giúp máy luôn mát khi chạy tải nặng."] },
        { id: "at-specs", type: "at-specs", kicker: "04 / 05 — BENCHMARK", title: "3 THÔNG SỐ KỸ THUẬT ĐẮT GIÁ", lines: ["Ba thông số đo kiểm thực tế vượt trội trong tầm giá, đảm bảo độ bền cơ học và hiệu suất ổn định suốt nhiều năm."] },
        { id: "at-outro", type: "at-outro", kicker: "05 / 05 — VERDICT", title: "HOÀN THIỆN SẮC NÉT TỪ TRONG RA NGOÀI", lines: ["Một thiết kế phần cứng đáng tiền từ linh kiện bên trong. Lưu video để xem kỹ thông số trước khi chọn mua nhé."] },
      ],
    },
  ],
  "footage-bum": [
    {
      match: /khởi nghiệp|quảng cáo|thời gian|sai lầm/i,
      title: "3 Sai Lầm Đốt Tiền Khi Mới Bắt Đầu & Cách Khắc Phục Thực Tế",
      scenes: [
        { id: "s01", kicker: "SAI LẦM ĐỐT TIỀN", title: "3 LỖI KHIẾN 80% NGƯỜI MỚI MẤT VỐN", lines: ["Ba sai lầm âm thầm đốt sạch ngân sách trong tháng đầu tiên mà hầu như người mới nào cũng từng vấp phải."] },
        { id: "s02", kicker: "LỖI SỐ 01", title: "ĐỔ TIỀN QUẢNG CÁO KHI CHƯA CHỐT CHÂN DUNG KHÁCH", lines: ["Sai lầm thứ nhất: vội vàng chạy quảng cáo đại trà khi chưa trả lời được khách hàng thật sự đau ở đâu."] },
        { id: "s03", kicker: "LỖI SỐ 02", title: "KHÔNG ĐO TỶ LỆ CHUYỂN ĐỔI TỪNG KHÂU", lines: ["Sai lầm thứ hai: chỉ nhìn lượt xem mà không đo xem bao nhiêu người nhắn tin và bao nhiêu người thực sự chốt đơn."] },
        { id: "s04", kicker: "CÁCH SỬA NGAY", title: "THỬ NGHIỆM NHỎ · ĐO SỐ THẬT · NHÂN BẢN", lines: ["Cách sửa cực kỳ đơn giản: hãy thử nghiệm trên nhóm nhỏ hai mươi khách đầu tiên, đo đúng con số rồi mới mở rộng."] },
        { id: "s05", kicker: "CÂU HỎI THẢO LUẬN", title: "BẠN ĐANG VƯỚNG Ở BƯỚC NÀO? BÌNH LUẬN NHÉ", lines: ["Hiện tại bạn đang gặp khó nhất ở khâu thu hút người xem hay khâu chốt đơn? Để lại bình luận bên dưới mình cùng tháo gỡ nhé!"] },
      ],
    },
  ],
  "mascot-3d": [
    {
      match: /linh vật|mascot|thương hiệu|3d/i,
      title: "Ra Mắt Linh Vật 3D Thương Hiệu — Biểu Cảm Sống Động Chuẩn Studio",
      scenes: [
        { id: "s01", kicker: "01 · XUẤT HIỆN", title: "CHÀO SÂN DƯỚI ÁNH SÁNG 3 ĐÈN STUDIO", lines: ["Linh vật 3D thương hiệu bước vào khung hình dưới hệ thống ánh sáng ba đèn làm nổi bật từng đường nét chất liệu."] },
        { id: "s02", kicker: "02 · ĐỘNG TÁC ĐẶC TRƯNG", title: "CỬ CHỈ VẪY TAY & BIỂU CẢM THÂN THIỆN", lines: ["Động tác vẫy tay đặc trưng truyền tải trọn vẹn sự năng động, gần gũi và cá tính riêng của thương hiệu."] },
        { id: "s03", kicker: "03 · XOAY KHỐI 3D", title: "GÓC XOAY KHOE TRỌN TỶ LỆ HÌNH KHỐI", lines: ["Góc máy xoay mượt mà khoe trọn phom dáng ba chiều sắc nét ở cả góc nhìn chính diện lẫn góc nghiêng."] },
        { id: "s04", kicker: "04 · DẤU ẤN THƯƠNG HIỆU", title: "LÀM VIDEO TỪ NHỮNG GÌ BẠN CÓ", lines: ["Khung hình kết khóa tĩnh một phẩy năm giây cùng khẩu hiệu thương hiệu để ghi dấu ấn ngay từ cái nhìn đầu tiên."] },
      ],
    },
  ],
  "english-learning": [
    {
      match: /agree|very like|informations/i,
      title: "3 Lỗi Tiếng Anh Người Việt Nói Sai Mỗi Ngày: I'm Agree · I Very Like",
      scenes: [
        { id: "s01-hook", kicker: "LỖI 90% NGƯỜI VIỆT MẮC", title: "ĐỪNG NÓI: I'M AGREE!", lines: ["Chín mươi phần trăm người Việt vẫn buột miệng nói I am agree mỗi ngày vì dịch từng chữ từ tiếng Việt sang!"] },
        { id: "s02-fix1", kicker: "SỬA LỖI 01 · AGREE", title: "ĐÚNG: I AGREE /aɪ əˈɡriː/", lines: ["Trong tiếng Anh, agree đã là động từ rồi nên tuyệt đối không đi kèm am hay is. Bạn chỉ cần nói gọn: I agree!"] },
        { id: "s03-fix2", kicker: "SỬA LỖI 02 · VERY LIKE", title: "ĐÚNG: I REALLY LIKE IT", lines: ["Lỗi thứ hai là I very like it. Từ very không đứng trước động từ like; hãy đổi ngay thành: I really like it!"] },
        { id: "s04-fix3", kicker: "SỬA LỖI 03 · INFORMATIONS", title: "ĐÚNG: INFORMATION (KHÔNG CÓ S)", lines: ["Lỗi thứ ba là thêm s vào sau chữ informations. Đây là danh từ không đếm được, dù nhiều thông tin tới đâu vẫn chỉ đọc là information."] },
        { id: "s05-dialog", kicker: "GHÉP VÀO HỘI THOẠI", title: "ĐỌC TO CÙNG CON NGAY", lines: ["Mình ghép cả ba câu chuẩn vào một nhịp nhé: I agree with you! I really like this information!"] },
        { id: "s06-quiz", kicker: "ĐỐ NHANH 3 GIÂY", title: "I ___ AGREE WITH YOU?", lines: ["Đố nhanh trước khi lướt qua: điền từ gì vào chỗ trống trước chữ agree? Không điền gì cả mới là chuẩn một trăm phần trăm nhé!"] },
      ],
    },
  ],
  "english-listening": [
    {
      match: /market|đi chợ|saturday/i,
      title: "Listening A2 — A Saturday Morning Market (5 Sentences + Quiz)",
      meta: { story: "A Saturday market", level: "A2", sentences: 5, grammar: "present simple" },
      scenes: [
        { id: "s01-cover", type: "el-cover", layout: "cover", kicker: "LUYỆN NGHE · A2", title: "A SATURDAY MARKET", note: "Nghe 5 câu · Trả lời 1 câu hỏi cuối bài", lines: ["Listening practice, Level A2.", "Listen to five short sentences about a Saturday market."] },
        { id: "s02-l1", type: "el-line", layout: "line", kicker: "SENTENCE 01 / 05", title: "LINH GOES TO THE MARKET", en: "Linh goes to the local market at seven every Saturday morning.", vi: "Linh đi chợ gần nhà lúc 7 giờ sáng mỗi Thứ Bảy.", lines: ["Linh goes to the local market at seven every Saturday morning."] },
        { id: "s03-l2", type: "el-line", layout: "line", kicker: "SENTENCE 02 / 05", title: "FRESH TOMATOES AND EGGS", en: "She buys red tomatoes, ten eggs, and a small bag of rice.", vi: "Cô ấy mua cà chua đỏ, 10 quả trứng và một túi gạo nhỏ.", lines: ["She buys red tomatoes, ten eggs, and a small bag of rice."] },
        { id: "s04-l3", type: "el-line", layout: "line", kicker: "SENTENCE 03 / 05", title: "BUSY WEEKEND MORNING", en: "The market is very crowded, so she walks slowly between the stalls.", vi: "Chợ rất đông nên cô ấy đi bộ chậm rãi giữa các gian hàng.", lines: ["The market is very crowded, so she walks slowly between the stalls."] },
        { id: "s05-l4", type: "el-line", layout: "line", kicker: "SENTENCE 04 / 05", title: "PAYING BY PHONE", en: "She pays eighty thousand dong with her phone and smiles.", vi: "Cô ấy thanh toán 80.000đ bằng điện thoại và mỉm cười.", lines: ["She pays eighty thousand dong with her phone and smiles."] },
        { id: "s06-l5", type: "el-line", layout: "line", kicker: "SENTENCE 05 / 05", title: "ICED COFFEE WITH NAM", en: "Before going home, she drinks iced milk coffee with her friend Nam.", vi: "Trước khi về nhà, cô ấy uống cà phê sữa đá cùng bạn là Nam.", lines: ["Before going home, she drinks iced milk coffee with her friend Nam."] },
        { id: "s07-q", type: "el-quiz", layout: "quiz", kicker: "QUICK QUIZ · PHẢN XẠ", title: "WHAT DOES LINH BUY?", en: "What does Linh buy at the market?", options: ["Fish and bread", "Tomatoes, eggs, and rice", "Apples and milk"], lines: ["What does Linh buy at the market?", "A, B, or C? Write your answer in the comments."] },
        { id: "s08-a", type: "el-answer", layout: "answer", kicker: "CORRECT ANSWER", title: "THE ANSWER IS B", note: "Nghe lại câu 2: cô ấy mua cà chua đỏ, 10 quả trứng và một túi gạo nhỏ.", answer: "B — TOMATOES, EGGS, AND RICE", en: "The answer is B. Tomatoes, eggs, and rice.", lines: ["The answer is B. Tomatoes, eggs, and rice."] },
      ],
    },
  ],
  "life-problem": [
    {
      match: /metro|bến thành|suối tiên|14 ga/i,
      title: "Metro Số 1 Dài 19,7 Km: Vì Sao Đặt Tới 14 Nhà Ga?",
      scenes: [
        { id: "s01-hook", kicker: "CÂU HỎI ĐÔ THỊ", title: "19,7 KM MÀ CÓ TỚI 14 GA?", lines: ["Tuyến Metro số một Bến Thành Suối Tiên dài chưa đầy hai mươi cây số nhưng có tới mười bốn nhà ga — trung bình cứ hơn một cây số lại dừng một lần."] },
        { id: "s02-map", kicker: "3 GA NGẦM · 11 GA TRÊN CAO", title: "BẾN THÀNH -> BA SON -> TÂN CẢNG", lines: ["Ba ga đầu tiên đi ngầm dưới lòng quận Một, sau đó tàu trồi lên cao chạy dọc suốt trục Xa lộ Hà Nội về tới Bến xe Miền Đông mới."] },
        { id: "s03-quiz", kicker: "ĐỐ SỐ LIỆU THỰC TẾ", title: "MẤT BAO NHIÊU PHÚT ĐI HẾT TUYẾN?", lines: ["Đố bạn nếu tính cả thời gian dừng đón khách ở mười bốn ga, tàu chạy từ Bến Thành ra Suối Tiên mất bao nhiêu phút?"] },
        { id: "s04-mech", kicker: "ĐÁP ÁN: ĐÚNG 29 PHÚT", title: "KHOẢNG CÁCH 1,4 KM/GA ĐỂ ĐI BỘ RA GA", lines: ["Chỉ mất khoảng hai mươi chín phút! Khoảng cách một phẩy bốn cây số giữa hai ga được tính toán để cư dân quanh trục đường có thể đi bộ mười phút tới ga."] },
        { id: "s05-compare", kicker: "SO VỚI XE MÁY GIỜ CAO ĐIỂM", title: "29 PHÚT METRO VS 75 PHÚT KẸT XE", lines: ["Thay vì chôn chân hơn một tiếng ngoài nắng khói ở ngã tư Hàng Xanh, tàu điện gom luồng khách đi học và đi làm khu Công nghệ cao theo giờ cố định."] },
        { id: "s06-close", kicker: "CÂU CHỐT ĐÔ THỊ", title: "ĐẾM SỐ GA LÀ BIẾT TÀU PHỤC VỤ AI", lines: ["Nhìn mật độ mười bốn nhà ga là hiểu ngay: đây là tuyến tàu chở người đi làm mỗi ngày chứ không phải tàu tốc hành liên tỉnh."] },
      ],
    },
  ],
  "science-paper": [
    {
      match: /giấc ngủ (giúp|và) (nhớ|học)|trí nhớ|walker/i, // 21/12/2026: bỏ "ngủ" trần (đề cà phê trước khi ngủ bị chép kịch bản Walker)
      title: "Nghiên Cứu Walker (2002): Ngủ Đủ Giấc Giúp Tăng 20% Tốc Độ Ghi Nhớ Kỹ Năng",
      scenes: [
        { id: "s01-hook", kicker: "NGHIÊN CỨU THẦN KINH HỌC", title: "NGỦ ĐỦ GIẤC TĂNG 20% KỸ NĂNG VẬN ĐỘNG", lines: ["Thức trắng đêm để ôn bài hay đi ngủ đúng giờ mới giúp não bộ ghi nhớ nhanh hơn vào sáng hôm sau?"] },
        { id: "s02-method", kicker: "THIẾT KẾ THÍ NGHIỆM (N = 60)", title: "GÕ PHÍM SỐ TRƯỚC & SAU KHI NGỦ", lines: ["Trong nghiên cứu của Matthew Walker năm hai nghìn không trăm linh hai tại Harvard, các tình nguyện viên học gõ một chuỗi số trên bàn phím rồi được chia làm hai nhóm."] },
        { id: "s03-chart1", kicker: "KẾT QUẢ NHÓM THỨC", title: "THỨC 12 TIẾNG: TỐC Độ CHỈ TĂNG 2%", lines: ["Khi kiểm tra lại sau mười hai tiếng thức ban ngày, tốc độ gõ phím hầu như dậm chân tại chỗ, chỉ cải thiện khoảng hai phần trăm."] },
        { id: "s04-chart2", kicker: "KẾT QUẢ SAU 1 ĐÊM NGỦ", title: "TỐC ĐỘ TĂNG VỌT +20% · GIẢM 35% LỖI", lines: ["Ngược lại, ngay sau một đêm ngủ đủ tám tiếng, tốc độ gõ vọt lên hai mươi phần trăm và tỷ lệ gõ sai giảm hơn một phần ba nhờ thoi ngủ ở giai đoạn hai."] },
        { id: "s05-limit", kicker: "PHẠM VI & GIỚI HẠN", title: "ÁP DỤNG CHO TRÍ NHỚ KỸ NĂNG & THỦ TỤC", lines: ["Lưu ý khoa học: thí nghiệm này đo trí nhớ kỹ năng vận động trên nhóm người trưởng thành khỏe mạnh, không thay thế việc ôn tập hiểu bản chất."] },
        { id: "s06-close", kicker: "ỨNG DỤNG NGAY TỐI NAY", title: "ÔN BÀI 30 PHÚT RỒI ĐI NGỦ ĐÚNG GIỜ", lines: ["Vì vậy sau khi học một kỹ năng mới, hãy đi ngủ đúng giờ để não bộ tự động đóng băng kiến thức vào trí nhớ dài hạn nhé."] },
      ],
    },
  ],
  "paper-collage": [
    {
      match: /chai nhựa|tái chế|rác/i,
      title: "Một Vỏ Chai Nhựa Đi Về Đâu Sau Khi Rời Khỏi Tay Bạn?",
      scenes: [
        { id: "s01-hook", title: "CHAI NHỰA ĐI VỀ ĐÂU?", lines: ["Chiếc vỏ chai nước suối bạn uống hết trong năm phút sẽ đi qua tám mắt xích nào sau khi rơi vào thùng rác?"] },
        { id: "s02-gom", title: "TRẠM 1: THU GOM & TÁCH LOẠI", lines: ["Từ thùng rác phân loại, xe thu gom đưa chai về trạm tập kết để tách riêng nhựa trong suốt PET số một."] },
        { id: "s03-bam", title: "TRẠM 2: BÓC NHÃN & NẮP CHAI", lines: ["Tại nhà máy, nắp chai bằng nhựa cứng PP phải được tháo rời vì có nhiệt độ nóng chảy khác hẳn thân chai."] },
        { id: "s04-rua", title: "TRẠM 3: BĂM NHỎ & RỬA NÓNG 85°C", lines: ["Thân chai được máy nghiền băm thành hàng nghìn mảnh vảy nhỏ rồi tắm trong bể nước xút nóng tám mươi lăm độ C để sạch keo."] },
        { id: "s05-noi", title: "TRẠM 4: BỂ NỔI TÁCH TẠP CHẤT", lines: ["Trong bể nước, mảnh nắp nhựa nhẹ hơn sẽ nổi lên mặt nước, còn vảy nhựa PET nặng hơn chìm xuống đáy."] },
        { id: "s06-hat", title: "TRẠM 5: NUNG CHẢY KÉO HẠT rPET", lines: ["Vảy nhựa sạch được sấy khô, nung chảy ở hai trăm bảy mươi độ C rồi cắt thành những hạt nhựa tái sinh trắng trong."] },
        { id: "s07-soi", title: "TRẠM 6: KÉO SỢI VẢI HOẶC CHAI MỚI", lines: ["Từ hạt nhựa này, nhà máy kéo thành sợi vải polyester may áo khoác thể thao hoặc thổi thành vỏ chai mới."] },
        { id: "s08-chot", title: "BÓP DẸP CHAI TRƯỚC KHI BỎ THÙNG", lines: ["Chỉ một động tác bóp dẹp vỏ chai và vặn nắp trước khi bỏ thùng sẽ giúp xe thu gom chở được gấp ba lần thể tích đấy!"] },
      ],
    },
  ],
  "woodcut-film": [
    {
      match: /lửa|chờ đợi|lịch sử|triết học/i,
      title: "Lửa — Thứ Đầu Tiên Dạy Con Người Biết Ngồi Lại Và Chờ Đợi",
      scenes: [
        { id: "s01-hook", title: "LỬA VÀ SỰ CHỜ ĐỢI", lines: ["Điều gì đã dạy loài người bài học đầu tiên về sự kiên nhẫn? Không phải một cuốn kinh, mà là một đốm lửa."] },
        { id: "s02-boi-canh", title: "ĐÊM TRƯỚC KHI CÓ LỬA", lines: ["Trước khi giữ được lửa, màn đêm chỉ là khoảng tối mênh mông buộc con người phải co mình ngủ cho mau qua."] },
        { id: "s03-nau", title: "CHỜ THỨC ĂN CHÍN", lines: ["Khi đặt tảng thịt tươi lên bếp than hồng, lần đầu tiên con người học cách kìm cơn đói trước mắt để đổi lấy bữa ăn mềm và ấm hơn."] },
        { id: "s04-vong-tron", title: "VÒNG TRÒN QUANH BẾP LỬA", lines: ["Quanh ánh lửa bập bùng, người ta bắt đầu ngồi lại nhìn mặt nhau lâu hơn, và ngôn ngữ kể chuyện ra đời từ những đêm canh củi."] },
        { id: "s05-ren", title: "LỬA NUNG ĐẤT & RÈN SẮT", lines: ["Từ bếp nấu sang lò gốm rồi lò rèn, lửa dạy con người rằng muốn có lưỡi cày sắc thì phải chờ đủ độ đỏ của than."] },
        { id: "s06-phan-de", title: "KHI NGỌN LỬA VƯỢT TẦM TAY", lines: ["Nhưng lửa cũng là người thầy nghiêm khắc nhất: chỉ một phút lơ là không canh giữ, ngọn lửa sưởi ấm sẽ hóa thành đám cháy thiêu rụi mái nhà."] },
        { id: "s07-hien-dai", title: "ÁNH SÁNG XANH THAY BẾP LỬA", lines: ["Hôm nay chúng ta không còn phải nhóm củi mỗi tối, nhưng lại đánh mất khoảng lặng ngồi chờ cùng nhau trước những màn hình sáng lạnh."] },
        { id: "s08-chot", title: "GIỮ MỘT ĐỐM LỬA KIÊN NHẪN", lines: ["Văn minh không bắt đầu từ lúc con người chạy nhanh hơn, mà bắt đầu từ khoảnh khắc con người biết ngồi xuống canh một đốm lửa hồng."] },
      ],
    },
  ],
  "animated-lecture": [
    {
      match: /kỹ năng|học|bỏ dở|chia nhỏ/i,
      title: "Vì Sao Học Kỹ Năng Mới Hay Bỏ Dở Giữa Đường? Chia Nhỏ · Đo · Rồi Sửa",
      scenes: [
        { id: "s01-hook", section: 0, sectionLabel: "MỞ ĐẦU", title: "VÌ SAO HAY BỎ DỞ GIỮA ĐƯỜNG?", lines: ["Bạn mua sách, đăng ký khóa học đầy hào hứng nhưng chỉ sau một tuần lại bỏ dở? Không phải vì bạn lười, mà vì mục tiêu đầu tiên đang quá to."] },
        { id: "s02-sec1", section: 1, sectionLabel: "BƯỚC 1 · CHIA NHỎ", title: "TÁCH KỸ NĂNG THÀNH MẢNH 15 PHÚT", lines: ["Bước một trên bảng: đừng ghi mục tiêu học đàn hay học tiếng Anh chung chung; hãy bẻ nhỏ thành một động tác tập được trong đúng mười lăm phút."] },
        { id: "s03-sec2", section: 2, sectionLabel: "BƯỚC 2 · ĐO LƯỜNG", title: "ĐO BẰNG CON SỐ ĐẾM ĐƯỢC", lines: ["Bước hai: thay vì tự đánh giá hôm nay tập khá tốt, hãy đo bằng một con số cụ thể như gõ đúng nhịp sáu mươi phách một phút không vấp."] },
        { id: "s04-sec3", section: 3, sectionLabel: "BƯỚC 3 · SỬA ĐÚNG CHỖ LỆCH", title: "KHOANH TRÒN 1 Ô BỊ VẤP", lines: ["Bước ba: người giỏi hơn bạn không tập lại cả bài từ đầu; họ khoanh tròn đúng một ô nhịp bị vấp và lặp lại riêng ô đó mười lần."] },
        { id: "s05-recap", section: 4, sectionLabel: "TÓM TẮT BẢNG", title: "CHIA NHỎ -> ĐO SỐ -> SỬA ĐIỂM GÃY", lines: ["Nhìn lại toàn bộ sơ đồ trên bảng: Chia nhỏ xuống mười lăm phút, đo bằng con số thật và chỉ sửa đúng chỗ gãy."] },
        { id: "s06-close", section: 4, sectionLabel: "ÁP DỤNG NGAY", title: "CHỌN 1 MẢNH 15 PHÚT TỐI NAY", lines: ["Tối nay bạn hãy chọn một kỹ năng mình đang trì hoãn, cắt lấy mảnh đầu tiên mười lăm phút và bấm đồng hồ làm thử ngay nhé."] },
      ],
    },
  ],
  "news-reel": [
    {
      match: /vàng|thanh toán|xe điện|apollo/i,
      title: "Bản Tin Nhanh 45 Giây: 4 Mốc Diễn Biến Chính & Tác Động Thực Tế",
      scenes: [
        { id: "s01-hook", title: "TIÊU ĐIỂM TRONG TUẦN", lines: ["Điểm lại bốn mốc diễn biến quan trọng nhất vừa diễn ra và tác động trực tiếp tới túi tiền cũng như lịch trình của người dùng."] },
        { id: "s02-crew", title: "MỐC 01: KHỞI PHÁT SỰ KIỆN", lines: ["Tín hiệu đầu tiên xuất hiện từ đầu tuần khi các chỉ số giao dịch và lưu lượng truy cập tăng đột biến so với trung bình tháng trước."] },
        { id: "s03-descent", title: "MỐC 02: ĐIỂM BÙNG PHÁT", lines: ["Chỉ trong vòng sáu giờ tiếp theo, làn sóng điều chỉnh lan rộng sang toàn bộ các hệ thống liên kết và tạo ra mức chênh lệch kỷ lục."] },
        { id: "s04-moon", title: "MỐC 03: PHẢN ỨNG TỪ CƠ QUAN QUẢN LÝ", lines: ["Ngay sau đó, đơn vị vận hành và cơ quan chức năng đã phát đi thông cáo kỹ thuật, kích hoạt phương án cân bằng tải và bình ổn."] },
        { id: "s05-science", title: "MỐC 04: SỐ LIỆU ĐỐI CHIẾU", lines: ["Số liệu cập nhật mới nhất cho thấy biên độ dao động đã thu hẹp về ngưỡng an toàn, giúp các giao dịch thường ngày trở lại nhịp bình thường."] },
        { id: "s06-close", title: "KHUYẾN NGHỊ CHO NGƯỜI DÙNG", lines: ["Người dùng được khuyến nghị theo dõi thông báo từ kênh chính thống và tránh giao dịch cảm tính theo tin đồn chưa kiểm chứng."] },
      ],
    },
  ],
  "documentary": [
    {
      match: /long biên|cầu|làng nghề|sông/i,
      title: "Cầu Long Biên — Hơn Một Thế Kỷ Đứng Giữa Những Mùa Gió Sông Hồng",
      scenes: [
        { id: "s01-gi-dam-thep", act: 1, title: "VỆT GỈ DƯỚI CHÂN DẦM THÉP", lines: ["Dưới chân những nhịp dầm thép xám, lớp gỉ thời gian đã dày hơn lớp sơn bảo vệ qua hơn một trăm hai mươi mùa mưa nắng."] },
        { id: "s02-tau-hai-phong", act: 1, title: "TIẾNG TÀU QUA SÔNG HỒNG", lines: ["Mỗi khi đoàn tàu từ Hải Phòng rầm rập chạy qua, cả cây cầu rung lên một nhịp trầm quen thuộc suốt từ năm một nghìn chín trăm linh hai."] },
        { id: "s03-cau-hoi", act: 2, title: "VÌ SAO NGƯỜI TA VẪN ĐI BỘ TRÊN CẦU?", lines: ["Vì sao một cây cầu sắt vốn được xây cho đường sắt thuộc địa lại trở thành nơi người Hà Nội đi bộ, chở rau và ngắm hoàng hôn mỗi chiều?"] },
        { id: "s04-moc-1902", act: 3, title: "MỐC 1902: NHỊP CẦU ĐẦU TIÊN", lines: ["Khi khánh thành năm một nghìn chín trăm linh hai, đây là cây cầu thép dài thứ hai thế giới, lần đầu nối hai bờ sông Hồng bằng nhịp dầm консол."] },
        { id: "s05-moc-chien-tranh", act: 3, title: "NHỮNG NHỊP CẦU GÃY RỒI LẠI NỐI", lines: ["Đi qua hai cuộc chiến tranh với những nhịp cầu bị đánh sập rồi được vá lại bằng dầm thép mới, dáng cầu mang nguyên vết khâu của lịch sử."] },
        { id: "s06-moc-doi-song", act: 3, title: "CHỢ ĐẦU MỐI DƯỚI CHÂN CẦU", lines: ["Mỗi ba giờ sáng, hàng trăm chuyến xe thồ từ bãi giữa và Gia Lâm lại theo lan can cầu chở rau tươi, hoa quả vào phố cổ."] },
        { id: "s07-he-qua", act: 4, title: "NHỮNG CÂY CẦU MỚI MỌC LÊN", lines: ["Khi cầu Chương Dương, Vĩnh Tuy và Nhật Tân lần lượt gánh thay luồng ô tô hối hả, Long Biên lùi lại làm nhịp thở chậm của thành phố."] },
        { id: "s08-ket", act: 5, title: "KÝ ỨC SỐNG GIỮA LÒNG HÀ NỘI", lines: ["Người ta vẫn lên cầu Long Biên mỗi chiều vì ở đó, sắt thép không còn là công trình giao thông, mà đã hóa thành ký ức sống của bao thế hệ."] },
      ],
    },
  ],
  "travel-spot": [
    {
      match: /ninh bình|ninh binh|tràng an|tam cốc/i,
      title: "Ninh Bình 2 Ngày 1 Đêm — Đi 4 Điểm Đẹp Nhất Không Bị Đuối Sức",
      meta: { destination: "Ninh Bình", days: 2 },
      scenes: [
        { id: "s01-hook", kicker: "LỊCH TRÌNH 2 NGÀY 1 ĐÊM", title: "NINH BÌNH VỪA SỨC · ĐẸP NHẤT", note: "Chỉ chọn 4 điểm đắt giá, không chạy sô mệt mỏi", lines: ["Đi Ninh Bình hai ngày một đêm sao cho chụp ảnh đẹp mà không bị mỏi nhừ chân? Đây là lịch trình bốn điểm vừa sức nhất."] },
        { id: "s02-overview", kicker: "DI CHUYỂN TỪ HÀ NỘI", title: "CAO TỐC 1 TIẾNG 20 PHÚT", note: "Xuất phát 6h30 sáng Thứ Bảy để tránh nắng", lines: ["Từ Hà Nội bạn đi xe limousine lúc sáu rưỡi sáng, chỉ một tiếng hai mươi phút trên cao tốc là kịp đón nắng sớm."] },
        { id: "s03-day1-am", kicker: "SÁNG NGÀY 1 · 08H00", title: "CỐ ĐÔ HOA LƯ RÊU PHONG", note: "Đi sớm vắng đoàn khách, nắng xiên qua mái đền cổ", lines: ["Sáng ngày một ghé Cố đô Hoa Lư lúc tám giờ: nắng xiên qua mái đền cổ cực kỳ tĩnh lặng và chưa đông đoàn khách."] },
        { id: "s04-day1-pm", kicker: "CHIỀU NGÀY 1 · 14H30", title: "ĐÒ TRÀNG AN TUYẾN SỐ 3", note: "3 tiếng ngồi đò xuyên hang nước dài 1km", lines: ["Chiều mát lúc hai rưỡi, hãy chọn tuyến đò số ba ở Tràng An để đi xuyên hang Đột dài một cây số và phim trường Hành Cung Vũ Lâm."] },
        { id: "s05-day2-am", kicker: "SÁNG NGÀY 2 · 07H30", title: "LEO 486 BẬC ĐÁ HANG MÚA", note: "Leo lúc 7h30 trời mát, nhìn trọn dòng Ngô Đồng", lines: ["Sáng ngày hai phải leo bốn trăm tám mươi sáu bậc đá Hang Múa lúc bảy rưỡi sáng khi trời còn mát rượi để thu trọn dòng Ngô Đồng vào tầm mắt."] },
        { id: "s06-day2-pm", kicker: "TRƯA & CHIỀU NGÀY 2", title: "CƠM CHÁY DÊ NÚI & ĐẦM VÂN LONG", note: "Thưởng thức dê tái chanh rồi ngắm cò trắng", lines: ["Trưa nghỉ chân ăn cơm cháy sốt dê núi Ninh Bình, chiều dạo đầm Vân Long ngắm hàng nghìn cánh cò trắng bay về tổ."] },
        { id: "s07-note", kicker: "LƯU Ý XƯƠNG MÁU", title: "MANG GIÀY ĐẾ BÁM & NÓN RỘNG VÀNH", note: "Bậc đá Hang Múa khá dốc · Lưu lịch trình lại ngay", lines: ["Lưu ý nhỏ: bậc đá ở Hang Múa khá dốc và sắc, bạn nhớ mang giày thể thao đế bám thay vì giày cao gót. Lưu ngay lịch trình này cho chuyến cuối tuần nhé!"] },
      ],
    },
    {
      // Đứng trước preset 3 ngày: đề 2 ngày hoặc có chữ cà phê. Ảnh Đà Lạt (CC0/CC BY/PD) nằm sẵn trong kit.
      match: /(đà lạt|da lat).*(2 ngày|hai ngày|cà phê|ca phe)|(2 ngày|hai ngày|cà phê|ca phe).*(đà lạt|da lat)/i,
      title: "Đà Lạt 2 Ngày Cho Người Mê Cà Phê",
      meta: { destination: "Đà Lạt", duration: "2 ngày", source: "Xem mục Nguồn bên dưới" },
      facts: [
        "Cầu Đất trồng cả chè lẫn cà phê arabica: https://www.sggp.org.vn/so-tra-dau-tien-cua-xu-dong-duong-post850083.html · https://daibieunhandan.vn/ca-phe-cau-dat-va-cuoc-cach-mang-mot-cong-rom-10185388.html",
        "Ga Đà Lạt, mái chóp: https://nhandan.vn/doc-dao-kien-truc-ga-da-lat-post968689.html",
        "Đà Lạt khí hậu ôn hoà, mát hơn vùng nhiệt đới xung quanh: https://en.wikipedia.org/wiki/Da_Lat",
        "Thứ tự điểm dừng là gợi ý; không nêu giá, giờ mở cửa, khoảng cách, tên quán vì chưa có nguồn chính thức. Nguồn từng ảnh: data/media.json.",
      ],
      scenes: [
        { id: "s01-hook", photo: "assets/media/11-da-lat-ho-xuan-huong.jpg", credit: "Ảnh: Bem photography · CC BY 2.0", kicker: "ĐÀ LẠT · 2 NGÀY", title: "2 NGÀY CHO NGƯỜI MÊ CÀ PHÊ", note: "Mỗi buổi một điểm dừng", lines: ["Hai ngày ở Đà Lạt", "cho người mê cà phê."] },
        { id: "s02-dinh-vi", photo: "assets/media/12-ca-phe-phin.jpg", credit: "Ảnh minh hoạ: Phương Huy · CC0", kicker: "NHỊP CHUYẾN ĐI", title: "MỖI BUỔI MỘT ĐIỂM", note: "Còn lại để dành cho ly phin", lines: ["Mỗi buổi chỉ đi một điểm,", "thời gian còn lại để dành cho ly phin."] },
        { id: "s03-ngay-1-sang", photo: "assets/media/13-cho-da-lat.jpg", credit: "Ảnh: feserc · CC BY 1.0", kicker: "NGÀY 1 · SÁNG", title: "CHỢ ĐÀ LẠT", note: "Ăn sáng rồi mới cà phê", lines: ["Sáng ngày một, ghé chợ Đà Lạt.", "Ăn sáng xong rồi tìm ly cà phê đầu tiên."] },
        { id: "s04-ngay-1-chieu", photo: "assets/media/14-doi-che-cau-dat.jpg", credit: "Ảnh: Hmoong · CC BY 2.0", kicker: "NGÀY 1 · CHIỀU", title: "ĐỒI CHÈ CẦU ĐẤT", note: "Vùng trồng cả chè lẫn cà phê", lines: ["Chiều ngày một, lên đồi chè Cầu Đất.", "Vùng này trồng cả chè lẫn cà phê."] },
        { id: "s05-ngay-2-sang", photo: "assets/media/15-nha-tho-con-ga.jpg", credit: "Ảnh: Diane Selwyn · Public domain", kicker: "NGÀY 2 · SÁNG", title: "NHÀ THỜ CON GÀ", note: "Dạo bộ rồi ghé quán gần đó", lines: ["Sáng ngày hai, ngắm nhà thờ Con Gà.", "Dạo bộ một vòng rồi ghé quán gần đó."] },
        { id: "s06-ngay-2-chieu", photo: "assets/media/16-ga-da-lat.jpg", credit: "Ảnh: Diane Selwyn · Public domain", kicker: "NGÀY 2 · CHIỀU", title: "GA ĐÀ LẠT", note: "Mái chóp, tường vàng", lines: ["Chiều ngày hai, ghé ga Đà Lạt.", "Chụp mái chóp và tường vàng trước khi về."] },
        { id: "s07-luu-y", photo: "assets/media/17-cong-vien-da-lat.jpg", credit: "Ảnh: P. Hughes · CC BY 4.0", kicker: "LƯU Ý THẬT", title: "NHỚ MANG ÁO KHOÁC", note: "Trời Đà Lạt mát, tối càng lạnh", detail: "Kiểm tra giờ mở cửa trước khi đi", lines: ["Trời Đà Lạt mát, nhớ mang áo khoác.", "Kiểm tra giờ mở cửa trước khi đi.", "Lưu lại kẻo trôi,", "theo dõi SoKinL AI."] },
      ],
    },
    {
      match: /đà lạt|da lat/i,
      title: "Đà Lạt 3 Ngày Cho Người Không Tự Lái Xe",
      meta: { destination: "Đà Lạt", duration: "3 ngày", source: "Xem mục Nguồn bên dưới" },
      facts: [
        "Cầu Đất trồng cả chè lẫn cà phê arabica: https://www.sggp.org.vn/so-tra-dau-tien-cua-xu-dong-duong-post850083.html · https://daibieunhandan.vn/ca-phe-cau-dat-va-cuoc-cach-mang-mot-cong-rom-10185388.html",
        "Ga Đà Lạt, mái chóp: https://nhandan.vn/doc-dao-kien-truc-ga-da-lat-post968689.html",
        "Đà Lạt khí hậu ôn hoà, mát hơn vùng nhiệt đới xung quanh: https://en.wikipedia.org/wiki/Da_Lat",
        "Thứ tự điểm dừng là gợi ý; không nêu giá, giờ mở cửa, khoảng cách, tên quán vì chưa có nguồn chính thức. Nguồn từng ảnh: data/media.json.",
      ],
      scenes: [
        { id: "s01-hook", photo: "assets/media/11-da-lat-ho-xuan-huong.jpg", credit: "Ảnh: Bem photography · CC BY 2.0", kicker: "ĐÀ LẠT · 3 NGÀY", title: "KHÔNG CẦN TỰ LÁI XE", note: "Đi taxi và đi bộ", lines: ["Ba ngày ở Đà Lạt", "mà không cần tự lái xe."] },
        { id: "s02-dinh-vi", photo: "assets/media/17-cong-vien-da-lat.jpg", credit: "Ảnh: P. Hughes · CC BY 4.0", kicker: "CHỌN CHỖ Ở", title: "Ở GẦN CHỢ ĐÀ LẠT", note: "Tối đi bộ ra ăn được", lines: ["Chọn chỗ ở gần chợ Đà Lạt,", "buổi tối đi bộ ra ăn được."] },
        { id: "s03-ngay-1-sang", photo: "assets/media/13-cho-da-lat.jpg", credit: "Ảnh: feserc · CC BY 1.0", kicker: "NGÀY 1", title: "CHỢ & HỒ XUÂN HƯƠNG", note: "Ăn sáng rồi dạo bờ hồ", lines: ["Ngày một, ăn sáng ở khu chợ.", "Rồi dạo bộ quanh hồ Xuân Hương."] },
        { id: "s04-ngay-1-chieu", photo: "assets/media/16-ga-da-lat.jpg", credit: "Ảnh: Diane Selwyn · Public domain", kicker: "NGÀY 2 · SÁNG", title: "GA ĐÀ LẠT", note: "Mái chóp, tường vàng", lines: ["Sáng ngày hai, đi taxi tới ga Đà Lạt.", "Chụp mái chóp và tường vàng."] },
        { id: "s05-ngay-2-sang", photo: "assets/media/15-nha-tho-con-ga.jpg", credit: "Ảnh: Diane Selwyn · Public domain", kicker: "NGÀY 2 · CHIỀU", title: "NHÀ THỜ CON GÀ", note: "Dạo bộ rồi ghé quán gần đó", lines: ["Chiều ngày hai, ngắm nhà thờ Con Gà.", "Dạo bộ một vòng rồi ghé quán gần đó."] },
        { id: "s06-ngay-2-chieu", photo: "assets/media/14-doi-che-cau-dat.jpg", credit: "Ảnh: Hmoong · CC BY 2.0", kicker: "NGÀY 3", title: "ĐỒI CHÈ CẦU ĐẤT", note: "Đặt xe cả đi lẫn về", lines: ["Ngày ba, lên đồi chè Cầu Đất.", "Nhớ đặt xe cả đi lẫn về."] },
        { id: "s07-luu-y", photo: "assets/media/12-ca-phe-phin.jpg", credit: "Ảnh minh hoạ: Phương Huy · CC0", kicker: "LƯU Ý THẬT", title: "GOM ĐIỂM CÙNG HƯỚNG", note: "Đỡ tốn tiền xe", detail: "Kiểm tra giờ mở cửa trước khi đi", lines: ["Gom các điểm cùng hướng để đỡ tiền xe.", "Kiểm tra giờ mở cửa trước khi đi.", "Lưu lại kẻo trôi,", "theo dõi SoKinL AI."] },
      ],
    },
  ],
  "whiteboard-draw": [
    {
      match: /giá vốn|gia von|món ăn|quán/i,
      title: "Cách Tính Giá Vốn Một Món Ăn Gồm Đủ 3 Phần Để Không Lỗ Ngầm",
      scenes: [
        { id: "s01-ba-phan", kicker: "SAI LẦM CHỦ QUÁN MỚI", title: "GIÁ VỐN GỒM 3 PHẦN, KHÔNG PHẢI 1", lines: ["Tính giá vốn một ly nước hay một bát phở mà chỉ cộng tiền nguyên liệu là lý do khiến nhiều quán đông khách mà cuối tháng vẫn lỗ!"] },
        { id: "s02-thieu-mot-phan", kicker: "CÔNG THỨC CHUẨN", title: "NGUYÊN LIỆU + CÔNG + CHI PHÍ CHUNG", lines: ["Giá vốn thật phải cộng đủ ba phần: tiền nguyên liệu trực tiếp, tiền công đứng bếp và phần chi phí mặt bằng điện nước chia đều cho từng món. Tính đủ ba ô này trước khi niêm yết giá bán nhé."] },
      ],
    },
  ],
  "math-formula": [
    {
      match: /lãi kép|lai kep|tiết kiệm|10 năm/i,
      title: "Công Thức Lãi Kép: Vì Sao Tiền Sinh Lời Vọt Gấp Bội Sau Năm Thứ 10?",
      scenes: [
        { id: "s01-hook", kicker: "BÍ MẬT TÀI CHÍNH", title: "VÌ SAO NĂM THỨ 10 TIỀN NHẢY VỌT?", lines: ["Vì sao khi tích lũy lãi kép, năm năm đầu số tiền nhích lên rất chậm nhưng từ năm thứ mười trở đi lại tăng dựng đứng?"] },
        { id: "s02-formula", kicker: "CÔNG THỨC LÃI KÉP", title: "A = P × (1 + r)^n", lines: ["Nhìn vào công thức lãi kép, bí mật không nằm ở phép nhân mà nằm ở số mũ n trên đầu ngoặc."] },
        { id: "s03-break", kicker: "GIẢI MÃ TỪNG KÝ HIỆU", title: "P: VỐN GỐC · r: LÃI SUẤT · n: SỐ NĂM", lines: ["Trong đó P là số vốn ban đầu, r là lãi suất mỗi năm, còn số mũ n chính là số năm bạn kiên nhẫn không rút tiền ra."] },
        { id: "s04-picture", kicker: "ĐƯỜNG CONG HÀM MŨ", title: "LÃI MẸ ĐẺ LÃI CON QUA TỪNG NĂM", lines: ["Ở những năm đầu, tiền lãi mới chỉ tính trên vốn gốc; nhưng càng về sau, tiền lãi của năm trước lại tiếp tục đẻ ra lãi mới."] },
        { id: "s05-numbers", kicker: "THAY SỐ THỰC TẾ", title: "100 TRIỆU @ 10%/NĂM -> 259 TRIỆU (10 NĂM)", lines: ["Ví dụ một trăm triệu đồng ở mức sinh lời mười phần trăm một năm: sau mười năm thành hai trăm năm mươi chín triệu, và sau hai mươi năm vọt lên sáu trăm bảy mươi hai triệu."] },
        { id: "s06-close", kicker: "BÀI HỌC CỐT LÕI", title: "BẮT ĐẦU SỚM QUAN TRỌNG HƠN SỐ VỐN LỚN", lines: ["Trong công thức lãi kép, thời gian n là biến số có sức mạnh lớn nhất. Hãy bắt đầu khoản tích lũy đầu tiên ngay tháng này nhé."] },
      ],
    },
  ],
  "cinematic-explain": [
    {
      match: /hoàng hôn|bầu trời|màu đỏ|rayleigh/i,
      title: "Vì Sao Bầu Trời Lúc Hoàng Hôn Lại Chuyển Sang Màu Đỏ Cam Rực Rỡ?",
      scenes: [
        { id: "s01-hook", title: "VÌ SAO HOÀNG HÔN ĐỎ RỰC?", lines: ["Vì sao cùng một mặt trời ấy, buổi trưa bầu trời xanh ngắt nhưng lúc hoàng hôn lại nhuộm đỏ cam rực rỡ?"] },
        { id: "s02-mechanism", title: "QUÃNG ĐƯỜNG ÁNH SÁNG DÀI GẤP 10 LẦN", lines: ["Khi mặt trời hạ thấp xuống đường chân trời, tia nắng phải đi xuyên qua lớp khí quyển dày gấp gần mười lần so với lúc giữa trưa."] },
        { id: "s03-result", title: "ÁNH SÁNG XANH BỊ TÁN XẠ HẾT", lines: ["Các hạt khí li ti cản lại và hắt tung ánh sáng xanh có bước sóng ngắn đi khắp nơi, chỉ còn bước sóng dài màu đỏ và cam đi xuyên thẳng tới mắt bạn."] },
        { id: "s04-chot", title: "HIỆN TƯỢNG TÁN XẠ RAYLEIGH", lines: ["Vật lý gọi đó là tán xạ Rayleigh — chiếc kính lọc màu tự nhiên khổng lồ của bầu khí quyển Trái Đất."] },
        { id: "s05-outro", title: "NGẮM HOÀNG HÔN BẰNG ĐÔI MẮT MỚI", lines: ["Chiều nay khi nhìn ráng chiều đỏ rực, bạn đang nhìn thấy những tia sáng bền bỉ nhất vượt qua hàng nghìn cây số khí quyển đấy."] },
      ],
    },
  ],
  "unboxing": [
    {
      match: /tai nghe|mỹ phẩm|mật ong|hộp/i,
      title: "Mở Hộp Thực Tế Tại Shop — Soi Tận Tay Từng Phụ Kiện & Thông Số",
      scenes: [
        { id: "s01-seal", title: "RẠCH SEAL HỘP MỚI VỀ", lines: ["Vừa cập bến tại shop sáng nay, cùng mình rạch seal mở hộp ngay xem bên trong có đầy đủ như công bố không nhé!"] },
        { id: "s02-inside", title: "TRỌN BỘ PHỤ KIỆN TRONG HỘP", lines: ["Mở nắp hộp ra là lớp đệm chống sốc dày dặn, bên dưới có thân máy chính, bộ phụ kiện tiêu chuẩn và phiếu bảo hành chính hãng."] },
        { id: "s03-specs", title: "3 ĐIỂM ĂN TIỀN KHI CẦM TRÊN TAY", lines: ["Cầm thực tế trên tay mới thấy độ hoàn thiện rất chắc chắn, chất liệu sắc nét từng khớp nối và thông số đúng chuẩn nhà sản xuất."] },
        { id: "s04-cta", title: "HÀNG SẴN TẠI SHOP · NHẮN ZALO NGAY", lines: ["Tất cả đều được kiểm tra kỹ trước khi đóng gói gửi đi, bạn nhắn Zalo ngay để nhận giá ưu đãi lô mới về hôm nay nhé!"] },
      ],
    },
  ],
  "hiring": [
    {
      match: /thủ kho|kho|cà phê/i,
      title: "Tuyển Thủ Kho Xưởng Cà Phê — 9 Đến 12 Triệu",
      meta: { job: "Thủ kho xưởng cà phê", salary: "9–12 triệu/tháng", channel: "Nhắn Zalo 0909 123 456", note: "Tin tuyển dụng mẫu chuẩn viral" },
      scenes: [
        { id: "s01-hook", type: "hr-hook", layout: "hook", kicker: "TUYỂN GẤP ĐI LÀM NGAY", title: "THỦ KHO 9–12 TRIỆU", badge: "BAO ĂN CA", lines: ["Tuyển thủ kho xưởng cà phê, thu nhập từ chín đến mười hai triệu một tháng, đi làm ngay tuần này."] },
        { id: "s02-tasks", type: "hr-step", layout: "list", kicker: "CÔNG VIỆC HÀNG NGÀY", title: "3 ĐẦU VIỆC RÕ RÀNG", points: ["Kiểm đếm bao hạt nhập kho sáng", "Soạn hàng giao cho đơn nội thành", "Cập nhật phiếu xuất trên điện thoại"], lines: ["Công việc gói gọn ba đầu mục: kiểm bao hạt nhập sáng, soạn đơn giao nội thành và bấm phiếu xuất trên điện thoại."] },
        { id: "s03-reqs", type: "hr-step", layout: "list", kicker: "YÊU CẦU ĐƠN GIẢN", title: "CHỈ CẦN 3 ĐIỀU NÀY", points: ["Sức khỏe tốt, nâng được bao 25kg", "Biết dùng Zalo và bảng tính cơ bản", "Đi làm đúng giờ ca 8h–17h"], lines: ["Chỉ cần bạn có sức khỏe nâng được bao hai mươi lăm cân, biết dùng điện thoại và đi làm đúng khung giờ tám giờ sáng đến năm giờ chiều."] },
        { id: "s04-perks", type: "hr-step", layout: "list", kicker: "QUYỀN LỢI THỰC TẾ", title: "ĐÃI NGỘ ĐẦY ĐỦ", points: ["Bao cơm trưa nóng tại xưởng", "Phụ cấp xăng xe 500k/tháng", "Thử việc 1 tháng hưởng 90% lương"], lines: ["Xưởng bao cơm trưa nóng tại chỗ, phụ cấp năm trăm nghìn tiền xăng mỗi tháng, thử việc một tháng nhận ngay chín mươi phần trăm lương."] },
        { id: "s05-apply", type: "hr-step", layout: "list", kicker: "CÁCH ỨNG TUYỂN", title: "KHÔNG CẦN HỒ SƠ RƯỜM RÀ", points: ["Nhắn tên + năm sinh qua Zalo", "Hẹn lịch qua xưởng xem việc 15 phút", "Nhận việc ngay nếu hợp ca"], lines: ["Không cần hồ sơ giấy tờ phức tạp, bạn chỉ cần nhắn tên kèm năm sinh qua Zalo rồi ghé xưởng xem việc trực tiếp mười lăm phút."] },
        { id: "s06-cta", type: "hr-cta", layout: "cta", kicker: "NHẬN VIỆC TRONG TUẦN", title: "NHẮN ZALO TRƯỚC 20/11", badge: "ĐỦ NGƯỜI LÀ ĐÓNG", lines: ["Chỉ nhận đúng hai bạn trước ngày hai mươi tháng mười một, nhắn Zalo ngay để giữ lịch phỏng vấn hôm nay nhé."] },
      ],
    },
    {
      match: /pha chế|barista|ca chiều|quán/i,
      title: "Tuyển 2 Bạn Pha Chế Ca Chiều — Không Cần Kinh Nghiệm",
      meta: { job: "Pha chế ca chiều (13h–21h)", salary: "28k–35k/giờ + Thưởng", channel: "Nhắn Zalo 0909 123 456", note: "Tin tuyển dụng mẫu chuẩn viral" },
      scenes: [
        { id: "s01-hook", type: "hr-hook", layout: "hook", kicker: "TUYỂN CA CHIỀU 13H–21H", title: "PHA CHẾ 28K–35K/GIỜ", badge: "CÓ ĐÀO TẠO", lines: ["Quán cần thêm hai bạn pha chế ca chiều từ một giờ đến chín giờ tối, lương hai mươi tám đến ba mươi lăm nghìn một giờ."] },
        { id: "s02-tasks", type: "hr-step", layout: "list", kicker: "VIỆC LÀM MỖI CA", title: "CÔNG THỨC CÓ SẴN", points: ["Pha cà phê và trà trái cây theo định lượng", "Đóng nắp ly giao cho tài xế", "Giữ quầy bar sạch sẽ cuối ca"], lines: ["Mọi món đều có bảng định lượng sẵn: bạn chỉ cần đong đúng cốc đếm, đóng nắp giao tài xế và lau dọn quầy sạch sẽ cuối ca."] },
        { id: "s03-reqs", type: "hr-step", layout: "list", kicker: "AI PHÙ HỢP?", title: "CHƯA BIẾT SẼ ĐƯỢC CHỈ", points: ["Từ 18–26 tuổi, nhanh nhẹn", "Làm được tối thiểu 5 buổi/tuần", "Học công thức trong 3 buổi đầu"], lines: ["Chưa có kinh nghiệm sẽ được cửa hàng trưởng cầm tay chỉ việc trong ba buổi đầu, miễn là bạn làm được ít nhất năm buổi mỗi tuần."] },
        { id: "s04-perks", type: "hr-step", layout: "list", kicker: "QUYỀN LỢI", title: "LƯƠNG TRẢ ĐÚNG NGÀY MÙNG 5", points: ["Học việc 3 ngày vẫn tính phụ cấp", "Tặng 1 đồ uống tự chọn mỗi ca", "Thưởng thêm theo số ly vượt mốc"], lines: ["Ba ngày học việc vẫn có phụ cấp, mỗi ca được tặng một phần nước tự chọn và thưởng thêm trên từng ly bán vượt định mức."] },
        { id: "s05-apply", type: "hr-step", layout: "list", kicker: "ĐĂNG KÝ NHANH", title: "THỬ VIỆC NGAY NGÀY MAI", points: ["Nhắn Zalo: Tên + Số buổi rảnh", "Ghé quán trao đổi 10 phút", "Xếp lịch đi làm ngay"], lines: ["Nhắn ngay tên và các buổi chiều bạn rảnh vào Zalo, ghé quán trò chuyện mười phút là xếp lịch đi làm luôn."] },
        { id: "s06-cta", type: "hr-cta", layout: "cta", kicker: "CHỐT LỊCH CA CHIỀU", title: "NHẮN ZALO GIỮ CA NGAY", badge: "CÒN 2 SUẤT", lines: ["Quán chỉ nhận đúng hai bạn cho ca chiều tuần này, nhắn Zalo ngay hôm nay nhé."] },
      ],
    },
  ],

  "learning-path": [
    {
      match: /5km|chạy bộ|chay bo/i,
      title: "Từ 0 Đến Chạy Liên Tục 5km Trong 8 Tuần",
      meta: { goal: "Chạy 5km không nghỉ", weeks: 8, note: "Lộ trình mẫu cho người mới bắt đầu, người có bệnh nền nên hỏi ý kiến bác sĩ" },
      scenes: [
        { id: "s01-hook", type: "lp-hook", layout: "hook", kicker: "LỘ TRÌNH 8 TUẦN", title: "TỪ 0 ĐẾN 5KM", badge: "3 BUỔI/TUẦN", note: "Mỗi buổi 25 phút · không cần chạy nhanh", lines: ["Từ một người chạy hai trăm mét đã thở dốc, đây là lộ trình tám tuần giúp bạn chạy liền mạch năm cây số."] },
        { id: "s02-tuan12", type: "lp-step", layout: "list", kicker: "MỐC 1 · TUẦN 1–2", title: "ĐI BỘ NHANH 20 PHÚT", points: ["3 buổi/tuần, chưa cần chạy", "Nhịp tim ấm lên, khớp gối làm quen", "Tự kiểm: Đi đủ 20 phút vẫn nói chuyện được"], lines: ["Tuần một và tuần hai, bạn khoan hãy chạy: chỉ đi bộ nhanh hai mươi phút mỗi buổi để khớp gối và nhịp thở làm quen."] },
        { id: "s03-tuan34", type: "lp-step", layout: "list", kicker: "MỐC 2 · TUẦN 3–4", title: "CHẠY 1 PHÚT · ĐI BỘ 2 PHÚT", points: ["Lặp lại 6 lần trong 18 phút", "Chạy chậm bằng tốc độ đi bộ nhanh", "Tự kiểm: Hết buổi không bị đau ống đồng"], lines: ["Sang tuần ba và bốn, hãy chạy nhẹ đúng một phút rồi đi bộ hai phút, lặp lại sáu vòng mà không cần nhìn đồng hồ tốc độ."] },
        { id: "s04-tuan56", type: "lp-step", layout: "list", kicker: "MỐC 3 · TUẦN 5–6", title: "CHẠY LIỀN 15 PHÚT", points: ["Giữ nhịp thở 2 bước hít · 2 bước thở", "Nghỉ đi bộ 3 phút giữa buổi", "Tự kiểm: Hoàn thành 3km đầu tiên"], lines: ["Tuần năm và sáu là lúc bứt phá: giữ nhịp hai bước hít vào, hai bước thở ra để chạy liền mười lăm phút không dừng."] },
        { id: "s05-tuan78", type: "lp-step", layout: "list", kicker: "MỐC 4 · TUẦN 7–8", title: "CHẠM ĐÍCH 5KM LIÊN TỤC", points: ["Chạy đều 30–35 phút không nghỉ", "500m đầu luôn chạy thật chậm", "Lưu video để bắt đầu Buổi 1 chiều nay"], lines: ["Tuần bảy và tám, bạn giữ đều bước chân trong ba mươi phút là chạm mốc năm cây số. Lưu lộ trình này lại để chiều nay xỏ giày đi bộ buổi đầu tiên nhé."] },
      ],
    },
    {
      match: /excel|văn phòng|bảng tính/i,
      title: "Thành Thạo Excel Thực Chiến Trong 4 Tuần (20 Phút/Ngày)",
      meta: { goal: "Làm chủ Excel công việc", weeks: 4, note: "Lộ trình 4 tuần thực hành trên bảng dữ liệu thật" },
      scenes: [
        { id: "s01-hook", type: "lp-hook", layout: "hook", kicker: "LỘ TRÌNH 4 TUẦN", title: "LÀM CHỦ EXCEL", badge: "20 PHÚT/NGÀY", note: "Không học vẹt 100 hàm · chỉ học 8 hàm dùng mỗi ngày", lines: ["Đừng cố học thuộc hàng trăm hàm Excel rồi quên sạch: chỉ cần bốn tuần, mỗi ngày hai mươi phút theo đúng bốn chặng này."] },
        { id: "s02-tuan12", type: "lp-step", layout: "list", kicker: "MỐC 1 · TUẦN 1", title: "LÀM SẠCH & CỐ ĐỊNH BẢNG", points: ["Phím tắt chọn nhanh cả nghìn dòng", "Cố định dòng tiêu đề & lọc dữ liệu", "Tự kiểm: Dọn sạch 1 file báo cáo trong 3 phút"], lines: ["Tuần đầu tiên, bạn học cách dọn sạch khoảng trắng thừa, cố định dòng tiêu đề và lọc bảng nghìn dòng chỉ trong ba phút."] },
        { id: "s03-tuan34", type: "lp-step", layout: "list", kicker: "MỐC 2 · TUẦN 2", title: "4 HÀM TÍNH TỔNG CÓ ĐIỀU KIỆN", points: ["SUMIFS và COUNTIFS theo tháng/nhân viên", "IF lồng gọn không bị rối ngoặc", "Tự kiểm: Tự lên bảng doanh thu theo tuần"], lines: ["Tuần thứ hai, nắm chắc bộ đôi SUMIFS và COUNTIFS để tự động cộng doanh số theo từng nhân viên mà không phải bấm máy tính tay."] },
        { id: "s04-tuan56", type: "lp-step", layout: "list", kicker: "MỐC 3 · TUẦN 3", title: "DÒ TÌM BẰNG XLOOKUP & VLOOKUP", points: ["Ghép giá và tồn kho giữa 2 sheet", "Bắt lỗi #N/A gọn bằng IFERROR", "Tự kiểm: Đối soát 500 mã hàng trong 30 giây"], lines: ["Tuần thứ ba, dùng XLOOKUP và VLOOKUP để ghép đơn giá giữa hai bảng dữ liệu khác nhau, đối soát năm trăm mã hàng trong ba mươi giây."] },
        { id: "s05-tuan78", type: "lp-step", layout: "list", kicker: "MỐC 4 · TUẦN 4", title: "PIVOT TABLE BÁO CÁO 1 CHẠM", points: ["Kéo thả bảng tổng hợp trong 10 giây", "Vẽ biểu đồ so sánh tháng này vs tháng trước", "Lưu lại để mở máy tập ngay từ Tuần 1"], lines: ["Tuần thứ tư, kéo thả Pivot Table để xuất báo cáo tổng hợp trong mười giây. Lưu video lại và mở một file Excel cũ ra thực hành Mốc một ngay tối nay nhé."] },
      ],
    },
  ],

  "myth-busting": [
    {
      match: /sạc|pin|qua đêm|điện thoại/i,
      title: "Nhiệt Độ Cao Trên 35°C Mới Là Kẻ Thù Của Pin Điện Thoại",
      meta: { topic: "Sạc điện thoại qua đêm", truth: "Nhiệt độ cao trên 35°C mới làm chai pin nhanh nhất", source: "Apple Support & Battery University" },
      scenes: [
        { id: "s01-hook", type: "mb-hook", layout: "hook", kicker: "ĐÍNH CHÍNH KHOA HỌC", title: "NHIỆT ĐỘ >35°C MỚI LÀM HẠI PIN", claim: "Máy tự ngắt dòng khi đầy 100%, nhiệt độ mới là thủ phạm", lines: ["Kẻ thù lớn nhất làm chai pin điện thoại là nhiệt độ cao trên ba mươi lăm độ C, chứ không phải việc cắm sạc qua đêm."] },
        { id: "s02-rumor", type: "mb-rumor", layout: "rumor", kicker: "LỜI ĐỒN PHỔ BIẾN", title: "CẮM SẠC QUA ĐÊM LÀM PHỒNG PIN?", rumor: "Cắm sạc qua đêm làm pin bị nhồi điện liên tục gây chai và phồng pin.", badge: "SAI", lines: ["Nhiều người vẫn truyền tai nhau rằng cắm sạc qua đêm sẽ nhồi điện liên tục làm phồng pin."] },
        { id: "s03-ev1", type: "mb-evidence", layout: "evidence", kicker: "BẰNG CHỨNG 01 · CHIP QUẢN LÝ", title: "TỰ NGẮT KHI ĐẠT 100%", evidence: "Mạch PMIC trên smartphone tự ngắt dòng sạc chính ngay khi pin chạm ngưỡng 100%.", source: "Nguồn: Apple Support (HT210512)", lines: ["Thực tế, chip quản lý nguồn trong điện thoại hiện đại tự động ngắt dòng sạc ngay khi pin đạt một trăm phần trăm."] },
        { id: "s04-ev2", type: "mb-evidence", layout: "evidence", kicker: "BẰNG CHỨNG 02 · NHIỆT ĐỘ", title: "TRÊN 35°C PIN TỤT DUNG LƯỢNG", evidence: "Vừa sạc vừa chơi game hoặc để dưới gối làm nhiệt vượt 35°C gây suy giảm hóa học vĩnh viễn.", source: "Nguồn: Battery University (BU-808)", lines: ["Theo Battery University, chính thói quen vừa sạc vừa dùng hoặc đắp chăn kín làm máy nóng trên ba mươi lăm độ C mới làm hỏng cấu trúc pin."] },
        { id: "s05-close", type: "mb-close", layout: "close", kicker: "KẾT LUẬN ĐÚNG", title: "GIỮ MÁY MÁT KHI ĐANG SẠC", claim: "Tháo ốp dày và đặt máy nơi thoáng mát khi sạc qua đêm", cta: "Lưu lại để bảo vệ pin đúng cách", lines: ["Vì vậy bạn cứ yên tâm sạc qua đêm, chỉ cần đặt máy ở mặt bàn thoáng mát thay vì để trên nệm ấm. Lưu lại để áp dụng ngay tối nay nhé."] },
      ],
    },
    {
      match: /cà phê|mất ngủ|buổi chiều|caffeine/i,
      title: "Cà Phê Uống Lúc 3 Giờ Chiều Vẫn Còn Một Nửa Trong Máu Lúc 9 Giờ Tối",
      meta: { topic: "Thời gian bán thải của Caffeine", truth: "Caffeine mất 5–6 tiếng mới giảm đi một nửa trong cơ thể", source: "Sleep Foundation & FDA" },
      scenes: [
        { id: "s01-hook", type: "mb-hook", layout: "hook", kicker: "SỰ THẬT VỀ GIẤC NGỦ", title: "CAFFEINE TỒN TẠI TỚI 6 TIẾNG", claim: "Uống lúc 15h chiều thì 21h tối vẫn còn 50% lượng caffeine", lines: ["Một ly cà phê bạn uống lúc ba giờ chiều vẫn còn nguyên một nửa lượng chất kích thích trong máu lúc chín giờ tối."] },
        { id: "s02-rumor", type: "mb-rumor", layout: "rumor", kicker: "NGỘ NHẬN THƯỜNG GẶP", title: "UỐNG XONG VẪN NGỦ ĐƯỢC LÀ KHÔNG SAO?", rumor: "Chỉ cần nhắm mắt ngủ được nghĩa là cà phê không ảnh hưởng gì tới giấc ngủ.", badge: "SAI", lines: ["Nhiều người nghĩ rằng uống cà phê chiều mà tối vẫn nhắm mắt ngủ được nghĩa là cơ thể không bị ảnh hưởng."] },
        { id: "s03-ev1", type: "mb-evidence", layout: "evidence", kicker: "BẰNG CHỨNG 01 · CHU KỲ BÁN THẢI", title: "CHU KỲ BÁN THẢI 5–6 GIỜ", evidence: "Cơ thể người trưởng thành cần trung bình 5 đến 6 tiếng để đào thải 50% lượng caffeine.", source: "Nguồn: U.S. FDA & Sleep Foundation", lines: ["Theo Cục Quản lý Thực phẩm và Dược phẩm Hoa Kỳ, thời gian bán thải của caffeine kéo dài từ năm đến sáu tiếng đồng hồ."] },
        { id: "s04-ev2", type: "mb-evidence", layout: "evidence", kicker: "BẰNG CHỨNG 02 · GIẤC NGỦ SÂU", title: "GIẢM 20% THỜI LƯỢNG NGỦ SÂU", evidence: "Caffeine khóa thụ thể Adenosine làm não không vào được pha ngủ sâu phục hồi dù mắt đã nhắm.", source: "Nguồn: Journal of Clinical Sleep Medicine", lines: ["Ngay cả khi bạn ngủ thiếp đi, lượng caffeine còn sót lại vẫn chặn thụ thể báo mệt, làm giảm mất giai đoạn ngủ sâu khiến sáng hôm sau dậy rất uể oải."] },
        { id: "s05-close", type: "mb-close", layout: "close", kicker: "NGUYÊN TẮC VÀNG", title: "NGỪNG CÀ PHÊ SAU 2 GIỜ CHIỀU", claim: "Uống cữ cuối trước 14h để giấc ngủ đêm phục hồi trọn vẹn", cta: "Chia sẻ cho người hay thức khuya", lines: ["Để sáng dậy thật sự tỉnh táo, hãy thưởng thức ly cà phê cuối cùng trước hai giờ chiều nhé."] },
      ],
    },
  ],

  "product-launch": [
    {
      match: /nồi chiên|noi chien|dầu|bếp/i,
      title: "Ra Mắt Nồi Chiên Không Dầu 5 Lít — Chiên Giòn Không Ám Khói",
      meta: { product: "Nồi chiên không dầu 5 lít", price: "1.290.000đ", cta: "Nhắn Zalo nhận ưu đãi mở bán", note: "Teaser 15 giây chuẩn product-launch" },
      scenes: [
        { id: "s01-hook", type: "pl-hook", layout: "hook", kicker: "NỖI ÁM ẢNH NHÀ BẾP", title: "CHIÊN XONG CẢ NHÀ ÁM MÙI DẦU", note: "Bắn mỡ khắp mặt bếp, lau dọn mất 30 phút", lines: ["Mỗi lần chiên cá hay cánh gà là dầu bắn khắp bếp, mở cửa hai tiếng quần áo vẫn ám mùi?"] },
        { id: "s02-friction", type: "pl-friction", layout: "friction", kicker: "CHUYỆN MỖI TỐI", title: "NGẠI VÀO BẾP VÌ DẦU MỠ", note: "Tốn dầu ăn · Nóng bức · Mệt công cọ rửa", lines: ["Vừa tốn dầu ăn vừa ngại lau chùi khiến cả tuần bạn chẳng muốn làm món chiên cho gia đình."] },
        { id: "s03-reveal", type: "pl-reveal", layout: "reveal", kicker: "GIẢI PHÁP MỚI RA MẮT", title: "LUỒNG KHÍ NÓNG 360° KHÔNG DẦU", points: ["Vỏ giòn rụm, ép giảm 85% mỡ thừa", "Lồng 5 lít bỏ vừa nguyên con gà 1,5kg", "Khay chống dính tháo rời rửa trong 1 phút"], lines: ["Nồi chiên không dầu năm lít mới dùng luồng khí nóng ba trăm sáu mươi độ làm giòn vỏ từ bên trong mà không văng một giọt mỡ."] },
        { id: "s04-price", type: "pl-price", layout: "price", kicker: "GIÁ MỞ BÁN TUẦN ĐẦU", title: "1.290.000Đ · BẢO HÀNH 18 THÁNG", badge: "GIÁ RA MẮT", note: "Tặng kèm bộ giấy nến và kẹp gắp inox", lines: ["Giá mở bán tuần này chỉ một triệu hai trăm chín mươi nghìn đồng, bảo hành mười tám tháng tận nhà."] },
        { id: "s05-cta", type: "pl-cta", layout: "cta", kicker: "ĐẶT HÀNG NGAY", title: "NHẮN ZALO NHẬN GIÁ MỞ BÁN", badge: "GIAO TRONG NGÀY", lines: ["Nhắn Zalo ngay để giữ suất quà tặng mở bán và nhận nồi ngay trong ngày nhé."] },
      ],
    },
  ],

  "food-recipe": [
    {
      match: /thịt kho|thit kho|trứng/i,
      title: "Thịt Kho Trứng Mềm Rục Đậm Đà Trong 15 Phút",
      meta: { dish: "Thịt kho trứng cút", prepTime: "15 phút", servings: "4 người ăn" },
      scenes: [
        { id: "s01-hero", type: "hero", title: "THỊT KHO TRỨNG 15 PHÚT", caption: "Mềm Rục · Lên Màu Hổ Phách", lines: ["Đĩa thịt kho trứng lên màu nâu hổ phách bóng mượt, thơm nức mũi mà chỉ mất đúng mười lăm phút đứng bếp!"] },
        { id: "s02-meta", type: "meta", title: "300G BA CHỈ · 10 TRỨNG CÚT", caption: "3 Bước · 15 Phút · 4 Người Ăn", lines: ["Chuẩn bị đúng ba trăm gram thịt ba chỉ cắt vuông và mười quả trứng cút luộc bóc vỏ cho bốn người ăn."] },
        { id: "s03-step1", type: "step1", title: "BƯỚC 1: ƯỚP ĐÚNG TỶ LỆ 5 PHÚT", caption: "2 Muỗng Mắm · 1 Muỗng Đường", lines: ["Bước một: Ướp thịt với hai muỗng canh nước mắm, một muỗng đường nâu và ba tép tỏi băm trong năm phút."] },
        { id: "s04-step2", type: "step2", title: "BƯỚC 2: ÁP CHẢO SĂN MẶT 3 PHÚT", caption: "Lửa Vừa · Không Cho Dầu", lines: ["Bước hai: Cho thịt vào nồi đảo lửa vừa ba phút không cần dầu để mỡ trong trẻo tự tươm ra."] },
        { id: "s05-step3", type: "step3", title: "BƯỚC 3: KHO NƯỚC DỪA 12 PHÚT", caption: "200ml Nước Dừa · Lửa Nhỏ", lines: ["Bước ba: Đổ hai trăm mi-li-lít nước dừa tươi xâm xấp mặt thịt, thả trứng vào rim lửa nhỏ đúng mười hai phút."] },
        { id: "s06-finale", type: "finale", title: "MẸO NHỎ: VẮT 3 GIỌT CHANH", caption: "Mỡ Trong Veo · Thịt Mềm Tan", lines: ["Mẹo nhỏ: Vắt ba giọt nước cốt chanh lúc bắt đầu kho sẽ giúp lớp mỡ trong veo và mềm tan ngay đầu lưỡi."] },
        { id: "s07-cta", type: "cta", title: "LƯU CÔNG THỨC NẤU TỐI NAY", caption: "Ăn Nóng Cùng Cơm Trắng", outro: true, lines: ["Rắc thêm tiêu xay rồi dọn ra ăn nóng với cơm trắng. Bấm lưu ngay công thức để tối nay vào bếp trổ tài nhé!"] },
      ],
    },
    {
      match: /sinh tố bơ|sinh to bo|bơ/i,
      title: "3 Bước Xay Sinh Tố Bơ Sánh Mịn Không Bao Giờ Bị Đắng",
      meta: { dish: "Sinh tố bơ sánh mịn", prepTime: "5 phút", servings: "2 ly" },
      scenes: [
        { id: "s01-hero", type: "hero", title: "SINH TỐ BƠ SÁNH MỊN", caption: "Không Đắng · Không Tách Nước", lines: ["Vì sao ngoài quán xay sinh tố bơ để cả tiếng vẫn sánh mịn, còn bạn xay ở nhà năm phút đã bị đắng và tách nước?"] },
        { id: "s02-meta", type: "meta", title: "1 QUẢ BƠ SÁP · 60ML SỮA ĐẶC", caption: "3 Bước · 5 Phút · 2 Ly Lớn", lines: ["Chỉ cần một quả bơ sáp chín tới, sáu mươi mi-li-lít sữa đặc và năm mươi mi-li-lít sữa tươi không đường."] },
        { id: "s03-step1", type: "step1", title: "BƯỚC 1: BỎ SẠCH LỚP MÀNG SÁT VỎ", caption: "Cạo Nhẹ · Tránh Phần Xanh Đậm", lines: ["Bước một: Bổ đôi quả bơ, lột vỏ thay vì dùng thìa nạo sát vỏ vì lớp màng xanh sát vỏ chính là thủ phạm gây đắng."] },
        { id: "s04-step2", type: "step2", title: "BƯỚC 2: XAY BƠ VỚI SỮA TRƯỚC 20S", caption: "60ml Sữa Đặc · 50ml Sữa Tươi", lines: ["Bước hai: Cho bơ, sáu mươi mi-li-lít sữa đặc và năm mươi mi-li-lít sữa tươi vào xay nhuyễn hai mươi giây trước khi cho đá."] },
        { id: "s05-step3", type: "step3", title: "BƯỚC 3: THÊM 150G ĐÁ BI XAY 15S", caption: "Đá Nhuyễn · Sánh Đặc Úp Ngược", lines: ["Bước ba: Thêm một trăm năm mươi gram đá bào vào xay tốc độ cao đúng mười lăm giây để bơ quyện bông mịn."] },
        { id: "s06-finale", type: "finale", title: "MẸO GIỮ MÀU: 1 THÌA DẦU DỪA", caption: "Thơm Béo · Để Lâu Không Thâm", lines: ["Thêm một thìa cà phê cốt dừa lên mặt ly, sinh tố béo ngậy thơm lừng mà để ngăn mát hai tiếng không hề tách lớp."] },
        { id: "s07-cta", type: "cta", title: "LƯU NGAY CÔNG THỨC MÙA HÈ", caption: "Làm Ngay Trong 5 Phút", outro: true, lines: ["Lưu ngay công thức ba bước này lại để làm ly sinh tố bơ mát lạnh cho cả nhà chiều nay nhé!"] },
      ],
    },
  ],

  "book-summary": [
    {
      match: /trầm tưởng|marcus aurelius|khắc kỷ|stoic/i,
      title: "Trầm Tưởng (Marcus Aurelius) — 3 Ý Giữ Tâm Bình An Giữa Áp Lực",
      meta: { book: "Trầm Tưởng (Meditations)", author: "Marcus Aurelius", action: "Viết ra 1 việc nằm ngoài tầm kiểm soát và gạch bỏ nó khỏi danh sách lo lắng tối nay" },
      scenes: [
        { id: "s01-hook", type: "hook", title: "HẠNH PHÚC PHỤ THUỘC VÀO SUY NGHĨ", caption: "Trầm Tưởng · Marcus Aurelius", lines: ["“Hạnh phúc của cuộc đời bạn phụ thuộc vào phẩm chất những suy nghĩ của chính bạn.” — Trích Trầm Tưởng của Hoàng đế La Mã Marcus Aurelius."] },
        { id: "s02-stakes", type: "stakes", title: "VÌ SAO TA KIỆT SỨC MỖI TỐI?", caption: "Lo Lắng Thứ Không Kiểm Soát Được", lines: ["Chúng ta thường mất ngủ không phải vì công việc quá nặng, mà vì cứ tua đi tua lại lời phán xét của người khác trong đầu."] },
        { id: "s03-idea1", type: "idea1", title: "Ý 1: HAI VÒNG TRÒN KIỂM SOÁT", caption: "Bỏ Qua Thời Tiết & Thái Độ Người Khác", lines: ["Bài học thứ nhất: Tách bạch rõ việc của mình và việc của trời. Kẹt xe hay khách khó tính là chuyện bên ngoài; cách bạn mỉm cười xử lý mới là phần của bạn."] },
        { id: "s04-idea2", type: "idea2", title: "Ý 2: CHƯỚNG NGẠI CHÍNH LÀ ĐƯỜNG ĐI", caption: "Biến Sự Cố Thành Bài Tập Rèn Mình", lines: ["Bài học thứ hai: Khi gặp một khách hàng gay gắt, đừng than thở sao mình xui xẻo, hãy coi đó là phòng tập miễn phí để rèn sự điềm tĩnh."] },
        { id: "s05-idea3", type: "idea3", title: "Ý 3: THUẬN THEO HIỆN TẠI", caption: "Đừng Sống Trong Kịch Bản Tưởng Tượng", lines: ["Bài học thứ ba: Chín mươi phần trăm kịch bản tồi tệ bạn lo sợ sẽ không bao giờ xảy ra. Hãy dồn trọn tâm trí vào đúng công việc đang đặt trước mặt."] },
        { id: "s06-action", type: "action", title: "VIỆC LÀM TRONG 24H TỚI", caption: "Gạch Bỏ 1 Nỗi Lo Ngoài Tầm Tay", outro: true, lines: ["Tối nay trước khi ngủ, bạn hãy lấy giấy viết ra một điều đang làm bạn bận lòng mà bạn không thể kiểm soát, rồi gạch một nét dứt khoát. Lưu video để nhắc mình mỗi sáng nhé."] },
      ],
    },
    {
      match: /atomic habits|thói quen nguyên tử|james clear/i,
      title: "Atomic Habits (James Clear) — Quy Tắc 2 Phút Đánh Bại Sự Trì Hoãn",
      meta: { book: "Atomic Habits (Thói Quen Nguyên Tử)", author: "James Clear", action: "Đặt sẵn cuốn sách lên gối hoặc đôi giày chạy ngay cạnh cửa trước khi đi ngủ tối nay" },
      scenes: [
        { id: "s01-hook", type: "hook", title: "BẠN RƠI XUỐNG MỨC ĐỘ HỆ THỐNG", caption: "Atomic Habits · James Clear", lines: ["“Bạn không vươn lên tầm mục tiêu của mình, bạn rơi xuống mức độ hệ thống của chính mình.” — Trích cuốn Thói Quen Nguyên Tử của James Clear."] },
        { id: "s02-stakes", type: "stakes", title: "VÌ SAO MỤC TIÊU ĐẦU NĂM HAY VỠ?", caption: "Đặt Mục Tiêu Quá Lớn Ngay Ngày 1", lines: ["Hầu hết chúng ta bỏ cuộc ở ngày thứ ba vì tự ép mình đọc năm mươi trang sách hay tập một tiếng ngay từ buổi đầu tiên."] },
        { id: "s03-idea1", type: "idea1", title: "Ý 1: QUY TẮC 2 PHÚT KHỞI ĐỘNG", caption: "Thu Nhỏ Thói Quen Xuống 120 Giây", lines: ["Bài học thứ nhất: Mọi thói quen lớn đều phải thu nhỏ về dưới hai phút. Đừng đặt mục tiêu đọc một chương sách, hãy đặt mục tiêu mở sách đọc đúng một trang."] },
        { id: "s04-idea2", type: "idea2", title: "Ý 2: THIẾT KẾ LẠI MÔI TRƯỜNG", caption: "Để Việc Tốt Nằm Ngay Trước Mắt", lines: ["Bài học thứ hai: Ý chí luôn thua sự tiện lợi. Muốn uống đủ nước thì đặt sẵn bình nước trên bàn làm việc; muốn bớt lướt điện thoại thì để sạc ở ngoài phòng khách."] },
        { id: "s05-idea3", type: "idea3", title: "Ý 3: KHÔNG BỎ LỠ 2 NGÀY LIÊN TIẾP", caption: "Đứt 1 Ngày Là Tai Nạn · 2 Ngày Là Thói Quen Mới", lines: ["Bài học thứ ba: Hôm nay bận quá chỉ tập được năm cái chống đẩy cũng được, miễn là không để đứt mạch hai ngày liên tiếp."] },
        { id: "s06-action", type: "action", title: "ÁP DỤNG NGAY TỐI NAY", caption: "Đặt Sẵn Cuốn Sách Lên Mặt Gối", outro: true, lines: ["Ngay tối nay, hãy đặt sẵn cuốn sách bạn muốn đọc lên mặt gối ngủ để tạo điểm chạm hai phút. Lưu video lại để giữ kỷ luật mỗi ngày nhé."] },
      ],
    },
  ],

  "system-decode": [
    {
      match: /đơn hàng|don hang|giao hàng|shopee|kho/i,
      title: "Một Đơn Hàng Online Đi Qua 5 Trạm Nào & Vì Sao Hay Kẹt Ở Trạm Số 4?",
      stations: [
        { n: "01", label: "NHẬN ĐƠN", sub: "Khách bấm đặt & khóa tồn kho", scene: "s02-open" },
        { n: "02", label: "LẤY HÀNG", sub: "Nhặt hàng & đóng gói dán mã", scene: "s03-pick" },
        { n: "03", label: "XE GOM TUYẾN", sub: "Bưu tá quét mã đưa về kho tổng", scene: "s03-pick" },
        { n: "04", label: "TRẠM PHÂN LOẠI", sub: "Băng chuyền chia tuyến liên tỉnh", scene: "s04-jam", bottleneck: true },
        { n: "05", label: "GIAO TẬN NHÀ", sub: "Bưu cục phường phát tới tay khách", scene: "s05-fix" },
      ],
      scenes: [
        { id: "s01-hook", title: "ĐƠN HÀNG ĐI QUA 5 TRẠM", lines: ["Một đơn hàng bạn bấm đặt lúc nửa đêm phải chạy qua đúng năm trạm nào, và vì sao tám mươi phần trăm đơn trễ đều nằm im ở trạm số bốn?"] },
        { id: "s02-open", title: "TRẠM 01: KHÓA TỒN KHO", lines: ["Ngay giây bạn bấm đặt, hệ thống ở trạm một lập tức trừ tồn kho và sinh mã vận đơn định tuyến."] },
        { id: "s03-pick", title: "TRẠM 02–03: ĐÓNG GÓI & GOM TUYẾN", lines: ["Trạm hai nhân viên nhặt hàng dán mã vạch, rồi xe tải trạm ba gom toàn bộ kiện hàng về trung tâm khai thác trong ngày."] },
        { id: "s04-jam", title: "ĐIỂM NGHẼN: TRẠM PHÂN LOẠI (04)", lines: ["Chỗ hay kẹt nhất chính là trạm bốn: chỉ cần tem mã vạch bị nhăn hoặc dán ngay nếp gấp hộp, mắt đọc laser không quét được sẽ đẩy kiện hàng sang làn chờ xử lý tay mất thêm hai ngày!"] },
        { id: "s05-fix", title: "CÁCH CHỐNG KẸT ĐƠN CHO SHOP", lines: ["Khi qua được băng chuyền phân loại để về trạm năm giao khách, bí quyết của các kho lớn là luôn dán tem nhiệt phẳng trên mặt rộng nhất của hộp. Lưu lại nếu bạn đang vận hành shop nhé."] },
      ],
    },
  ],

  "niche-explainer": [
    {
      match: /chạy|5km|hụt hơi|nhịp thở/i,
      title: "Chạy 5km Lần Đầu: 3 Cách Giữ Sức Không Bao Giờ Hụt Hơi Ở Cây Thứ 2",
      scenes: [
        { id: "s01-hook", title: "SAO AI CŨNG ĐUỐI Ở KM THỨ 2?", lines: ["Chạy năm cây số lần đầu, sao ai cũng hụt hơi ở ngay cây số thứ hai?", "Không phải vì phổi bạn yếu, mà vì bạn xuất phát bằng tốc độ của cây số cuối."] },
        { id: "s02-why", title: "CẠN SỨC VÌ 500M ĐẦU QUÁ NHANH", lines: ["Hai cây đầu cơ thể đang hưng phấn nên bạn vô tình sải bước quá dài, làm nhịp tim vọt lên ngưỡng đỏ chỉ sau sáu phút."] },
        { id: "s03-pieces", title: "3 THÔNG SỐ GIỮ SỨC TỚI KM THỨ 5", lines: ["Một: khóa tốc độ ở mức sáu phút rưỡi mỗi cây, tức vẫn nói trọn câu khi đang chạy.", "Hai: hít vào hai bước chân, thở ra hai bước chân.", "Ba: đi bộ nhanh năm phút trước khi bấm đồng hồ chạy."] },
        { id: "s04-mistake", title: "SAI LẦM: ĐỨNG IM RỒI CHẠY VỌT", lines: ["Sai lầm lớn nhất của người mới là bước ra khỏi nhà cái chạy vọt ngay khi cơ và mạch máu còn đang nguội."] },
        { id: "s05-close", title: "CHẠY CHẬM ĐỂ CHẠY ĐƯỢC XA", lines: ["Chiều nay xỏ giày ra đường, bạn hãy thử kìm tốc độ ở năm trăm mét đầu tiên xem cảm giác nhẹ tênh thế nào nhé!"] },
      ],
    },
  ],

  "stickman-meme": [
    {
      match: /lương|tiền|hóa đơn|ví/i,
      text: "LƯƠNG VỀ RỒI",
      twist: "Tiền vừa bay vào ví 3 giây đã bị hóa đơn điện, nước, tiền nhà hút ngược sạch trơn",
    },
    {
      match: /ngủ sớm|điện thoại|2 giờ sáng/i,
      text: "ĐỊNH NGỦ 10H TỐI",
      twist: "Đắp chăn lúc 10h tối bảo lướt thêm 5 phút, ngẩng lên đồng hồ đã chỉ 2h30 sáng",
    },
    {
      match: /hỏi vợ|báo lại/i, // 21/12/2026: bỏ "khách" (đề khách vào quán bị dựng lại "Để anh hỏi vợ")
      text: "ĐỂ ANH HỎI VỢ",
      twist: "Tư vấn 2 tiếng chốt hết thông số, khách buông câu 'Để anh về hỏi vợ rồi nhắn lại'",
    },
  ],

  "kinetic-type": [
    {
      match: /năng suất|làm việc|thông minh|tập trung/i,
      hookWord: "BẬN RỘN",
      quoteLines: ["Bận cả ngày", "chưa chắc ra việc"],
      stat: { value: 80, suffix: "%", label: "kết quả đến từ 20% việc cốt lõi" },
      payoff: "CHỌN ĐÚNG 1 VIỆC ĐẮT NHẤT MỖI SÁNG",
    },
    {
      match: /mua rẻ|đắt|chất lượng/i,
      hookWord: "MUA RẺ",
      quoteLines: ["Không hỏng ngay", "hỏng đúng lúc cần"],
      stat: { value: 2, suffix: " LẦN", label: "tiền mua lại một món đồ" },
      payoff: "ĐỒ DÙNG MỖI NGÀY ĐỪNG CHỌN LOẠI RẺ NHẤT",
    },
  ],

  "beat-motion": [
    {
      match: /chụp ảnh|điện thoại|khoá học|video/i,
      cues: [
        { beat: 0, section: "intro", text: "LÀM VIDEO", kicker: "01 / 06" },
        { beat: 8, section: "build", text: "TỪ THỨ\nBẠN CÓ", kicker: "02 / 06" },
        { beat: 16, section: "build", text: "KHÔNG CẦN\nMÁY QUAY", kicker: "03 / 06" },
        { beat: 24, section: "drop", text: "CHỈ CẦN\nĐIỆN THOẠI", kicker: "04 / 06" },
        { beat: 32, section: "drop", text: "RA ĐƠN\nTHẬT", kicker: "05 / 06" },
        { beat: 40, section: "outro", text: "BẮT ĐẦU NGAY", kicker: "SOKINL AI", credit: "nhạc: SoKinL AI bed 92 BPM" },
      ],
    },
  ],
};

/* ============================================================================
   3. BỘ SINH KỊCH BẢN VIRAL BẰNG LLM CHO MỌI KIT (draftViralKitWithLlm)
   ============================================================================ */

let llmWarnedKits = new Set();

/**
 * Dùng LLM miễn phí trên máy (proxy 9788 -> agy -> command-code) để viết kịch bản Viral
 * chuẩn theo `KIT_VIRAL_DNA[kitId]` khi người dùng nhập một đề bài mới bất kỳ.
 */
// Trí tuệ học hỏi từng ngày: bơm bài học + điểm YouTube Public vào system prompt.
import { injectLearning } from "./intelligence-ledger.mjs";

export async function draftViralKitWithLlm(kitId, cleanPrompt, product = null, sceneCountHint = 5) {
  const dna = KIT_VIRAL_DNA[kitId] || KIT_VIRAL_DNA.farm;
  const targetScenes = dna.sceneCount || sceneCountHint || 5;
  const titleMax = KIT_TITLE_MAX[kitId];
  const priceStr = product?.price ? `${product.price}${product.currency || "đ"}${product.per ? `/${product.per}` : ""}` : "";
  const channelStr = product?.channel || "";

  const systemContent = injectLearning(
    `Bạn là Giám đốc Sáng tạo Video Ngắn Viral hàng đầu Việt Nam cho bộ kit "${dna.name}" (${kitId}).
Chỉ trả về DUY NHẤT một JSON hợp lệ, không markdown, không giải thích ngoài JSON.`,
    { kitId },
  );

  const userContent = `${getKitViralPromptBlock(kitId)}

Đề bài của người dùng: "${cleanPrompt}"
${priceStr ? `Giá sản phẩm/dịch vụ: ${priceStr}` : ""}
${channelStr ? `Kênh liên hệ/đặt hàng: ${channelStr}` : ""}

Hãy viết kịch bản gồm ĐÚNG ${targetScenes} cảnh tuân thủ nghiêm ngặt định hướng trên.
Trả về JSON theo đúng cấu trúc:
{
  "title": "Tiêu đề video sắc bén dưới ${titleMax || 45} ký tự${titleMax ? ", trọn nghĩa, không kết thúc bằng số hay từ nối" : ""}",
  "subtitle": "Nhãn phụ 4-8 từ nêu giá trị cốt lõi",
  "scenes": [
    {
      "kicker": "NHÃN PHỤ IN HOA 2-4 TỪ",
      "title": "CHỮ MÀN HÌNH ĐẮT GIÁ 3-6 TỪ IN HOA",
      "voiceover": "Lời đọc tự nhiên như nhắn riêng qua Zalo, cụ thể, giàu hình ảnh, 10-18 từ",
      "points": ["Ý ngắn 1 (dưới 7 từ)", "Ý ngắn 2 (dưới 7 từ)", "Ý ngắn 3 (dưới 7 từ)"]
    }
  ]
}`;

  try {
    const { callGemmaChat } = await import("./simple-draft.mjs");
    const raw = await callGemmaChat(
      [
        { role: "system", content: systemContent },
        { role: "user", content: userContent },
      ],
      { timeoutMs: 90000 },
    );
    const text = String(raw || "");
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a < 0 || b <= a) return null;
    const obj = JSON.parse(text.slice(a, b + 1));
    if (!obj || !Array.isArray(obj.scenes) || obj.scenes.length < 3) return null;
    return obj;
  } catch (err) {
    if (!llmWarnedKits.has(kitId)) {
      llmWarnedKits.add(kitId);
      console.warn(`[viral-kits-engine] LLM draft cho kit ${kitId} lỗi, dùng bộ chuyển đổi thông minh: ${err.message}`);
    }
    return null;
  }
}

/* ============================================================================
   4. BỘ DỰNG KỊCH BẢN VIRAL CHO KIDS-STORY (4 PRESET + LLM + FALLBACK)
   ============================================================================ */

export async function draftKidsStoryWithLlm(cleanPrompt) {
  const schema = `Trả về DUY NHẤT một object JSON, không markdown, đúng khoá:
{"title":"tên truyện ngắn","parentHook":"nhãn 6-10 từ nói lợi ích cho bố mẹ, ví dụ Truyện 60s · Dạy Bé Biết Chia Sẻ",
"refrain":"câu lặp 6-12 từ, có vần, trẻ 3-6 đọc theo được",
"moral":"bài học 1 câu, tối đa 18 từ",
"character":{"name":"tên nhân vật chính","desc":"mô tả 1 câu","color":"#hex","accent":"#hex"},
"scenes":[{"id":"s01-hook","type":"hook-character","title":"3-5 từ","caption":"2-4 từ IN HOA kiểu tên cảnh","lines":["1-2 câu thoại"]},
{"id":"s02-problem","type":"problem",...},{"id":"s03-beat1","type":"beat-1",...},{"id":"s04-beat2","type":"beat-2",...},{"id":"s05-beat3","type":"beat-3",...},{"id":"s06-refrain","type":"refrain",...},{"id":"s07-moral","type":"moral",...}]}
Luật: tiếng Việt có dấu; bé 3-6 tuổi; mỗi cảnh 1-2 câu, câu ngắn; hook mở bằng âm thanh hoặc tình huống cụ thể, CẤM mở bằng "Ngày xửa ngày xưa"; cảnh 3 và cảnh 6 phải chứa đúng nguyên văn câu refrain; cảnh 6 có câu mời bé đọc theo; cảnh 7 là bài học + 1 câu đố cho bé; không bạo lực, không thương hiệu, không link bán hàng.`;
  try {
    const { callGemmaChat } = await import("./simple-draft.mjs");
    const raw = await callGemmaChat(
      [
        { role: "system", content: "Bạn là biên kịch truyện thiếu nhi Việt Nam. Chỉ trả JSON hợp lệ." },
        { role: "user", content: `${schema}\n\nChủ đề người dùng: ${cleanPrompt}` },
      ],
      { timeoutMs: 120000 },
    );
    const text = String(raw || "");
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a < 0 || b <= a) return null;
    const obj = JSON.parse(text.slice(a, b + 1));
    if (!obj || !Array.isArray(obj.scenes) || obj.scenes.length !== 7) return null;
    const types = ["hook-character", "problem", "beat-1", "beat-2", "beat-3", "refrain", "moral"];
    const ids = ["s01-hook", "s02-problem", "s03-beat1", "s04-beat2", "s05-beat3", "s06-refrain", "s07-moral"];
    const scenes = obj.scenes.map((s, i) => ({
      id: ids[i],
      type: types[i],
      transition: i === 0 ? "none" : i % 2 ? "fade" : "rise",
      title: String(s.title || "").slice(0, 40),
      caption: String(s.caption || s.title || "").slice(0, 32),
      lines: (Array.isArray(s.lines) ? s.lines : [s.lines]).map((t) => String(t || "").trim()).filter(Boolean).slice(0, 2),
      ...(i === 2 || i === 5 ? { refrain: obj.refrain } : {}),
      ...(i === 6 ? { outro: true } : {}),
    }));
    const refrain = String(obj.refrain || "").trim();
    const inRefrain = (s) => s.lines.join(" ").toLowerCase().includes(refrain.toLowerCase());
    if (!refrain || !inRefrain(scenes[2]) || !inRefrain(scenes[5])) return null;
    if (!scenes[6].lines.length) return null;
    return {
      title: String(obj.title || cleanPrompt).slice(0, 44),
      parentHook: String(obj.parentHook || "Truyện 60s · Bé Học Điều Hay").slice(0, 60),
      source: "Truyện thiếu nhi tự viết – bản quyền SoKinL Studio",
      character: {
        name: String(obj.character?.name || scenes[0].title).slice(0, 24),
        desc: String(obj.character?.desc || "").slice(0, 90),
        color: /^#[0-9a-f]{6}$/i.test(obj.character?.color || "") ? obj.character.color : "#FFF3E0",
        accent: /^#[0-9a-f]{6}$/i.test(obj.character?.accent || "") ? obj.character.accent : "#FFB74D",
      },
      refrain,
      moral: String(obj.moral || "").slice(0, 120),
      scenes,
    };
  } catch {
    return null;
  }
}

export async function buildViralKidsStoryDraft(dir, cleanPrompt, opts = {}) {
  const lower = String(cleanPrompt || "").toLowerCase();
  let preset = KIDS_STORY_PRESETS.find((p) => p.match.test(lower)) || null;
  if (!preset) {
    if (opts.enableLlm !== false && process.env.DRAFT_LLM_DISABLE !== "1") {
      preset = await draftKidsStoryWithLlm(cleanPrompt);
    }
    if (!preset) preset = DEFAULT_KIDS_STORY_PRESET;
  }

  const scriptObj = {
    title: `${preset.title} — ${preset.parentHook}`,
    source: preset.source,
    language: "vi",
    voice: { engine: "vieneu", voice: "Ngọc Linh", tempo: 0.98 },
    align: "auto",
    scenes: preset.scenes.map((s) => ({
      id: s.id,
      on_screen_text: s.caption,
      voiceover: s.lines.join(" "),
      lines: s.lines.map((t) => ({ text: t })),
      ...(s.outro ? { outro: true } : {}),
    })),
  };

  const boardObj = {
    captions: true,
    scenes: preset.scenes.map((s, idx) => ({
      id: s.id,
      type: s.type,
      transition: s.transition,
      title: s.title,
      caption: s.caption,
      ...(idx === 0 ? { character: preset.character, badge: preset.parentHook } : {}),
      ...(s.refrain ? { refrain: s.refrain } : {}),
      ...(s.outro
        ? {
            moral: preset.moral,
            storyTitle: preset.title,
            source: preset.source,
            credit: `${preset.title} · ${preset.source}`,
            outro: true,
          }
        : {}),
    })),
  };

  const storyObj = {
    title: preset.title,
    source: preset.source,
    ageTarget: "3-6",
    characters: [preset.character],
    refrain: preset.refrain,
    beats: [
      { text: preset.scenes[2].lines.join(" ") },
      { text: preset.scenes[3].lines.join(" ") },
      { text: preset.scenes[4].lines.join(" ") },
    ],
    moral: preset.moral,
    voice: "Ngọc Linh",
    music: "calm-storybook",
  };

  const cuesArr = [
    { sfx: "synth-pop", scene: "s01-hook", at: 0.15, vol: 0.18 },
    { sfx: "synth-whoosh", scene: "s02-problem", at: 0.12, vol: 0.16 },
    { sfx: "synth-pop", scene: "s03-beat1", at: 0.2, vol: 0.2 },
    { sfx: "synth-whoosh", scene: "s04-beat2", at: 0.12, vol: 0.16 },
    { sfx: "synth-success", scene: "s05-beat3", at: 0.2, vol: 0.2 },
    { sfx: "synth-tick", scene: "s06-refrain", at: 0.15, vol: 0.2 },
    { sfx: "synth-success", scene: "s07-moral", at: 0.2, vol: 0.18 },
  ];

  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  writeJsonAtomic(path.join(dir, "data", "script.json"), scriptObj);
  writeJsonAtomic(path.join(dir, "data", "storyboard.json"), boardObj);
  writeJsonAtomic(path.join(dir, "data", "story.json"), storyObj);
  writeJsonAtomic(path.join(dir, "data", "cues.json"), cuesArr);
  fs.writeFileSync(
    path.join(dir, "data", "facts.md"),
    `# Facts — ${preset.title}\n\n- Nguồn: ${preset.source}\n- Câu lặp (Refrain): "${preset.refrain}" (xuất hiện nguyên văn tại s03-beat1 và s06-refrain)\n- Bài học (Moral): "${preset.moral}"\n- Phân loại: Nội dung hướng trẻ em (Made for Kids — không chứa link bán hàng)\n`,
  );
  if (typeof opts.syncStoryboardToIndexHtml === "function") {
    opts.syncStoryboardToIndexHtml(dir);
  }
  return { ok: true, kit: "kids-story", title: preset.title, refrain: preset.refrain };
}

/* ============================================================================
   5. BỘ DỰNG & NÂNG CẤP VIRAL ĐA NĂNG CHO TOÀN BỘ 40 KIT (buildViralKitDraft)
   ============================================================================ */

function buildSafeCuesForScenes(scenes = []) {
  const sfxCycle = ["synth-pop", "synth-whoosh", "synth-tick", "synth-whoosh", "synth-success"];
  return scenes.map((sc, i) => ({
    sfx: i === 0 ? "synth-pop" : i === scenes.length - 1 ? "synth-success" : sfxCycle[i % sfxCycle.length],
    scene: sc.id || `s${String(i + 1).padStart(2, "0")}`,
    at: i === 0 ? 0.12 : 0.15,
    vol: 0.18,
  }));
}

/**
 * Tạo câu Hook mở vòng tò mò chuẩn "Quy Luật Content Việt" theo từng nhóm Kit
 * khi người dùng chỉ gõ 1 cụm từ ngắn mà chưa có câu mở đầu hoàn chỉnh.
 */
export function craftViralSceneLinesFromPrompt(kitId, cleanPrompt, product = null, targetCount = 5) {
  const dna = KIT_VIRAL_DNA[kitId] || KIT_VIRAL_DNA.farm;
  const rawParts = cleanPrompt
    .split(/(?:[\n;•·]|(?<=[.!?])\s+)/)
    .map((s) => s.replace(/^[-*+\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 3);

  const topic = (product?.name || rawParts[0] || cleanPrompt).replace(/[.!?]+$/, "").trim();
  const shortTopic = topic.split(/\s+/).slice(0, 7).join(" ");
  const priceTag = product?.price
    ? `${product.price}${product.currency || "đ"}${product.per ? `/${product.per}` : ""}`
    : (cleanPrompt.match(/(\d+(?:[.,]\d+)?\s*(?:k|nghìn|triệu|đ|vnđ)(?:\s*\/\s*\w+)?)/i)?.[1] || "");
  const channelTag = product?.channel || (cleanPrompt.match(/(?:zalo|sđt|gọi|shopee|tiktok)\s*[:0-9a-zA-Z\s.]*/i)?.[0] || "nhắn Zalo");

  const built = [];
  for (let i = 0; i < targetCount; i++) {
    if (rawParts[i] && rawParts.length >= targetCount) {
      const p = rawParts[i];
      built.push({
        kicker: `NHỊP ${String(i + 1).padStart(2, "0")}`,
        title: p.split(/\s+/).slice(0, 5).join(" ").toUpperCase(),
        voiceover: p.endsWith(".") || p.endsWith("?") || p.endsWith("!") ? p : `${p}.`,
        points: rawParts.slice(Math.max(0, i - 1), i + 2).map((x) => x.split(/\s+/).slice(0, 6).join(" ")),
      });
      continue;
    }

    if (i === 0) {
      // Cảnh 1: Hook 3 giây mở vòng tò mò theo từng nhóm kit
      const vo = dna.cat === "sell"
        ? (priceTag
            ? `${topic} mức giá ${priceTag} hôm nay có điểm gì đáng tiền nhất?`
            : `Đừng vội đặt mua ${shortTopic} trước khi bạn kiểm tra kỹ điểm cốt lõi này.`)
        : dna.cat === "story"
          ? `Chuyện gì thật sự đã xảy ra đằng sau câu chuyện ${shortTopic} mà ít người để ý?`
          : `Vì sao rất nhiều người tìm hiểu ${shortTopic} vẫn hay vấp ở ngay bước thứ hai?`;
      built.push({
        kicker: dna.cat === "sell" ? "ĐIỂM ĐÁNG TIỀN NHẤT" : "CÂU HỎI MỞ ĐẦU",
        title: shortTopic.split(/\s+/).slice(0, 5).join(" ").toUpperCase(),
        voiceover: vo,
        points: [shortTopic, priceTag || "Thông số thực tế", "Kiểm chứng ngay"],
      });
    } else if (i === 1) {
      const part = rawParts[1] || rawParts[0] || topic;
      const vo = dna.cat === "sell"
        ? `Điểm khác biệt nằm ở chất lượng thực tế: ${part}, làm kỹ từng khâu trước khi giao tới tay bạn.`
        : `Nguyên nhân gốc rễ nằm ở cơ chế vận hành: ${part}, chỉ cần lệch nhịp này là kết quả đổi khác ngay.`;
      built.push({
        kicker: dna.cat === "sell" ? "NGUỒN GỐC & CHẤT LƯỢNG" : "CƠ CHẾ CỐT LÕI",
        title: (rawParts[1] || "BẢN CHẤT THỰC TẾ").split(/\s+/).slice(0, 5).join(" ").toUpperCase(),
        voiceover: vo,
        points: ["Nguồn gốc rõ ràng", "Kiểm định thực tế", "Không qua trung gian"],
      });
    } else if (i === targetCount - 1) {
      const vo = dna.cat === "sell"
        ? `${priceTag ? `Mức giá chỉ ${priceTag}, ` : ""}bạn ${channelTag} để giữ suất ưu đãi và kiểm hàng trực tiếp hôm nay nhé.`
        : `Áp dụng ngay nguyên tắc ${shortTopic.split(/\s+/).slice(0, 4).join(" ")} này vào thực tế tối nay và lưu video để đối chiếu khi cần nhé.`;
      built.push({
        kicker: dna.cat === "sell" ? "ĐẶT HÀNG NGAY" : "ÁP DỤNG TRONG 24H",
        title: (priceTag ? `GIÁ ${priceTag} · ĐẶT NGAY` : "LƯU LẠI ÁP DỤNG NGAY").slice(0, 32).toUpperCase(),
        voiceover: vo,
        points: [priceTag || "Áp dụng trong 24h", channelTag || "Lưu lại xem sau", "Kiểm chứng thực tế"],
      });
    } else {
      const midPart = rawParts[i] || rawParts[i % rawParts.length] || topic;
      const vo = i === 2
        ? `Khi đặt lên bàn cân thực tế, ${midPart} giúp bạn tiết kiệm đáng kể thời gian và công sức mỗi ngày.`
        : `Lưu ý quan trọng nhất để không mất tiền oan: hãy kiểm tra đúng thông số trước khi bắt đầu.`;
      built.push({
        kicker: `ĐIỂM MẤU CHỐT 0${i}`,
        title: midPart.split(/\s+/).slice(0, 5).join(" ").toUpperCase(),
        voiceover: vo,
        points: ["Đo lường bằng con số", "Dễ kiểm tra ngay", "Bền bỉ lâu dài"],
      });
    }
  }
  return built;
}

export async function buildViralKitDraft(projectDir, kitId, prompt = "", product = null, opts = {}) {
  const dir = path.resolve(projectDir);
  const cleanPrompt = String(prompt || "").trim();

  if (kitId === "kids-story") {
    const ksRes = await buildViralKidsStoryDraft(dir, cleanPrompt || DEFAULT_KIDS_STORY_PRESET.title, opts);
    const scriptPathKs = path.join(dir, "data", "script.json");
    if (fs.existsSync(scriptPathKs)) {
      const sKs = readJsonSafe(scriptPathKs, null);
      if (sKs && Array.isArray(sKs.scenes)) {
        sKs.scenes.forEach((sc) => {
          if (!sc.text && sc.voiceover) sc.text = sc.voiceover;
        });
        writeJsonAtomic(scriptPathKs, sKs);
      }
    }
    try {
      const sbKs = readJsonSafe(path.join(dir, "data", "storyboard.json"), null);
      const scKs = readJsonSafe(path.join(dir, "data", "script.json"), null);
      buildProjectFlowPlan(dir, kitId, sbKs, scKs, opts);
    } catch {}
    return { ...ksRes, ok: true, adapted: true, kit: kitId };
  }

  const lower = cleanPrompt.toLowerCase();
  const presets = SPECIALIZED_KIT_PRESETS[kitId] || [];
  const matchedPreset = !cleanPrompt
    ? (presets[0] || null)
    : (presets.find((p) => p.match && p.match.test(lower)) || null);

  if (!cleanPrompt && !matchedPreset) {
    return { ok: false, adapted: false, reason: "empty-prompt" };
  }

  const boardPath = path.join(dir, "data", "storyboard.json");
  const scriptPath = fs.existsSync(path.join(dir, "data", "script.json"))
    ? path.join(dir, "data", "script.json")
    : fs.existsSync(path.join(dir, "script.json"))
      ? path.join(dir, "script.json")
      : path.join(dir, "data", "script.json");

  const board = fs.existsSync(boardPath) ? readJsonSafe(boardPath, null) : null;
  const script = fs.existsSync(scriptPath) ? readJsonSafe(scriptPath, null) : null;

  const ensureCuesAndFacts = (titleText) => {
    const cuesPath = path.join(dir, "data", "cues.json");
    const scList = script?.scenes?.length ? script.scenes : (board?.scenes?.length ? board.scenes : [{ id: "hook", duration: 5 }]);
    writeJsonAtomic(cuesPath, buildSafeCuesForScenes(scList));
    try {
      buildProjectFlowPlan(dir, kitId, board, script, opts);
    } catch {}
    const factsPath = path.join(dir, "data", "facts.md");
    fs.mkdirSync(path.dirname(factsPath), { recursive: true });
    fs.writeFileSync(
      factsPath,
      `# Facts — ${titleText}\n\n- Chủ đề: ${cleanPrompt || titleText}\n- Định hướng: ${KIT_VIRAL_DNA[kitId]?.name || kitId} (${KIT_VIRAL_DNA[kitId]?.archetype || "Viral"})\n- Khán giả mục tiêu: ${KIT_VIRAL_DNA[kitId]?.audience || "Người xem mục tiêu"}\n- Nguồn xác thực: ${matchedPreset?.meta?.source || "Dữ liệu kịch bản chuẩn SoKinL Studio"}\n${matchedPreset?.facts?.length ? `\n## Nguồn\n\n${matchedPreset.facts.map((f) => `- ${f}`).join("\n")}\n` : ""}`
    );
  };

  if (kitId === "stickman-meme" && board && !matchedPreset?.scenes) {
    const p = matchedPreset || {
      text: (cleanPrompt || "DEADLINE TỚI RỒI").split(/\s+/).slice(0, 4).join(" ").toUpperCase(),
      twist: cleanPrompt || "Tưởng xong việc ai ngờ khách đổi brief phút 89",
    };
    const title = p.title || p.text || "Stickman Meme";
    board.text = { ...(board.text || { at: 0.3 }), value: String(p.text || title).slice(0, 24) };
    board.meta = { ...(board.meta || {}), twist: p.twist || title };
    writeJsonAtomic(boardPath, board);
    if (script && Array.isArray(script.scenes) && script.scenes[0]) {
      script.scenes[0].text = `${title}: ${p.twist || ""}`.trim();
      script.scenes[0].voiceover = script.scenes[0].text;
      writeJsonAtomic(scriptPath, script);
    }
    ensureCuesAndFacts(title);
    if (typeof opts.syncStoryboardToIndexHtml === "function") opts.syncStoryboardToIndexHtml(dir);
    return { ok: true, adapted: true, kit: kitId, title };
  }

  if (kitId === "beat-motion" && board && !matchedPreset?.scenes) {
    const title = matchedPreset?.title || cleanPrompt.slice(0, 48) || "Beat Motion Typography";
    if (matchedPreset?.cues) {
      board.cues = matchedPreset.cues;
    } else if (cleanPrompt) {
      const parts = cleanPrompt.split(/[,.;•\n→-]+/).map((s) => s.trim()).filter(Boolean);
      if (Array.isArray(board.cues) && parts.length >= 2) {
        board.cues.forEach((c, idx) => {
          const w = (parts[idx % parts.length] || "").split(/\s+/).slice(0, 4);
          if (w.length >= 3) {
            c.text = `${w.slice(0, 2).join(" ").toUpperCase()}\n${w.slice(2).join(" ").toUpperCase()}`;
          } else if (w.length) {
            c.text = w.join(" ").toUpperCase();
          }
        });
      }
    }
    writeJsonAtomic(boardPath, board);
    if (script && Array.isArray(script.scenes) && script.scenes[0]) {
      script.scenes[0].text = title;
      script.scenes[0].voiceover = title;
      writeJsonAtomic(scriptPath, script);
    }
    ensureCuesAndFacts(title);
    if (typeof opts.syncStoryboardToIndexHtml === "function") opts.syncStoryboardToIndexHtml(dir);
    return { ok: true, adapted: true, kit: kitId, title };
  }

  if (kitId === "kinetic-type" && board && Array.isArray(board.scenes) && !matchedPreset?.scenes) {
    const p = matchedPreset || {
      hookWord: (cleanPrompt || "NHÌN SỐ THẬT").split(/\s+/).slice(0, 2).join(" ").toUpperCase(),
      quoteLines: [
        (cleanPrompt || "Đừng nghe lời hứa sáo rỗng").split(/\s+/).slice(0, 4).join(" "),
        (cleanPrompt || "").split(/\s+/).slice(4, 9).join(" ") || "Nhìn thẳng vào số thật",
      ],
      stat: { value: Number((cleanPrompt || "").match(/\d+/)?.[0] || 80), suffix: "%", label: (cleanPrompt || "Tỷ lệ giữ chân").slice(0, 32) },
      payoff: (cleanPrompt || "LÀM ĐÚNG NGAY TỪ GIÂY ĐẦU").split(/\s+/).slice(-6).join(" ").toUpperCase(),
    };
    const title = p.title || p.hookWord || "Kinetic Typography";
    board.scenes.forEach((sc) => {
      if (sc.type === "kt-hook") sc.word = p.hookWord;
      else if (sc.type === "kt-quote") sc.lines = p.quoteLines;
      else if (sc.type === "kt-number") sc.numbers = [p.stat];
      else if (sc.type === "kt-payoff") sc.payoff = p.payoff;
    });
    writeJsonAtomic(boardPath, board);
    if (script && Array.isArray(script.scenes) && script.scenes[0]) {
      script.scenes[0].text = `${p.hookWord} — ${(p.quoteLines || []).join(" ")}`.trim();
      script.scenes[0].voiceover = script.scenes[0].text;
      writeJsonAtomic(scriptPath, script);
    }
    ensureCuesAndFacts(title);
    if (typeof opts.syncStoryboardToIndexHtml === "function") opts.syncStoryboardToIndexHtml(dir);
    return { ok: true, adapted: true, kit: kitId, title };
  }

  // 2. Nếu khớp với Curated Viral Preset có scenes[]
  if (matchedPreset && matchedPreset.scenes) {
    const rawTitle = matchedPreset.title || cleanPrompt.slice(0, 56) || KIT_VIRAL_DNA[kitId]?.name || kitId;
    const title = KIT_TITLE_MAX[kitId] ? (trimTitleSemantically(rawTitle, KIT_TITLE_MAX[kitId]) || trimAtWord(rawTitle, KIT_TITLE_MAX[kitId])) : rawTitle;
    if (script && Array.isArray(script.scenes)) {
      script.title = title;
      if (script.meta && typeof script.meta === "object") script.meta.title = title;
      script.scenes = script.scenes.map((origSc, idx) => {
        const mSc = matchedPreset.scenes[idx % matchedPreset.scenes.length];
        const vo = Array.isArray(mSc.lines) ? mSc.lines.join(" ") : (mSc.voiceover || mSc.text || "");
        return {
          ...origSc,
          id: origSc.id || mSc.id,
          on_screen_text: mSc.caption || mSc.title || origSc.on_screen_text || "",
          text: vo,
          voiceover: vo,
          lines: (Array.isArray(mSc.lines) ? mSc.lines : [vo]).map((t) => (typeof t === "string" ? { text: t } : t)),
        };
      });
      if (kitId === "explainer") sanitizeExplainerScript(script);
      writeJsonAtomic(scriptPath, script);
    }

    if (board) {
      board.title = title;
      if (matchedPreset.meta && board.meta) {
        board.meta = { ...board.meta, ...matchedPreset.meta, title };
      }
      if (matchedPreset.stations && Array.isArray(board.stations)) {
        board.stations = matchedPreset.stations;
      }
      if (Array.isArray(board.scenes)) {
        board.scenes = board.scenes.map((origB, idx) => {
          const mSc = matchedPreset.scenes[idx % matchedPreset.scenes.length];
          return {
            ...origB,
            ...(mSc.kicker ? { kicker: mSc.kicker } : {}),
            // Kit travel-spot đặt nhãn đầu ở `eyebrow`; thiếu dòng này thì nhãn «NINH BÌNH…» của mẫu ở lại mọi đề.
            ...(mSc.kicker && typeof origB.eyebrow === "string" ? { eyebrow: mSc.kicker } : {}),
            ...(mSc.title ? { title: mSc.title } : {}),
            ...(mSc.caption ? { caption: mSc.caption } : {}),
            ...(mSc.badge ? { badge: mSc.badge } : {}),
            ...(mSc.note ? { note: mSc.note } : {}),
            ...(mSc.points ? { points: mSc.points } : {}),
            ...(mSc.rumor ? { rumor: mSc.rumor } : {}),
            ...(mSc.evidence ? { evidence: mSc.evidence } : {}),
            ...(mSc.claim ? { claim: mSc.claim } : {}),
            ...(mSc.source ? { source: mSc.source } : {}),
            // Kit english-listening: chữ trên hình phải đúng câu giọng đọc (trước đây giữ câu của mẫu).
            ...(mSc.en ? { en: mSc.en } : {}),
            ...(mSc.vi ? { vi: mSc.vi } : {}),
            ...(mSc.options ? { options: mSc.options } : {}),
            ...(mSc.answer ? { answer: mSc.answer } : {}),
            ...(mSc.detail ? { detail: mSc.detail } : {}),
            // Ảnh luôn đi cùng credit của chính nó, không để ảnh mới mang tên tác giả cũ.
            ...(mSc.photo && mSc.credit ? { photo: mSc.photo, credit: mSc.credit } : {}),
          };
        });
      }
      writeJsonAtomic(boardPath, board);
      if (typeof opts.syncStoryboardToIndexHtml === "function") opts.syncStoryboardToIndexHtml(dir);
    }

    ensureCuesAndFacts(title);
    return { ok: true, adapted: true, kit: kitId, title, mode: "curated-viral-preset" };
  }

  // 3. Với đề bài tự do: gọi LLM theo KIT_VIRAL_DNA[kitId] (hoặc fallback sang craftViralSceneLinesFromPrompt)
  const sceneLen = kitId === "explainer" ? (KIT_VIRAL_DNA[kitId]?.sceneCount || 6) : (script?.scenes?.length || board?.scenes?.length || KIT_VIRAL_DNA[kitId]?.sceneCount || 5);
  let aiResult = null;
  if (opts.enableLlm !== false && process.env.DRAFT_LLM_DISABLE !== "1" && kitId !== "english-listening") {
    aiResult = await draftViralKitWithLlm(kitId, cleanPrompt, product, sceneLen);
  }

  const craftedScenes = aiResult?.scenes?.length
    ? aiResult.scenes
    : craftViralSceneLinesFromPrompt(kitId, cleanPrompt || KIT_VIRAL_DNA[kitId]?.name || kitId, product, sceneLen);
  const rawHeadline = String(aiResult?.title || product?.name || matchedPreset?.title || cleanPrompt || KIT_VIRAL_DNA[kitId]?.name || kitId);
  const headline = KIT_TITLE_MAX[kitId] ? (trimTitleSemantically(rawHeadline, KIT_TITLE_MAX[kitId]) || trimAtWord(rawHeadline, KIT_TITLE_MAX[kitId])) : rawHeadline.slice(0, 64);
  const priceTag = product?.price ? `${product.price}${product.currency || "đ"}${product.per ? `/${product.per}` : ""}` : null;
  const channelTag = product?.channel || null;

  if (script && Array.isArray(script.scenes)) {
    if (kitId === "explainer" && script.scenes.length > sceneLen) script.scenes = script.scenes.slice(0, sceneLen);
    script.title = headline;
    if (script.meta && typeof script.meta === "object") script.meta.title = headline;
    script.scenes.forEach((sc, idx) => {
      const c = craftedScenes[idx % craftedScenes.length];
      if (!c) return;
      const vo = String(c.voiceover || c.text || "").trim();
      const ost = String(c.title || "").trim();
      if (vo) {
        sc.text = vo;
        sc.voiceover = vo;
        sc.lines = [{ text: vo }];
      }
      if (ost) {
        sc.on_screen_text = ost;
      }
    });
    if (kitId === "explainer") sanitizeExplainerScript(script);
    writeJsonAtomic(scriptPath, script);
  }

  if (board) {
    board.title = headline;
    if (board.meta && typeof board.meta === "object") {
      board.meta.title = headline;
      if (board.meta.topic) board.meta.topic = headline;
      if (board.meta.headline) board.meta.headline = headline.split(/\s+/).slice(0, 6).join(" ").toUpperCase();
      if (board.meta.job) board.meta.job = headline.slice(0, 36);
      if (board.meta.product) board.meta.product = headline.slice(0, 36);
      if (board.meta.goal) board.meta.goal = headline.slice(0, 36);
      if (priceTag && board.meta.salary) board.meta.salary = priceTag;
      if (priceTag && board.meta.price) board.meta.price = priceTag;
      if (channelTag && board.meta.channel) board.meta.channel = channelTag;
      if (channelTag && board.meta.cta) board.meta.cta = channelTag;
    }
    if (Array.isArray(board.scenes)) {
      board.scenes.forEach((bSc, idx) => {
        const c = craftedScenes[idx % craftedScenes.length];
        if (!c) return;
        const shortTitle = String(c.title || headline).split(/\s+/).slice(0, 6).join(" ").toUpperCase();
        if (typeof bSc.title === "string") bSc.title = shortTitle;
        if (typeof bSc.kicker === "string" && c.kicker) bSc.kicker = String(c.kicker).slice(0, 28).toUpperCase();
        if (typeof bSc.caption === "string") bSc.caption = shortTitle;
        if (idx === 0 && priceTag && typeof bSc.badge === "string") bSc.badge = priceTag.toUpperCase();
        if (Array.isArray(bSc.points) && Array.isArray(c.points) && c.points.length) {
          bSc.points = c.points.slice(0, bSc.points.length || 3);
        }
      });
    }
    writeJsonAtomic(boardPath, board);
    if (typeof opts.syncStoryboardToIndexHtml === "function") opts.syncStoryboardToIndexHtml(dir);
  }

  ensureCuesAndFacts(headline);
  return {
    ok: true,
    adapted: true,
    kit: kitId,
    title: headline,
    mode: aiResult?.scenes?.length ? "llm-viral-dna" : "deterministic-viral-dna",
  };
}
