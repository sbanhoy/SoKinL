
/* ============================================================================
   1. DANH MỤC 8 KIỂU VIDEO + TRẠNG THÁI DỮ LIỆU THỜI GIAN THỰC (LIVE STATE)
   ============================================================================ */
const TYPES = [
  { id:"english-learning", name:"Dạy con tiếng Anh", cat:"edu", tags:["75s","không cần ảnh"], okNoAsset:true,
    sub:"Sửa lỗi con nói sai, có phiên âm", art:"edu", layout:"notes", meshName:"PARROT + NOTE 3D",
    canDo:"Sửa 2–3 lỗi ngữ pháp con hay nói sai, có phiên âm và giọng đọc mẫu để con bắt chước.",
    need:"Một câu con nói sai (hoặc chọn từ mẫu) — không cần ảnh.",
    result:"Video 75 giây sửa 2–3 lỗi tiếng Anh con bạn nói sai mỗi ngày, có phiên âm chuẩn.",
    forWho:"Phụ huynh có con 6–11 tuổi, giáo viên tiểu học.",
    ideas:["Con tôi nói I'm agree mỗi ngày","Con nói informations","Con nói I very like"],
    example:"“Con nói I’m agree mỗi ngày” → sửa thành “I agree”, kèm phiên âm /aɪ əˈɡriː/." },
  { id:"farm", name:"Bán nông sản", cat:"sell", tags:["35s","3–5 ảnh"],
    sub:"Kể chuyện món hàng trên bàn xoay 3D", art:"farm", layout:"photos", meshName:"HONEY JAR 3D",
    canDo:"Kể chuyện một món hàng trên bàn xoay 3D: tên món, giá, nguồn gốc, cách đặt.",
    need:"3–5 ảnh chụp thật của người bán + tên món + giá + kênh đặt hàng.",
    result:"Video 35 giây kể chuyện một món hàng bằng ảnh thật của bạn.",
    forWho:"Nhà vườn, người bán nông sản online ở tỉnh.",
    ideas:["Nhà tôi bán mật ong rừng","Chôm chôm Long Khánh 45k/kg, đặt qua Zalo","Vựa xoài nhà tôi mới hái hôm nay"],
    example:"“Nhà tôi bán chôm chôm Long Khánh 45k/kg, đặt qua Zalo”." },
  { id:"tech", name:"Giải thích công nghệ", cat:"edu", tags:["60s","dẫn nguồn"], okNoAsset:true,
    sub:"Bóc tách phần cứng & thông số 3D", art:"tech", layout:"board", meshName:"ISO HARDWARE 3D",
    canDo:"Bóc tách lớp phần cứng/thông số thành bảng vẽ 3D dần, có dẫn nguồn ở cảnh cuối.",
    need:"Chủ đề + 3 ý chính + 1 nguồn để dẫn.",
    result:"Video 60 giây giải thích một tin công nghệ, có dẫn nguồn ở cảnh cuối.",
    forWho:"Người làm nội dung công nghệ, chủ kênh review đồ.",
    ideas:["Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu","Chip 3nm nhanh hơn 5nm bao nhiêu"],
    example:"“Wi-Fi 7 khác Wi-Fi 6 ở đâu” — nhanh hơn 2,4 lần, 320 MHz, nguồn Wi-Fi Alliance." },
  { id:"option-compare", name:"So sánh lựa chọn", cat:"edu", tags:["48s","không cần ảnh"], okNoAsset:true,
    sub:"3 tháp dữ liệu 3D cạnh nhau, chốt 1 cái", art:"compare", layout:"cols", meshName:"DATA TOWERS 3D",
    canDo:"Dựng 3–4 lựa chọn thành tháp dữ liệu 3D cạnh nhau rồi chốt một phương án ở cảnh cuối.",
    need:"Tên 3–4 lựa chọn đang cân nhắc — không cần ảnh.",
    result:"Video 48 giây đặt 3–4 lựa chọn cạnh nhau và chốt một cái.",
    forWho:"Người đang phân vân chọn mua, người hay tư vấn trong group.",
    ideas:["CapCut, Premiere hay AI editor cho người mới?"],
    example:"“So sánh CapCut, Premiere và AI editor cho người mới” → chốt CapCut." },
  { id:"explainer", name:"Giải thích quy trình", cat:"edu", tags:["75s","chỉ nhạc"], okNoAsset:true,
    sub:"3 bước: việc tay → máy làm thay", art:"explainer", layout:"steps", meshName:"FLOW NODES 3D",
    canDo:"Dựng quy trình đang làm tay thành 3 khối 3D, luồng hạt chạy qua từng bước để thấy máy làm thay.",
    need:"3 bước bạn đang làm tay — không cần ảnh.",
    result:"Video 75 giây biến một việc làm tay thành quy trình có phần mềm làm thay.",
    forWho:"Chủ hộ kinh doanh, người làm nghề muốn dạy lại cho nhân viên.",
    ideas:["Nghề tôi đang ghi sổ tay, muốn giải thích cách tự động hoá","Mỗi tối chép công nợ vào sổ"],
    example:"“Mỗi tối chép công nợ vào sổ → cuối tháng đối soát → máy tự nhắc khách”." },
  { id:"comic", name:"Truyện tranh ra mắt", cat:"story", tags:["35s","không cần ảnh"], okNoAsset:true,
    sub:"4 khung truyện đa tầng chiều sâu", art:"comic", layout:"panels", meshName:"COMIC PARALLAX 3D",
    canDo:"Chia một thông báo thành 4 khung truyện nhiều lớp chiều sâu, có câu bùng nổ ở khung cuối.",
    need:"Tin cần báo + 1 câu bùng nổ — không cần ảnh.",
    result:"Video 35 giây truyện tranh cho một thông báo ra mắt.",
    forWho:"Chủ thương hiệu nhỏ cần báo tin ra mắt hoặc bùng nổ.",
    ideas:["Ra mắt bộ 12 mẫu dựng mới","Khai trương chi nhánh thứ 2"],
    example:"“Ra mắt 12 mẫu túi mới” → khung cuối “BÙM! 12 mẫu mới”." },
  { id:"product-promo", name:"Quảng cáo shop", cat:"sell", tags:["20s","1–6 ảnh"],
    sub:"Bàn xoay studio 3D, nhịp nhanh", art:"promo", layout:"strip", meshName:"STUDIO MONOLITH 3D",
    canDo:"Dải sản phẩm trên bàn xoay studio 3D, ánh sáng rim-light, nhịp nhanh, không lời.",
    need:"1–6 ảnh sản phẩm + giá lớn.",
    result:"Video 20 giây cho 1–6 sản phẩm, nhịp nhanh, không cần thu giọng.",
    forWho:"Chủ shop online bán ít mẫu, cần video nhanh trong ngày.",
    ideas:["Shop tôi có 3 mẫu túi da mới, 199k","Mới về 5 mẫu áo hè"],
    example:"“Shop có 3 mẫu túi da mới, 199k”." },
  { id:"profile-intro", name:"Giới thiệu hồ sơ", cat:"story", tags:["40s","khổ ngang"],
    sub:"Showreel 16:9 cột mốc sự nghiệp 3D", art:"profile", layout:"wide", meshName:"TIMELINE MONUMENT 3D",
    canDo:"Dựng 3 cột mốc sự nghiệp thành khối 3D trên trục thời gian, khổ ngang 16:9.",
    need:"3 cột mốc (năm + thành tích) hoặc link website để tự lấy số liệu.",
    result:"Video 40 giây hồ sơ nghề nghiệp, khổ ngang, lấy từ website.",
    forWho:"Người hành nghề muốn gửi khách một hồ sơ ngắn.",
    ideas:["Giới thiệu tôi là kiến trúc sư 12 năm nghề","Tôi làm mộc 8 năm, xưởng ở Thủ Đức"],
    example:"“2012 tốt nghiệp kiến trúc · 2018 40 công trình · 2026 studio riêng”." },
  { id:"big-canvas", name:"Bản đồ tư duy lớn", cat:"edu", tags:["90–180s","không cần ảnh"], okNoAsset:true,
    sub:"Vẽ tay MỘT bản đồ tư duy nhiều nhánh, camera đi theo nét vẽ", art:"bigcanvas", layout:"canvas", meshName:"INK MAP 3D",
    canDo:"Vẽ MỘT bản đồ tư duy lớn trên giấy ấm bằng bút mực: mỗi nhánh một màu, camera đi theo nét vẽ, giọng đọc dẫn từ nhánh gốc ra từng nhánh.",
    need:"Một chủ đề nhiều nhánh + 3–6 ý cho mỗi nhánh — không cần ảnh.",
    result:"Video 90–180 giây vẽ trọn một bản đồ tư duy về một chủ đề, xem hết là hiểu.",
    forWho:"Người dạy học, người làm nội dung kiến thức, người thuyết trình nội bộ.",
    ideas:["Vì sao lạm phát ảnh hưởng ví tiền của bạn","Não bộ học từ vựng thế nào","Toàn cảnh AI tạo sinh 2026 có những gì"],
    example:"“Vì sao lạm phát ảnh hưởng ví tiền của bạn” → bản đồ 4 nhánh: lãi suất, lương, giá nhà, tiết kiệm." },
  { id:"life-problem", name:"Giải thích vấn đề cuộc sống", cat:"edu", tags:["60s","cần 2 số liệu có nguồn"], okNoAsset:true,
    sub:"Bóc cơ chế đời sống bằng bản đồ đêm & số liệu", art:"lifeproblem", layout:"lp-steps", meshName:"NIGHT MAP 3D",
    canDo:"Giải thích 1 vấn đề đời sống (hạ tầng, quy hoạch, phí, giấy tờ) bằng bản đồ đêm minh hoạ, đố số và câu chốt có giọng đọc.",
    need:"Chủ đề + 2 con số có nguồn (URL + ngày) — không cần quay chụp.",
    result:"Video 40–70 giây bóc cơ chế một vấn đề đời sống, có giọng đọc và bản đồ minh hoạ.",
    forWho:"Người làm nội dung kiến thức, phân tích đô thị, chính sách, đời sống dân sinh.",
    ideas:["Vì sao Metro số 1 Bến Thành Suối Tiên mất 17 năm mới chạy","Tại sao giá vé máy bay nội địa đắt hơn đi Thái Lan","Vì sao phí bảo hiểm y tế tự nguyện tăng từ tháng 7"],
    example:"“Vì sao Metro số 1 mất 17 năm mới chạy” → 19,7 km, 43.700 tỷ, cơ chế 6 nhịp giải thích rõ ràng." },
  { id:"property", name:"Vị trí BĐS", cat:"sell", tags:["35s","2–4 ảnh + toạ độ"],
    sub:"Bản đồ neon tuyến thật + km/phút từ OSRM", art:"property", layout:"map-photos", meshName:"NEON ROUTE 3D",
    canDo:"Video vị trí bất động sản: ảnh dự án chuyển sang bản đồ neon tuyến thật, hiện khoảng cách km và số phút di chuyển OSRM (chỉ nhạc nền).",
    need:"2–4 ảnh dự án/căn hộ + toạ độ điểm đến (ga metro, trường học, chợ).",
    result:"Video 20–40 giây dẫn đường từ dự án tới các tiện ích trọng điểm kèm thời gian thực.",
    forWho:"Môi giới bất động sản, chủ nhà bán hoặc cho thuê, sàn giao dịch địa ốc.",
    ideas:["Căn hộ Sunview Town Thủ Đức cách ga Metro Bình Thái bao nhiêu phút","Đất nền Long Thành cách sân bay 15 phút di chuyển","Nhà phố Him Lam Tân Hưng đi Quận 1 chỉ 10 phút"],
    example:"“Sunview Town đi ga Bình Thái 8 phút (4,2 km OSRM)” kèm 3 ảnh căn hộ thực tế." },
  { id:"review", name:"Review nhà", cat:"sell", tags:["36s","số liệu + bản đồ"], okNoAsset:true,
    sub:"Review 6 cảnh báo chí: bản đồ, số liệu, tiện ích, giá/m²", art:"review", layout:"review-cols", meshName:"EDITORIAL REVIEW 3D",
    canDo:"Review dự án/nhà chuẩn phong cách báo chí: hook → bản đồ neon tuyến thật → 4 số liệu quy mô → tiện ích xung quanh → giá/m² & tỷ suất thuê → nguồn dẫn (chỉ nhạc nền).",
    need:"Toạ độ dự án + số liệu diện tích/số căn + giá tham khảo và nguồn dẫn.",
    result:"Video 25–40 giây review nhà và dự án khách quan, đầy đủ số liệu và dẫn nguồn minh bạch.",
    forWho:"Chuyên viên review BĐS, nhà đầu tư cá nhân, môi giới căn hộ chuyên nghiệp.",
    ideas:["Review chung cư Sunview Gò Dưa Thủ Đức giá 32 triệu/m²","Đánh giá dự án Vinhomes Grand Park phân khu The Rainbow","Review căn hộ Masteri Thảo Điền kèm tỷ suất cho thuê 5%"],
    example:"“Review Sunview Gò Dưa: 1,6 ha, 1.603 căn, 32 tr/m², OSRM đi Phạm Văn Đồng 5 phút”." },
  { id:"kinetic-type", name:"Chữ động theo nhạc", cat:"story", tags:["20s","chỉ chữ"], okNoAsset:true,
    sub:"Chữ động 10–25s không lời, 3 look nghệ thuật", art:"kinetic", layout:"kt-steps", meshName:"KINETIC TYPOGRAPHY 3D",
    canDo:"Video chữ động 10–25s: chữ là nhân vật chính (hook word, quote, số liệu, payoff, outro; không voice, chỉ nhạc).",
    need:"1 từ hook + 1 quote (8–14 từ) + 1–3 số liệu + 1 câu chốt — không cần ảnh.",
    result:"Video 10–25 giây chữ động nghệ thuật, nhịp dập theo nhạc, không cần thu âm.",
    forWho:"Nhà sáng tạo nội dung, marketer, người muốn truyền tải thông điệp/quote mạnh mẽ.",
    ideas:["3 con số giật mình về năng suất làm việc từ xa","Đừng làm việc chăm chỉ hãy làm việc thông minh","Một câu nói thay đổi hoàn toàn cách tôi tư duy"],
    example:"“Tập trung” → “80% kết quả đến từ 20% nỗ lực” → 3 số liệu → “Bắt đầu ngay hôm nay”." },
  { id:"saas-demo", name:"Chạy thử phần mềm", cat:"sell", tags:["30s","chụp 3 màn hình"],
    sub:"Demo web/SaaS chụp 3 trang thật, 9:16 + 16:9", art:"saas", layout:"saas-capture", meshName:"SAAS INTERACTION 3D",
    canDo:"Video demo web-app & SaaS 20–40s: chụp màn hình thực tế, lướt chuột tương tác, 3 tính năng trụ cột (music-only). Xuất đồng thời 9:16 và 16:9.",
    need:"URL web-app hoặc ≥3 ảnh chụp giao diện Retina 2x + 3 tính năng trụ cột + số liệu proof.",
    result:"Video 20–40 giây demo phần mềm chuyên nghiệp 2 tỉ lệ (9:16 dọc & 16:9 ngang), lướt chuột mượt mà.",
    forWho:"Founder SaaS, lập trình viên, product marketing, đội ngũ bán giải pháp B2B.",
    ideas:["Demo phần mềm quản lý kho tinh gọn cho shop online","Giới thiệu tool tự động hoá chăm sóc khách hàng bằng AI","Video giới thiệu ứng dụng chấm công GPS cho doanh nghiệp F&B"],
    example:"“Quản lý bán hàng đa kênh trong 1 màn hình” → chụp Dashboard, Đơn hàng, Báo cáo → tăng 35% doanh thu." },
  { id:"app-teardown", name:"Bung máy", cat:"sell", tags:["15s","1 ảnh packshot"],
    sub:"Bung máy 3–5 lớp từ 1 ảnh packshot nền đơn sắc", art:"teardown", layout:"teardown-pack", meshName:"EXPLODED HARDWARE 3D",
    canDo:"Video bung máy thiết bị công nghệ 13–32s: Z-axis exploded view, macro quét chi tiết, HUD đo thông số vi mô (music-only).",
    need:"1 ảnh packshot chính diện ≥1200×1200px trên nền đơn sắc + ≥3 thông số kỹ thuật + 3–5 lớp linh kiện.",
    result:"Video 13–32 giây bóc tách phần cứng công nghệ 3D, hiệu ứng bung máy Z-axis và HUD đo đạc.",
    forWho:"Thương hiệu phần cứng, reviewer đồ công nghệ, shop bán phụ kiện điện tử.",
    ideas:["Bung máy tai nghe chống ồn không dây xem linh kiện bên trong","Khám phá cấu tạo sạc nhanh GaN 65W tản nhiệt kép","Bóc tách bàn phím cơ custom vỏ nhôm CNC"],
    example:"“Bung máy tai nghe ANC Pro” → bóc màng loa titanium, chip khử ồn, pin 30h → đo tần số HUD." },
  { id:"footage-bum", name:"Video tự quay", cat:"story", tags:["50s","footage tự quay"],
    sub:"Footage tự quay: gọt khoảng lặng, phụ đề karaoke, thẻ bum", art:"footage", layout:"fb-footage", meshName:"TALKING HEAD BUM 3D",
    canDo:"Video 45–60s dựng từ footage tự quay: bóc băng Whisper, cắt đoạn thừa, phụ đề karaoke 3–4 chữ/cụm, bum thông tin nổi không che mặt. Đang bổ sung 2 chế độ con: tách 3–5 đoạn đắt nhất từ buổi nói dài thành short dọc, và chèn hiệu ứng chữ (chữ sau lưng người nói, chia đôi màn, glitch).",
    need:"1 video clip tự quay dọc 1080×1920 (người từ ngực trở lên, đáy chừa 300px) + bản bóc băng words.json. Tách highlight thì đưa cả buổi nói dài.",
    result:"Video 45–60 giây gọt sạch khoảng lặng, phụ đề karaoke, thẻ bum kiến thức. Hai chế độ con (tách highlight, hiệu ứng chữ) đang bổ sung.",
    forWho:"KOL/KOC, chuyên gia chia sẻ kiến thức, chủ doanh nghiệp xây kênh cá nhân.",
    ideas:["Chia sẻ 3 sai lầm người mới khởi nghiệp hay mắc phải","Kinh nghiệm tối ưu chi phí quảng cáo TikTok Shop 2026","Cách tôi quản lý thời gian khi làm 2 dự án cùng lúc"],
    example:"“3 sai lầm đốt tiền khi chạy ads” → cắt khoảng lặng → bum số liệu ROI 2.5x và cảnh báo tránh lãng phí." },
  { id:"unboxing", name:"Mở hộp sản phẩm", cat:"sell", tags:["25s","4–8 ảnh"], okNoAsset:true,
    sub:"4 nhịp mở hộp từ ảnh thật của shop", art:"unboxing", layout:"photos", meshName:"SEALED BOX 3D",
    canDo:"Dựng lại đúng cảm giác nhận hàng: tay bóc seal, mở 2 lớp hộp, 2–3 chi tiết kèm thông số thật, chốt giá và kênh mua.",
    need:"4–8 ảnh lúc mở hộp (niêm phong, đang bóc, sản phẩm, chi tiết) + 3 thông số thật + giá + kênh mua.",
    result:"Video 25 giây mở hộp một sản phẩm bằng ảnh thật của shop bạn.",
    forWho:"Chủ shop online có hộp thật và ảnh lúc mở, bán qua Zalo, Shopee, TikTok Shop.",
    ideas:["Shop tôi mới về lô tai nghe, có ảnh lúc bóc seal","Mở hộp set mỹ phẩm 350k khách hỏi nhiều nhất","Hộp mật ong quà Tết vừa đóng xong, muốn làm video mở hộp"],
    example:"“Mở hộp lô tai nghe mới về” → bóc seal → mở 2 lớp → 3 thông số → 350k, đặt qua Zalo." },
  { id:"kids-story", name:"Kể chuyện thiếu nhi", cat:"story", tags:["80s","không cần ảnh"], okNoAsset:true,
    sub:"Truyện dân gian kể kiểu sách tranh, có câu lặp", art:"kids", layout:"notes", meshName:"STORYBOOK PAGES 3D",
    canDo:"Biến một truyện dân gian thành 7 cảnh sách tranh: nhân vật quen, câu lặp để bé đọc theo, moral một câu rõ ràng, giọng kể lên xuống.",
    need:"Tên truyện + nguồn (dân gian VN hoặc bản kể có quyền) + moral một câu — không cần ảnh.",
    result:"Video 80 giây kể chuyện cho bé 3–8 tuổi, có câu lặp và moral, an toàn made-for-kids.",
    forWho:"Phụ huynh kể chuyện tối cho con, người làm kênh thiếu nhi 3–8 tuổi.",
    ideas:["Kể truyện dân gian Củ Cải Trắng cho con 4 tuổi trước khi ngủ","Con tôi mê ngụ ngôn Kiến và Bồ Câu, làm thành video đi","Kể sự tích Bánh Chưng Bánh Dày dịp Tết cho bé 6 tuổi"],
    example:"“Kể truyện Củ Cải Trắng” → 7 cảnh: thỏ giới thiệu → cái đói → 3 nhịp chia sẻ → câu lặp “Trời lạnh rồi, mình cùng chia sẻ nhé!” → moral một câu + credit." },
  { id:"food-recipe", name:"Món ăn 30 giây", cat:"edu", tags:["25s","1–3 ảnh"], okNoAsset:true,
    sub:"Mở bằng món thành phẩm, 3 bước có định lượng", art:"food", layout:"photos", meshName:"RECIPE BOWL 3D",
    canDo:"Dạy một món trong 3 bước: mở bằng cận cảnh món thành phẩm, mỗi bước có định lượng và thời gian chính xác, cuối nhắc lưu công thức.",
    need:"≥1 ảnh món thành phẩm + 3 bước với định lượng (số + đơn vị) và thời gian nấu + số người ăn.",
    result:"Video công thức 25 giây mang ra bếp làm theo được ngay, định lượng đọc rõ từng khung.",
    forWho:"Người làm kênh nấu ăn, người nội trợ muốn lưu công thức cho cả nhà.",
    ideas:["Làm thịt kho trứng 15 phút cho cả nhà","Chỉ tôi 3 bước làm sinh tố bơ không bị đắng","Gà rán kiểu Hàn 20 phút thì làm thế nào"],
    example:"“Thịt kho trứng 15 phút” → frame 0 cận miếng kho sóng sánh → 300g ba chỉ · 2 trứng · 15 phút → 3 bước → lưu công thức nấu dần." },
  { id:"book-summary", name:"Tóm tắt sách 90 giây", cat:"edu", tags:["70s","không cần ảnh"], okNoAsset:true,
    sub:"Một câu trích đắt → 3 ý → hành động trong 24h", art:"book", layout:"notes", meshName:"OPEN BOOK 3D",
    canDo:"Gói một cuốn sách thành 3 ý cốt lõi: mở bằng câu trích chạm nỗi đau, mỗi ý có ví dụ đời thường và hành động nhỏ, kết bằng 1 việc làm được ngay hôm nay.",
    need:"Tên sách + tác giả + một câu trích ≤25 từ + 3 ý chính — không cần ảnh.",
    result:"Video 70 giây tóm tắt một cuốn sách, có 3 ý và 1 hành động làm được trong 24h, credit tác giả đầy đủ.",
    forWho:"Người làm kênh sách, reviewer BookTok, người muốn chia sẻ cuốn sách mình vừa đọc.",
    ideas:["Tóm tắt Trầm Tưởng của Marcus Aurelius trong 3 ý","Cuốn Atomic Habits có gì áp dụng được ngay?","Làm video 90 giây về Nhà Giả Kim cho kênh BookTok"],
    example:"“Trầm Tưởng” Marcus Aurelius → câu trích Quyển II đoạn 1 (19 từ) → 3 ý kèm ví dụ → tối nay viết ra 3 việc mình biết ơn." },
  { id:"travel-spot", name:"Điểm đến du lịch", cat:"story", tags:["45s","4–8 ảnh"], okNoAsset:true,
    sub:"Lịch trình 2 ngày bằng ảnh thật, mỗi điểm dừng một khung", art:"travel", layout:"photos", meshName:"MAP PIN 3D",
    canDo:"Kể một điểm đến trong 45 giây: mở bằng ảnh mạnh nhất, chia lịch trình theo buổi, mỗi điểm dừng một câu lý do, chốt bằng một lưu ý thật và credit ảnh.",
    need:"4–8 ảnh thật có giấy phép + lịch trình theo buổi + 1 lưu ý thật.",
    result:"Video 45 giây giới thiệu một điểm đến, đủ để người xem lưu lại làm lịch trình.",
    forWho:"Kênh du lịch, homestay, hướng dẫn viên tự do, người làm content địa phương.",
    ideas:["Ninh Bình 2 ngày 1 đêm, đi 4 điểm vừa sức","Đà Lạt 3 ngày cho người không lái xe","Quy Nhơn cuối tuần: biển nào ít đông"],
    example:"“Ninh Bình 2 ngày” → ảnh Tràng An mở → sáng Hoa Lư → chiều Tam Cốc → sáng Hang Múa → lưu ý giày đế bám → credit ảnh." },
  { id:"hiring", name:"Tuyển dụng", cat:"sell", tags:["30s","không cần ảnh"], okNoAsset:true,
    sub:"Tin tuyển dụng 6 nhịp, đọc ra là hiểu", art:"hiring", layout:"board", meshName:"JOB CARD 3D",
    canDo:"Gói một vị trí tuyển dụng vào 30 giây: lương hiện ngay đầu, 3 việc chính, 3 yêu cầu, quyền lợi thật, cách nộp và hạn cuối.",
    need:"Tên vị trí + mức lương + 3 việc + 3 yêu cầu + quyền lợi + cách nộp và hạn nhận.",
    result:"Video 30 giây đăng được lên TikTok/Facebook tuyển dụng, người xem biết ngay có nộp được hay không.",
    forWho:"Chủ xưởng, cửa hàng, nhà máy, nhân sự nhỏ chưa có phòng tuyển dụng.",
    ideas:["Tuyển thủ kho xưởng cà phê, 9–12 triệu, bao ăn ca","Cần 2 bạn pha chế ca chiều, không cần kinh nghiệm","Tuyển kế toán bán thời gian cho shop online"],
    example:"“Tuyển thủ kho 9–12 triệu” → 3 việc chính → 3 yêu cầu → bao ăn ca, thử việc 2 tháng → nộp Zalo trước 20/11." },
  { id:"learning-path", name:"Lộ trình học", cat:"edu", tags:["26s","không cần ảnh"], okNoAsset:true,
    sub:"Mục tiêu chia 4 mốc tuần, mốc nào cũng có việc để làm", art:"path", layout:"board", meshName:"PATH STEPS 3D",
    canDo:"Biến một mục tiêu thành 3–4 mốc theo tuần: mốc đầu dễ đến mức làm được ngay, mỗi mốc có cách kiểm, kết bằng việc làm hôm nay.",
    need:"Mục tiêu đo được + số tuần + số buổi/tuần + 3–4 mốc + cách kiểm.",
    result:"Video 26 giây biến mục tiêu thành lộ trình, người xem biết tuần này làm gì.",
    forWho:"Giáo viên, huấn luyện viên, người bán khoá học, kênh kỹ năng.",
    ideas:["Từ 0 đến chạy 5km trong 8 tuần","Học Excel cơ bản trong 4 tuần, mỗi ngày 20 phút","Pha được 5 món cà phê trong 6 tuần"],
    example:"“0 đến 5km trong 8 tuần” → mốc 1 đi bộ 20 phút → mốc 2 chạy 1 đi 2 → mốc 3 chạy liền 15 phút → mốc 4 đủ 5km." },
  { id:"myth-busting", name:"Gỡ hiểu lầm", cat:"edu", tags:["30s","không cần ảnh"], okNoAsset:true,
    sub:"Một tin sai, một sự thật, hai bằng chứng có nguồn", art:"myth", layout:"board", meshName:"MYTH → FACT",
    canDo:"Bẻ một tin sai đang lưu hành: nêu lời đồn đúng 1 lần, dẫn 2 bằng chứng có nguồn mở được, chốt lại sự thật.",
    need:"Lời đồn ≤ 15 từ + sự thật ≤ 12 từ + 2–3 bằng chứng kèm URL mở được.",
    result:"Video 30 giây đính chính có nguồn, người xem lưu lại để dẫn cho người khác.",
    forWho:"Kênh sức khoẻ, tiêu dùng, kỹ thuật, giáo viên, người làm nội dung chuyên môn.",
    ideas:["Sạc qua đêm có làm chai pin?","Uống cà phê trước khi ngủ có mất ngủ?","Đèn LED có thật sự tiết kiệm điện?"],
    example:"“Sạc qua đêm làm chai pin” → thẻ lời đồn + tem SAI → 35°C (Apple) → 300–500 vòng (BU-808) → chốt lại sự thật." },
  { id:"product-launch", name:"Ra mắt sản phẩm", cat:"commerce", tags:["15s","ảnh sản phẩm"], okNoAsset:true,
    sub:"15 giây: nỗi đau, sản phẩm, giá, một hành động", art:"launch", layout:"board", meshName:"LAUNCH 15S",
    canDo:"Dựng teaser 15 giây cho một sản phẩm mới: mở bằng đúng nỗi đau của khách, reveal kết quả, chốt giá, một CTA.",
    need:"Tên + 3–6 ảnh thật + 1 nỗi đau + 1 cơ chế + giá/offer + 1 CTA.",
    result:"Video 15 giây đọc được khi tắt tiếng, người xem biết giá và biết bấm vào đâu.",
    forWho:"Shop nhỏ, thương hiệu mới, người bán online, agency chạy launch.",
    ideas:["Nồi chiên không dầu 5 lít — 1.290.000đ","Sổ tay da thuộc 120 trang","Khoá học Excel 4 tuần"],
    example:"“Chiên xong cả nhà ám mùi dầu” → khí nóng 360° → 3 lợi ích → 1.290.000đ → nhắn Zalo nhận báo giá." },
  { id:"english-listening", name:"Luyện nghe tiếng Anh", cat:"edu", tags:["40s","không cần ảnh"], okNoAsset:true,
    sub:"Nghe 5 câu A2, hiện nghĩa sau mỗi câu, rồi tự kiểm bằng 1 câu hỏi", art:"listen", layout:"board", meshName:"LISTEN A2",
    canDo:"Dựng bài nghe một lượt: câu tiếng Anh đọc chậm và sáng dần theo từng từ, nghĩa Việt hiện sau, chốt bằng 1 câu hỏi 4 lựa chọn.",
    need:"3–8 câu tiếng Anh A2–B1 + nghĩa Việt từng câu + 1 câu hỏi 4 lựa chọn.",
    result:"Video 30–45 giây để người tự học nghe hiểu và tự kiểm, không cần giáo viên.",
    forWho:"Giáo viên tiếng Anh, kênh học tiếng Anh, người tự học A2–B1.",
    ideas:["A Saturday market (A2)","At the airport check-in (A2)","A short phone call about a meeting (B1)"],
    example:"“A Saturday market” → 5 câu thì hiện tại đơn → câu hỏi 'What does Linh buy?' → đáp án B." },
  { id:"system-decode", name:"Giải mã hệ thống", cat:"edu", tags:["60–150s","không cần ảnh"], okNoAsset:true,
    sub:"Năm trạm, một chỗ kẹt — cho thấy hệ thống ăn khớp ra sao", art:"system", layout:"board", meshName:"SYSTEM → BLOCKS",
    canDo:"Mổ một hệ thống đang chạy thành 3–5 khối có đầu vào/đầu ra, cho một sản phẩm chạy xuyên suốt, rồi chỉ đúng một chỗ nghẽn và giải thích cơ chế.",
    need:"1 hệ thống cụ thể + 3–5 khối (nhãn ≤ 4 từ, 1 đầu ra mỗi khối) + 1 chỗ hỏng kèm lý do.",
    result:"Video giải thích 60–150 giây có sơ đồ khối chạy thử, người xem hiểu vì sao đúng thứ tự đó.",
    forWho:"Kênh kỹ thuật, nhà máy đào tạo nội bộ, giáo viên công nghệ, người làm nội dung vận hành.",
    ideas:["Một đơn hàng online đi qua 5 trạm","Dây chuyền đóng gói cà phê: tem dán sai thì kẹt ở đâu","Hồ sơ xin phép đi qua mấy cửa"],
    example:"“Một đơn hàng đi qua 5 trạm”: nhận đơn → kho → trung chuyển tỉnh → gom tuyến → giao chặng cuối; kẹt ở trạm gom tuyến vì phải chờ đủ chuyến." },
  { id:"whiteboard-draw", name:"Vẽ tay bảng trắng", cat:"edu", tags:["25–35s/cảnh","không cần ảnh"], okNoAsset:true,
    sub:"Bảng trắng, nét bút vẽ dần theo lời giảng", art:"whiteboard", layout:"board", meshName:"DRAW → EXPLAIN",
    canDo:"Dựng bài giảng bảng trắng: nét bút vẽ dần đúng lúc giọng đọc nói tới từng ý, chữ viết tay, giữ hình cuối cảnh để người xem chụp lại.",
    need:"Script hoặc SRT theo cảnh + danh sách nét vẽ (loại hình, toạ độ, neo dòng thoại).",
    result:"Bài giảng 2–6 phút, mỗi cảnh 25–35 giây, có phụ đề và hình hoàn chỉnh giữ 2–3 giây.",
    forWho:"Giáo viên, người làm khoá học, doanh nghiệp đào tạo nội bộ, kênh kiến thức.",
    ideas:["Giá vốn một món gồm ba phần","Quy trình 5 bước xử lý khiếu nại","Ba câu hỏi trước khi ký hợp đồng thuê nhà"],
    example:"“Giá vốn một món”: vẽ ba khối nguyên liệu / công làm / chi phí chung → ngoặc nhọn = giá vốn → gạch X hai phần bị bỏ → khoanh đỏ “LỖ”." },
  { id:"beat-motion", name:"Motion theo nhịp nhạc", cat:"promo", tags:["15–60s","chỉ nhạc"], okNoAsset:true,
    sub:"Cắt hình đúng beat, không cần giọng, không cần footage", art:"beat", layout:"board", meshName:"BEAT → CUT",
    canDo:"Dựng teaser/opening cắt đúng lưới beat: chữ vào ở beat, khối nhảy mỗi 4 beat, nháy sáng ở drop, outro có credit nhạc.",
    need:"1 bản nhạc có giấy phép + BPM + ≤ 6 khung chữ (≤ 4 từ/khung).",
    result:"Video 15–60 giây đúng nhịp, dùng làm teaser nhãn hàng, opening khoá học, video flex portfolio.",
    forWho:"Kênh nhạc, nhãn hàng làm teaser, DJ, người bán khoá học, portfolio motion.",
    ideas:["Teaser 30 giây cho khoá học quay bằng điện thoại","Opening 20 giây cho kênh nhạc","Countdown 15 giây cho buổi ra mắt"],
    example:"“LÀM VIDEO / TỪ THỨ BẠN CÓ / KHÔNG CẦN MÁY QUAY / MỘT ĐIỆN THOẠI / LÀ ĐỦ” — 92 BPM, 30 giây, brutalist." },
  { id:"math-formula", name:"Giải thích công thức toán", cat:"edu", tags:["45–120s","không cần ảnh"], okNoAsset:true,
    sub:"Công thức hiện từng ký hiệu, hình vẽ dần quanh nó", art:"formula", layout:"board", meshName:"SYMBOL → SHAPE",
    canDo:"Bóc một công thức thành từng ký hiệu: mỗi ký hiệu hiện đúng lúc giọng đọc nói tới, được khoanh và gọi tên, rồi hình học (đường tròn, đồ thị) mọc ra từ cùng tham số; kết bằng một ví dụ số.",
    need:"LaTeX từng ký hiệu + tên gọi + một giá trị, lời đọc 6 cảnh, và hình minh hoạ dựng từ tham số.",
    result:"Video 45–120 giây, công thức chiếm nửa trên khung, có phụ đề, kết bằng ví dụ số và câu 'dùng khi nào'.",
    forWho:"Giáo viên toán, kênh học tập, sinh viên ôn thi, người làm khoá học số.",
    ideas:["Vì sao e mũ i pi cộng một bằng không","Công thức lãi kép: tiền tăng theo đường cong nào","Định lý Pythagore nhìn bằng diện tích"],
    example:"“e^{iπ}+1=0”: e hiện trước, i và π mọc thành số mũ; khoanh e (hằng số tăng 2,718), i (đơn vị ảo), π (nửa vòng tròn); đường tròn đơn vị vẽ từ 1 sang −1; thay số cos π = −1, sin π = 0." },
  { id:"niche-explainer", name:"Giải thích ngắn theo ngách", cat:"edu", tags:["60–90s","không cần ảnh"], okNoAsset:true,
    sub:"Mascot riêng + widget số, một câu hỏi ngách", art:"mascot", layout:"board", meshName:"MASCOT → NUMBER",
    canDo:"Dựng video 60–90 giây cho một ngách hẹp: mascot cố định dẫn nội dung, ba mảnh trả lời mỗi mảnh một widget số (thẻ số, thanh so sánh, đồng hồ), một lỗi phổ biến, một việc làm được ngay.",
    need:"Câu hỏi ngách, 3 mảnh trả lời có số tự tính, một lỗi phổ biến.",
    result:"Video 60–90 giây, mascot xuất hiện 3–6 lần, tối đa 2 widget, có phụ đề.",
    forWho:"Chủ kênh ngách nhỏ, giáo viên dạy nghề, người bán khoá học.",
    ideas:["Chạy 5K lần đầu: ba việc giữ sức","Nuôi tép cảnh: ba thông số phải kiểm trước khi thả","Sửa xe ga: ba tiếng kêu không nên bỏ qua"],
    example:"“Chạy 5K lần đầu”: Sên hỏi pace; thẻ 6:00/km; thanh chia đều 18:00 vs chạy dốc 19:00; đồng hồ khởi động 5:00; lỗi 500m đầu; việc mai làm." },
  { id:"stickman-meme", name:"Meme động người que", cat:"sell", tags:["8s","vuông 1:1","không cần ảnh"], okNoAsset:true,
    sub:"Người que nét tay, một cú twist, lặp vòng", art:"stickman", layout:"board", meshName:"LOOP → TWIST",
    canDo:"Dựng meme vuông 8 giây lặp vô hạn: người que vẽ tay, một tình huống đời thường, một vật thể gây twist đổi màu, chữ một dòng; không cần giọng đọc.",
    need:"Một dòng chữ ≤ 4 từ + một twist + 6 mốc thời gian.",
    result:"MP4 1080×1080, 8,0 giây, lặp liền mạch, ≤ 4 MB, có một tiếng pop.",
    forWho:"Kênh giải trí, admin page, cộng đồng, người giữ nhịp đăng bài.",
    ideas:["Lương về rồi (tiền bay ra rồi bị hút về)","Mở app đặt đồ ăn lúc 11 giờ đêm","Hứa ngủ sớm, rồi 2 giờ sáng vẫn lướt"],
    example:"“Lương về rồi”: người que mở ví, 5 tờ tiền bay ra, twist đổi sang đỏ rồi bị hút ngược vào ví, chữ “LƯƠNG VỀ RỒI” ở nửa dưới." },
  { id:"science-paper", name:"Giải thích bài báo khoa học", cat:"edu", tags:["3–5 phút","biểu đồ dần"], okNoAsset:true,
    sub:"Bóc một bài báo thật: mẫu, cách đo, con số, giới hạn", art:"chart", layout:"board", meshName:"PAPER → CHART",
    canDo:"Dựng video 3–5 phút giải thích một bài báo: dẫn DOI, dựng biểu đồ SVG hiện dần theo lời đọc, chốt bằng giới hạn nghiên cứu.",
    need:"Một bài báo mở được (DOI/PDF) + 2–4 số liệu công khai + cỡ mẫu.",
    result:"Video dọc 3–5 phút có biểu đồ khớp lời đọc, dùng cho kênh khoa học, lớp học, bản tin nghiên cứu.",
    forWho:"Kênh khoa học, giáo viên, sinh viên làm bài giảng, page tin nghiên cứu.",
    ideas:["Bóc một nghiên cứu về giấc ngủ và trí nhớ","Giải thích một bài báo dinh dưỡng có con số gây tranh cãi","Tóm tắt một nghiên cứu AI mới có 3 biểu đồ so sánh"],
    example:"“Một bài báo, một con số” — 200 giây, 3 biểu đồ cột, Walker et al. 2002, DOI 10.1016/S0896-6273(02)00746-8." },
];
/* Kit chưa có bộ khung tạo project (thiếu scripts/new-project.mjs hoặc template/) — bấm vào là
   server trả lỗi. Ẩn khỏi lưới cho tới khi có khung; server đọc set tương ứng trong
   app/kits.mjs (HIDDEN_KITS). Bỏ id ở CẢ HAI nơi khi kit đã tạo được. */
const HIDDEN_KIT_IDS = new Set([
  // thiếu khung tạo project (skill cũ, không có new-project.mjs lẫn template/)
  "life-problem", "footage-bum",
  // chưa có implementation
  "unboxing",
]);
for (let i = TYPES.length - 1; i >= 0; i--) if (HIDDEN_KIT_IDS.has(TYPES[i].id)) TYPES.splice(i, 1);
const byId = Object.fromEntries(TYPES.map(t => [t.id, t]));

/* Lộ trình sắp có: 24 kiểu, đánh số 1..24 (không bấm được). Một phần tên lấy từ
   danh mục công khai tại reelcrew.io/huong-dan. "Tách highlight" và "hiệu ứng chữ" đã gộp thành
   chế độ con của "Video tự quay"; "Nhà máy isometric" + "Cỗ máy isometric" gộp thành "Giải mã hệ thống". */
const COMING = [
  { n:2 , name:"Bản tin ảnh dọc (tin nóng)",       promise:"Bản tin 40–55 giây: ảnh báo chí, tiêu đề cố định, giọng đọc." },
  { n:11, name:"Clip giải thích điện ảnh",         promise:"Clip 30 giây giải thích hiện tượng, hình minh hoạ điện ảnh." },
  { n:12, name:"Bài giảng hoạt hình",              promise:"Bài giảng 3–4 phút vẽ tay hoạt hình, có phụ đề." },
  { n:15, name:"Phim tranh khắc biên tập",         promise:"Phim 2,5–3 phút kiểu bản khắc sepia: triết học, lịch sử." },
  { n:16, name:"Tư liệu cắt dán giấy",             promise:"Cắt dán giấy kiểu Vox: ảnh bán sắc, dây đỏ, con dấu." },
  { n:17, name:"Phim tư liệu",                     promise:"Phim 8–10 phút: ảnh có phép, trang báo cũ, đồ hoạ." },
  { n:22, name:"Linh vật 3D cho thương hiệu",      promise:"Mascot 3D từ ảnh hoặc GLB, promo 16:9 / 9:16, hero loop." },
];

/* Hướng dẫn làm video riêng cho từng kiểu — hiển thị khi bấm 1 thẻ ở màn đầu.
   prep: chuẩn bị trước; steps: 4 bước; tip: mẹo ngắn; start: cách có bản nháp. */
const GUIDE = {
  "english-learning": {
    prep: ["1 câu con đang nói sai (hoặc chọn 1 trong 3 câu mẫu)", "Tuổi của con (không bắt buộc) — để lời thoại xưng hô đúng", "Không cần ảnh, không cần quay gì"],
    steps: [
      { t: "Chọn 1 câu sai cần sửa", d: "Bấm 1 câu mẫu, hoặc gõ đúng câu con bạn nói sai mỗi ngày. Một video chỉ sửa 2–3 lỗi." },
      { t: "Bấm dựng", d: "Dự án có sẵn khung kịch bản mẫu 60–90 giây; bạn thay câu của con vào là xong." },
      { t: "Kiểm phiên âm và giọng đọc", d: "Nghe lại giọng đọc mẫu; sai dấu hay sai phiên âm thì sửa ở phần kịch bản." },
      { t: "Duyệt rồi tải", d: "Duyệt bước A (nội dung) và B (khung hình), rồi tải MP4 kèm phụ đề .srt." }
    ],
    tip: "Cùng một lỗi lặp 3 lần trong tuần tốt hơn 10 lỗi trong 1 video — con chỉ nhớ cái được lặp.",
    start: "Kiểu này dùng khung kịch bản mẫu — bạn chỉ cần thay câu của con rồi duyệt."
  },
  "farm": {
    prep: ["3–5 ảnh thật của món hàng (chụp dọc, đủ sáng)", "Tên món + giá bán (VD: chôm chôm Long Khánh 45k/kg)", "Kênh nhận đơn: Zalo / Facebook / số điện thoại", "Có clip ngắn lúc hái hoặc đóng gói thì càng tốt"],
    steps: [
      { t: "Chọn 3–5 ảnh thật", d: "Ảnh tự nhiên ở vườn hay trên bàn nhà tốt hơn ảnh studio. Không dùng ảnh lấy trên mạng." },
      { t: "Gõ 1 câu: món + giá + kênh", d: "VD “Nhà tôi bán chôm chôm Long Khánh 45k/kg, đặt qua Zalo”." },
      { t: "Bấm dựng — studio viết nháp", d: "Kịch bản 35 giây: mở bằng món hàng → nguồn gốc → giá → cách đặt." },
      { t: "Thêm ảnh, duyệt A/B, tải MP4", d: "Mở xưởng dựng, thả ảnh vào mục Nguồn liệu, duyệt nội dung rồi mới xuất video." }
    ],
    tip: "Chụp dọc 9:16 cho khỏi bị cắt; ảnh ngang sẽ mất hai bên khi dựng video dọc.",
    start: "Bấm dựng là studio tự viết bản nháp kịch bản từ đúng câu của bạn."
  },
  "tech": {
    prep: ["Chủ đề cần giải thích, gói trong 1 câu", "3 ý chính — mỗi ý nên có 1 con số hoặc 1 so sánh", "1 nguồn để dẫn ở cảnh cuối (link bài báo / trang hãng)"],
    steps: [
      { t: "Chốt 1 luận đề", d: "Một video trả lời đúng một câu hỏi. Đừng gộp 3 chủ đề vào 60 giây." },
      { t: "Gom 3 ý + 1 nguồn", d: "Số liệu phải có nguồn — số không nguồn sẽ bị chặn ở bước duyệt A." },
      { t: "Bấm dựng", d: "Studio viết nháp 60–240 giây, có cảnh bảng số và cảnh dẫn nguồn ở cuối." },
      { t: "Duyệt A → B → tải MP4", d: "Bước A kiểm số liệu và nguồn; sai số phải sửa trước khi xuất video." }
    ],
    tip: "Không có nguồn thì bỏ con số đi và so sánh định tính — thà ít số còn hơn số sai.",
    start: "Bấm dựng là studio tự viết bản nháp kịch bản từ đúng câu của bạn."
  },
  "comic": {
    prep: ["Tin cần báo, gói trong 1 câu", "1 câu bùng nổ ngắn 2–4 từ (VD “BÙM! 12 mẫu mới”)", "Không cần ảnh"],
    steps: [
      { t: "Viết tin cần báo", d: "Ra mắt gì, cho ai, khi nào — chỉ một tin duy nhất." },
      { t: "Chọn câu bùng nổ", d: "Càng ngắn càng mạnh; viết hoa và đặt ở khung truyện cuối." },
      { t: "Bấm dựng rồi tạo nháp mẫu", d: "Vào xưởng dựng, bấm “Tạo dữ liệu nháp mẫu” để có 4 khung truyện mẫu." },
      { t: "Duyệt rồi tải", d: "Sửa chữ trong từng khung, duyệt A/B, xuất MP4 20–60 giây." }
    ],
    tip: "Đừng nhồi 2 thông báo vào 1 video comic — khung cuối chỉ nên có đúng 1 câu.",
    start: "Bấm dựng để mở dự án, rồi bấm “Tạo dữ liệu nháp mẫu” trong xưởng dựng."
  },
  "option-compare": {
    prep: ["Tên 3–4 lựa chọn đang cân nhắc", "Tiêu chí so: giá / dễ dùng / tốc độ / pin…", "Không cần ảnh"],
    steps: [
      { t: "Liệt kê 3–4 lựa chọn", d: "Quá 4 lựa chọn là người xem không nhớ nổi thứ tự." },
      { t: "Nói rõ tiêu chí so", d: "Cùng một thang điểm cho mọi lựa chọn — đừng so bằng cảm tính." },
      { t: "Bấm dựng rồi tạo nháp mẫu", d: "3 tháp dữ liệu cạnh nhau, cảnh cuối chốt đúng một phương án." },
      { t: "Duyệt A/B rồi tải", d: "Kiểm điểm số hiển thị trên hình có khớp nhau trước khi xuất." }
    ],
    tip: "Người xem vào để biết CHỐT CÁI NÀO — câu chốt phải nằm trong 5 giây cuối.",
    start: "Bấm dựng để mở dự án, rồi bấm “Tạo dữ liệu nháp mẫu” trong xưởng dựng."
  },
  "explainer": {
    prep: ["3 bước bạn đang làm tay, đúng thứ tự", "Bước nào muốn máy làm thay", "Không cần ảnh — video chỉ có nhạc"],
    steps: [
      { t: "Viết 3 bước đang làm tay", d: "VD: chép sổ tay mỗi tối → đối soát hoá đơn → nhắc công nợ." },
      { t: "Chỉ ra chỗ máy làm thay", d: "Chọn 1 bước để phần mềm làm hộ; đừng tự động hoá cả 3." },
      { t: "Bấm dựng rồi tạo nháp mẫu", d: "Ba khối nối nhau, luồng chạy qua từng bước để thấy máy làm thay." },
      { t: "Duyệt rồi tải", d: "Video không lời, nên chữ trên hình phải tự đọc được: duyệt kỹ bước B." }
    ],
    tip: "Dùng đúng từ nghề của bạn (công nợ, sổ tay, vựa) — người xem phải thấy quen.",
    start: "Bấm dựng để mở dự án, rồi bấm “Tạo dữ liệu nháp mẫu” trong xưởng dựng."
  },
  "product-promo": {
    prep: ["1–6 ảnh sản phẩm, cùng nền và cùng ánh sáng", "Tên sản phẩm + giá lớn (199K, 250.000đ)", "Không cần giọng đọc"],
    steps: [
      { t: "Chọn 1–6 ảnh đẹp nhất", d: "Cùng một nền, cùng ánh sáng — ảnh nền sạch lên video gọn hơn." },
      { t: "Ghi tên + giá", d: "Giá phải đọc được ngay 2 giây đầu, vì video không có lời." },
      { t: "Bấm dựng rồi tạo nháp mẫu", d: "Dải sản phẩm trên bàn xoay, nhịp nhanh, 15–25 giây." },
      { t: "Duyệt rồi tải", d: "Xuất 9:16 cho TikTok/Reels/Shorts, hoặc xuất CapCut nếu muốn sửa tay." }
    ],
    tip: "Video không lời thì mọi thông tin phải nằm trên hình: tên, giá, kênh đặt hàng.",
    start: "Bấm dựng để mở dự án, rồi bấm “Tạo dữ liệu nháp mẫu” trong xưởng dựng."
  },
  "profile-intro": {
    prep: ["3 cột mốc: năm + thành tích có số", "Link website/portfolio (nếu có)", "Ảnh chân dung (tuỳ chọn)", "Kiểu này xuất khổ ngang 16:9"],
    steps: [
      { t: "Gom 3 cột mốc", d: "VD: 2012 tốt nghiệp · 2018 40 công trình · 2026 studio riêng." },
      { t: "Điền 3 cột mốc vào dự án", d: "Kiểu này chưa có nháp tự động — bạn nhập 3 cột mốc trong xưởng dựng." },
      { t: "Kiểm tên, năm, con số", d: "Video hồ sơ là thứ gửi khách, sai một con số là mất uy tín." },
      { t: "Duyệt A/B rồi tải", d: "Xuất 16:9 để gửi khách/đối tác, không dùng cho TikTok." }
    ],
    tip: "Mỗi cột mốc nên có một con số, và ba mốc phải khác nhau về ý — đừng lặp.",
    start: "Kiểu này chưa có nháp tự động: bấm dựng để tạo dự án, rồi nhập 3 cột mốc trong xưởng dựng."
  },
  "big-canvas": {
    prep: ["Một chủ đề đủ lớn để chia 3–5 nhánh (VD: lạm phát, AI tạo sinh, cách học từ vựng)", "Mỗi nhánh 3–6 ý ngắn — càng cụ thể càng dễ vẽ", "Không cần ảnh, không cần quay gì"],
    steps: [
      { t: "Chốt chủ đề và các nhánh", d: "Gõ chủ đề + liệt kê 3–5 nhánh, mỗi nhánh 3–6 ý. Video dài 90–180 giây nên chủ đề phải đủ rộng." },
      { t: "Bấm dựng — studio xếp bản đồ", d: "Studio dựng bản đồ tư duy bằng bút mực, mỗi nhánh một màu, camera đi theo nét vẽ." },
      { t: "Nghe giọng đọc, sửa nhánh sai", d: "Nghe lại phần dẫn từng nhánh; sai ý hay sai dấu thì sửa ở phần kịch bản, rồi dựng lại." },
      { t: "Duyệt rồi tải", d: "Duyệt bước A (nội dung) và B (khung hình), rồi tải MP4 kèm phụ đề .srt." }
    ],
    tip: "Một bản đồ chỉ nên có 3–5 nhánh; nhiều hơn thì tách thành 2 video để người xem nhớ được.",
    start: "Bấm dựng là studio tự viết bản nháp kịch bản từ đúng chủ đề của bạn."
  },
  "life-problem": {
    prep: [
      "1 vấn đề đời sống/quy hoạch gói trong 1 câu hỏi (VD: Vì sao Metro số 1 mất 17 năm)",
      "Ít nhất 2 con số có nguồn xác thực (URL bài báo, báo cáo, ngày kiểm chứng)",
      "Không bắt buộc ảnh — bản đồ đêm do studio tự vẽ"
    ],
    steps: [
      { t: "Đặt câu hỏi trọng tâm", d: "Một video chỉ giải thích một cơ chế duy nhất. Tránh dàn trải nhiều vấn đề." },
      { t: "Nhập 2 số liệu có nguồn", d: "Ghi rõ con số kèm nguồn dẫn trong facts.md; số không nguồn sẽ bị dừng ở bước duyệt." },
      { t: "Bấm dựng — sinh kịch bản 6 nhịp", d: "Studio dựng nháp 40–70 giây: hook → tease → riddle → map → punch → takeaway, kèm giọng đọc." },
      { t: "Duyệt nội dung & tải MP4", d: "Kiểm tra số liệu, nghe lại giọng đọc, duyệt khung hình rồi xuất MP4 1080×1920." }
    ],
    tip: "Luôn có câu đố số ở giữa video để giữ chân người xem trước khi đưa ra câu trả lời.",
    start: "Bấm dựng là studio tự viết bản nháp kịch bản từ câu hỏi và số liệu của bạn."
  },
  "property": {
    prep: [
      "2–4 ảnh chụp thực tế dự án hoặc căn hộ (khổ dọc 9:16)",
      "Tên dự án + toạ độ hoặc địa chỉ các điểm đến (ga metro, trường, chợ)",
      "Video chỉ dùng nhạc nền, không cần thu âm giọng đọc"
    ],
    steps: [
      { t: "Chọn 2–4 ảnh đẹp nhất", d: "Ảnh chụp thật không gian thực tế, đủ sáng, không vướng watermark sàn khác." },
      { t: "Điền điểm đến & lấy tuyến OSRM", d: "Nhập toạ độ hoặc địa chỉ; studio tự tính km và số phút di chuyển thực tế từ OSRM." },
      { t: "Bấm dựng — tạo tuyến neon 3D", d: "Dựng video 20–40 giây: mở đầu bằng ảnh căn hộ, chuyển cảnh sang bản đồ neon phát sáng." },
      { t: "Duyệt khung hình & tải MP4", d: "Kiểm tra số phút/km hiển thị trên tuyến đường rồi xuất MP4 kèm nhạc nền." }
    ],
    tip: "Số phút di chuyển phải lấy từ OSRM thật — không tự ước lượng làm sai lệch thông tin vị trí.",
    start: "Bấm dựng để mở dự án, sau đó tải ảnh và điền toạ độ điểm đến trong xưởng dựng."
  },
  "review": {
    prep: [
      "Tên và toạ độ dự án BĐS cần review (map.json)",
      "Bộ 4 số liệu quy mô: diện tích, số căn, mật độ xây dựng, năm bàn giao",
      "Mức giá tham khảo/m² + tháng khảo sát và nguồn dẫn số liệu"
    ],
    steps: [
      { t: "Nhập toạ độ & tiện ích xung quanh", d: "Studio kết nối Photon và OSRM để vẽ tuyến đường thực tế tới các tiện ích lớn." },
      { t: "Điền thông số quy mô & giá", d: "4 thông số cốt lõi và mức giá/m² tham khảo kèm nguồn thẩm định minh bạch." },
      { t: "Bấm dựng — 6 cảnh báo chí", d: "Studio dựng 25–40 giây theo cấu trúc: Hook → Bản đồ → Số liệu → Tiện ích → Giá/thuê → Nguồn." },
      { t: "Duyệt số liệu & xuất video", d: "Soát kỹ nguồn dẫn và ngày khảo sát ở cảnh kết trước khi xuất bản MP4." }
    ],
    tip: "Giá BĐS luôn ghi rõ 'giá tham khảo' kèm tháng cụ thể, không ghi như báo giá chào bán cam kết.",
    start: "Bấm dựng để mở dự án, rồi điền toạ độ và số liệu dự án trong xưởng dựng."
  },
  "kinetic-type": {
    prep: [
      "1 từ khoá Hook giật sự chú ý (≤5 từ)",
      "1 câu Quote hoặc Insight đắt giá (8–14 từ) kèm 1–3 số liệu biết nói",
      "Video chỉ dùng nhạc nền, chữ chuyển động nghệ thuật — không cần ảnh hay thu âm"
    ],
    steps: [
      { t: "Gõ câu hook & trích dẫn", d: "Nhập từ khoá mở đầu và thông điệp cốt lõi cần truyền tải mạnh mẽ." },
      { t: "Chọn 1 trong 3 phong cách chữ", d: "Night teal (sân khấu tối), Grid whiteboard (bảng trắng) hoặc Paper type (giấy ngà)." },
      { t: "Bấm dựng — khớp chữ theo nhịp nhạc", d: "Studio tạo timeline chữ động 10–25 giây, nhịp dập chuẩn xác theo beat nhạc nền." },
      { t: "Duyệt vùng an toàn & tải MP4", d: "Soát kỹ chữ trong vùng safe box 9:16 rồi xuất video MP4 chất lượng cao." }
    ],
    tip: "Mỗi dòng chữ chính khống chế dưới 5 từ để mắt người xem đọc kịp theo nhịp chuyển cảnh.",
    start: "Bấm dựng là studio tự sinh nhịp chữ động và gắn nhạc nền từ thông điệp của bạn."
  },
  "saas-demo": {
    prep: [
      "URL web-app đang chạy hoặc ≥3 ảnh chụp giao diện sắc nét (Retina 2x)",
      "3 tính năng trụ cột kèm mô tả giá trị mang lại cho người dùng",
      "Số liệu chứng minh hiệu quả thật (proof) và che mờ thông tin nhạy cảm"
    ],
    steps: [
      { t: "Chụp 3 màn hình giao diện thật", d: "Chụp trực tiếp từ URL hoặc tải lên 3 ảnh chụp giao diện tính năng đắt giá nhất." },
      { t: "Điền 3 tính năng & số liệu proof", d: "Mỗi tính năng tóm gọn 1 câu giá trị thực tế kèm con số chứng minh thuyết phục." },
      { t: "Bấm dựng — tương tác chuột 3D", d: "Studio dựng 20–40 giây: mở đầu giao diện tổng quan, lướt chuột qua 3 tính năng trụ cột." },
      { t: "Xuất đồng thời 2 tỉ lệ", d: "Kiểm tra bản xem thử và xuất 9:16 dọc cho Reels/TikTok cùng 16:9 ngang cho Web/YouTube." }
    ],
    tip: "Nhớ che mờ email, số điện thoại hoặc dữ liệu nhạy cảm trên ảnh chụp trước khi dựng.",
    start: "Bấm dựng để mở dự án, sau đó điền URL và mô tả 3 tính năng trong xưởng dựng."
  },
  "app-teardown": {
    prep: [
      "1 ảnh packshot chính diện ≥1200×1200px chụp trên nền đơn sắc",
      "Bộ ≥3 thông số kỹ thuật thật của thiết bị (specs)",
      "Cấu hình 3–5 lớp linh kiện cần bóc tách (vỏ, mạch, pin, cảm biến...)"
    ],
    steps: [
      { t: "Tải ảnh packshot độ phân giải cao", d: "Ảnh chính diện rõ nét, studio tự động tách nền kênh alpha trong suốt." },
      { t: "Điền thông số & cấu hình lớp", d: "Nhập 3 thông số phần cứng ấn tượng nhất và phân chia các lớp bóc tách linh kiện." },
      { t: "Bấm dựng — bung máy Z-axis", d: "Dựng video 13–32 giây: quét macro chi tiết, bung toả linh kiện 3D và bật HUD đo đạc." },
      { t: "Duyệt khung hình & xuất video", d: "Kiểm tra các đường gióng thông số kỹ thuật trên layout 9:16 rồi xuất MP4." }
    ],
    tip: "Chỉ áp dụng cho thiết bị phần cứng công nghệ cứng cáp, không dùng cho đồ ăn hoặc vải mềm.",
    start: "Bấm dựng để mở dự án, sau đó tải ảnh packshot và điền thông số trong xưởng dựng."
  },
  "footage-bum": {
    prep: [
      "1 video footage tự quay dọc 1080×1920 (người từ ngực trở lên, đáy chừa 300px)",
      "File bóc băng Whisper words.json chi tiết từng từ để khớp phụ đề karaoke",
      "Nội dung thẻ thông tin cần làm nổi bật (số liệu, lưu ý, dẫn chứng)"
    ],
    steps: [
      { t: "Tải video footage & bóc băng", d: "Đưa clip tự quay vào, hệ thống chạy Whisper tự động định vị mốc thời gian từng từ." },
      { t: "Gọt khoảng lặng & chọn thẻ bum", d: "Tự động cắt bỏ các đoạn ngập ngừng và chọn vị trí xuất hiện thẻ thông tin neo an toàn." },
      { t: "Chọn phong cách hiển thị", d: "Chọn giao diện Bảng kem, Studio tối, Báo giấy hoặc Avatar kèm nhận diện thương hiệu." },
      { t: "Duyệt không che mặt & tải MP4", d: "Đảm bảo thẻ bum nằm trên đầu hoặc dưới cằm, không che mặt người nói trước khi xuất." },
      { t: "Chế độ con (đang bổ sung)", d: "Tách highlight: đưa buổi nói dài, chọn 3–5 đoạn đắt nhất. Hiệu ứng chữ: chữ sau lưng người nói, chia đôi màn, glitch. Hiện chưa bật trong bản chạy." }
    ],
    tip: "Thẻ bum thông tin luôn neo trên đầu (<480px) hoặc dưới cằm (>1220px), tuyệt đối không để giữa mặt.",
    start: "Bấm dựng để mở dự án, tải video clip tự quay và file bóc băng vào xưởng dựng."
  }
};


const CAM_MODES = [
  { id:"orbit", label:"Xoay quanh", pitch:0.28, fov:3.4, speed:1.0 },
  { id:"iso",   label:"Nhìn nghiêng", pitch:0.62, fov:3.8, speed:0.55 },
  { id:"tilt",  label:"Từ dưới lên", pitch:-0.18, fov:3.1, speed:0.8 },
  { id:"macro", label:"Soi thật gần", pitch:0.15, fov:2.25, speed:0.45 }
];

const BEATS_60_90 = [
  { id:0, time:"0–3s",   name:"Hook mồi 30%", desc:"Đánh trúng lỗi/nỗi đau quen thuộc" },
  { id:1, time:"3–15s",  name:"Luận đề",      desc:"Chốt nguyên tắc cốt lõi ngắn gọn" },
  { id:2, time:"15–45s", name:"2 Luận điểm",  desc:"Bóc tách bằng chứng trực quan 3D" },
  { id:3, time:"45–60s", name:"Phản biện",    desc:"Trường hợp ngoại lệ cần lưu ý" },
  { id:4, time:"60–75s", name:"Quyết định/CTA", desc:"Áp dụng ngay trong 1 bước" }
];

const STATE = {
  gridPage: 0,
  stageMode: "grid", // "grid" | "list"
  filter: "all",     // "all" | "sell" | "edu" | "story"
  wireframe: false,
  camModeIdx: 0,
  explode: 0.35,     // 0..1 độ tách lớp 3D
  speed: 1.0,        // tốc độ xoay 3D
  beatIdx: 0,        // 0..4 beat hiện tại
  ringAngle: 0,      // góc xoay vòng 3D
  // Dữ liệu live của từng kiểu (sửa ở cột trái -> đổi ngay trong cảnh 3D)
  edu: {
    wrong: "I'm agree",
    right: "I agree",
    ipa: "/aɪ əˈɡriː/",
    voiceOn: true
  },
  farm: {
    title: "CHANH ĐÀO MẬT ONG",
    price: "250.000đ / hũ",
    cta: "Nhắn Zalo đặt hàng",
    variant: 0
  },
  tech: {
    topic: "Wi-Fi 7 vs Wi-Fi 6",
    b1: "Tốc độ nhanh hơn 2,4 lần",
    b2: "Băng thông 320 MHz",
    b3: "Độ trễ giảm 75%",
    src: "Wi-Fi Alliance"
  },
  compare: {
    aName: "CapCut",   aScore: 68,
    bName: "SoKinL 3D", bScore: 94,
    cName: "Premiere", cScore: 76,
    winner: "B"
  },
  explainer: {
    s1: "1. Chép sổ tay mỗi tối",
    s2: "2. Đối soát hoá đơn",
    s3: "3. Máy tự nhắc công nợ",
    activeStep: 2
  },
  comic: {
    fx: "BÙM!",
    sub: "RA MẮT 12 MẪU MỚI",
    activePanel: 0
  },
  promo: {
    skuName: "Túi Da Ruby",
    price: "199K",
    mood: "rose" // "rose" | "gold" | "obsidian"
  },
  profile: {
    m1: "2012 · Kiến trúc sư",
    m2: "2018 · 40 Công trình",
    m3: "2026 · Studio riêng"
  },
  lifeProblem: {
    hook: "1. Vì sao Metro số 1 mất 17 năm?",
    tease: "2. Khởi công từ 2007, lùi hẹn 5 lần",
    riddle: "3. Đố bạn: tổng vốn đội lên bao nhiêu?",
    map: "4. Tuyến 19,7 km từ Bến Thành đi Suối Tiên",
    punch: "5. Đội vốn lên 43.700 tỷ vì trượt giá và GPMB",
    takeaway: "6. Bài học cho các tuyến metro tương lai"
  },
  property: {
    destination: "Ga Metro Bình Thái",
    minutes: "8 phút (4,2 km OSRM)",
    activePhoto: 0
  },
  review: {
    scale: "1,6 ha",
    units: "1.603 căn",
    density: "35%",
    handover: "2015",
    priceM2: "32 triệu/m²",
    rentPrice: "6,5 triệu/tháng"
  },
  kineticType: {
    hook: "TẬP TRUNG",
    quote: "80% kết quả đến từ 20% nỗ lực cốt lõi",
    stat1: "20% nỗ lực cốt lõi",
    stat2: "80% kết quả đạt được"
  },
  saasDemo: {
    page1: "https://app.sokinl.com/dashboard",
    page2: "https://app.sokinl.com/analytics",
    page3: "https://app.sokinl.com/settings",
    style: "ink-press"
  },
  appTeardown: {
    device: "Tai nghe ANC Pro Wireless",
    spec1: "Driver Titanium 40mm",
    spec2: "Khử ồn chủ động -42dB",
    spec3: "Pin 30 giờ liên tục",
    layers: "4"
  },
  footageBum: {
    clip: "clip-talking-01.mp4",
    hook: "3 sai lầm đốt tiền khi chạy ads",
    look: "bang-kem"
  }
};

/* ============================================================================
   2. ENGINE ĐỒ HOẠ 3D THỜI GIAN THỰC (REAL-TIME 3D PROJECTION & SHADING ENGINE)
   Chạy mượt 60fps trên mọi trình duyệt + hỗ trợ 8 viewport 3D cùng lúc
   ============================================================================ */
const activeViewports = new Set();

function rotX(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1]*c - p[2]*s, p[1]*s + p[2]*c];
}
function rotY(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0]*c + p[2]*s, p[1], -p[0]*s + p[2]*c];
}
function rotZ(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0]*c - p[1]*s, p[0]*s + p[1]*c, p[2]];
}
function transformPt(p, rx, ry, rz, tx=0, ty=0, tz=0) {
  let v = [p[0], p[1], p[2]];
  if (rz) v = rotZ(v, rz);
  if (ry) v = rotY(v, ry);
  if (rx) v = rotX(v, rx);
  return [v[0]+tx, v[1]+ty, v[2]+tz];
}
function projectPt(p, w, h, fovScale, camDist) {
  const z = p[2] + camDist;
  const safeZ = Math.max(0.4, z);
  const scale = (Math.min(w, h) * 0.92) / (fovScale * safeZ) * 2.2;
  return {
    x: w * 0.5 + p[0] * scale,
    y: h * 0.52 - p[1] * scale,
    z: safeZ,
    scale
  };
}

// Hàm tính độ sáng mặt 3D theo góc chiếu sáng (Real-time Lambertian Shading)
function shadeColor(hex, v0, v1, v2, rx, ry, rz) {
  if (!hex || hex[0] !== "#" || hex.length !== 7) return hex;
  const a = transformPt(v0, rx, ry, rz);
  const b = transformPt(v1, rx, ry, rz);
  const c = transformPt(v2, rx, ry, rz);
  const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
  const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
  let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len; ny /= len; nz /= len;
  const dot = nx * 0.45 + ny * 0.68 + nz * 0.58;
  const factor = 0.86 + dot * 0.24;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(hex.slice(1,3), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(hex.slice(3,5), 16) * factor)));
  const bl = Math.min(255, Math.max(0, Math.round(parseInt(hex.slice(5,7), 16) * factor)));
  return `rgb(${r},${g},${bl})`;
}

// Tạo hình hộp 3D (6 mặt, 8 đỉnh)
function makeBoxFaces(hx, hy, hz, colorTop, colorSide, colorFront, opts={}) {
  const tx = opts.tx||0, ty = opts.ty||0, tz = opts.tz||0;
  const lrx = opts.rx||opts.lrx||0, lry = opts.ry||opts.lry||0, lrz = opts.rz||opts.lrz||0;
  const v = [
    [-hx,-hy,-hz], [hx,-hy,-hz], [hx,hy,-hz], [-hx,hy,-hz],
    [-hx,-hy, hz], [hx,-hy, hz], [hx,hy, hz], [-hx,hy, hz]
  ].map(pt => transformPt(pt, lrx, lry, lrz, tx, ty, tz));
  return [
    { idx:[3,2,6,7], col:colorTop,   stroke:opts.stroke }, // top
    { idx:[0,1,5,4], col:colorSide,  stroke:opts.stroke }, // bottom
    { idx:[4,5,6,7], col:colorFront, stroke:opts.stroke, label:opts.label }, // front
    { idx:[1,0,3,2], col:colorSide,  stroke:opts.stroke }, // back
    { idx:[0,4,7,3], col:colorSide,  stroke:opts.stroke }, // left
    { idx:[5,1,2,6], col:colorSide,  stroke:opts.stroke }  // right
  ].map(f => ({ verts: f.idx.map(i => v[i]), col: f.col, stroke: f.stroke, label: f.label }));
}

// Tạo hình trụ/lăng trụ đa giác 3D (vd: hũ mật ong, chai mỹ phẩm, ống kính)
function makePrismFaces(radiusTop, radiusBot, height, segs, colTop, colSideA, colSideB, opts={}) {
  const tx = opts.tx||0, ty = opts.ty||0, tz = opts.tz||0;
  const lrx = opts.rx||opts.lrx||0, lry = opts.ry||opts.lry||0, lrz = opts.rz||opts.lrz||0;
  const hy = height * 0.5;
  const topRing = [], botRing = [];
  for (let i=0; i<segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    topRing.push(transformPt([ca*radiusTop, hy, sa*radiusTop], lrx, lry, lrz, tx, ty, tz));
    botRing.push(transformPt([ca*radiusBot, -hy, sa*radiusBot], lrx, lry, lrz, tx, ty, tz));
  }
  const faces = [];
  for (let i=0; i<segs; i++) {
    const ni = (i + 1) % segs;
    faces.push({
      verts: [botRing[i], botRing[ni], topRing[ni], topRing[i]],
      col: i % 2 === 0 ? colSideA : colSideB,
      stroke: opts.stroke
    });
  }
  faces.push({ verts: topRing, col: colTop, stroke: opts.stroke });
  return faces;
}

// Tạo khối bát diện / tinh thể 3D
function makeOctahedronFaces(r, colA, colB, opts={}) {
  const tx = opts.tx||0, ty = opts.ty||0, tz = opts.tz||0;
  const top = [tx, ty + r*1.25, tz];
  const bot = [tx, ty - r*1.25, tz];
  const ring = [
    [tx+r, ty, tz], [tx, ty, tz+r], [tx-r, ty, tz], [tx, ty, tz-r]
  ];
  const faces = [];
  for (let i=0; i<4; i++) {
    const ni = (i+1)%4;
    faces.push({ verts:[top, ring[i], ring[ni]], col: i%2===0 ? colA : colB, stroke:opts.stroke });
    faces.push({ verts:[bot, ring[ni], ring[i]], col: i%2===0 ? colB : colA, stroke:opts.stroke });
  }
  return faces;
}

// Vẽ lưới sàn 3D (Floor Grid)
function drawFloorGrid(ctx, w, h, rx, ry, fov, camDist, gridY, gridColor) {
  ctx.save();
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  const size = 1.9, steps = 6;
  for (let i = -steps; i <= steps; i++) {
    const t = (i / steps) * size;
    const p1 = projectPt(transformPt([-size, gridY, t], rx, ry, 0), w, h, fov, camDist);
    const p2 = projectPt(transformPt([ size, gridY, t], rx, ry, 0), w, h, fov, camDist);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

    const p3 = projectPt(transformPt([t, gridY, -size], rx, ry, 0), w, h, fov, camDist);
    const p4 = projectPt(transformPt([t, gridY,  size], rx, ry, 0), w, h, fov, camDist);
    ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.stroke();
  }
  ctx.restore();
}

// Render danh sách mặt 3D có sắp xếp chiều sâu (Painter's Z-buffer + Lambertian Shading)
function renderFaces(ctx, faces, w, h, rx, ry, rz, fov, camDist, wireframe) {
  const projected = faces.map(f => {
    const pts = f.verts.map(v => projectPt(transformPt(v, rx, ry, rz), w, h, fov, camDist));
    const avgZ = pts.reduce((acc, p) => acc + p.z, 0) / pts.length;
    const litCol = f.verts.length >= 3 ? shadeColor(f.col, f.verts[0], f.verts[1], f.verts[2], rx, ry, rz) : f.col;
    return { pts, avgZ, col: litCol, stroke: f.stroke, label: f.label };
  });
  projected.sort((a, b) => b.avgZ - a.avgZ);

  for (const pf of projected) {
    ctx.beginPath();
    ctx.moveTo(pf.pts[0].x, pf.pts[0].y);
    for (let i=1; i<pf.pts.length; i++) ctx.lineTo(pf.pts[i].x, pf.pts[i].y);
    ctx.closePath();
    if (!wireframe) {
      ctx.fillStyle = pf.col;
      ctx.fill();
    }
    ctx.strokeStyle = wireframe ? (pf.stroke || "#52d6a4") : (pf.stroke || "rgba(255,255,255,0.16)");
    ctx.lineWidth = wireframe ? 1.35 : 0.9;
    ctx.stroke();
  }
}

// Vẽ nhãn 3D neo theo toạ độ không gian (3D Anchored Floating Callout)
function draw3DBadge(ctx, pt3d, text, subText, w, h, rx, ry, fov, camDist, bg, fg, accent) {
  const p = projectPt(transformPt(pt3d, rx, ry, 0), w, h, fov, camDist);
  ctx.save();
  ctx.font = "700 11px 'Avenir Next', system-ui, sans-serif";
  const tw = ctx.measureText(text).width;
  const sw = subText ? ctx.measureText(subText).width * 0.85 : 0;
  const bw = Math.max(tw, sw) + 18;
  const bh = subText ? 34 : 22;
  const bx = Math.max(8, Math.min(w - bw - 8, p.x - bw * 0.5));
  const by = Math.max(26, Math.min(h - bh - 34, p.y - bh * 0.5));

  ctx.fillStyle = bg;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.fillText(text, bx + bw * 0.5, by + 14);
  if (subText) {
    ctx.font = "500 9.5px 'SF Mono', ui-monospace, monospace";
    ctx.fillStyle = accent;
    ctx.fillText(subText, bx + bw * 0.5, by + 27);
  }
  ctx.restore();
}

/* ============================================================================
   3. DỰNG 8 SÂN KHẤU 3D PROCEDURAL RIÊNG BIỆT CHO 8 KIỂU VIDEO
   ============================================================================ */
function drawSceneByType(vp, tSec) {
  const { canvas, ctx, typeId } = vp;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = canvas.clientWidth || 240;
  const ch = canvas.clientHeight || 400;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  const cam = CAM_MODES[STATE.camModeIdx];
  const rx = vp.userRx != null ? vp.userRx : cam.pitch + Math.sin(tSec * 0.7) * 0.06;
  const ry = (vp.userRy != null ? vp.userRy : tSec * 0.65 * cam.speed * STATE.speed) + vp.hoverYaw;
  const fov = cam.fov * (vp.zoom || 1);
  const camDist = 3.6;
  const wire = STATE.wireframe;
  const ex = STATE.explode; // 0..1

  let faces = [];

  if (typeId === "english-learning") {
    // Nền giấy kem ấm + Lưới 3D + Bảng giấy nhớ 3D + Vẹt Mint Voxel 3D + Sóng âm IPA
    ctx.fillStyle = "#fbf8f1";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.25, "rgba(82,214,164,0.28)");

    // Tấm bảng giấy nhớ 3D nghiêng trong không gian
    faces.push(...makeBoxFaces(0.95, 0.68, 0.07, "#fff3bf", "#efd585", "#ffe9a8", {
      tx: -0.18, ty: 0.28 + Math.sin(tSec*2)*0.05, tz: -0.15 - ex*0.3, lrz: -0.06, stroke:"#d4b85c"
    }));
    // Thẻ câu đúng màu Mint nổi phía trước
    faces.push(...makeBoxFaces(0.82, 0.28, 0.08, "#7ef0c4", "#2f9d77", "#52d6a4", {
      tx: 0.12, ty: -0.35 + Math.cos(tSec*2.2)*0.04, tz: 0.35 + ex*0.35, stroke:"#1f4a3d"
    }));
    // Vẹt Voxel 3D (Thân + Đầu + Mỏ vàng + Cánh vỗ)
    const wingY = Math.sin(tSec * 6) * 0.08;
    faces.push(...makeBoxFaces(0.28, 0.34, 0.26, "#6ef2be", "#288563", "#52d6a4", {
      tx: 0.68, ty: 0.15 + wingY, tz: 0.45, stroke:"#1f4a3d"
    }));
    faces.push(...makeBoxFaces(0.16, 0.1, 0.14, "#ffc21a", "#c98a00", "#ffae00", {
      tx: 0.88, ty: 0.22 + wingY, tz: 0.52, stroke:"#8a5a00"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);

    // Sóng âm IPA 3D nếu bật giọng đọc
    if (STATE.edu.voiceOn) {
      ctx.strokeStyle = "rgba(31,74,61,0.35)";
      ctx.lineWidth = 1.5;
      for (let r=1; r<=3; r++) {
        const rad = ((tSec * 28 + r * 18) % 54);
        const center = projectPt(transformPt([0.68, 0.15, 0.45], rx, ry, 0), cw, ch, fov, camDist);
        ctx.beginPath();
        ctx.arc(center.x, center.y, rad * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    draw3DBadge(ctx, [-0.15, 0.42, 0.2], `${STATE.edu.wrong} ✗`, `→ ${STATE.edu.right} ✓`, cw, ch, rx, ry, fov, camDist, "rgba(255,253,247,0.94)", "#a8321f", "#1f4a3d");
    draw3DBadge(ctx, [0.1, -1.55, 0.5], STATE.edu.ipa, "Giọng Ngọc Huyền · 3D", cw, ch, rx, ry, fov, camDist, "#1f4a3d", "#effaf5", "#52d6a4");

  } else if (typeId === "farm") {
    // Nền đất ấm + Bàn xoay gỗ 3D + Hũ mật ong lục giác 3D + Nắp đỏ + Lá xoay quanh
    const grad = ctx.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, "#dec7a1");
    grad.addColorStop(1, "#b59361");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.2, "rgba(75,59,40,0.22)");

    // Đế gỗ tròn xoay
    faces.push(...makePrismFaces(1.05, 1.12, 0.22, 10, "#9c7444", "#7d592e", "#694820", {
      ty: -0.95, stroke:"#4b3b28"
    }));
    // Thân hũ mật ong 3D (tách lớp theo STATE.explode)
    faces.push(...makePrismFaces(0.66, 0.62, 1.15, 8, "#f5c86c", "#e09f3e", "#b8731c", {
      ty: -0.15, stroke:"#f8f0dd"
    }));
    // Lõi mật ong vàng óng bên trong
    faces.push(...makePrismFaces(0.50, 0.48, 0.78, 6, "#ffda75", "#f2ae2e", "#d4880f", {
      ty: -0.18 + ex*0.25, stroke:"#ffe9a8"
    }));
    // Nắp hũ đỏ nâu (nhấc lên khi kéo Explode)
    faces.push(...makePrismFaces(0.70, 0.70, 0.24, 8, "#9e3522", "#7a2f1d", "#5c1f10", {
      ty: 0.58 + ex * 0.55, stroke:"#f3e7cf"
    }));

    // 3 chiếc lá xanh bay quanh hũ mật ong
    for (let i=0; i<3; i++) {
      const ang = tSec * 1.1 + i * (Math.PI * 2 / 3);
      faces.push(...makeBoxFaces(0.18, 0.04, 0.1, "#4e8046", "#35592f", "#3f6a38", {
        tx: Math.cos(ang)*1.05, ty: 0.1 + Math.sin(tSec*2+i)*0.15, tz: Math.sin(ang)*1.05,
        ry: -ang, stroke:"#d8bf99"
      }));
    }

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);
    draw3DBadge(ctx, [0, 0.95 + ex*0.3, 0], STATE.farm.price, STATE.farm.title, cw, ch, rx, ry, fov, camDist, "#35592f", "#f8f0dd", "#d8bf99");

  } else if (typeId === "tech") {
    // Nền xanh đen công nghệ + 4 tầng phần cứng Isometric Exploded View
    ctx.fillStyle = "#0a1419";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.28, "rgba(116,224,200,0.18)");

    const gap = 0.26 + ex * 0.42;
    // Tầng 1: Đế tản nhiệt hợp kim
    faces.push(...makeBoxFaces(0.95, 0.12, 0.95, "#19333d", "#102229", "#152c35", {
      ty: -gap*1.4, stroke:"#2c5766"
    }));
    // Tầng 2: Bo mạch PCB + Chip xử lý trung tâm
    faces.push(...makeBoxFaces(0.82, 0.08, 0.82, "#134e43", "#0b332b", "#176355", {
      ty: -gap*0.4, stroke:"#52d6a4"
    }));
    // Tầng 3: Lõi lượng tử bát diện phát sáng
    faces.push(...makeOctahedronFaces(0.36, "#74e0c8", "#299c84", {
      ty: gap*0.45, stroke:"#e6f3f2"
    }));
    // Tầng 4: Khung vòm ăng-ten 320 MHz
    faces.push(...makeBoxFaces(0.75, 0.06, 0.75, "#204452", "#142e38", "#74e0c8", {
      ty: gap*1.45, stroke:"#74e0c8"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);
    draw3DBadge(ctx, [0, gap*1.75, 0], STATE.tech.topic, STATE.tech.b1, cw, ch, rx, ry, fov, camDist, "rgba(16,32,39,0.92)", "#e6f3f2", "#74e0c8");

  } else if (typeId === "option-compare") {
    // Nền HUD đen + 3 cột tháp 3D (A, B, C) cao thấp theo điểm số thực tế
    ctx.fillStyle = "#090d10";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.15, "rgba(111,227,193,0.2)");

    const hA = Math.max(0.25, (STATE.compare.aScore / 100) * 1.05);
    const hB = Math.max(0.25, (STATE.compare.bScore / 100) * 1.05);
    const hC = Math.max(0.25, (STATE.compare.cScore / 100) * 1.05);

    faces.push(...makeBoxFaces(0.32, hA, 0.32, "#ff9494", "#a83838", "#ff7a7a", {
      tx: -0.82, ty: -1.15 + hA, stroke:"#ff7a7a"
    }));
    faces.push(...makeBoxFaces(0.36, hB, 0.36, "#9df5da", "#2a8569", "#6fe3c1", {
      tx: 0, ty: -1.15 + hB, stroke:"#e9f1f4"
    }));
    faces.push(...makeBoxFaces(0.32, hC, 0.32, "#ffd085", "#9e6714", "#ffb84d", {
      tx: 0.82, ty: -1.15 + hC, stroke:"#ffb84d"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);

    const winX = STATE.compare.winner === "A" ? -0.82 : STATE.compare.winner === "C" ? 0.82 : 0;
    const winName = STATE.compare.winner === "A" ? STATE.compare.aName : STATE.compare.winner === "C" ? STATE.compare.cName : STATE.compare.bName;
    draw3DBadge(ctx, [winX, 0.92, 0], `✔ CHỐT ${STATE.compare.winner}: ${winName}`, `${STATE.compare.bScore} điểm · Tối ưu`, cw, ch, rx, ry, fov, camDist, "#11181e", "#e9f1f4", "#6fe3c1");

  } else if (typeId === "explainer") {
    // 3 khối quy trình 3D nối với nhau + các hạt dữ liệu chạy dọc đường ống 3D
    ctx.fillStyle = "#f7f3ea";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.2, "rgba(74,109,168,0.2)");

    const nodes = [
      { pos: [-0.75, 0.65, -0.2], col: ["#6c8ec9","#3b598f","#4a6da8"] },
      { pos: [ 0.0,  0.0,   0.1], col: ["#6c8ec9","#3b598f","#4a6da8"] },
      { pos: [ 0.75,-0.65,  0.3], col: ["#52d6a4","#1f4a3d","#36b384"] }
    ];
    nodes.forEach((n, idx) => {
      const pulse = STATE.explainer.activeStep === idx ? 0.08 : 0;
      faces.push(...makeBoxFaces(0.36+pulse, 0.26+pulse, 0.36+pulse, n.col[0], n.col[1], n.col[2], {
        tx: n.pos[0], ty: n.pos[1], tz: n.pos[2], stroke:"#26262a"
      }));
    });

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);

    // Đường nối 3D & hạt chạy giữa các bước
    const pPts = nodes.map(n => projectPt(transformPt(n.pos, rx, ry, 0), cw, ch, fov, camDist));
    ctx.strokeStyle = "#4a6da8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pPts[0].x, pPts[0].y);
    ctx.lineTo(pPts[1].x, pPts[1].y);
    ctx.lineTo(pPts[2].x, pPts[2].y);
    ctx.stroke();

    const prog = (tSec * 0.9) % 2;
    const seg = prog < 1 ? 0 : 1;
    const localT = prog - seg;
    const fx = pPts[seg].x + (pPts[seg+1].x - pPts[seg].x) * localT;
    const fy = pPts[seg].y + (pPts[seg+1].y - pPts[seg].y) * localT;
    ctx.fillStyle = "#e5352b";
    ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI*2); ctx.fill();

    const curText = [STATE.explainer.s1, STATE.explainer.s2, STATE.explainer.s3][STATE.explainer.activeStep] || STATE.explainer.s3;
    draw3DBadge(ctx, [0, 1.0, 0], curText, "Quy trình 3 bước 3D", cw, ch, rx, ry, fov, camDist, "#26262a", "#fffdf8", "#4a6da8");

  } else if (typeId === "comic") {
    // 4 tấm khung truyện tranh xếp lớp Z-space Parallax + Khối nổ ngôi sao 3D
    ctx.fillStyle = "#f7f2e7";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.25, "rgba(20,17,14,0.18)");

    const zSep = 0.25 + ex * 0.45;
    const panels = [
      { tx:-0.48, ty: 0.45, tz:-zSep, col:"#fffdf8" },
      { tx: 0.48, ty: 0.45, tz: 0,    col:"#ffe9a8" },
      { tx:-0.48, ty:-0.35, tz: zSep*0.6, col:"#ffd6d2" },
      { tx: 0.48, ty:-0.35, tz: zSep*1.2, col:"#d8f6ea" }
    ];
    panels.forEach((p, idx) => {
      const boost = STATE.comic.activePanel === idx ? 0.08 : 0;
      faces.push(...makeBoxFaces(0.42+boost, 0.34+boost, 0.05, p.col, "#14110e", p.col, {
        tx: p.tx, ty: p.ty, tz: p.tz, stroke:"#14110e"
      }));
    });
    faces.push(...makeOctahedronFaces(0.32, "#e5352b", "#ffbe2e", {
      tx: 0, ty: 0.05, tz: zSep*1.5, stroke:"#14110e"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);
    draw3DBadge(ctx, [0, 0.05, zSep*1.7], STATE.comic.fx, STATE.comic.sub, cw, ch, rx, ry, fov, camDist, "#e5352b", "#fff", "#14110e");

  } else if (typeId === "product-promo") {
    // Studio bàn xoay tối sang trọng + Khối sản phẩm + Vòng ánh sáng + Giá 199K
    const bgCol = STATE.promo.mood === "gold" ? "#261c10" : STATE.promo.mood === "obsidian" ? "#0d1117" : "#1e1216";
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.18, "rgba(255,77,109,0.24)");

    // Đế bàn xoay Studio
    faces.push(...makePrismFaces(1.0, 1.08, 0.16, 12, "#382329", "#241519", "#170d10", {
      ty: -0.95, stroke:"#ff4d6d"
    }));
    // Sản phẩm chính (Túi/Chai flagship)
    faces.push(...makeBoxFaces(0.54, 0.72, 0.28, "#ff758f", "#a5152f", "#ff4d6d", {
      tx: -0.22, ty: -0.1, tz: 0.12, stroke:"#fff"
    }));
    // Sản phẩm phụ 2
    faces.push(...makePrismFaces(0.32, 0.36, 0.92, 8, "#fff5eb", "#d9b89c", "#b89272", {
      tx: 0.45, ty: -0.25 + ex*0.3, tz: -0.25, stroke:"#ff4d6d"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);
    draw3DBadge(ctx, [0, 0.88, 0.2], `${STATE.promo.skuName} · ${STATE.promo.price}`, "Bàn xoay 3D Studio", cw, ch, rx, ry, fov, camDist, "#ff4d6d", "#fff", "#ffd84d");

  } else if (typeId === "profile-intro") {
    // Khổ ngang 16:9: 3 khối kiến trúc cột mốc sự nghiệp (2012 - 2018 - 2026)
    ctx.fillStyle = "#101b2d";
    ctx.fillRect(0, 0, cw, ch);
    drawFloorGrid(ctx, cw, ch, rx, ry, fov, camDist, -1.1, "rgba(176,138,62,0.25)");

    faces.push(...makeBoxFaces(0.36, 0.45, 0.36, "#d9c398", "#8c6d32", "#b08a3e", {
      tx: -0.95, ty: -0.65, tz: -0.2, stroke:"#fffcf5"
    }));
    faces.push(...makeBoxFaces(0.38, 0.72, 0.38, "#e6d4b1", "#997736", "#c9a24d", {
      tx: 0, ty: -0.38, tz: 0.05, stroke:"#fffcf5"
    }));
    faces.push(...makeBoxFaces(0.42, 1.0, 0.42, "#fff3d6", "#b08a3e", "#e0b95b", {
      tx: 0.95, ty: -0.1, tz: 0.28, stroke:"#52d6a4"
    }));

    renderFaces(ctx, faces, cw, ch, rx, ry, 0, fov, camDist, wire);
    draw3DBadge(ctx, [0.2, 0.95, 0.2], STATE.profile.m3, `${STATE.profile.m1} → ${STATE.profile.m2}`, cw, ch, rx, ry, fov, camDist, "rgba(255,252,245,0.95)", "#101b2d", "#b08a3e");
  }

  // Thanh tiến trình thời gian thực dưới đáy khung
  const progress = ((tSec * 12) % 100) / 100;
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(0, ch - 3, cw, 3);
  ctx.fillStyle = "#52d6a4";
  ctx.fillRect(0, ch - 3, cw * progress, 3);

  ctx.restore();
}

// Vòng lặp 60fps toàn cục cho tất cả khung 3D đang hiển thị
let lastFpsTime = performance.now(), framesCount = 0;
function tickAll3D(now) {
  framesCount++;
  if (now - lastFpsTime >= 600) {
    const fps = Math.min(60, Math.round((framesCount * 1000) / (now - lastFpsTime)));
    const el = document.getElementById("fpsNum");
    if (el) el.textContent = String(fps);
    framesCount = 0;
    lastFpsTime = now;
  }
  const tSec = now * 0.001;
  activeViewports.forEach(vp => {
    if (vp.canvas.isConnected) drawSceneByType(vp, tSec);
  });
  requestAnimationFrame(tickAll3D);
}
requestAnimationFrame(tickAll3D);

// Gắn sự kiện kéo xoay 3D & nghiêng thẻ theo chuột cho mọi canvas.live3d
function bindLive3DCanvases(root) {
  activeViewports.clear();
  root.querySelectorAll("canvas.live3d").forEach(canvas => {
    const typeId = canvas.dataset.scene || "english-learning";
    const interactive = canvas.dataset.interactive === "1";
    const vp = {
      canvas,
      ctx: canvas.getContext("2d"),
      typeId,
      hoverYaw: 0,
      userRx: null,
      userRy: null,
      zoom: 1
    };
    activeViewports.add(vp);

    const shot = canvas.closest(".shot");
    const tile = canvas.closest(".tile");

    if (tile && !interactive) {
      // Màn 1: Di chuột lên thẻ -> nghiêng 3D (Perspective Card Tilt) + xoay nhẹ vật thể 3D bên trong
      tile.addEventListener("mousemove", e => {
        const rect = shot.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        shot.style.transform = `perspective(700px) rotateY(${nx * 8}deg) rotateX(${-ny * 8}deg) translateY(-4px)`;
        vp.hoverYaw = nx * 0.65;
      });
      tile.addEventListener("mouseleave", () => {
        shot.style.transform = "";
        vp.hoverYaw = 0;
      });
    }

    if (interactive) {
      // Màn 2: Kéo chuột xoay 360° tự do + lăn chuột zoom
      let dragging = false, sx = 0, sy = 0;
      canvas.addEventListener("pointerdown", e => {
        dragging = true;
        sx = e.clientX; sy = e.clientY;
        if (vp.userRx === null) vp.userRx = CAM_MODES[STATE.camModeIdx].pitch;
        if (vp.userRy === null) vp.userRy = 0.4;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", e => {
        if (!dragging) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        sx = e.clientX; sy = e.clientY;
        vp.userRy += dx * 0.012;
        vp.userRx = Math.max(-0.85, Math.min(1.05, vp.userRx + dy * 0.01));
        const tel = document.getElementById("stageTelemetry");
        if (tel) {
          const degY = Math.round(((vp.userRy * 180 / Math.PI) % 360 + 360) % 360);
          const degX = Math.round(vp.userRx * 180 / Math.PI);
          tel.textContent = `YAW ${degY}° · PITCH ${degX}° · ZOOM ${(1/vp.zoom).toFixed(1)}x`;
        }
      });
      canvas.addEventListener("pointerup", () => { dragging = false; });
      canvas.addEventListener("dblclick", () => {
        vp.userRx = null; vp.userRy = null; vp.zoom = 1;
        const tel = document.getElementById("stageTelemetry");
        if (tel) tel.textContent = "AUTO ORBIT 360°";
      });
      canvas.addEventListener("wheel", e => {
        e.preventDefault();
        vp.zoom = Math.max(0.65, Math.min(1.55, vp.zoom + e.deltaY * 0.001));
      }, { passive: false });
    }
  });
}

/* ============================================================================
   4. MÀN 1: LƯỚI 8 KIỂU VIDEO 3D LIVE TIME (RAIL / RING 360 / GRID 8)
   ============================================================================ */
function filteredTypes() {
  if (STATE.filter === "all") return TYPES;
  return TYPES.filter(t => t.cat === STATE.filter);
}

// Kit có GIF động sinh từ chính video mẫu (tools/kit-gifs/build.sh). `review` chưa có video mẫu nên ở lại ảnh tĩnh.
const KIT_GIF = new Set(["farm","tech","option-compare","explainer","comic","product-promo","big-canvas","life-problem","property","kinetic-type","footage-bum","saas-demo","app-teardown"]);

const FINE_POINTER = typeof window !== "undefined" && window.matchMedia
  && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Ảnh bìa kit: JPG hiện trước, GIF nằm ở data-gif.
   Desktop (có hover) chỉ đổi sang GIF khi rê chuột/focus; máy cảm ứng thì phát luôn. */
function kitMediaImg(t, styleExtra = "") {
  const still = `/thumbs/${t.id}.jpg`;
  const style = styleExtra ? ` style="${styleExtra}"` : "";
  const onerr = ` onerror="kitThumbFallback(this)"`;
  if (KIT_GIF.has(t.id)) {
    return `<img class="kit-media" src="${still}" data-still="${still}" data-gif="/thumbs/${t.id}.gif" alt="Video mẫu dạng ảnh động của kiểu ${esc(t.name)}" loading="lazy" decoding="async"${style}${onerr} />`;
  }
  return `<img class="kit-media" src="${still}" alt="Khung hình từ video mẫu ${esc(t.name)}" loading="lazy" decoding="async"${style}${onerr} />`;
}

function kitThumbFallback(img) {
  if (!img || img.dataset.kitFallbackDone) return;
  img.dataset.kitFallbackDone = "1";
  const parent = img.parentElement;
  const div = document.createElement("div");
  if (parent && parent.classList.contains("krow-media")) {
    div.className = "noimg";
    div.style.cssText = "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;font-size:11.5px;color:var(--muted)";
    div.textContent = "Chưa có video mẫu";
  } else {
    div.className = "noimg";
    const b = document.createElement("b");
    b.textContent = "Chưa có video mẫu";
    div.appendChild(b);
    div.appendChild(document.createTextNode("Bấm để xem hướng dẫn làm kiểu này"));
  }
  img.replaceWith(div);
}

function wireKitGifs(root) {
  const scope = root || document;
  scope.querySelectorAll("img[data-gif]").forEach(img => {
    if (img.dataset.wired) return;
    img.dataset.wired = "1";
    if (!FINE_POINTER) { img.src = img.dataset.gif; return; }
    const card = img.closest("[data-open]") || img;
    const play = () => { if (img.getAttribute("src") !== img.dataset.gif) img.src = img.dataset.gif; };
    const stop = () => { if (img.getAttribute("src") !== img.dataset.still) img.src = img.dataset.still; };
    card.addEventListener("mouseenter", play);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focus", play);
    card.addEventListener("blur", stop);
  });
}

function vcardMedia(t) {
  return kitMediaImg(t);
}

function renderCardTile(t, extraClass="") {
  const aspectTag = t.id === "profile-intro" ? "16:9" : t.id === "stickman-meme" ? "1:1" : "9:16";
  return `<button class="vcard ${extraClass}" data-open="${t.id}" aria-label="Xem hướng dẫn làm video kiểu ${t.name}">
    <div class="vcard-media">
      ${vcardMedia(t)}
      <div class="vcard-badges"><span>${t.tags[0]}</span><span>${aspectTag}</span></div>
    </div>
    <div class="vcard-body">
      <span class="vcard-name">${t.name}<span class="arr" aria-hidden="true">→</span></span>
      <p class="vcard-line"><b>Kết quả</b>${t.result}</p>
      <p class="vcard-line one"><b>Dành cho ai</b>${t.forWho}</p>
      <p class="vcard-line one"><b>Cần đưa gì</b>${t.okNoAsset ? "Không cần ảnh — chỉ cần 1 câu mô tả" : t.need}</p>
      <span class="vcard-cta">Tạo video ngay<span aria-hidden="true"> →</span></span>
    </div>
  </button>`;
}

/* Dòng trong chế độ Danh sách: tiêu đề hoa ở trên, ảnh minh hoạ trái, tóm tắt phải */
function renderListRow(t) {
  return `<article class="krow" data-open="${t.id}" data-route="${esc(t.ideas[0])}" aria-label="Dựng video kiểu ${t.name}">
    <h3 class="krow-title">${t.name}</h3>
    <div class="krow-body">
      <div class="krow-media">
        ${kitMediaImg(t, "width:100%;height:100%;object-fit:cover;display:block")}
        <div class="shot-hud"><span class="hud-tag">${t.tags[0]}</span></div>
      </div>
      <div class="krow-info">
        <p class="ki"><b>Kết quả</b><span>${t.result}</span></p>
        <p class="ki"><b>Dành cho ai</b><span>${t.forWho}</span></p>
        <p class="ki"><b>Cần đưa gì</b><span>${t.okNoAsset ? "Không cần ảnh — chỉ cần 1 câu mô tả" : t.need}</span></p>
        <p class="ki eg"><b>Ví dụ</b><span>${t.example}</span></p>
        <div class="krow-actions">
          <span class="badge">${t.okNoAsset ? "không cần ảnh" : t.tags[1]}</span>
          <span class="cta">Tạo video ngay →</span>
        </div>
      </div>
    </div>
  </article>`;
}

function renderSoonCard(c) {
  return `<div class="vsoon" aria-label="Kiểu sắp có: ${esc(c.name)}">
    <div class="vsoon-media">
      <span class="vsoon-ghost">SẮP CÓ #${c.n}</span>
      <span class="vsoon-badge">Sắp có</span>
    </div>
    <div class="vsoon-body">
      <span class="vsoon-name">${esc(c.name)}</span>
      <p class="vsoon-line">${esc(c.promise)}</p>
    </div>
  </div>`;
}

function renderSoonCta() {
  return `<div class="vsoon vsoon-cta" id="vsoonCta" role="button" tabindex="0" aria-label="Góp ý kiểu video mới">
    <span class="vsoon-cta-icon" aria-hidden="true">💡</span>
    <span class="vsoon-cta-txt">Kiểu video bạn cần chưa có? Gõ mô tả vào ô bên dưới — studio sẽ chọn kiểu gần nhất hoặc đưa vào lộ trình.</span>
  </div>`;
}

function viewStageContent(list) {
  if (STATE.stageMode === "list") {
    return `<div class="klist">${list.map(t => renderListRow(t)).join("")}</div>`;
  }
  const isFilterAll = STATE.filter === "all";
  const allItems = isFilterAll ? [...TYPES, ...COMING] : list;
  const PAGE = 5;
  const pages = Math.max(1, Math.ceil(allItems.length / PAGE));
  if (typeof STATE.gridPage !== "number" || STATE.gridPage < 0) STATE.gridPage = 0;
  if (STATE.gridPage >= pages) STATE.gridPage = pages - 1;

  const pageItems = allItems.slice(STATE.gridPage * PAGE, STATE.gridPage * PAGE + PAGE);
  const isLast = STATE.gridPage === pages - 1;
  const showCta = isFilterAll && isLast;

  const cardsHtml = pageItems.map(item => item.id ? renderCardTile(item) : renderSoonCard(item)).join("")
    + (showCta ? renderSoonCta() : "");

  const pagerHtml = pages > 1 ? `
    <div class="pager" aria-label="Lật trang kiểu video">
      <button data-pg="prev" aria-label="Trang kiểu video trước" ${STATE.gridPage === 0 ? "disabled" : ""}>‹</button>
      <span class="pager-cap">Trang ${STATE.gridPage + 1}/${pages}<span class="pager-extra"> · ${TYPES.length} kiểu đã có · ${COMING.length} kiểu sắp có</span></span>
      <button data-pg="next" aria-label="Trang kiểu video sau" ${isLast ? "disabled" : ""}>›</button>
    </div>` : "";

  return `<div class="grid8 pg-in">${cardsHtml}</div>${pagerHtml}`;
}

function viewHome() {
  const list = filteredTypes();
  const ideaChips = TYPES.map(t =>
    `<button data-say="${esc(t.ideas[0])}" title="${esc(t.name)}">“${esc(t.ideas[0])}”</button>`).join("");
  return `<div class="head-row">
      <div class="head-controls">
        <div class="mode-switch" role="tablist" aria-label="Cách bày kiểu video">
          <button data-mode="grid" class="${STATE.stageMode!=="list"?"on":""}">Lưới kiểu</button>
          <button data-mode="list" class="${STATE.stageMode==="list"?"on":""}">Danh sách</button>
        </div>
        <div class="filters" role="tablist" aria-label="Lọc theo mục đích">
          <button data-filter="all" class="${STATE.filter==="all"?"on":""}">Tất cả ${TYPES.length}</button>
          <button data-filter="sell" class="${STATE.filter==="sell"?"on":""}">Bán hàng</button>
          <button data-filter="edu" class="${STATE.filter==="edu"?"on":""}">Dạy &amp; giải thích</button>
          <button data-filter="story" class="${STATE.filter==="story"?"on":""}">Kể chuyện</button>
        </div>
      </div>
    </div>

    <div class="stage-box">
      ${viewStageContent(list)}
    </div>

    <div class="chat">
      <h1 class="ask">Bạn muốn làm video về việc gì? <em>— studio tự chọn kiểu.</em></h1>
      <p class="sub-ask"><b>${TYPES.length} kiểu video · ${TYPES.filter(t=>t.okNoAsset).length}/${TYPES.length} kiểu không cần ảnh · miễn phí 0đ · lưu trên máy bạn</b> — chỉ cần 1 câu mô tả.</p>
      <div class="chatbar">
        <span class="mic">🎙</span>
        <input id="say" placeholder="Con tôi nói I’m agree mỗi ngày" autocomplete="off" />
        <button id="go">Để studio chọn kiểu →</button>
      </div>
      <div class="suggests">
        <span class="lbl">Thử nhanh 1 câu:</span>
        ${ideaChips}
      </div>
      <p class="chat-hint">Chưa có gì cũng được — bấm một ý mẫu, sửa lại, rồi bấm nút. ${TYPES.filter(t=>t.okNoAsset).length}/${TYPES.length} kiểu không cần ảnh.</p>
      <div class="reply" id="reply"></div>
      <div class="foot">
        <span><b>${TYPES.length} kiểu video</b> dựng sẵn</span><span>·</span>
        <span><b>${TYPES.filter(t=>t.okNoAsset).length}/${TYPES.length} kiểu</b> không cần ảnh</span><span>·</span>
        <span><b>0đ</b>, không tốn API credit</span><span>·</span>
        <span>Lưu trên máy bạn, không cần tài khoản</span><span>·</span>
        <span>Chuẩn <b>60–90 giây</b> (Hook mồi 30%)</span><span>·</span>
        <a href="/index.html" style="color:var(--muted);text-decoration:none;border-bottom:1px dashed var(--line)">Studio đầy đủ</a>
      </div>
      <section class="donate" aria-label="Mời mình ly cà phê">
        <h2 class="donate-line">Mời mình ly cà phê</h2>
        <figure class="donate-qr">
          <img src="/media/donate-qr-only.jpg" width="426" height="428" loading="lazy" decoding="async"
               alt="Mã QR ZaloPay nhận tiền" />
        </figure>
      </section>
    </div>`;
}

/* ============================================================================
   5. MÀN 2: BỐ CỤC RIÊNG THEO KIỂU + ĐIỀU KHIỂN 3D TRỰC TIẾP
   ============================================================================ */
function controlsByType(t) {
  switch (t.layout) {
    case "notes":
      return `<div class="panel">
        <h3><span>Chọn lỗi con hay nói (đổi nhãn 3D tức thì)</span><span>4 mẫu có sẵn</span></h3>
        <div class="lay-notes">
          <div class="note ${STATE.edu.wrong==="I'm agree"?"sel":""}" data-wrong="I'm agree" data-right="I agree" data-ipa="/aɪ əˈɡriː/" style="--r:-1.5deg">
            <b>I'm agree</b> ✗<em>→ I agree ✓</em>
          </div>
          <div class="note ${STATE.edu.wrong==="informations"?"sel":""}" data-wrong="informations" data-right="information" data-ipa="/ˌɪnfəˈmeɪʃn/" style="--r:1.4deg">
            <b>informations</b> ✗<em>→ information ✓</em>
          </div>
          <div class="note ${STATE.edu.wrong==="I very like"?"sel":""}" data-wrong="I very like" data-right="I really like" data-ipa="/aɪ ˈrɪəli laɪk/" style="--r:-.8deg">
            <b>I very like</b> ✗<em>→ I really like ✓</em>
          </div>
          <div class="note ${STATE.edu.wrong==="people is"?"sel":""}" data-wrong="people is" data-right="people are" data-ipa="/ˈpiːpl ɑːr/" style="--r:1.8deg">
            <b>people is</b> ✗<em>→ people are ✓</em>
          </div>
        </div>
        <div class="row-btns" style="margin-top:12px">
          <button class="btn ${STATE.edu.voiceOn?"mint":""}" id="toggleEduVoice">🔊 Giọng Ngọc Huyền + Sóng âm 3D: ${STATE.edu.voiceOn?"BẬT":"TẮT"}</button>
        </div>
      </div>`;

    case "photos":
      return `<div class="panel">
        <h3><span>Nhãn hũ 3D &amp; ảnh nguyên liệu</span><span>3–5 ảnh là đủ</span></h3>
        <div class="lay-photos">
          <div class="photo sel">Hũ mật ong 3D</div>
          <div class="photo">Lát chanh đào</div>
          <div class="photo add">+ Thêm ảnh thật</div>
        </div>
        <div class="field">
          <label>Tên món hàng (hiện trực tiếp trên hũ 3D)</label>
          <input id="farmTitleIn" value="${STATE.farm.title}" />
        </div>
        <div class="field">
          <label>Giá bán nổi trong không gian 3D</label>
          <input id="farmPriceIn" value="${STATE.farm.price}" />
        </div>
      </div>`;

    case "cols":
      return `<div class="panel">
        <h3><span>3 tháp dữ liệu 3D (kéo thanh điểm để đổi chiều cao tháp)</span><span>So sánh trực quan</span></h3>
        <div class="lay-cols">
          <div class="col a ${STATE.compare.winner==="A"?"win":""}" data-win="A">
            <span class="k"><span>A</span><b>${STATE.compare.aScore}đ</b></span>
            <input type="text" id="cmpAName" value="${STATE.compare.aName}" />
            <input type="range" id="cmpAScore" min="20" max="100" value="${STATE.compare.aScore}" />
          </div>
          <div class="col b ${STATE.compare.winner==="B"?"win":""}" data-win="B">
            <span class="k"><span>B</span><b>${STATE.compare.bScore}đ</b></span>
            <input type="text" id="cmpBName" value="${STATE.compare.bName}" />
            <input type="range" id="cmpBScore" min="20" max="100" value="${STATE.compare.bScore}" />
          </div>
          <div class="col c ${STATE.compare.winner==="C"?"win":""}" data-win="C">
            <span class="k"><span>C</span><b>${STATE.compare.cScore}đ</b></span>
            <input type="text" id="cmpCName" value="${STATE.compare.cName}" />
            <input type="range" id="cmpCScore" min="20" max="100" value="${STATE.compare.cScore}" />
          </div>
        </div>
        <p class="hint" style="margin-top:8px">Bấm vào cột A / B / C để chốt phương án thắng cuộc trên sân khấu 3D.</p>
      </div>`;

    case "board":
      return `<div class="panel">
        <h3><span>Bóc tách kỹ thuật 3D (Isometric Exploded View)</span><span>Chuẩn Tech Brief</span></h3>
        <div class="field">
          <label>Chủ đề chính trên HUD 3D</label>
          <input id="techTopicIn" value="${STATE.tech.topic}" />
        </div>
        <div class="field">
          <label>Luận điểm nổi bật</label>
          <div class="bullets">
            <input id="techB1In" value="${STATE.tech.b1}" />
            <input id="techB2In" value="${STATE.tech.b2}" />
            <input id="techB3In" value="${STATE.tech.b3}" />
          </div>
        </div>
      </div>`;

    case "panels":
      return `<div class="panel">
        <h3><span>4 khung truyện Parallax 3D + Nhãn nổ</span><span>Chiều sâu Z-Space</span></h3>
        <div class="lay-panels">
          <div class="panelbox ${STATE.comic.activePanel===0?"sel":""}" data-panel="0"><b>Khung 1 · Hook</b><span>Khách hỏi gấp lúc nửa đêm</span></div>
          <div class="panelbox ${STATE.comic.activePanel===1?"sel":""}" data-panel="1"><b>Khung 2 · Cao trào</b><span>Bật 3D Studio trong 10 giây</span></div>
          <div class="panelbox ${STATE.comic.activePanel===2?"sel":""}" data-panel="2"><b>Khung 3 · Giải pháp</b><span>12 mẫu dựng tự động</span></div>
          <div class="panelbox ${STATE.comic.activePanel===3?"sel":""}" data-panel="3"><b>Khung 4 · Kết</b><span>Xuất MP4 1080×1920 tức thì</span></div>
        </div>
        <div class="row-btns" style="margin-top:10px">
          <button class="btn ${STATE.comic.fx==="BÙM!"?"on":""}" data-fx="BÙM!">💥 BÙM!</button>
          <button class="btn ${STATE.comic.fx==="RA MẮT!"?"on":""}" data-fx="RA MẮT!">🚀 RA MẮT!</button>
          <button class="btn ${STATE.comic.fx==="MỚI TOANH!"?"on":""}" data-fx="MỚI TOANH!">⚡ MỚI TOANH!</button>
        </div>
      </div>`;

    case "steps":
      return `<div class="panel">
        <h3><span>3 khối quy trình 3D (bấm bước nào sáng khối đó)</span><span>Luồng hạt tự động</span></h3>
        <div class="lay-steps">
          <div class="step ${STATE.explainer.activeStep===0?"sel":""}" data-step="0">
            <span class="num">1</span><input id="expS1" value="${STATE.explainer.s1}" />
          </div>
          <div class="step ${STATE.explainer.activeStep===1?"sel":""}" data-step="1">
            <span class="num">2</span><input id="expS2" value="${STATE.explainer.s2}" />
          </div>
          <div class="step ${STATE.explainer.activeStep===2?"sel":""}" data-step="2">
            <span class="num">3</span><input id="expS3" value="${STATE.explainer.s3}" />
          </div>
        </div>
      </div>`;

    case "strip":
      return `<div class="panel">
        <h3><span>Bàn xoay sản phẩm 3D &amp; Ánh sáng Studio</span><span>1–6 sản phẩm</span></h3>
        <div class="lay-strip">
          <div class="prod ${STATE.promo.mood==="rose"?"sel":""}" data-mood="rose" data-sku="Túi Da Ruby">Túi Da Ruby</div>
          <div class="prod ${STATE.promo.mood==="gold"?"sel":""}" data-mood="gold" data-sku="Túi Kem Amber">Túi Kem Amber</div>
          <div class="prod ${STATE.promo.mood==="obsidian"?"sel":""}" data-mood="obsidian" data-sku="Túi Đen Carbon">Túi Đen Carbon</div>
        </div>
        <div class="price">
          <label class="hint">Giá nổi 3D:</label>
          <input id="promoPriceIn" value="${STATE.promo.price}" />
        </div>
      </div>`;

    case "wide":
      return `<div class="panel">
        <h3><span>Cột mốc hồ sơ 3D (Khổ ngang 16:9)</span><span>3 tượng đài cột mốc</span></h3>
        <div class="lay-wide">
          <div class="portrait">Chân dung / Logo</div>
          <div class="marks">
            <input id="profM1" value="${STATE.profile.m1}" />
            <input id="profM2" value="${STATE.profile.m2}" />
            <input id="profM3" value="${STATE.profile.m3}" />
          </div>
        </div>
      </div>`;

    case "lp-steps":
      return `<div class="panel">
        <h3><span>6 nhịp kịch bản vấn đề đời sống</span><span>Hook mồi &amp; bản đồ đêm</span></h3>
        <div class="lay-steps">
          <div class="step sel"><span class="num">1</span><input id="lpStepHook" value="${STATE.lifeProblem.hook}" /></div>
          <div class="step"><span class="num">2</span><input id="lpStepTease" value="${STATE.lifeProblem.tease}" /></div>
          <div class="step"><span class="num">3</span><input id="lpStepRiddle" value="${STATE.lifeProblem.riddle}" /></div>
          <div class="step"><span class="num">4</span><input id="lpStepMap" value="${STATE.lifeProblem.map}" /></div>
          <div class="step"><span class="num">5</span><input id="lpStepPunch" value="${STATE.lifeProblem.punch}" /></div>
          <div class="step"><span class="num">6</span><input id="lpStepTakeaway" value="${STATE.lifeProblem.takeaway}" /></div>
        </div>
      </div>`;

    case "map-photos":
      return `<div class="panel">
        <h3><span>Ảnh dự án &amp; tuyến neon OSRM</span><span>2–4 ảnh + toạ độ</span></h3>
        <div class="lay-photos">
          <div class="photo sel">Ảnh 1 (Mặt tiền)</div>
          <div class="photo">Ảnh 2 (Nội thất)</div>
          <div class="photo">Ảnh 3 (Tiện ích)</div>
        </div>
        <div class="field">
          <label>Điểm đến (Ga metro, trường học, chợ)</label>
          <input id="propDestination" value="${STATE.property.destination}" />
        </div>
        <div class="field">
          <label>Số phút (OSRM thực tế)</label>
          <input id="propMinutes" value="${STATE.property.minutes}" />
        </div>
      </div>`;

    case "review-cols":
      return `<div class="panel">
        <h3><span>4 số liệu quy mô &amp; mức giá tham khảo</span><span>Review chuẩn báo chí</span></h3>
        <div class="lay-cols" style="grid-template-columns:repeat(2,1fr)">
          <div class="col">
            <span class="k"><span>Quy mô</span></span>
            <input type="text" id="revScale" value="${STATE.review.scale}" />
          </div>
          <div class="col">
            <span class="k"><span>Số căn</span></span>
            <input type="text" id="revUnits" value="${STATE.review.units}" />
          </div>
          <div class="col">
            <span class="k"><span>Mật độ</span></span>
            <input type="text" id="revDensity" value="${STATE.review.density}" />
          </div>
          <div class="col">
            <span class="k"><span>Bàn giao</span></span>
            <input type="text" id="revHandover" value="${STATE.review.handover}" />
          </div>
        </div>
        <div class="field">
          <label>Giá/m² (tham khảo theo tháng)</label>
          <input id="revPriceM2" value="${STATE.review.priceM2}" />
        </div>
        <div class="field">
          <label>Giá thuê/tháng (ước tính tỷ suất)</label>
          <input id="revRentPrice" value="${STATE.review.rentPrice}" />
        </div>
      </div>`;

    case "kt-steps":
      return `<div class="panel">
        <h3><span>Nhịp chữ động Kinetic Typography</span><span>1 hook + 1 quote + 2 số</span></h3>
        <div class="lay-steps">
          <div class="step sel"><span class="num">1</span><input id="ktHook" placeholder="Hook (≤5 từ)" value="${STATE.kineticType.hook}" /></div>
          <div class="step"><span class="num">2</span><input id="ktQuote" placeholder="Quote / Insight (8–14 từ)" value="${STATE.kineticType.quote}" /></div>
          <div class="step"><span class="num">3</span><input id="ktStat1" placeholder="Số liệu 1" value="${STATE.kineticType.stat1}" /></div>
          <div class="step"><span class="num">4</span><input id="ktStat2" placeholder="Số liệu 2" value="${STATE.kineticType.stat2}" /></div>
        </div>
      </div>`;

    case "saas-capture":
      return `<div class="panel">
        <h3><span>Chụp màn hình SaaS &amp; Phong cách</span><span>3 trang thật Retina 2x</span></h3>
        <div class="lay-steps">
          <div class="step sel"><span class="num">1</span><input id="saasPage1" placeholder="URL trang 1 (Dashboard)" value="${STATE.saasDemo.page1}" /></div>
          <div class="step"><span class="num">2</span><input id="saasPage2" placeholder="URL trang 2 (Tính năng chính)" value="${STATE.saasDemo.page2}" /></div>
          <div class="step"><span class="num">3</span><input id="saasPage3" placeholder="URL trang 3 (Cài đặt/Báo cáo)" value="${STATE.saasDemo.page3}" /></div>
        </div>
        <div class="field">
          <label>Phong cách giao diện</label>
          <select id="saasStyle" class="field">
            <option value="ink-press" ${STATE.saasDemo.style==="ink-press"?"selected":""}>Ink press — giấy ngà ấm, mực than</option>
            <option value="studio-dark" ${STATE.saasDemo.style==="studio-dark"?"selected":""}>Studio dark — than huyền bí, viền neon</option>
            <option value="signal-light" ${STATE.saasDemo.style==="signal-light"?"selected":""}>Signal light — nền sáng thanh lịch, cam SoKinL</option>
          </select>
        </div>
      </div>`;

    case "teardown-pack":
      return `<div class="panel">
        <h3><span>Bung máy phần cứng 3D &amp; Thông số</span><span>1 ảnh packshot + 3–5 lớp</span></h3>
        <div class="field">
          <label>Tên thiết bị (Packshot chính diện)</label>
          <input id="tdDevice" placeholder="Tên thiết bị" value="${STATE.appTeardown.device}" />
        </div>
        <div class="lay-cols" style="grid-template-columns:repeat(3,1fr)">
          <div class="col">
            <span class="k"><span>Thông số 1</span></span>
            <input type="text" id="tdSpec1" placeholder="VD: Driver 40mm" value="${STATE.appTeardown.spec1}" />
          </div>
          <div class="col">
            <span class="k"><span>Thông số 2</span></span>
            <input type="text" id="tdSpec2" placeholder="VD: Khử ồn -42dB" value="${STATE.appTeardown.spec2}" />
          </div>
          <div class="col">
            <span class="k"><span>Thông số 3</span></span>
            <input type="text" id="tdSpec3" placeholder="VD: Pin 30h" value="${STATE.appTeardown.spec3}" />
          </div>
        </div>
        <div class="field">
          <label>Số lớp linh kiện bóc tách (3–5 lớp)</label>
          <input id="tdLayers" type="number" min="3" max="5" value="${STATE.appTeardown.layers}" />
        </div>
      </div>`;

    case "fb-footage":
      return `<div class="panel">
        <h3><span>Footage tự quay &amp; Thẻ bum thông tin</span><span>Karaoke + bum không che mặt</span></h3>
        <div class="field">
          <label>Đường dẫn clip tự quay dọc 1080×1920</label>
          <input id="fbClip" placeholder="Tên clip hoặc đường dẫn" value="${STATE.footageBum.clip}" />
        </div>
        <div class="field">
          <label>Câu hook 0–3s mở đầu</label>
          <input id="fbHook" placeholder="Câu hook giật sự chú ý 0–3s" value="${STATE.footageBum.hook}" />
        </div>
        <div class="field">
          <label>Phong cách look</label>
          <select id="fbLook" class="field">
            <option value="bang-kem" ${STATE.footageBum.look==="bang-kem"?"selected":""}>Bảng kem — nền kem ấm, chữ navy, thẻ bo tròn</option>
            <option value="studio-toi" ${STATE.footageBum.look==="studio-toi"?"selected":""}>Studio tối — nền tối sâu, viền sáng neon</option>
            <option value="bao-giay" ${STATE.footageBum.look==="bao-giay"?"selected":""}>Báo giấy — phong cách báo chí, font serif</option>
            <option value="avatar" ${STATE.footageBum.look==="avatar"?"selected":""}>Avatar — thẻ thông tin kèm avatar tròn thương hiệu</option>
          </select>
        </div>
      </div>`;
  }
  return "";
}

let KIT_STYLES_CACHE = null;
async function fillStyleOptions(sel, kitId) {
  if (!sel) return;
  try {
    if (!KIT_STYLES_CACHE) {
      const r = await fetch("/api/kits");
      const list = await r.json();
      KIT_STYLES_CACHE = new Map((Array.isArray(list) ? list : []).map(k => [k.id, k.styles || []]));
    }
    const styles = KIT_STYLES_CACHE.get(kitId) || [];
    if (!styles.length) return;
    sel.innerHTML = `<option value="">Phong cách: tự động theo món + giá</option>` +
      styles.map(x => `<option value="${esc(x.id)}">${esc(x.name)}${x.hint ? " — " + esc(x.hint) : ""}</option>`).join("");
  } catch (e) {
    /* offline: giữ nguyên option tĩnh */
  }
}

function initDraft(kitId) {
  if (!kitId) return;
  const slot = document.getElementById("wsDraftSlot");
  const wsInp = document.getElementById("wsPrompt");
  const wsName = document.getElementById("wsName");
  const wsPrice = document.getElementById("wsPrice");
  const wsUnit = document.getElementById("wsUnit");
  const wsChannel = document.getElementById("wsChannel");
  const wsStyle = document.getElementById("wsStyle");
  const wsFileInput = document.getElementById("wsFileInput");

  let draft = null;
  try {
    const raw = localStorage.getItem("sokinlDraft:" + kitId);
    if (raw) draft = JSON.parse(raw);
  } catch {}

  const SEVEN_DAYS = 7 * 86400 * 1000;
  const isFresh = draft && draft.at && (Date.now() - draft.at < SEVEN_DAYS);

  if (isFresh && wsInp) {
    const isEmpty = !wsInp.value || wsInp.value.trim() === "";
    if (isEmpty && (draft.prompt || draft.product || draft.style)) {
      if (draft.prompt) wsInp.value = draft.prompt;
      if (draft.product) {
        if (wsName && draft.product.name) wsName.value = draft.product.name;
        if (wsPrice && draft.product.price) wsPrice.value = draft.product.price;
        if (wsUnit && draft.product.per) wsUnit.value = draft.product.per;
        if (wsChannel && draft.product.channel) wsChannel.value = draft.product.channel;
        const disc = wsName?.closest("details");
        if (disc) disc.open = true;
      }
      if (draft.style && wsStyle) wsStyle.value = draft.style;

      if (slot) {
        const d = new Date(draft.at);
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        slot.innerHTML = `<div id="wsDraftNotice" class="ap-draft-notice" style="display:flex;align-items:center;justify-content:space-between;background:var(--surface2);border:1px solid var(--line);border-radius:var(--r,8px);padding:6px 12px;margin-bottom:12px;font-size:12px;color:var(--ink2)">
          <span>Khôi phục bản nháp lúc ${hh}:${mm}</span>
          <button type="button" id="wsDraftClear" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:12px;text-decoration:underline;padding:0">Xoá</button>
        </div>`;
        const clr = document.getElementById("wsDraftClear");
        if (clr) {
          clr.addEventListener("click", () => {
            try { localStorage.removeItem("sokinlDraft:" + kitId); } catch {}
            if (wsInp) wsInp.value = "";
            if (wsName) wsName.value = "";
            if (wsPrice) wsPrice.value = "";
            if (wsUnit) wsUnit.value = "";
            if (wsChannel) wsChannel.value = "";
            if (wsStyle) wsStyle.value = "";
            slot.innerHTML = "";
          });
        }
      }
    }
  }

  let draftSaveTimer = null;
  const saveDraft = () => {
    if (draftSaveTimer) clearTimeout(draftSaveTimer);
    draftSaveTimer = setTimeout(() => {
      const promptVal = (wsInp?.value || "").trim();
      const p = intakeProduct();
      const st = intakeStyle();
      if (promptVal || p || st) {
        const payload = { prompt: promptVal, product: p, style: st, at: Date.now() };
        try { localStorage.setItem("sokinlDraft:" + kitId, JSON.stringify(payload)); } catch {}
      }
    }, 800);
  };

  [wsInp, wsName, wsPrice, wsUnit, wsChannel].forEach(el => {
    if (el) el.addEventListener("input", saveDraft);
  });
  if (wsStyle) wsStyle.addEventListener("change", saveDraft);
  if (wsFileInput) wsFileInput.addEventListener("change", saveDraft);
}

function viewTypeWorkspace(t) {
  const aspectTag = t.id === "profile-intro" ? "16:9" : t.id === "stickman-meme" ? "1:1" : "9:16";
  const wide = aspectTag === "16:9";
  const g = GUIDE[t.id] || GUIDE.farm;
  const prep = g.prep.map(x => `<li>${x}</li>`).join("");
  const steps = g.steps.map(x => `<li><div><b>${x.t}</b><span>${x.d}</span></div></li>`).join("");
  const ideas = t.ideas.map(x => `<button type="button" class="gd-idea" data-idea="${esc(x)}">“${esc(x)}”</button>`).join("");
  const CAT = { sell: "Bán hàng &amp; sản phẩm", edu: "Kiến thức &amp; hướng dẫn", story: "Kể chuyện &amp; hồ sơ" };
  const cat = CAT[t.cat] || "Kit dựng sẵn";
  const hasPhoto = true;
  const ratio = aspectTag;
  const orient = aspectTag === "16:9" ? "ngang" : aspectTag === "1:1" ? "vuông" : "dọc";
  const size = aspectTag === "16:9" ? "1920×1080" : aspectTag === "1:1" ? "1080×1080" : "1080×1920";
  const secs = esc(t.tags[0] || "");
  const needAssetHint = (t.id === "farm" || t.id === "farm-market" || t.id === "product-promo" || t.id === "option-compare");
  const warn = wide ? " warn" : "";
  return `<div class="ap" data-kit="${esc(t.id)}">
    <div class="ap-bar">
      <button class="back ap-back" data-back type="button" aria-label="Chọn kiểu video khác">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        Chọn kiểu khác
      </button>
      <span class="ap-bar-sep" aria-hidden="true"></span>
      <span class="ap-bar-name">${t.name}</span>
      <span class="ap-bar-spacer"></span>
      <a class="ap-bar-link" href="/advanced.html">Xưởng nâng cao</a>
    </div>

    <section class="ap-hero">
      <div class="ap-hero-copy">
        <p class="ap-eyebrow ap-rise ap-rise-1"><i></i>${cat}</p>
        <h1 class="ap-title ap-rise ap-rise-1">${t.name}</h1>
        <p class="ap-lede ap-rise ap-rise-2">${t.result}</p>
        <p class="ap-forwho ap-rise ap-rise-2"><span>Dành cho</span>${esc(t.forWho)}</p>
        <ul class="ap-chips ap-rise ap-rise-3">
          <li>${ratio} ${orient}</li>
          <li>${secs}</li>
          <li>${t.okNoAsset ? "không cần ảnh" : esc(t.tags[1] || "cần ảnh")}</li>
        </ul>
        <div class="ap-rise ap-rise-4">
          <a class="ap-btn ap-btn-primary ap-btn-lg ap-hero-actions-cta" href="#ap-composer" data-scroll-composer>Bắt đầu tạo <span class="ap-arrow">→</span></a>
          <p class="ap-hero-note">Không cần tài khoản · ảnh và clip chỉ nằm trên máy bạn</p>
        </div>
      </div>
      <div class="ap-hero-visual">
        <div class="ap-visual-stack">
        <figure class="ap-shot${wide ? " wide" : ""}${hasPhoto ? "" : " noimg"}">
          ${hasPhoto ? `<img src="${KIT_GIF.has(t.id) ? `/thumbs/${t.id}.gif` : `/thumbs/${t.id}.jpg`}" alt="${KIT_GIF.has(t.id) ? "Video mẫu dạng ảnh động" : "Khung hình mẫu"} của kiểu ${esc(t.name)}" loading="lazy" decoding="async" onerror="this.remove();this.closest('.ap-shot').classList.add('noimg')" />` : ""}
          <span class="ap-shot-tag">Video mẫu</span>
        </figure>
        <div class="ap-float"><i>✦</i><div><b>Dựng tự động</b><span>1–3 phút</span></div><em class="ap-float-meta">${size}</em></div>
        </div>
      </div>
    </section>

    <section class="ap-guide">
      <article class="ap-card ap-rise ap-rise-2">
        <div class="ap-card-head"><h2>Chuẩn bị</h2><span class="ap-hint">khoảng 2 phút</span></div>
        <ul class="gd-prep">${prep}</ul>
        <p class="ap-tip"><b>Mẹo</b>${g.tip}</p>
      </article>
      <article class="ap-card ap-rise ap-rise-3">
        <div class="ap-card-head"><h2>Cách làm</h2><span class="ap-hint">4 bước</span></div>
        <ol class="gd-steps">${steps}</ol>
      </article>
    </section>

    <section class="ap-card ap-composer" id="ap-composer">
      <header class="ap-comp-head">
        <div>
          <h2>Tạo video</h2>
          <p>Một câu mô tả là đủ — máy tự chia cảnh, chọn giọng đọc và nhịp cắt.</p>
        </div>
        <span class="ap-ready"><i></i><span class="ap-ready-text">Sẵn sàng</span></span>
      </header>

      <div class="ap-block">
        <div class="ap-label-row"><span class="ap-label">Bắt đầu từ một câu</span><span class="ap-hint">bấm để điền</span></div>
        <div class="gd-ideas">${ideas}</div>
      </div>

      <div id="wsDraftSlot"></div>
      <div class="ap-block">
        <div class="ap-label-row"><label class="ap-label" for="wsPrompt">Mô tả video</label><span class="ap-hint">tiếng Việt, càng cụ thể càng tốt</span></div>
        <div class="ap-field">
          <span class="ap-field-icon" aria-hidden="true">✦</span>
          <input id="wsPrompt" value="" placeholder="${esc(t.ideas[0])}" autocomplete="off" aria-label="Mô tả video" />
          <kbd class="ap-kbd">⏎</kbd>
        </div>
      </div>

      <div class="ap-block">
        <div class="ap-label-row"><span class="ap-label">Ảnh / clip</span><span class="ap-hint">không bắt buộc · tối đa 6 · ≤ 25 MB</span></div>
        <div class="gd-attach ap-drop" id="gdAttach">
          <label class="ap-drop-inner" for="wsFileInput">
            <span class="ap-drop-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/></svg></span>
            <b>Kéo ảnh hoặc clip vào đây</b>
            <span>hoặc <u>chọn từ máy</u> · JPG, PNG, HEIC, MP4, MOV</span>
            <input type="file" id="wsFileInput" multiple accept="image/*,video/*" class="gd-file-input" />
          </label>
          <p class="gd-attach-hint" id="wsFileHint"${needAssetHint ? "" : ' style="display:none"'}>${needAssetHint ? "Kiểu này nên có 1–3 ảnh sản phẩm/nguồn" : ""}</p>
          <div class="gd-file-list" id="wsFileList"></div>
        </div>
      </div>

      <details class="ap-disclosure">
        <summary><span class="ap-label">Tuỳ chọn bán hàng</span><span class="ap-hint">tên món · giá · kênh nhận đơn</span><span class="ap-chev" aria-hidden="true"></span></summary>
        <div class="ap-disc-body">
          <div class="gd-intake" id="wsIntake">
            <p class="ap-intake-note">Bỏ trống vẫn dựng được. Điền giá và kênh nhận đơn thì hai thông tin này thành cảnh chốt đơn.</p>
            <input id="wsName" placeholder="Tên món — VD: Khô mực Đức Lợi" autocomplete="off" aria-label="Tên món" />
            <input id="wsPrice" placeholder="Giá — VD: 960.000" inputmode="decimal" autocomplete="off" aria-label="Giá bán" />
            <input id="wsUnit" placeholder="Đơn vị — VD: kg" autocomplete="off" aria-label="Đơn vị" />
            <input id="wsChannel" placeholder="Kênh nhận đơn — VD: Zalo 0933 522 175" autocomplete="off" aria-label="Kênh nhận đơn" />
            <select id="wsStyle" aria-label="Phong cách">
              <option value="">Phong cách: tự động theo món + giá</option>
              <option value="gift">Quà biếu — serif + gold (đặc sản, giá cao)</option>
              <option value="kraft">Chợ quê kraft (nhà vườn, giá bình dân)</option>
              <option value="fresh">Tươi sạch sticker (văn phòng, tiện)</option>
            </select>
          </div>
        </div>
      </details>

      <div class="ap-cta-row">
        <button id="wsBuild" class="ap-btn ap-btn-primary ap-btn-lg" type="button">Dựng video</button>
        <span class="ap-cta-note">Thường 1–3 phút · nhận MP4, poster và phụ đề</span>
      </div>
      <p class="gd-start${warn}">${g.start}</p>
      <div class="reply" id="wsReply"></div>
    </section>

    <section class="kfb" id="kfb" data-kit="${esc(t.id)}" aria-labelledby="kfbTitle">
      <div class="kfb-head">
        <h3 id="kfbTitle">Góp ý kiểu này</h3>
        <span class="kfb-count" id="kfbCount">đang tải…</span>
      </div>
      <ul class="kfb-list" id="kfbList" aria-live="polite"></ul>
      <form class="kfb-form" id="kfbForm">
        <span class="kfb-label" aria-hidden="true">Góp ý của bạn</span>
        <label class="kfb-sr" for="kfbText">Góp ý của bạn về kiểu video này</label>
        <textarea id="kfbText" rows="3" maxlength="1200" required minlength="3"
          placeholder="Kiểu này chỗ nào chưa ổn, hoặc bạn cần thêm gì?"></textarea>
        <div class="kfb-row">
          <button type="submit" class="ap-btn ap-btn-primary">Gửi góp ý</button>
        </div>
        <p class="kfb-msg" id="kfbMsg" role="status"></p>
      </form>
    </section>

    <footer class="ap-foot">
      <span>Ảnh và clip chỉ nằm trên máy bạn — không dùng để huấn luyện mô hình.</span>
      <a href="/advanced.html">Vào xưởng dựng trực tiếp →</a>
    </footer>
  </div>`;
}

/* ============================================================================
   6. DẢI RAIL & VÒNG XOAY 360° (CAROUSEL & RING CONTROLLERS)
   ============================================================================ */
let railCtl = null;
let askTimer = null;
let draftTimer = null, draftSeq = false, draftSeqId = null;

function mountRail() {
  if (railCtl) { railCtl.stop(); railCtl = null; }
  const rail = view.querySelector(".rail");
  if (!rail) return;
  const track = rail.querySelector(".rail-track");
  const dotsBox = rail.querySelector(".rail-dots");
  const items = track.children;
  if (!items.length) return;
  const AUTO_MS = 4200;
  let page = 0, timer = null, paused = false;
  const per = () => window.matchMedia("(max-width:960px)").matches ? 2 : 4;
  const pages = () => Math.max(1, Math.ceil(items.length / per()));
  const gapPx = () => parseFloat(getComputedStyle(track).gap) || 16;

  function go(p) {
    page = ((p % pages()) + pages()) % pages();
    const first = items[0];
    if (first) {
      const step = per() * (first.getBoundingClientRect().width + gapPx());
      track.style.transform = `translate3d(${-page * step}px,0,0)`;
    }
    dotsBox.querySelectorAll("button").forEach((d, i) => d.classList.toggle("on", i === page));
  }
  function drawDots() {
    dotsBox.innerHTML = Array.from({ length: pages() }, (_, i) =>
      `<button data-dot="${i}" class="${i === page ? "on" : ""}" aria-label="Nhóm ${i + 1}"></button>`
    ).join("");
    dotsBox.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { go(+b.dataset.dot); start(); }));
  }
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // audit 2026-11-01: tay cảm ứng không có "hover" -> không tự chạy vòng xoay khi đang đọc
    if (matchMedia("(hover: none)").matches) return;
    timer = setInterval(() => { if (!paused && !document.hidden) go(page + 1); }, AUTO_MS);
  };
  rail.querySelector("[data-rail-prev]").addEventListener("click", () => { go(page - 1); start(); });
  rail.querySelector("[data-rail-next]").addEventListener("click", () => { go(page + 1); start(); });
  rail.addEventListener("mouseenter", () => { paused = true; });
  rail.addEventListener("mouseleave", () => { paused = false; });
  rail.addEventListener("focusin", () => { paused = true; });
  rail.addEventListener("focusout", () => { paused = false; });
  // audit 2026-11-01: máy cảm ứng không có mouseenter -> chạm là dừng autoplay
  rail.addEventListener("pointerdown", () => { paused = true; }, { passive: true });
  const onVis = () => { document.hidden ? stop() : start(); };
  document.addEventListener("visibilitychange", onVis);
  let sx = null;
  const viewport = rail.querySelector(".rail-view");
  viewport.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) { go(page + (dx < 0 ? 1 : -1)); start(); }
  }, { passive: true });
  const onResize = () => { drawDots(); go(Math.min(page, pages() - 1)); };
  window.addEventListener("resize", onResize);
  drawDots(); go(0); start();
  railCtl = { stop() {
    stop();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("resize", onResize);
  } };
}

/* Placeholder tự đổi ví dụ trong ô “Dựng video …” */
const SAMPLE_ASK = [
  "Dựng video giới thiệu chôm chôm Long Khánh 45k/kg",
  "Dựng video giới thiệu Don Quảng Ngãi",
  "Dựng video bán mật ong rừng 250k/hũ",
  "Dựng video so sánh CapCut và Premiere cho người mới",
  "Dựng video giải thích Wi-Fi 7 khác Wi-Fi 6",
  "Dựng video sửa lỗi con nói I’m agree"
];
function mountAskCycle() {
  if (askTimer) { clearInterval(askTimer); askTimer = null; }
  const input = document.getElementById("say");
  if (!input) return;
  let i = 0, ch = 0, hold = false, holdUntil = 0;
  input.placeholder = "";
  askTimer = setInterval(() => {
    if (document.activeElement === input || input.value || document.hidden) return;
    if (hold) {
      if (performance.now() < holdUntil) return;
      hold = false; i = (i + 1) % SAMPLE_ASK.length; ch = 0;
      input.placeholder = "";
      return;
    }
    const full = SAMPLE_ASK[i];
    ch++;
    input.placeholder = full.slice(0, ch);
    if (ch >= full.length) { hold = true; holdUntil = performance.now() + 1700; }
  }, 45);
}

/* ============================================================================
   7. ĐIỀU HƯỚNG & RÀNG BUỘC DỮ LIỆU THỜI GIAN THỰC (TWO-WAY LIVE BINDING)
   ============================================================================ */
const view = document.getElementById("view");
let currentId = null;
let pendingFiles = [];
let pendingItems = [];

/* ---------------------------------------------------------------- góp ý kit */
async function mountKitFeedback(root) {
  if (!root) return;
  const kit = root.dataset.kit;
  const list = root.querySelector("#kfbList");
  const count = root.querySelector("#kfbCount");
  const form = root.querySelector("#kfbForm");
  const text = root.querySelector("#kfbText");
  const msg = root.querySelector("#kfbMsg");

  const paint = (items) => {
    count.textContent = items.length ? `${items.length} góp ý` : "chưa có góp ý";
    list.innerHTML = items.length
      ? items.map((it) => `<li class="kfb-item"><p class="kfb-text">${esc(it.text)}</p></li>`).join("")
      : `<li class="kfb-empty">Chưa ai góp ý kiểu này. Bạn là người đầu tiên.</li>`;
  };

  try {
    const r = await fetch(`/api/kit-feedback?kit=${encodeURIComponent(kit)}`);
    const d = await r.json();
    paint(Array.isArray(d.items) ? d.items : []);
  } catch {
    count.textContent = "không tải được";
    list.innerHTML = `<li class="kfb-empty">Không tải được góp ý. Kiểm tra kết nối rồi thử lại.</li>`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = text.value.trim();
    if (value.length < 3) { msg.textContent = "Góp ý cần ít nhất 3 ký tự."; return; }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; msg.textContent = "Đang gửi…";
    try {
      const r = await fetch("/api/kit-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kit, text: value }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "gửi không được");
      msg.textContent = "Đã gửi. Cảm ơn bạn.";
      text.value = "";
      const cur = await (await fetch(`/api/kit-feedback?kit=${encodeURIComponent(kit)}`)).json();
      paint(Array.isArray(cur.items) ? cur.items : []);
    } catch (err) {
      msg.textContent = err.message || "Gửi không được, thử lại giúp mình.";
    } finally {
      btn.disabled = false;
    }
  });
}

function render(id) {
  if (id === "farm-market") id = "farm";
  if (pendingItems && pendingItems.length) {
    pendingItems.forEach(it => {
      if (it.previewUrl) {
        try { URL.revokeObjectURL(it.previewUrl); } catch {}
      }
    });
    pendingItems = [];
    pendingFiles = [];
  }
  if (askTimer) { clearInterval(askTimer); askTimer = null; }
  if (draftTimer && !(draftSeq && id === draftSeqId)) {
    clearInterval(draftTimer); draftTimer = null; draftSeq = false; draftSeqId = null;
  }
  currentId = byId[id] ? id : null;
  if (currentId) {
    document.body.dataset.type = currentId;
    view.innerHTML = viewTypeWorkspace(byId[currentId]);
    // Phong cách theo đúng kit đang mở (farm có kraft/gift/fresh, tech có night-teal/grid-whiteboard…).
    // Lấy từ /api/kits để không phải chép tay danh sách; lỗi mạng thì giữ option tĩnh trong HTML.
    fillStyleOptions(view.querySelector("#wsStyle"), currentId).then(() => {
      initDraft(currentId);
    });
  } else {
    document.body.dataset.type = "english-learning";
    view.innerHTML = viewHome();
    wireKitGifs(view);
  }

  // Mở kiểu video
  mountKitFeedback(document.querySelector(".kfb"));
  view.querySelectorAll("[data-open]").forEach(el => {
    el.addEventListener("click", () => {
      // Bấm kiểu -> mở trang hướng dẫn làm video của đúng kiểu đó, rồi mới dựng
      render(el.dataset.open);
    });
  });
  const back = view.querySelector("[data-back]");
  if (back) back.addEventListener("click", () => render(null));
  const scroller = document.getElementById("main");
  if (scroller) scroller.scrollTop = 0;

  // Chuyển chế độ sân khấu (Dải 3D / Danh sách)
  view.querySelectorAll("[data-mode]").forEach(b => {
    b.addEventListener("click", () => {
      STATE.stageMode = b.dataset.mode;
      STATE.gridPage = 0;
      render(null);
    });
  });

  // Bộ lọc mục đích
  view.querySelectorAll("[data-filter]").forEach(b => {
    b.addEventListener("click", () => {
      STATE.filter = b.dataset.filter;
      STATE.gridPage = 0;
      render(null);
    });
  });

  // Lật trang kiểu video
  view.querySelectorAll("[data-pg]").forEach(b => {
    b.addEventListener("click", () => {
      const isPrev = b.dataset.pg === "prev";
      STATE.gridPage += isPrev ? -1 : 1;
      render(null);
    });
  });

  // Bấm thẻ CTA -> focus vào ô nhập ý tưởng
  view.querySelectorAll(".vsoon-cta").forEach(el => {
    const focusSay = () => {
      const s = document.getElementById("say");
      if (s) {
        s.focus();
        s.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    el.addEventListener("click", focusSay);
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        focusSay();
      }
    });
  });

  // Chat & gợi ý
  const go = document.getElementById("go");
  if (go) go.addEventListener("click", sayVideo);
  const sayIn = document.getElementById("say");
  if (sayIn) sayIn.addEventListener("keydown", e => { if (e.key === "Enter") sayVideo(); });
  view.querySelectorAll("[data-say]").forEach(el => {
    el.addEventListener("click", () => {
      document.getElementById("say").value = el.dataset.say;
      sayVideo();
    });
  });

  // Sự kiện trong Workspace (Màn 2)
  if (currentId) bindWorkspaceControls(currentId);

  mountRail();
  mountAskCycle();
  bindLive3DCanvases(view);
}

function bindWorkspaceControls(id) {
  // Khối đính kèm ảnh/clip
  const fileInp = document.getElementById("wsFileInput");
  const fileList = document.getElementById("wsFileList");
  const fileHint = document.getElementById("wsFileHint");
  const attachBlock = document.getElementById("gdAttach");

  function syncFiles() {
    pendingFiles = pendingItems
      .filter(it => it.data)
      .map(it => ({ name: it.name, data: it.data }));
  }

  function updateHint() {
    if (!fileHint) return;
    const needAsset = (id === "farm" || id === "farm-market" || id === "product-promo" || id === "option-compare");
    if (needAsset) {
      if (pendingItems.length === 0) {
        fileHint.textContent = "Kiểu này nên có 1–3 ảnh sản phẩm/nguồn";
        fileHint.style.display = "block";
      } else {
        fileHint.style.display = "none";
      }
    } else {
      fileHint.style.display = "none";
    }
  }

  function showFileAlert(msg) {
    let alertBox = document.getElementById("wsFileAlert");
    if (!alertBox && attachBlock) {
      alertBox = document.createElement("div");
      alertBox.id = "wsFileAlert";
      alertBox.className = "gd-file-alert";
      attachBlock.appendChild(alertBox);
    }
    if (alertBox) {
      alertBox.textContent = msg;
      alertBox.style.display = "block";
      setTimeout(() => { if (alertBox) alertBox.style.display = "none"; }, 4000);
    }
  }

  function renderFiles() {
    if (!fileList) return;
    fileList.innerHTML = pendingItems.map((it, idx) => {
      const isImg = !!it.previewUrl;
      const thumb = isImg
        ? `<img src="${it.previewUrl}" class="gd-file-thumb" alt="${esc(it.name)}" />`
        : `<span class="gd-file-icon">🎬</span>`;
      const sz = it.size > 1048576
        ? (it.size / 1048576).toFixed(1) + " MB"
        : Math.max(1, Math.round(it.size / 1024)) + " KB";
      return `<div class="gd-file-item" data-idx="${idx}">
        ${thumb}
        <div class="gd-file-info">
          <span class="gd-file-name" title="${esc(it.name)}">${esc(it.name)}</span>
          <span class="gd-file-size">${sz}</span>
        </div>
        <button type="button" class="gd-file-del" data-del="${idx}" title="Xoá file" aria-label="Xoá file ${esc(it.name)}">❌</button>
      </div>`;
    }).join("");

    fileList.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const idx = +btn.dataset.del;
        if (pendingItems[idx]) {
          if (pendingItems[idx].previewUrl) {
            try { URL.revokeObjectURL(pendingItems[idx].previewUrl); } catch {}
          }
          pendingItems.splice(idx, 1);
          syncFiles();
          renderFiles();
          updateHint();
        }
      });
    });
    updateHint();
  }

  if (fileInp) {
    fileInp.addEventListener("click", e => e.stopPropagation());
    fileInp.addEventListener("change", () => {
      const files = Array.from(fileInp.files || []);
      let hasOverSize = false;
      let hasOverCount = false;

      for (const f of files) {
        if (pendingItems.length >= 6) {
          hasOverCount = true;
          break;
        }
        if (f.size > 25 * 1024 * 1024) {
          hasOverSize = true;
          continue; // Bỏ file vượt quá 25 MB
        }
        const isImg = f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(f.name);
        const previewUrl = isImg ? URL.createObjectURL(f) : "";
        const item = {
          file: f,
          name: f.name,
          size: f.size,
          type: f.type,
          previewUrl,
          data: ""
        };
        pendingItems.push(item);

        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || "");
          item.data = res.includes(",") ? res.split(",")[1] : res;
          syncFiles();
        };
        reader.readAsDataURL(f);
      }

      if (hasOverSize) {
        showFileAlert("File lớn hơn 25 MB đã bị bỏ qua.");
      }
      if (hasOverCount) {
        showFileAlert("Tối đa 6 ảnh/clip.");
      }

      syncFiles();
      renderFiles();
    });
  }

  // Camera preset buttons
  view.querySelectorAll("[data-cam]").forEach(b => {
    b.addEventListener("click", () => {
      STATE.camModeIdx = +b.dataset.cam;
      render(id);
    });
  });

  const wsWire = document.getElementById("wsWireBtn");
  if (wsWire) wsWire.addEventListener("click", () => toggleWireframe());

  // Dựng thật từ trang con: 1 câu mô tả -> POST /api/quickstart kèm kit
  const wsBuild = document.getElementById("wsBuild");
  if (wsBuild) {
    const runBuild = async () => {
      const inp = document.getElementById("wsPrompt");
      const v = ((inp && inp.value) || "").trim() || (byId[id] && byId[id].ideas && byId[id].ideas[0]) || byId[id]?.name || "";
      const box = document.getElementById("wsReply");
      if (!box) return;
      const oldTxt = wsBuild.textContent;
      wsBuild.disabled = true;
      wsBuild.textContent = "Đang dựng…";
      box.className = "reply show";
      box.innerHTML = `<div class="bld"><div class="bld-head">⏳ Đang tạo dự án…</div></div>`;
      const t0 = Date.now();
      try {
        if (pendingItems && pendingItems.length) {
          await Promise.all(pendingItems.map(it => {
            if (it.data) return Promise.resolve();
            return new Promise(res => {
              const r = new FileReader();
              r.onload = () => {
                const s = String(r.result || "");
                it.data = s.includes(",") ? s.split(",")[1] : s;
                res();
              };
              r.onerror = res;
              r.readAsDataURL(it.file);
            });
          }));
          syncFiles();
        }
        const qs = await fetch("/api/quickstart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: v, kit: id, files: pendingFiles, product: intakeProduct(), style: intakeStyle() })
        });
        const data = await qs.json().catch(() => ({}));
        if (!qs.ok || !data.ok) {
          box.innerHTML = `<div class="bld"><div class="bld-head">✕ Không tạo được dự án</div><div class="bld-fail">${esc(data.message || data.error || ("máy dựng trả lỗi " + qs.status))}</div></div>`;
          return;
        }
        try { localStorage.removeItem("sokinlDraft:" + id); } catch {}
        const draftSlot = document.getElementById("wsDraftSlot");
        if (draftSlot) draftSlot.innerHTML = "";
        const pj = data.project || {};
        box.innerHTML = `<div class="bld">
          <div class="bld-head" id="bldHead">⏳ Đang dựng video — thường 1–3 phút, anh giữ trang này mở</div>
          <ol class="bld-steps" id="bldSteps"></ol>
        </div>`;
        const ab = await fetch(`/api/projects/${encodeURIComponent(pj.id)}/auto-build`, { method: "POST" });
        const abd = await ab.json().catch(() => ({}));
        if (!ab.ok || !abd.job) {
          box.querySelector("#bldHead").innerHTML = `✕ Không bắt đầu dựng được: ${esc(abd.error || ("lỗi " + ab.status))}`;
          return;
        }
        let activeJobId = abd.job.id;
        let t0 = Date.now();
        // [GEMINI-V5 — làm thay DSH]: Lưu trạng thái job vào localStorage để tải lại trang / tắt màn hình điện thoại vẫn tự nối lại
        try {
          localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId: pj.id, jobId: activeJobId, kit: id, t0, steps: abd.steps || [] }));
        } catch {}
        const list = box.querySelector("#bldSteps");
        list.innerHTML = (abd.steps || []).map(st =>
          `<li data-step="${esc(st.id)}"><span class="dot">·</span><span>${esc(st.label)}</span></li>`).join("");
        const draw = (job) => {
          (job.steps || []).forEach(st => {
            const li = list.querySelector(`[data-step="${st.id}"]`);
            if (!li) return;
            li.className = st.state || "";
            const d = li.querySelector(".dot");
            if (d) d.textContent = st.state === "done" ? "✓" : st.state === "running" ? "…" : st.state === "error" ? "✕" : "·";
          });
        };
        const poll = async () => {
          try {
            const r = await fetch(`/api/jobs/${activeJobId}`);
            const jd = await r.json();
            const job = jd.job || {};
            draw(job);
            const secs = Math.round((Date.now() - t0) / 1000);
            const head = box.querySelector("#bldHead");
            if (job.queue && typeof job.queue.position === "number") {
              const etaMin = Math.ceil((job.queue.etaSec || 0) / 60) || 1;
              if (head) head.textContent = `⏳ Đang xếp hàng #${job.queue.position + 1} · khoảng ${etaMin} phút`;
            } else {
              if (head) head.textContent = `⏳ Đang dựng video — ${secs}s · ${(job.currentStep && job.currentStep.label) || "chuẩn bị"}`;
            }
            if (job.state === "done") {
              try {
                localStorage.setItem("sokinlLastDoneProject:" + id, JSON.stringify({ projectId: pj.id, secs, at: Date.now() }));
                localStorage.removeItem("sokinlActiveJob");
              } catch {}
              await finishBuild(pj.id, box, secs);
              return;
            }
            if (job.state === "interrupted") {
              if (head) head.innerHTML = "Phiên dựng bị ngắt (máy chủ khởi động lại)";
              renderInterruptedCard(box, job, pj.id, (newJob) => {
                activeJobId = newJob.id;
                t0 = Date.now();
                if (head) head.textContent = "⏳ Đang dựng video — chuẩn bị";
                if (newJob.steps) {
                  list.innerHTML = (newJob.steps || []).map(st =>
                    `<li data-step="${esc(st.id)}"><span class="dot">·</span><span>${esc(st.label)}</span></li>`).join("");
                  draw(newJob);
                }
                setTimeout(poll, 1500);
              });
              return;
            }
            if (job.state === "failed" || job.state === "canceled") {
              if (head) head.innerHTML = `✕ Dựng chưa xong sau ${secs}s`;
              renderErrorCard(box, job, pj.id, (newJob) => {
                activeJobId = newJob.id;
                t0 = Date.now();
                if (head) head.textContent = "⏳ Đang dựng video — chuẩn bị";
                if (newJob.steps) {
                  list.innerHTML = (newJob.steps || []).map(st =>
                    `<li data-step="${esc(st.id)}"><span class="dot">·</span><span>${esc(st.label)}</span></li>`).join("");
                  draw(newJob);
                }
                setTimeout(poll, 1500);
              });
              return;
            }
            setTimeout(poll, 2500);
          } catch (e) {
            const head = box.querySelector("#bldHead");
            if (head) head.textContent = "⚠ mất kết nối tới studio — thử tải lại trang, dự án vẫn đang chạy";
          }
        };
        setTimeout(poll, 2000);
      } catch (err) {
        box.innerHTML = `<div class="bld"><div class="bld-fail">Không gọi được studio: ${esc(err.message)}</div></div>`;
      } finally {
        wsBuild.disabled = false;
        wsBuild.textContent = oldTxt;
      }
    };
    wsBuild.addEventListener("click", runBuild);
    const wsIn = document.getElementById("wsPrompt");
    if (wsIn) wsIn.addEventListener("keydown", e => { if (e.key === "Enter") runBuild(); });
  }

  function renderInterruptedCard(box, job, projectId, onResume) {
    const existing = box.querySelector(".bld-fail");
    if (existing) existing.remove();
    const card = document.createElement("div");
    card.className = "bld-fail";
    card.innerHTML = `
      <div style="font-weight:600;margin-bottom:6px">Phiên dựng bị ngắt (máy chủ khởi động lại)</div>
      <div style="margin-bottom:10px;font-size:12.5px;opacity:0.9">Tiến trình đã được lưu lại trong nhật ký. Bạn có thể bấm “Chạy tiếp” để hoàn thành các bước còn lại mà không cần dựng lại từ đầu.</div>
      <div class="bld-actions">
        <button type="button" class="btn primary" id="btnResumeInterrupted">Chạy tiếp</button>
        <a class="btn" href="/advanced.html?project=${encodeURIComponent(projectId)}">Mở bản chuyên sâu</a>
        <a class="btn" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">Tải bản cứu hộ</a>
      </div>
    `;
    box.appendChild(card);
    const btn = card.querySelector("#btnResumeInterrupted");
    if (btn) {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Đang chạy tiếp…";
        try {
          const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/run`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "resume", jobId: job.id })
          });
          const d = await res.json().catch(() => ({}));
          if (res.ok && d.job) {
            card.remove();
            if (onResume) onResume(d.job);
          } else {
            alert("Không chạy tiếp được: " + (d.error || ("lỗi " + res.status)));
            btn.disabled = false;
            btn.textContent = "Chạy tiếp";
          }
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          btn.disabled = false;
          btn.textContent = "Chạy tiếp";
        }
      });
    }
  }

  function renderErrorCard(box, job, projectId, onResume) {
    const existing = box.querySelector(".bld-fail");
    if (existing) existing.remove();
    const card = document.createElement("div");
    card.className = "bld-fail";

    const explain = job.explain || {};
    const title = explain.title || "Dựng chưa xong";
    const detail = explain.detail || (job.error || "Có lỗi xảy ra trong quá trình dựng.").slice(0, 220);
    const actions = (Array.isArray(explain.actions) && explain.actions.length)
      ? explain.actions
      : ["retry_step", "resume_job", "open_advanced", "rescue_zip"];

    const guideMap = {
      wait_queue: "Hệ thống đang xếp hàng, xin vui lòng chờ hoặc thử lại sau ít phút.",
      free_disk: "Ổ đĩa máy chủ đang đầy, vui lòng giải phóng dung lượng trước khi dựng tiếp."
    };

    const guideHtml = actions
      .filter(a => guideMap[a])
      .map(a => `<div style="margin-top:6px;font-size:12px;color:var(--muted)">${esc(guideMap[a])}</div>`)
      .join("");

    let buttonActions = actions.filter(a => !guideMap[a]).slice(0, 3);
    if (!buttonActions.length) buttonActions = ["open_advanced", "rescue_zip"];

    const actionDefs = {
      retry_step: { id: "retry_step", label: "Thử lại bước lỗi", isLink: false },
      resume_job: { id: "resume_job", label: "Chạy tiếp", isLink: false },
      open_advanced: { id: "open_advanced", label: "Mở bản chuyên sâu", isLink: true, href: `/advanced.html?project=${encodeURIComponent(projectId)}` },
      rescue_zip: { id: "rescue_zip", label: "Tải bản cứu hộ", isLink: true, href: `/api/projects/${encodeURIComponent(projectId)}/rescue.zip` },
      export_capcut: { id: "export_capcut", label: "Xuất bản CapCut", isLink: false },
      reduce_duration: { id: "reduce_duration", label: "Mở bản chuyên sâu", isLink: true, href: `/advanced.html?project=${encodeURIComponent(projectId)}` }
    };

    const btnsHtml = buttonActions.map((actKey, idx) => {
      const def = actionDefs[actKey] || { id: actKey, label: "Chi tiết", isLink: true, href: `/advanced.html?project=${encodeURIComponent(projectId)}` };
      const btnCls = idx === 0 ? "btn primary" : "btn";
      if (def.isLink) {
        return `<a class="${btnCls}" href="${def.href}">${esc(def.label)}</a>`;
      }
      return `<button type="button" class="${btnCls}" data-error-act="${esc(def.id)}">${esc(def.label)}</button>`;
    }).join("");

    card.innerHTML = `
      <div style="font-weight:600;margin-bottom:4px">${esc(title)}</div>
      <div style="font-size:12.5px;margin-bottom:6px">${esc(detail)}</div>
      ${guideHtml}
      <div class="bld-actions" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px">
        ${btnsHtml}
      </div>
    `;
    box.appendChild(card);

    const retryBtn = card.querySelector('[data-error-act="retry_step"]');
    if (retryBtn) {
      retryBtn.addEventListener("click", async () => {
        retryBtn.disabled = true;
        retryBtn.textContent = "Đang thử lại…";
        const failedStep = (job.steps || []).find(s => s.state === "error" || s.state === "failed")?.id || job.step || "pipeline";
        try {
          const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/run`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: failedStep })
          });
          const d = await res.json().catch(() => ({}));
          if (res.ok && d.job) {
            card.remove();
            if (onResume) onResume(d.job);
          } else {
            alert("Không thử lại được: " + (d.error || ("lỗi " + res.status)));
            retryBtn.disabled = false;
            retryBtn.textContent = "Thử lại bước lỗi";
          }
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          retryBtn.disabled = false;
          retryBtn.textContent = "Thử lại bước lỗi";
        }
      });
    }

    const resumeBtn = card.querySelector('[data-error-act="resume_job"]');
    if (resumeBtn) {
      resumeBtn.addEventListener("click", async () => {
        resumeBtn.disabled = true;
        resumeBtn.textContent = "Đang chạy tiếp…";
        try {
          const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/run`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "resume", jobId: job.id })
          });
          const d = await res.json().catch(() => ({}));
          if (res.ok && d.job) {
            card.remove();
            if (onResume) onResume(d.job);
          } else {
            alert("Không chạy tiếp được: " + (d.error || ("lỗi " + res.status)));
            resumeBtn.disabled = false;
            resumeBtn.textContent = "Chạy tiếp";
          }
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          resumeBtn.disabled = false;
          resumeBtn.textContent = "Chạy tiếp";
        }
      });
    }

    const capcutBtn = card.querySelector('[data-error-act="export_capcut"]');
    if (capcutBtn) {
      capcutBtn.addEventListener("click", async () => {
        capcutBtn.disabled = true;
        capcutBtn.textContent = "Đang xuất CapCut…";
        try {
          const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/export-capcut`, { method: "POST" });
          const d = await res.json().catch(() => ({}));
          if (res.ok && d.zipPath) {
            location.href = `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(d.zipPath)}&download=1`;
            capcutBtn.disabled = false;
            capcutBtn.textContent = "Xuất bản CapCut";
          } else {
            alert("Lỗi xuất CapCut: " + (d.error || ("lỗi " + res.status)));
            capcutBtn.disabled = false;
            capcutBtn.textContent = "Xuất bản CapCut";
          }
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          capcutBtn.disabled = false;
          capcutBtn.textContent = "Xuất bản CapCut";
        }
      });
    }
  }

  // [GEMINI-V5 — làm thay DSH]: Tự động khôi phục job đang chạy hoặc trình sửa Version gần nhất khi người dùng tải lại trang
  (async function restoreSessionIfNeeded() {
    const box = document.getElementById("wsReply");
    if (!box) return;
    try {
      const rawActive = localStorage.getItem("sokinlActiveJob");
      if (rawActive) {
        const saved = JSON.parse(rawActive);
        if (saved && saved.kit === id && saved.projectId && saved.jobId) {
          const r = await fetch(`/api/jobs/${encodeURIComponent(saved.jobId)}`);
          if (r.ok) {
            const jd = await r.json();
            const job = jd.job || {};
            box.className = "reply show";
            if (job.state === "done") {
              localStorage.removeItem("sokinlActiveJob");
              await finishBuild(saved.projectId, box, Math.max(1, Math.round((Date.now() - (saved.t0 || Date.now())) / 1000)));
              return;
            }
          }
        }
      }
      const rawDone = localStorage.getItem("sokinlLastDoneProject:" + id);
      if (rawDone) {
        const doneObj = JSON.parse(rawDone);
        if (doneObj && doneObj.projectId && Date.now() - (doneObj.at || 0) < 6 * 3600 * 1000) {
          box.className = "reply show";
          await finishBuild(doneObj.projectId, box, doneObj.secs || 20);
          return;
        }
      }
      // Fallback: tự động nạp dự án gần nhất đã có video của chính kit này ngay khi mở trang kit
      const pRes = await fetch("/api/projects");
      if (pRes.ok) {
        const pData = await pRes.json().catch(() => ({}));
        const list = Array.isArray(pData.projects) ? pData.projects : (Array.isArray(pData) ? pData : []);
        const match = list.find((p) => p && p.kit === id && (p.videoPath || p.hasVideo));
        if (match && match.id) {
          box.className = "reply show";
          await finishBuild(match.id, box, 25);
        }
      }
    } catch {}
  })();

  // [GEMINI-V5 — làm thay DSH]: Nhúng trình duyệt & sửa theo từng Version kiểu FrameJam (v1 -> v2 -> v3 + Hook A/B/C + Ghim trên khung hình + Sửa cảnh trực tiếp)
  async function finishBuild(projectId, box, secs) {
    let detail = {};
    let verData = { versions: [], hookVariants: [], scenes: [], comments: [] };
    try {
      const [dRes, vRes] = await Promise.all([
        fetch(`/api/projects/${encodeURIComponent(projectId)}`),
        fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`),
      ]);
      detail = await dRes.json().catch(() => ({}));
      verData = await vRes.json().catch(() => ({ versions: [], hookVariants: [], scenes: [], comments: [] }));
    } catch {}

    const hasVideo = !!detail.videoPath || (Array.isArray(verData.versions) && verData.versions.length > 0);
    const hasDataOrOut = (detail.dataFiles && detail.dataFiles.length > 0) || (detail.outFiles && detail.outFiles.length > 0);
    const dl = (p) => `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}&download=1`;
    const streamFile = (p) => `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}`;

    const versions = Array.isArray(verData.versions) && verData.versions.length
      ? verData.versions
      : (detail.videoPath ? [{ number: 1, label: "v1", note: "Bản dựng v1 (Gốc)", videoPath: detail.videoPath }] : []);
    const latestVer = versions[versions.length - 1] || { number: 1, label: "v1", note: "Bản dựng v1", videoPath: detail.videoPath || "out/master-9x16.mp4" };
    const nextVerNum = (latestVer.number || versions.length || 1) + 1;
    const hookVariants = Array.isArray(verData.hookVariants) ? verData.hookVariants : [];
    const scenes = Array.isArray(verData.scenes) ? verData.scenes : [];

    const verPillsHtml = versions.map((v, i) => {
      const isAct = i === versions.length - 1 ? " active" : "";
      return `<button type="button" class="fj-ver-pill${isAct}" data-ver-src="${esc(streamFile(v.videoPath))}" data-ver-dl="${esc(dl(v.videoPath))}" data-ver-note="${esc(v.note || v.label)}" data-ver-num="${v.number}">${esc(v.label || ("v" + v.number))}</button>`;
    }).join("");

    const hookPillsHtml = hookVariants.map((hv) => {
      return `<button type="button" class="fj-ver-pill hook" data-ver-src="${esc(streamFile(hv.videoPath))}" data-ver-dl="${esc(dl(hv.videoPath))}" data-ver-note="${esc(hv.key + ": " + hv.text)}">${esc(hv.key)}</button>`;
    }).join("");

    const scenesHtml = scenes.map((sc) => {
      const trOpts = ["auto", "sweep", "zoomThrough", "whipPan", "flipMorph", "splitWipe", "lift"]
        .map((tr) => `<option value="${tr}"${sc.transition === tr ? " selected" : ""}>${tr === "auto" ? "Tự động theo nhịp" : tr}</option>`)
        .join("");
      return `<div class="fj-scene-card" data-scene-card="${esc(sc.id)}" data-start="${sc.start}" data-end="${sc.end}">
        <div class="fj-scene-head">
          <b>Cảnh ${esc(sc.id)} <span style="font-weight:400;color:var(--muted)">(${esc(sc.type)})</span></b>
          <button type="button" class="fj-scene-time" data-seek="${sc.start}" title="Bấm để tua video tới cảnh này">▶ ${sc.start}s – ${sc.end}s</button>
        </div>
        <div class="fj-scene-field">
          <label>Chữ màn hình</label>
          <input type="text" data-edit-ost="${esc(sc.id)}" value="${esc(sc.on_screen_text)}" placeholder="Tiêu đề ngắn trên khung hình (≤ 7 từ)" />
        </div>
        <div class="fj-scene-field">
          <label>Lời thuyết minh</label>
          <input type="text" data-edit-vo="${esc(sc.id)}" value="${esc(sc.voiceover)}" placeholder="Câu đọc của cảnh này" />
        </div>
        <div class="fj-scene-field">
          <label>Chuyển cảnh</label>
          <select data-edit-tr="${esc(sc.id)}">${trOpts}</select>
        </div>
      </div>`;
    }).join("");

    const initSrc = latestVer.videoPath ? streamFile(latestVer.videoPath) : `/api/projects/${encodeURIComponent(projectId)}/video`;
    const initDl = latestVer.videoPath ? dl(latestVer.videoPath) : (detail.videoPath ? dl(detail.videoPath) : "#");

    box.innerHTML = `<div class="bld">
      <div class="bld-head">✓ Đã dựng xong (${secs}s) · Đang xem <b>${esc(latestVer.label || "v1")}</b> — Sửa trực tiếp từng cảnh & quản lý Version kiểu FrameJam</div>
      <div class="fj-studio" id="fjStudioBox">
        <div class="fj-ver-bar">
          <span class="fj-ver-title">Phiên bản:</span>
          ${verPillsHtml}
          ${hookPillsHtml}
          <span class="fj-ver-note" id="fjVerNote">${esc(latestVer.note || "Bản dựng mới nhất")}</span>
        </div>
        <div class="fj-main-grid">
          <div>
            <div class="fj-video-stage" id="fjVideoStage" title="Bấm vào vị trí bất kỳ trên khung hình để ghim điểm sửa hoặc đặt tâm Zoom">
              ${hasVideo ? `<video id="fjVideoPlayer" src="${esc(initSrc)}" controls playsinline preload="metadata"></video>` : `<div style="padding:24px;color:#fff">Chưa thấy file MP4</div>`}
              <div id="fjPinBadge" class="fj-pin-badge" style="display:none"></div>
            </div>
            <p class="hint" style="margin-top:6px">💡 <b>Mẹo FrameJam:</b> Bấm thẳng lên khung hình video để ghim tọa độ sửa hoặc đặt tâm phóng kính lúp (Magnifier Focal).</p>
            <div id="fjPinPopover" class="fj-pin-pop" style="display:none">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b id="fjPinLabel">📍 Ghim tại 0.0s</b>
                <button type="button" class="btn" id="fjPinClose" style="padding:2px 8px;font-size:11px">Đóng</button>
              </div>
              <input type="text" id="fjPinInput" placeholder="Ghi chú sửa tại điểm này (VD: chữ màn hình: Giá 250k, hoặc zoom cận)..." />
              <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">
                <input type="checkbox" id="fjPinFocal" checked />
                <span>🎯 Đặt vị trí vừa chấm làm tâm Zoom cận (Magnifier Focal)</span>
              </label>
            </div>
          </div>
          <div class="fj-scene-col" id="fjSceneList">
            ${scenesHtml || `<div class="hint">Dự án này sử dụng cấu trúc cảnh riêng. Bạn vẫn có thể ghim nhận xét trên video hoặc mở bản chuyên sâu.</div>`}
          </div>
        </div>
        <div class="fj-revise-bar">
          <span class="fj-revise-hint">⚡ Sửa <b>Chữ màn hình / Chuyển cảnh / Tâm Zoom</b>: dựng nhanh ~15s (giữ nguyên giọng). Sửa <b>Lời thuyết minh</b>: tự thu lại giọng mới.</span>
          <div class="bld-actions" style="margin:0">
            <button type="button" class="btn primary" id="fjBtnRevise">✨ Xuất bản v${nextVerNum} (Giữ nguyên v1..v${latestVer.number || 1})</button>
            ${hasVideo ? `<a class="btn" id="fjBtnDownload" href="${esc(initDl)}">Tải bản đang chọn (.MP4)</a>` : ""}
            ${detail.poster ? `<a class="btn" href="${dl(detail.poster)}">Tải ảnh bìa</a>` : ""}
            ${verData.framejamPublicUrl ? `<a class="btn" href="${esc(verData.framejamPublicUrl)}" target="_blank" rel="noreferrer">Mở trên FrameJam ↗</a>` : ""}
            ${hasDataOrOut ? `<a class="btn" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">Tải zip</a>` : ""}
          </div>
        </div>
      </div>
    </div>`;

    const videoEl = box.querySelector("#fjVideoPlayer");
    const noteEl = box.querySelector("#fjVerNote");
    const dlBtn = box.querySelector("#fjBtnDownload");
    const stageEl = box.querySelector("#fjVideoStage");
    const pinBadge = box.querySelector("#fjPinBadge");
    const pinPop = box.querySelector("#fjPinPopover");
    const pinLabel = box.querySelector("#fjPinLabel");
    const pinInput = box.querySelector("#fjPinInput");
    const pinFocal = box.querySelector("#fjPinFocal");
    let currentPin = null;

    // 1. Chuyển đổi qua lại giữa các Version (v1, v2, v3, Hook A/B/C)
    box.querySelectorAll(".fj-ver-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        box.querySelectorAll(".fj-ver-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        if (videoEl && pill.dataset.verSrc) {
          const curTime = videoEl.currentTime || 0;
          videoEl.src = pill.dataset.verSrc;
          videoEl.currentTime = curTime;
          videoEl.play().catch(() => {});
        }
        if (noteEl && pill.dataset.verNote) noteEl.textContent = pill.dataset.verNote;
        if (dlBtn && pill.dataset.verDl) dlBtn.href = pill.dataset.verDl;
      });
    });

    // 2. Đồng bộ highlight cảnh đang phát + bấm mốc giây để tua video
    if (videoEl) {
      videoEl.addEventListener("timeupdate", () => {
        const t = videoEl.currentTime || 0;
        box.querySelectorAll("[data-scene-card]").forEach((card) => {
          const s = parseFloat(card.dataset.start || "0");
          const e = parseFloat(card.dataset.end || "999");
          card.classList.toggle("active", t >= s && t <= e);
        });
      });
    }
    box.querySelectorAll("[data-seek]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!videoEl) return;
        videoEl.currentTime = parseFloat(btn.dataset.seek || "0");
        videoEl.play().catch(() => {});
      });
    });

    // 3. Click lên khung hình video để ghim tọa độ (Pin-on-Frame)
    if (stageEl && videoEl) {
      stageEl.addEventListener("click", (e) => {
        const rect = videoEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        // Bỏ qua nếu bấm vào thanh điều khiển ở 42px dưới cùng của video
        if (e.clientY > rect.bottom - 42) return;
        videoEl.pause();
        const xPct = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
        const yPct = Math.max(5, Math.min(95, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
        const t = Number((videoEl.currentTime || 0).toFixed(2));
        const hitScene = scenes.find((sc) => t >= sc.start && t <= sc.end) || scenes[0] || { id: "s01" };
        currentPin = { time: t, x: xPct / 100, y: yPct / 100, sceneId: hitScene.id, version: latestVer.number || 1 };
        if (pinBadge) {
          pinBadge.style.left = `${xPct}%`;
          pinBadge.style.top = `${yPct}%`;
          pinBadge.textContent = `📍 ${t}s (${hitScene.id})`;
          pinBadge.style.display = "block";
        }
        if (pinPop && pinLabel) {
          pinLabel.textContent = `📍 Ghim tại ${t}s · Cảnh ${hitScene.id} (Tọa độ ${xPct}%, ${yPct}%)`;
          pinPop.style.display = "flex";
          if (pinInput) pinInput.focus();
        }
        const card = box.querySelector(`[data-scene-card="${hitScene.id}"]`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
    const closePinBtn = box.querySelector("#fjPinClose");
    if (closePinBtn) {
      closePinBtn.addEventListener("click", () => {
        currentPin = null;
        if (pinBadge) pinBadge.style.display = "none";
        if (pinPop) pinPop.style.display = "none";
      });
    }

    // 4. Bấm "Xuất bản v{N+1}" -> gửi toàn bộ chỉnh sửa cảnh & ghim lên /api/projects/:id/versions/revise
    const reviseBtn = box.querySelector("#fjBtnRevise");
    if (reviseBtn) {
      reviseBtn.addEventListener("click", async () => {
        const sceneEdits = scenes.map((sc) => {
          const ostEl = box.querySelector(`[data-edit-ost="${sc.id}"]`);
          const voEl = box.querySelector(`[data-edit-vo="${sc.id}"]`);
          const trEl = box.querySelector(`[data-edit-tr="${sc.id}"]`);
          return {
            id: sc.id,
            index: sc.index,
            on_screen_text: ostEl ? ostEl.value : sc.on_screen_text,
            voiceover: voEl ? voEl.value : sc.voiceover,
            transition: trEl ? trEl.value : sc.transition,
          };
        });
        const pinPayload = currentPin
          ? { ...currentPin, text: (pinInput && pinInput.value) || "Ghim chỉnh sửa trên khung hình", setFocal: Boolean(pinFocal && pinFocal.checked) }
          : null;
        reviseBtn.disabled = true;
        reviseBtn.textContent = `⏳ Đang khởi tạo bản v${nextVerNum}…`;
        try {
          const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/versions/revise`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sceneEdits,
              pin: pinPayload,
              note: pinPayload?.text ? `v${nextVerNum}: ${pinPayload.text}` : `v${nextVerNum}: Chỉnh sửa trực tiếp trên Studio`,
              rebuild: true,
            }),
          });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.job) {
            alert("Không tạo được version mới: " + (d.error || ("lỗi " + r.status)));
            reviseBtn.disabled = false;
            reviseBtn.textContent = `✨ Xuất bản v${nextVerNum}`;
            return;
          }
          const revJobId = d.job.id;
          const revT0 = Date.now();
          try {
            localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId, jobId: revJobId, kit: id, t0: revT0, steps: d.steps || [] }));
          } catch {}
          box.innerHTML = `<div class="bld">
            <div class="bld-head" id="bldHead">⏳ Đang xuất bản v${nextVerNum} (${d.fastRebuild ? "Dựng nhanh giữ giọng đọc" : "Thu lại giọng & dựng mới"})…</div>
            <ol class="bld-steps" id="bldSteps">${(d.steps || []).map((st) => `<li data-step="${esc(st.id)}"><span class="dot">·</span><span>${esc(st.label)}</span></li>`).join("")}</ol>
          </div>`;
          const list = box.querySelector("#bldSteps");
          const pollRev = async () => {
            try {
              const jr = await fetch(`/api/jobs/${revJobId}`);
              const jd = await jr.json();
              const job = jd.job || {};
              (job.steps || []).forEach((st) => {
                const li = list && list.querySelector(`[data-step="${st.id}"]`);
                if (!li) return;
                li.className = st.state || "";
                const dot = li.querySelector(".dot");
                if (dot) dot.textContent = st.state === "done" ? "✓" : st.state === "running" ? "…" : st.state === "error" ? "✕" : "·";
              });
              const elapsed = Math.round((Date.now() - revT0) / 1000);
              const head = box.querySelector("#bldHead");
              if (head) head.textContent = `⏳ Đang xuất bản v${nextVerNum} — ${elapsed}s · ${(job.currentStep && job.currentStep.label) || "đang xử lý"}`;
              if (job.state === "done") {
                try {
                  localStorage.setItem("sokinlLastDoneProject:" + id, JSON.stringify({ projectId, secs: elapsed, at: Date.now() }));
                  localStorage.removeItem("sokinlActiveJob");
                } catch {}
                await finishBuild(projectId, box, elapsed);
                return;
              }
              if (job.state === "failed" || job.state === "canceled") {
                if (head) head.textContent = `✕ Xuất bản v${nextVerNum} chưa thành công sau ${elapsed}s`;
                renderErrorCard(box, job, projectId, () => finishBuild(projectId, box, elapsed));
                return;
              }
              setTimeout(pollRev, 2000);
            } catch {
              setTimeout(pollRev, 3000);
            }
          };
          setTimeout(pollRev, 1500);
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          reviseBtn.disabled = false;
          reviseBtn.textContent = `✨ Xuất bản v${nextVerNum}`;
        }
      });
    }
  }

  // Chip câu mẫu trong trang hướng dẫn: bấm là điền vào ô mô tả
  const wsInp = document.getElementById("wsPrompt");
  view.querySelectorAll("[data-idea]").forEach(el => {
    el.addEventListener("click", () => {
      if (!wsInp) return;
      wsInp.value = el.dataset.idea;
      wsInp.focus();
      wsInp.setSelectionRange(wsInp.value.length, wsInp.value.length);
    });
  });

  // Sliders: Explode & Speed
  const expR = document.getElementById("explodeRange");
  if (expR) {
    expR.addEventListener("input", () => {
      STATE.explode = +expR.value / 100;
      document.getElementById("expVal").textContent = `${expR.value}%`;
    });
  }
  const spdR = document.getElementById("speedRange");
  if (spdR) {
    spdR.addEventListener("input", () => {
      STATE.speed = +spdR.value / 10;
      document.getElementById("spdVal").textContent = `${STATE.speed.toFixed(1)}x`;
    });
  }

  // Beat selector (0-3s Hook 30% -> CTA)
  view.querySelectorAll("[data-beat]").forEach(b => {
    b.addEventListener("click", () => {
      STATE.beatIdx = +b.dataset.beat;
      STATE.explode = STATE.beatIdx === 2 ? 0.85 : STATE.beatIdx === 0 ? 0.15 : 0.45;
      render(id);
    });
  });

  // Ràng buộc dữ liệu riêng từng kiểu
  if (id === "english-learning") {
    view.querySelectorAll(".note").forEach(n => {
      n.addEventListener("click", () => {
        STATE.edu.wrong = n.dataset.wrong;
        STATE.edu.right = n.dataset.right;
        STATE.edu.ipa = n.dataset.ipa;
        render(id);
      });
    });
    const vBtn = document.getElementById("toggleEduVoice");
    if (vBtn) vBtn.addEventListener("click", () => { STATE.edu.voiceOn = !STATE.edu.voiceOn; render(id); });
  }

  if (id === "farm") {
    const tIn = document.getElementById("farmTitleIn");
    const pIn = document.getElementById("farmPriceIn");
    if (tIn) tIn.addEventListener("input", () => { STATE.farm.title = tIn.value; });
    if (pIn) pIn.addEventListener("input", () => { STATE.farm.price = pIn.value; });
  }

  if (id === "option-compare") {
    ["A","B","C"].forEach(k => {
      const nIn = document.getElementById(`cmp${k}Name`);
      const sIn = document.getElementById(`cmp${k}Score`);
      if (nIn) nIn.addEventListener("input", () => { STATE.compare[`${k.toLowerCase()}Name`] = nIn.value; });
      if (sIn) sIn.addEventListener("input", () => {
        STATE.compare[`${k.toLowerCase()}Score`] = +sIn.value;
        sIn.closest(".col").querySelector("b").textContent = `${sIn.value}đ`;
      });
    });
    view.querySelectorAll(".col[data-win]").forEach(c => {
      c.addEventListener("click", e => {
        if (e.target.tagName === "INPUT") return;
        STATE.compare.winner = c.dataset.win;
        render(id);
      });
    });
  }

  if (id === "tech") {
    const tIn = document.getElementById("techTopicIn");
    const b1 = document.getElementById("techB1In");
    if (tIn) tIn.addEventListener("input", () => { STATE.tech.topic = tIn.value; });
    if (b1) b1.addEventListener("input", () => { STATE.tech.b1 = b1.value; });
  }

  if (id === "comic") {
    view.querySelectorAll("[data-panel]").forEach(p => {
      p.addEventListener("click", () => { STATE.comic.activePanel = +p.dataset.panel; render(id); });
    });
    view.querySelectorAll("[data-fx]").forEach(b => {
      b.addEventListener("click", () => { STATE.comic.fx = b.dataset.fx; render(id); });
    });
  }

  if (id === "explainer") {
    view.querySelectorAll("[data-step]").forEach(s => {
      s.addEventListener("click", () => { STATE.explainer.activeStep = +s.dataset.step; render(id); });
    });
    ["1","2","3"].forEach(n => {
      const inp = document.getElementById(`expS${n}`);
      if (inp) inp.addEventListener("input", () => { STATE.explainer[`s${n}`] = inp.value; });
    });
  }

  if (id === "product-promo") {
    view.querySelectorAll(".prod[data-mood]").forEach(p => {
      p.addEventListener("click", () => {
        STATE.promo.mood = p.dataset.mood;
        STATE.promo.skuName = p.dataset.sku;
        render(id);
      });
    });
    const prIn = document.getElementById("promoPriceIn");
    if (prIn) prIn.addEventListener("input", () => { STATE.promo.price = prIn.value; });
  }

  if (id === "profile-intro") {
    ["1","2","3"].forEach(n => {
      const inp = document.getElementById(`profM${n}`);
      if (inp) inp.addEventListener("input", () => { STATE.profile[`m${n}`] = inp.value; });
    });
  }

  // Nút xem thử nhịp 5 beat (chỉ diễn hoạt trên sân khấu 3D — KHÔNG xuất video)
  const qBtn = document.getElementById("quickDraftBtn");
  if (qBtn) {
    qBtn.addEventListener("click", () => {
      if (draftTimer) { clearInterval(draftTimer); draftTimer = null; }
      let step = 0;
      draftSeq = true; draftSeqId = id;
      draftTimer = setInterval(() => {
        STATE.beatIdx = step % 5;
        STATE.explode = STATE.beatIdx === 2 ? 0.9 : 0.3;
        step++;
        if (step >= 5) {
          clearInterval(draftTimer); draftTimer = null; draftSeq = false; draftSeqId = null;
          render(id);
          const stAfter = document.getElementById("draftStatus");
          if (stAfter) stAfter.innerHTML = `<b style="color:var(--accent2)">Đã chạy hết 5 nhịp: Hook 30% → Luận đề → 2 Luận điểm → Phản biện → CTA.</b> Đây chỉ là xem nhịp trên sân khấu 3D — chưa xuất file video. Bấm “Dựng video” ở màn đầu để render thật.`;
        } else {
          render(id);
        }
      }, 450);
    });
  }
}

function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function guessKitFor(v) {
  return /tiếng anh|i'm agree|con|lỗi/i.test(v) ? "english-learning"
    : /shop|sản phẩm|túi|mỹ phẩm/i.test(v) ? "product-promo"
    : /nông|vườn|mật ong|chanh|chôm chôm|trái cây|xoài|vải|thanh long|đặc sản/i.test(v) ? "farm"
    : /so sánh|hay là|chọn/i.test(v) ? "option-compare"
    : /wi-fi|công nghệ|chip|ai/i.test(v) ? "tech"
    : /quy trình|sổ tay|tự động/i.test(v) ? "explainer"
    : /truyện|ra mắt|bùm/i.test(v) ? "comic"
    : /hồ sơ|kiến trúc|website/i.test(v) ? "profile-intro" : "english-learning";
}

function bindJump(box) {
  const j = box.querySelector("[data-jump]");
  if (j) j.addEventListener("click", () => render(j.dataset.jump));
}

/* Intake fields (tên · giá · đơn vị · kênh) → /api/quickstart `product`; `style` overrides the router. */
function intakeProduct() {
  const val = (id) => (document.getElementById(id)?.value || "").trim();
  const p = { name: val("wsName"), price: val("wsPrice"), currency: "đ", per: val("wsUnit"), channel: val("wsChannel") };
  return p.name || p.price || p.per || p.channel ? p : null;
}
function intakeStyle() {
  const el = document.getElementById("wsStyle");
  return el && el.value ? el.value : undefined;
}
async function sayVideoWithKit(v, kit) {
  const box = document.getElementById("reply");
  const btn = document.getElementById("go");
  box.className = "reply show";
  box.innerHTML = `<div>⏳ Đang tạo dự án kiểu <b>${esc(byId[kit]?.name || kit)}</b>…</div>`;
  if (btn) { btn.disabled = true; btn.textContent = "Đang dựng…"; }
  try {
    const res = await fetch("/api/quickstart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: v, kit, files: pendingFiles, product: intakeProduct(), style: intakeStyle() })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      box.innerHTML = `<div>${esc(data.message || data.error || ("Máy dựng trả lỗi " + res.status))}</div>`;
      return;
    }
    try { localStorage.removeItem("sokinlDraft:" + kit); } catch {}
    const ds1 = document.getElementById("wsDraftSlot"); if (ds1) ds1.innerHTML = "";
    const p = data.project || {};
    box.innerHTML = `<div>✓ Đã tạo dự án <b>${esc(p.slug || p.id)}</b> · kiểu <b>${esc(byId[kit]?.name || kit)}</b>.
      ${byId[kit] && !byId[kit].okNoAsset ? "Nhớ thêm 3–5 ảnh thật trong bản chuyên sâu trước khi Build." : ""}
      <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:7px">
        <a class="btn primary" style="text-decoration:none" href="/advanced.html?project=${encodeURIComponent(p.id)}">Mở bản chuyên sâu →</a>
        <button class="btn" data-jump="${esc(kit)}">Xem hướng dẫn kiểu này</button>
      </div></div>`;
    bindJump(box);
  } catch (err) {
    box.innerHTML = `<div>Không gọi được máy dựng: ${esc(err.message)}</div>`;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Dựng video"; }
  }
}

async function sayVideo() {
  const input = document.getElementById("say");
  const v = (input?.value || "").trim();
  const box = document.getElementById("reply");
  if (!v) { input.focus(); return; }
  const guess = guessKitFor(v);
  const btn = document.getElementById("go");
  box.className = "reply show";

  // Mở bằng tệp (file://) thì không gọi được máy dựng — nói thẳng, không giả vờ
  if (location.protocol === "file:") {
    box.innerHTML = `<div>Trang đang mở dạng tệp nên chưa gọi được máy dựng. Muốn dựng thật: chạy
      <b>cd sokinl-ai &amp;&amp; npm start</b> rồi mở <b>http://127.0.0.1:4317</b>.<br>
      Trong lúc đó xem sân khấu 3D của kiểu <b>${esc(byId[guess].name)}</b>:
      <button class="btn primary" style="margin-left:8px" data-jump="${guess}">Mở hướng dẫn kiểu này →</button></div>`;
    bindJump(box);
    return;
  }

  box.innerHTML = `<div>⏳ Đang tạo dự án và dựng bản nháp cho: “${esc(v)}”…</div>`;
  if (btn) { btn.disabled = true; btn.textContent = "Đang dựng…"; }
  try {
    const res = await fetch("/api/quickstart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: v, files: pendingFiles, product: intakeProduct(), style: intakeStyle() })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      box.innerHTML = `<div>${esc(data.message || data.error || ("Máy dựng trả lỗi " + res.status))}
        ${data.url ? `<a href="${esc(data.url)}" target="_blank" rel="noreferrer">Mở xưởng Flow →</a>` : ""}</div>`;
      return;
    }
    const p = data.project || {};
    const kitId = data.route?.kit || guess;
    try { localStorage.removeItem("sokinlDraft:" + kitId); } catch {}
    const ds2 = document.getElementById("wsDraftSlot"); if (ds2) ds2.innerHTML = "";
    const kitName = byId[kitId]?.name || kitId;
    const needAsset = byId[kitId] && !byId[kitId].okNoAsset;
    const altKit = guess !== kitId && byId[guess] ? guess : null;
    const altNeed = altKit && !byId[altKit].okNoAsset;
    box.innerHTML = `<div>✓ Đã tạo dự án <b>${esc(p.slug || p.id)}</b> · kiểu <b>${esc(kitName)}</b>.
      ${needAsset
        ? "Kiểu này cần ảnh thật — mở bản chuyên sâu để thêm 3–5 ảnh rồi bấm Build."
        : "Bản nháp đã có sẵn — mở bản chuyên sâu để đọc lại lời thoại rồi Build."}
      <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:7px">
        <a class="btn primary" style="text-decoration:none" href="/advanced.html?project=${encodeURIComponent(p.id)}">Mở bản chuyên sâu →</a>
        <button class="btn" data-jump="${esc(kitId)}">Xem hướng dẫn kiểu này</button>
        ${altKit ? `<button class="btn" data-alt="${esc(altKit)}">Dựng bằng kiểu ${esc(byId[altKit].name)}${altNeed ? " (cần ảnh)" : ""}</button>` : ""}
      </div>
      ${data.route?.reason ? `<div style="margin-top:7px;font-size:11.5px;color:var(--muted)">Vì sao kiểu này: ${esc(data.route.reason)}</div>` : ""}</div>`;
    bindJump(box);
    const alt = box.querySelector("[data-alt]");
    if (alt) alt.addEventListener("click", () => sayVideoWithKit(v, alt.dataset.alt));
  } catch (err) {
    box.innerHTML = `<div>Không gọi được máy dựng: ${esc(err.message)}. Kiểm tra studio đang chạy
      (<b>cd sokinl-ai &amp;&amp; npm start</b>) rồi thử lại.</div>`;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Dựng video"; }
  }
}

function toggleWireframe() {
  STATE.wireframe = !STATE.wireframe;
  if (currentId) render(currentId);
}

// Khởi chạy từ URL query (?type=...&mode=rail|ring|grid&wire=1)
const q = new URLSearchParams(location.search);
if (["rail","list"].includes(q.get("mode"))) STATE.stageMode = q.get("mode");
if (q.get("wire") === "1") STATE.wireframe = true;
render(q.get("type"));
