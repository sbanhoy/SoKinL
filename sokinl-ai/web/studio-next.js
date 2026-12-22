/* ============================================================================
   1. DANH MỤC CÁC KIỂU VIDEO + HƯỚNG DẪN CHI TIẾT CHO TỪNG KIỂU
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
    sub:"Kể chuyện món hàng từ ảnh chụp thật", art:"farm", layout:"photos", meshName:"HONEY JAR 3D",
    canDo:"Kể chuyện một món hàng từ ảnh thật: tên món, giá, nguồn gốc, cách đặt.",
    need:"3–5 ảnh chụp thật của người bán + tên món + giá + kênh đặt hàng.",
    result:"Video 35 giây kể chuyện một món hàng bằng ảnh thật của bạn.",
    forWho:"Nhà vườn, người bán nông sản và đặc sản online.",
    ideas:["Nhà tôi bán mật ong rừng","Chôm chôm Long Khánh 45k/kg, đặt qua Zalo","Vựa xoài nhà tôi mới hái hôm nay"],
    example:"“Nhà tôi bán chôm chôm Long Khánh 45k/kg, đặt qua Zalo”." },
  { id:"tech", name:"Giải thích công nghệ", cat:"edu", tags:["60s","dẫn nguồn"], okNoAsset:true,
    sub:"Phân tích thiết bị & thông số dễ hiểu", art:"tech", layout:"board", meshName:"ISO HARDWARE 3D",
    canDo:"Trình bày từng lớp phần cứng và thông số thành bảng trực quan, có dẫn nguồn ở cảnh cuối.",
    need:"Chủ đề + 3 ý chính + 1 nguồn để dẫn.",
    result:"Video 60 giây giải thích một tin công nghệ, có dẫn nguồn ở cảnh cuối.",
    forWho:"Người làm nội dung công nghệ, chủ kênh đánh giá thiết bị.",
    ideas:["Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu","Chip 3nm nhanh hơn 5nm bao nhiêu"],
    example:"“Wi-Fi 7 khác Wi-Fi 6 ở đâu” — nhanh hơn 2,4 lần, băng thông 320 MHz, nguồn Wi-Fi Alliance." },
  { id:"option-compare", name:"So sánh lựa chọn", cat:"edu", tags:["48s","không cần ảnh"], okNoAsset:true,
    sub:"Đặt 3–4 phương án cạnh nhau, chốt 1 cái", art:"compare", layout:"cols", meshName:"DATA TOWERS 3D",
    canDo:"Đặt 3–4 lựa chọn cạnh nhau theo cùng tiêu chí rồi chốt phương án phù hợp nhất ở cảnh cuối.",
    need:"Tên 3–4 lựa chọn đang cân nhắc — không cần ảnh.",
    result:"Video 48 giây đặt 3–4 lựa chọn cạnh nhau và chốt một cái.",
    forWho:"Người đang phân vân chọn mua, người hay tư vấn cho khách.",
    ideas:["CapCut, Premiere hay AI editor cho người mới?"],
    example:"“So sánh CapCut, Premiere và AI editor cho người mới” → chốt CapCut." },
  { id:"explainer", name:"Giải thích quy trình", cat:"edu", tags:["75s","chỉ nhạc"], okNoAsset:true,
    sub:"3 bước: việc làm tay → phần mềm làm thay", art:"explainer", layout:"steps", meshName:"FLOW NODES 3D",
    canDo:"Vẽ lại 3 bước bạn đang làm thủ công và chỉ rõ khâu nào phần mềm tự động làm thay.",
    need:"3 bước bạn đang làm tay — không cần ảnh.",
    result:"Video 75 giây biến một việc làm tay thành quy trình có phần mềm làm thay.",
    forWho:"Chủ hộ kinh doanh, người làm nghề muốn hướng dẫn lại cho nhân viên.",
    ideas:["Nghề tôi đang ghi sổ tay, muốn giải thích cách tự động hoá","Mỗi tối chép công nợ vào sổ"],
    example:"“Mỗi tối chép công nợ vào sổ → cuối tháng đối soát → máy tự nhắc khách”." },
  { id:"comic", name:"Truyện tranh ra mắt", cat:"story", tags:["35s","không cần ảnh"], okNoAsset:true,
    sub:"4 khung truyện tranh sinh động", art:"comic", layout:"panels", meshName:"COMIC PARALLAX 3D",
    canDo:"Chia một thông báo thành 4 khung truyện tranh nhiều lớp chiều sâu, có câu chốt ấn tượng ở khung cuối.",
    need:"Tin cần báo + 1 câu nhấn mạnh — không cần ảnh.",
    result:"Video 35 giây phong cách truyện tranh cho một thông báo ra mắt.",
    forWho:"Chủ thương hiệu nhỏ cần báo tin ra mắt sản phẩm hoặc sự kiện mới.",
    ideas:["Ra mắt bộ 12 mẫu dựng mới","Khai trương chi nhánh thứ 2"],
    example:"“Ra mắt 12 mẫu túi mới” → khung cuối “BÙM! 12 mẫu mới”." },
  { id:"product-promo", name:"Quảng cáo shop", cat:"sell", tags:["20s","1–6 ảnh"],
    sub:"Trình chiếu sản phẩm nhịp nhanh", art:"promo", layout:"strip", meshName:"STUDIO MONOLITH 3D",
    canDo:"Trình chiếu 1–6 sản phẩm theo nhịp nhạc nhanh, nổi bật tên món và giá bán, không cần thu giọng.",
    need:"1–6 ảnh sản phẩm + giá bán.",
    result:"Video 20 giây cho 1–6 sản phẩm, nhịp nhanh, không cần thu giọng.",
    forWho:"Chủ shop online cần làm video giới thiệu mẫu mới nhanh trong ngày.",
    ideas:["Shop tôi có 3 mẫu túi da mới, 199k","Mới về 5 mẫu áo hè"],
    example:"“Shop có 3 mẫu túi da mới, 199k”." },
  { id:"profile-intro", name:"Giới thiệu hồ sơ", cat:"story", tags:["40s","khổ ngang"],
    sub:"Hồ sơ năng lực 16:9 qua 3 cột mốc", art:"profile", layout:"wide", meshName:"TIMELINE MONUMENT 3D",
    canDo:"Trình bày 3 cột mốc sự nghiệp trên trục thời gian, định dạng ngang 16:9 lịch sự để gửi đối tác.",
    need:"3 cột mốc (năm + thành tích) hoặc link website cá nhân.",
    result:"Video 40 giây giới thiệu hồ sơ nghề nghiệp, khổ ngang 16:9.",
    forWho:"Người làm nghề tự do, chuyên gia muốn gửi hồ sơ ngắn cho khách hàng.",
    ideas:["Giới thiệu tôi là kiến trúc sư 12 năm nghề","Tôi làm mộc 8 năm, xưởng ở Thủ Đức"],
    example:"“2012 tốt nghiệp kiến trúc · 2018 thực hiện 40 công trình · 2026 mở văn phòng riêng”." },
  { id:"big-canvas", name:"Bản đồ tư duy lớn", cat:"edu", tags:["90–180s","không cần ảnh"], okNoAsset:true,
    sub:"Vẽ tay một bản đồ tư duy nhiều nhánh, khung hình đi theo nét vẽ", art:"bigcanvas", layout:"canvas", meshName:"INK MAP 3D",
    canDo:"Vẽ một bản đồ tư duy lớn trên nền giấy ấm: mỗi nhánh một màu, khung hình đi theo nét vẽ, giọng đọc dẫn dắt từng nhánh.",
    need:"Một chủ đề nhiều nhánh + 3–6 ý cho mỗi nhánh — không cần ảnh.",
    result:"Video 90–180 giây vẽ trọn một bản đồ tư duy về một chủ đề, xem hết là nắm được tổng thể.",
    forWho:"Người dạy học, người làm nội dung kiến thức, người thuyết trình nội bộ.",
    ideas:["Vì sao lạm phát ảnh hưởng ví tiền của bạn","Não bộ học từ vựng thế nào","Toàn cảnh AI tạo sinh 2026 có những gì"],
    example:"“Vì sao lạm phát ảnh hưởng ví tiền của bạn” → bản đồ 4 nhánh: lãi suất, tiền lương, giá nhà, tiết kiệm." },
  { id:"life-problem", name:"Giải thích vấn đề cuộc sống", cat:"edu", tags:["60s","cần 2 số liệu có nguồn"], okNoAsset:true,
    sub:"Giải thích câu chuyện đời sống bằng bản đồ & số liệu", art:"lifeproblem", layout:"lp-steps", meshName:"NIGHT MAP 3D",
    canDo:"Giải thích 1 vấn đề đời sống (hạ tầng, quy hoạch, chi phí, thủ tục) bằng bản đồ minh hoạ, câu đố số liệu và giọng đọc.",
    need:"Chủ đề + 2 con số có nguồn — không cần quay chụp.",
    result:"Video 40–70 giây giải thích rõ một vấn đề đời sống, có giọng đọc và bản đồ minh hoạ.",
    forWho:"Người làm nội dung kiến thức, phân tích đô thị, chính sách, đời sống.",
    ideas:["Vì sao Metro số 1 Bến Thành Suối Tiên mất 17 năm mới chạy","Tại sao giá vé máy bay nội địa đắt hơn đi Thái Lan","Vì sao phí bảo hiểm y tế tự nguyện tăng từ tháng 7"],
    example:"“Vì sao Metro số 1 mất 17 năm mới chạy” → dài 19,7 km, tổng vốn 43.700 tỷ, giải thích qua 6 cảnh rõ ràng." },
  { id:"property", name:"Vị trí BĐS", cat:"sell", tags:["35s","2–4 ảnh + địa điểm"],
    sub:"Bản đồ đường đi thực tế kèm số km và số phút di chuyển", art:"property", layout:"map-photos", meshName:"NEON ROUTE 3D",
    canDo:"Video vị trí bất động sản: ghép ảnh dự án với bản đồ đường đi thực tế, hiện rõ khoảng cách km và thời gian di chuyển.",
    need:"2–4 ảnh dự án/căn hộ + tên các điểm đến gần đó (ga metro, trường học, chợ).",
    result:"Video 20–40 giây dẫn đường từ dự án tới các tiện ích xung quanh kèm thời gian di chuyển.",
    forWho:"Môi giới bất động sản, chủ nhà bán hoặc cho thuê.",
    ideas:["Căn hộ Sunview Town Thủ Đức cách ga Metro Bình Thái bao nhiêu phút","Đất nền Long Thành cách sân bay 15 phút di chuyển","Nhà phố Him Lam Tân Hưng đi Quận 1 chỉ 10 phút"],
    example:"“Sunview Town đi ga Bình Thái 8 phút (4,2 km)” kèm 3 ảnh căn hộ thực tế." },
  { id:"review", name:"Review nhà", cat:"sell", tags:["40s","video tour dọc"],
    sub:"Tour căn hộ từ video bạn quay: dừng hình ở từng thiết bị, nhãn đánh số chỉ đúng vật", art:"review", layout:"review-cols", meshName:"EDITORIAL REVIEW 3D",
    canDo:"Biến video tour căn hộ quay tay thành video quảng cáo: chạy → dừng hình ở thiết bị → nhãn đánh số chỉ đúng vật → tên phòng → thẻ kết có danh sách tiện nghi và số điện thoại.",
    need:"Video tour quay dọc (đi chậm qua từng phòng) + tên căn/dự án + số điện thoại liên hệ.",
    result:"Video dọc 30–45 giây dẫn khách đi qua từng phòng trong căn hộ, từ chính video bạn quay.",
    forWho:"Môi giới, chủ nhà, chủ đầu tư cần giới thiệu căn hộ có sẵn video quay thực tế.",
    ideas:["Tour căn hộ 2 phòng ngủ, bếp có đảo, tủ âm tường, ban công","Giới thiệu nhà phố 3 tầng: phòng khách, bếp, sân thượng","Tour căn studio cho thuê, đủ giường tủ, máy giặt"],
    example:"“Tour căn hộ 2PN 2WC, bếp có đảo, tủ lạnh 4 cánh, bồn tắm nằm” kèm 1 video tour quay dọc." },
  { id:"kinetic-type", name:"Chữ động theo nhạc", cat:"story", tags:["20s","chỉ chữ"], okNoAsset:true,
    sub:"Chữ chuyển động theo nhịp nhạc, không cần thu âm", art:"kinetic", layout:"kt-steps", meshName:"KINETIC TYPOGRAPHY 3D",
    canDo:"Video chữ chuyển động 10–25 giây: làm nổi bật câu mở đầu, câu trích dẫn, số liệu và thông điệp kết trên nền nhạc.",
    need:"1 cụm từ mở đầu + 1 câu trích dẫn (8–14 từ) + 1–3 số liệu + 1 câu kết — không cần ảnh.",
    result:"Video 10–25 giây chữ chuyển động theo nhịp nhạc, không cần thu âm giọng đọc.",
    forWho:"Người sáng tạo nội dung, người làm truyền thông muốn chia sẻ câu trích dẫn hoặc số liệu ấn tượng.",
    ideas:["3 con số giật mình về năng suất làm việc từ xa","Đừng làm việc chăm chỉ hãy làm việc thông minh","Một câu nói thay đổi hoàn toàn cách tôi tư duy"],
    example:"“Tập trung” → “80% kết quả đến từ 20% nỗ lực” → 3 số liệu → “Bắt đầu ngay hôm nay”." },
  { id:"saas-demo", name:"Chạy thử phần mềm", cat:"sell", tags:["30s","3 ảnh màn hình"],
    sub:"Giới thiệu web/phần mềm từ ảnh chụp màn hình thật", art:"saas", layout:"saas-capture", meshName:"SAAS INTERACTION 3D",
    canDo:"Video giới thiệu phần mềm 20–40 giây: trình chiếu màn hình thực tế, hiệu ứng di chuột qua 3 tính năng chính. Xuất cả bản dọc 9:16 và ngang 16:9.",
    need:"Link trang web hoặc 3 ảnh chụp màn hình rõ nét + 3 tính năng chính + 1 con số kết quả.",
    result:"Video 20–40 giây giới thiệu phần mềm gọn gàng ở cả 2 tỉ lệ (9:16 dọc và 16:9 ngang).",
    forWho:"Người làm phần mềm, chủ sản phẩm công nghệ, đội ngũ giới thiệu giải pháp cho khách hàng.",
    ideas:["Demo phần mềm quản lý kho tinh gọn cho shop online","Giới thiệu công cụ tự động chăm sóc khách hàng","Video giới thiệu ứng dụng chấm công cho quán ăn"],
    example:"“Quản lý bán hàng đa kênh trên 1 màn hình” → xem Tổng quan, Đơn hàng, Báo cáo → tiết kiệm 2 giờ mỗi ngày." },
  { id:"app-teardown", name:"Bung máy", cat:"sell", okNoAsset:true, tags:["15s","không cần ảnh"],
    sub:"Bung một thiết bị thành từng lớp bằng hình 3D", art:"teardown", layout:"teardown-pack", meshName:"EXPLODED HARDWARE 3D",
    canDo:"Video 15 giây, chỉ nhạc: bung thiết bị thành 5 lớp 3D, chỉ rõ bộ phận nào làm việc gì, phóng cận cảnh 2 bộ phận.",
    need:"Tên thiết bị. Kể thêm bộ phận và việc của từng bộ phận thì video sát ý hơn. Có ảnh thật thì ảnh mở đầu video.",
    result:"Video dọc 15 giây cho thấy bên trong máy có gì và từng bộ phận làm việc gì. Hình 3D là hình minh hoạ.",
    forWho:"Thương hiệu thiết bị điện tử, người đánh giá đồ công nghệ, shop bán phụ kiện.",
    ideas:["Bung máy pha cà phê espresso, xem từng bộ phận làm việc gì","Bung nồi cơm điện xem cơm chín nhờ đâu","Bung tai nghe chụp đầu xem tiếng phát ra thế nào"],
    example:"“Bung máy pha cà phê espresso” → vỏ máy, bơm nước, nồi đun, bộ pha, bo mạch." },
  { id:"footage-bum", name:"Video tự quay", cat:"story", tags:["50s","clip tự quay"],
    sub:"Cắt khoảng lặng, thêm phụ đề karaoke và thẻ thông tin nổi", art:"footage", layout:"fb-footage", meshName:"TALKING HEAD BUM 3D",
    canDo:"Video 45–60 giây dựng từ clip bạn tự quay: tự động cắt đoạn ngập ngừng, tạo phụ đề chạy theo từng chữ và gắn thẻ thông tin không che mặt.",
    need:"1 video clip tự quay khổ dọc + nội dung các ý chính muốn nhấn mạnh trên màn hình.",
    result:"Video 45–60 giây đã lọc bỏ khoảng lặng, có sẵn phụ đề karaoke và thẻ thông tin rõ ràng.",
    forWho:"Chuyên gia chia sẻ kiến thức, người bán hàng, chủ doanh nghiệp xây kênh cá nhân.",
    ideas:["Chia sẻ 3 sai lầm người mới khởi nghiệp hay mắc phải","Kinh nghiệm tối ưu chi phí quảng cáo TikTok Shop 2026","Cách tôi quản lý thời gian khi làm 2 dự án cùng lúc"],
    example:"“3 sai lầm làm tốn tiền quảng cáo” → tự cắt đoạn ngập ngừng → hiện thẻ số liệu minh hoạ." },
  { id:"unboxing", name:"Mở hộp sản phẩm", cat:"sell", tags:["25s","4–8 ảnh"], okNoAsset:true,
    sub:"4 nhịp mở hộp từ ảnh thật của shop", art:"unboxing", layout:"photos", meshName:"SEALED BOX 3D",
    canDo:"Tái hiện cảm giác mở hộp nhận hàng: mở niêm phong, xem bên trong hộp, soi 2–3 chi tiết kèm thông số thật, báo giá và cách đặt mua.",
    need:"4–8 ảnh lúc mở hộp (vỏ hộp, lúc mở, sản phẩm, phụ kiện) + 3 thông số + giá + kênh mua.",
    result:"Video 25 giây mở hộp sản phẩm chân thực bằng chính ảnh chụp tại shop.",
    forWho:"Chủ shop online có ảnh chụp hộp hàng thực tế, bán qua Zalo, Shopee, TikTok Shop.",
    ideas:["Shop tôi mới về lô tai nghe, có ảnh lúc bóc hộp","Mở hộp bộ mỹ phẩm 350k khách hỏi nhiều nhất","Hộp mật ong quà Tết vừa đóng xong, muốn làm video mở hộp"],
    example:"“Mở hộp lô tai nghe mới về” → mở hộp → xem phụ kiện → 3 thông số chính → 350k, đặt qua Zalo." },
  { id:"kids-story", name:"Kể chuyện thiếu nhi", cat:"story", tags:["80s","không cần ảnh"], okNoAsset:true,
    sub:"Truyện dân gian kể kiểu sách tranh, có câu lặp cho bé", art:"kids", layout:"notes", meshName:"STORYBOOK PAGES 3D",
    canDo:"Biến một truyện kể thành 7 cảnh sách tranh: nhân vật gần gũi, có câu lặp lại để bé đọc theo, bài học nhẹ nhàng ở cuối và giọng đọc truyền cảm.",
    need:"Tên truyện + nguồn truyện (dân gian hoặc tự sáng tác) + 1 bài học nhỏ — không cần ảnh.",
    result:"Video 80 giây kể chuyện sách tranh cho bé 3–8 tuổi, có câu lặp lại và bài học ý nghĩa.",
    forWho:"Phụ huynh kể chuyện cho con trước giờ ngủ, giáo viên mầm non, người làm kênh thiếu nhi.",
    ideas:["Kể truyện dân gian Củ Cải Trắng cho con 4 tuổi trước khi ngủ","Con tôi mê ngụ ngôn Kiến và Bồ Câu, làm thành video đi","Kể sự tích Bánh Chưng Bánh Dày dịp Tết cho bé 6 tuổi"],
    example:"“Kể truyện Củ Cải Trắng” → 7 cảnh sách tranh → câu lặp “Trời lạnh rồi, mình cùng chia sẻ nhé!” → bài học biết quan tâm bạn bè." },
  { id:"food-recipe", name:"Món ăn 30 giây", cat:"edu", tags:["25s","1–3 ảnh"], okNoAsset:true,
    sub:"Mở đầu bằng món ăn hoàn chỉnh, tiếp theo là 3 bước nấu", art:"food", layout:"photos", meshName:"RECIPE BOWL 3D",
    canDo:"Hướng dẫn nấu một món trong 3 bước: mở đầu bằng hình món ăn đã hoàn thành, mỗi bước ghi rõ định lượng nguyên liệu và số phút nấu.",
    need:"1–3 ảnh món ăn + 3 bước làm kèm lượng nguyên liệu (gram, muỗng) và thời gian nấu.",
    result:"Video công thức nấu ăn 25 giây hiện rõ định lượng từng bước để người xem làm theo ngay.",
    forWho:"Người làm kênh nấu ăn, người nội trợ, quán ăn muốn chia sẻ công thức.",
    ideas:["Làm thịt kho trứng 15 phút cho cả nhà","Chỉ tôi 3 bước làm sinh tố bơ không bị đắng","Gà rán kiểu Hàn 20 phút thì làm thế nào"],
    example:"“Thịt kho trứng 15 phút” → mở bằng ảnh đĩa thịt kho → 300g ba chỉ · 2 quả trứng · 15 phút → 3 bước nấu gọn gàng." },
  { id:"book-summary", name:"Tóm tắt sách 90 giây", cat:"edu", tags:["70s","không cần ảnh"], okNoAsset:true,
    sub:"1 câu trích dẫn hay → 3 bài học → 1 việc áp dụng ngay", art:"book", layout:"notes", meshName:"OPEN BOOK 3D",
    canDo:"Tóm gọn một cuốn sách thành 3 ý cốt lõi: mở đầu bằng một câu trích dẫn đáng nhớ, mỗi ý kèm ví dụ gần gũi, kết bằng 1 việc áp dụng được ngay.",
    need:"Tên sách + tên tác giả + 1 câu trích dẫn ngắn + 3 ý chính — không cần ảnh.",
    result:"Video 70 giây tóm tắt sách với 3 bài học rõ ràng và ghi đầy đủ tên tác giả.",
    forWho:"Người yêu sách, chủ kênh chia sẻ sách, giáo viên, người đọc muốn lưu lại ý hay.",
    ideas:["Tóm tắt Trầm Tưởng của Marcus Aurelius trong 3 ý","Cuốn Atomic Habits có gì áp dụng được ngay?","Làm video 90 giây về Nhà Giả Kim cho kênh đọc sách"],
    example:"“Trầm Tưởng” (Marcus Aurelius) → câu trích dẫn mở đầu → 3 bài học kèm ví dụ đời thường → tối nay viết ra 3 điều mình biết ơn." },
  { id:"travel-spot", name:"Điểm đến du lịch", cat:"story", tags:["45s","4–8 ảnh"], okNoAsset:true,
    sub:"Lịch trình khám phá bằng ảnh thật, chia rõ theo từng buổi", art:"travel", layout:"photos", meshName:"MAP PIN 3D",
    canDo:"Giới thiệu một điểm đến trong 45 giây: mở bằng bức ảnh đẹp nhất, chia lịch trình Sáng – Chiều – Tối, nêu lý do nên ghé từng nơi và 1 lưu ý thực tế.",
    need:"4–8 ảnh chụp địa điểm + lịch trình gợi ý theo buổi + 1 kinh nghiệm thực tế.",
    result:"Video 45 giây giới thiệu lịch trình du lịch gọn gàng để người xem lưu lại đi theo.",
    forWho:"Người làm nội dung du lịch, chủ homestay, hướng dẫn viên địa phương.",
    ideas:["Ninh Bình 2 ngày 1 đêm, đi 4 điểm vừa sức","Đà Lạt 3 ngày cho người không lái xe","Quy Nhơn cuối tuần: bãi biển nào vắng và đẹp"],
    example:"“Ninh Bình 2 ngày” → mở bằng ảnh Tràng An → sáng Hoa Lư → chiều Tam Cốc → sáng hôm sau Hang Múa → lưu ý mang giày đế bám." },
  { id:"hiring", name:"Tuyển dụng", cat:"sell", tags:["30s","không cần ảnh"], okNoAsset:true,
    sub:"Video tuyển dụng 30 giây: rõ mức lương, công việc và cách nộp", art:"hiring", layout:"board", meshName:"JOB CARD 3D",
    canDo:"Gói trọn thông tin tuyển dụng vào 30 giây: mức lương hiện ngay đầu video, 3 đầu việc chính, 3 yêu cầu, quyền lợi và hạn nhận hồ sơ.",
    need:"Vị trí tuyển + mức lương + 3 công việc + 3 yêu cầu + quyền lợi + số liên hệ nhận hồ sơ.",
    result:"Video tuyển dụng 30 giây rõ ràng để đăng TikTok/Facebook, giúp ứng viên nắm bắt thông tin ngay.",
    forWho:"Chủ cửa hàng, xưởng sản xuất, quán ăn, doanh nghiệp nhỏ cần tuyển người nhanh.",
    ideas:["Tuyển thủ kho xưởng cà phê, 9–12 triệu, bao ăn ca","Cần 2 bạn pha chế ca chiều, không cần kinh nghiệm","Tuyển kế toán bán thời gian cho shop online"],
    example:"“Tuyển thủ kho 9–12 triệu” → 3 việc chính → 3 yêu cầu → bao ăn ca, thử việc 2 tháng → nhắn Zalo trước 20/11." },
  { id:"learning-path", name:"Lộ trình học", cat:"edu", tags:["26s","không cần ảnh"], okNoAsset:true,
    sub:"Chia mục tiêu lớn thành 4 chặng theo tuần để dễ bắt đầu", art:"path", layout:"board", meshName:"PATH STEPS 3D",
    canDo:"Chia một mục tiêu học tập hoặc rèn luyện thành 3–4 cột mốc theo tuần: mỗi tuần có mục tiêu cụ thể và cách tự kiểm tra kết quả.",
    need:"Mục tiêu cần đạt + tổng số tuần + 3–4 cột mốc theo từng giai đoạn.",
    result:"Video 26 giây tóm tắt lộ trình theo từng tuần, giúp người xem biết ngay tuần đầu tiên cần làm gì.",
    forWho:"Giáo viên, huấn luyện viên cá nhân, người chia sẻ kỹ năng học tập.",
    ideas:["Từ 0 đến chạy 5km trong 8 tuần","Học Excel cơ bản trong 4 tuần, mỗi ngày 20 phút","Tự pha được 5 món cà phê trong 6 tuần"],
    example:"“Từ 0 đến chạy 5km trong 8 tuần” → Tuần 1–2: đi bộ nhanh 20 phút → Tuần 3–4: chạy 1 phút đi bộ 2 phút → Tuần 5–6: chạy liền 15 phút → Tuần 7–8: hoàn thành 5km." },
  { id:"myth-busting", name:"Gỡ hiểu lầm", cat:"edu", tags:["30s","không cần ảnh"], okNoAsset:true,
    sub:"Nêu một lầm tưởng phổ biến, giải thích sự thật kèm dẫn chứng", art:"myth", layout:"board", meshName:"MYTH → FACT",
    canDo:"Làm rõ một hiểu lầm thường gặp: nêu quan niệm sai, đóng dấu đính chính, đưa ra 2 dẫn chứng có nguồn xác thực rồi kết lại sự thật ngắn gọn.",
    need:"Quan niệm hay nhầm + sự thật đúng + 2 dẫn chứng kèm nguồn tham khảo.",
    result:"Video 30 giây đính chính thông tin rõ ràng, có nguồn đối chiếu đáng tin cậy.",
    forWho:"Người làm nội dung sức khoẻ, mẹo tiêu dùng, kỹ thuật, giáo viên.",
    ideas:["Sạc điện thoại qua đêm có làm chai pin?","Uống cà phê chiều tối có gây mất ngủ cho mọi người?","Đèn LED tiết kiệm điện hơn đèn thường bao nhiêu?"],
    example:"“Sạc qua đêm làm chai pin?” → Đính chính: Máy tự ngắt khi đầy 100%, kẻ thù thật sự của pin là nhiệt độ cao trên 35°C (theo hướng dẫn của Apple)." },
  { id:"product-launch", name:"Ra mắt sản phẩm", cat:"sell", tags:["15s","ảnh sản phẩm"], okNoAsset:true,
    sub:"Video 15 giây: vấn đề của khách → giải pháp → mức giá → nơi mua", art:"launch", layout:"board", meshName:"LAUNCH 15S",
    canDo:"Dựng video ngắn 15 giây giới thiệu sản phẩm mới: mở đầu bằng bất tiện thường gặp, giới thiệu sản phẩm giải quyết, báo giá rõ ràng và cách đặt mua.",
    need:"Tên sản phẩm + 3–6 ảnh chụp (nếu có) + điểm nổi bật nhất + giá bán + kênh đặt hàng.",
    result:"Video 15 giây cô đọng, xem không bật tiếng vẫn đọc rõ công dụng, mức giá và nơi mua.",
    forWho:"Chủ shop, thương hiệu mới ra mắt món hàng, người bán hàng online.",
    ideas:["Nồi chiên không dầu 5 lít — 1.290.000đ","Sổ tay bìa da khâu tay 120 trang","Khoá học Excel ứng dụng trong 4 tuần"],
    example:"“Chiên cá xong cả bếp ám mùi dầu?” → Nồi chiên khí nóng 360° hạn chế bắn mỡ → 1.290.000đ → Nhắn Zalo nhận ưu đãi." },
  { id:"english-listening", name:"Luyện nghe tiếng Anh", cat:"edu", tags:["40s","không cần ảnh"], okNoAsset:true,
    sub:"Nghe đoạn hội thoại ngắn, hiện nghĩa tiếng Việt và 1 câu hỏi kiểm tra", art:"listen", layout:"board", meshName:"LISTEN A2",
    canDo:"Dựng bài luyện nghe ngắn: đọc chậm từng câu tiếng Anh kèm chữ chạy theo giọng, hiện nghĩa tiếng Việt, kết thúc bằng 1 câu hỏi trắc nghiệm.",
    need:"3–8 câu tiếng Anh giao tiếp + nghĩa tiếng Việt + 1 câu hỏi ôn tập cuối bài.",
    result:"Video 30–45 giây giúp người học vừa luyện nghe vừa tự kiểm tra mức độ hiểu bài.",
    forWho:"Giáo viên tiếng Anh, người làm kênh dạy ngoại ngữ, người tự học giao tiếp.",
    ideas:["Chủ đề: Đi chợ cuối tuần (A Saturday market)","Chủ đề: Làm thủ tục tại sân bay (At the airport)","Chủ đề: Cuộc gọi hẹn lịch họp (A phone call about a meeting)"],
    example:"Bài nghe “Đi chợ cuối tuần” → 5 câu tiếng Anh đọc rõ từng từ → câu hỏi cuối bài: “Linh đã mua gì ở chợ?” → Đáp án B." },
  { id:"system-decode", name:"Giải mã hệ thống", cat:"edu", tags:["60–150s","không cần ảnh"], okNoAsset:true,
    sub:"Sơ đồ 3–5 bước cho thấy một hệ thống vận hành và điểm hay bị nghẽn", art:"system", layout:"board", meshName:"SYSTEM → BLOCKS",
    canDo:"Chia một quy trình hoặc hệ thống phức tạp thành 3–5 trạm nối tiếp nhau, minh hoạ đường đi từ đầu đến cuối và chỉ ra khâu dễ bị tắc nghẽn nhất.",
    need:"Tên hệ thống/quy trình + 3–5 bước chính + 1 điểm hay gặp sự cố và nguyên nhân.",
    result:"Video 60–150 giây có sơ đồ trực quan giúp người xem hiểu ngay quy trình vận hành.",
    forWho:"Người làm nội dung kỹ thuật, quản lý vận hành, đào tạo nội bộ tại xưởng/công ty.",
    ideas:["Một đơn hàng online đi qua 5 trạm nào trước khi tới tay bạn","Dây chuyền đóng gói cà phê: dán nhầm tem thì kẹt ở khâu nào","Quy trình duyệt một bộ hồ sơ gồm mấy bước"],
    example:"“Đơn hàng online đi qua 5 trạm”: Nhận đơn → Kho lấy hàng → Trạm phân loại → Giao bưu cục tỉnh → Giao tận nhà; giải thích vì sao hay chậm ở trạm phân loại." },
  { id:"whiteboard-draw", name:"Vẽ tay bảng trắng", cat:"edu", tags:["25–35s/cảnh","không cần ảnh"], okNoAsset:true,
    sub:"Bài giảng bảng trắng, nét vẽ hiện dần theo từng ý giảng giải", art:"whiteboard", layout:"board", meshName:"DRAW → EXPLAIN",
    canDo:"Dựng bài giảng trên nền bảng trắng: nét bút vẽ sơ đồ và ghi chú hiện ra đúng lúc giọng đọc nhắc tới, giữ trọn sơ đồ ở cuối cảnh để người xem dễ nhớ.",
    need:"Chủ đề bài giảng + 3–5 ý chính theo thứ tự muốn vẽ lên bảng — không cần ảnh.",
    result:"Video bài giảng bảng trắng rõ ràng, nét vẽ đi kèm giọng đọc và phụ đề đầy đủ.",
    forWho:"Giáo viên, giảng viên, người làm khoá học, người chia sẻ kiến thức kinh doanh.",
    ideas:["Cách tính giá vốn một món ăn gồm 3 phần nào","Quy trình 5 bước xử lý khi khách phàn nàn","Ba điều cần kiểm tra trước khi đặt cọc thuê mặt bằng"],
    example:"“Cách tính giá vốn một món hàng”: vẽ 3 ô Nguyên liệu + Công làm + Chi phí mặt bằng → cộng lại thành Giá vốn → khoanh tròn những khoản chủ quán hay quên tính." },
  { id:"beat-motion", name:"Motion theo nhịp nhạc", cat:"story", tags:["15–60s","chỉ nhạc"], okNoAsset:true,
    sub:"Chữ và hình khối chuyển động khớp theo từng phách nhạc sôi động", art:"beat", layout:"board", meshName:"BEAT → CUT",
    canDo:"Dựng video mở đầu hoặc giới thiệu ngắn: các câu chữ ngắn gọn và mảng màu nhảy khớp theo tiết tấu bản nhạc, không cần thu âm giọng đọc.",
    need:"Tối đa 6 câu chữ ngắn gọn (mỗi câu 2–5 từ) muốn xuất hiện theo nhịp nhạc.",
    result:"Video 15–60 giây giàu năng lượng, dùng làm đoạn mở đầu kênh, giới thiệu sự kiện hoặc khoá học.",
    forWho:"Chủ kênh sáng tạo, nhãn hàng làm video mở màn, người giới thiệu sự kiện.",
    ideas:["Đoạn giới thiệu 30 giây cho khoá học chụp ảnh bằng điện thoại","Video mở màn 20 giây cho kênh âm nhạc","Đếm ngược 15 giây báo hiệu ngày mở bán sản phẩm mới"],
    example:"5 khung chữ nối tiếp theo nhịp trống: “LÀM VIDEO” → “TỪ THỨ BẠN CÓ” → “KHÔNG CẦN MÁY QUAY” → “CHỈ CẦN ĐIỆN THOẠI” → “BẮT ĐẦU NGAY”." },
  { id:"math-formula", name:"Giải thích công thức toán", cat:"edu", tags:["45–120s","không cần ảnh"], okNoAsset:true,
    sub:"Giải thích ý nghĩa từng ký hiệu trong công thức kèm hình vẽ minh hoạ", art:"formula", layout:"board", meshName:"SYMBOL → SHAPE",
    canDo:"Bóc tách một công thức toán hoặc tài chính: gọi tên từng ký hiệu, vẽ đồ thị hoặc hình học minh hoạ ngay bên dưới và thay số vào một ví dụ thực tế.",
    need:"Tên công thức + ý nghĩa các ký hiệu + 1 bài toán ví dụ thực tế — không cần ảnh.",
    result:"Video 45–120 giây giúp người học hiểu bản chất công thức và biết áp dụng vào bài toán thật.",
    forWho:"Giáo viên toán, người dạy tài chính cá nhân, sinh viên, kênh kiến thức phổ thông.",
    ideas:["Giải thích công thức lãi kép: vì sao tiền sinh lời nhanh sau 10 năm","Định lý Pythagore nhìn qua diện tích 3 hình vuông","Ý nghĩa công thức tính chỉ số BMI của cơ thể"],
    example:"“Công thức lãi kép”: giải thích Vốn gốc, Lãi suất, Số năm → vẽ đường cong tăng trưởng theo thời gian → ví dụ gửi 10 triệu/tháng sau 10 năm." },
  { id:"niche-explainer", name:"Giải thích ngắn theo ngách", cat:"edu", tags:["60–90s","không cần ảnh"], okNoAsset:true,
    sub:"Nhân vật dẫn chuyện riêng + bảng số liệu trả lời một câu hỏi chuyên sâu", art:"mascot", layout:"board", meshName:"MASCOT → NUMBER",
    canDo:"Dựng video 60–90 giây giải đáp một thắc mắc chuyên môn: có nhân vật dẫn dắt, 3 ý trả lời kèm bảng so sánh số liệu, 1 sai lầm hay gặp và 1 mẹo áp dụng ngay.",
    need:"1 câu hỏi chuyên môn + 3 ý giải đáp có con số cụ thể + 1 lỗi người mới hay mắc.",
    result:"Video 60–90 giây sinh động, giúp kiến thức chuyên ngành hẹp trở nên dễ xem và dễ nhớ.",
    forWho:"Chủ kênh chia sẻ kinh nghiệm nghề nghiệp, thú vui chuyên sâu (chạy bộ, thuỷ sinh, pha chế, sửa xe...).",
    ideas:["Chạy bộ 5km lần đầu: 3 cách giữ nhịp thở không bị hụt hơi","Nuôi tép cảnh: 3 thông số nước phải kiểm tra trước khi thả","Bảo dưỡng xe tay ga: 3 tiếng kêu báo hiệu cần kiểm tra dây curoa"],
    example:"“Chạy 5km lần đầu”: giữ tốc độ 6 phút/km → so sánh chạy đều sức với chạy nhanh đầu giờ → lưu ý khởi động 5 phút và tránh tăng tốc 500m đầu." },
  { id:"stickman-meme", name:"Meme động người que", cat:"story", tags:["8s","vuông 1:1","không cần ảnh"], okNoAsset:true,
    sub:"Hoạt hình người que nét vẽ tay, tình huống hài hước 8 giây lặp lại", art:"stickman", layout:"board", meshName:"LOOP → TWIST",
    canDo:"Dựng clip vuông 8 giây vui nhộn: nhân vật người que vẽ tay gặp một tình huống đời thường và cái kết bất ngờ, chỉ dùng nhạc và hiệu ứng âm thanh.",
    need:"1 câu tiêu đề ngắn (dưới 5 từ) + tình huống mở đầu và cú ngoặt hài hước ở cuối.",
    result:"Video vuông 1080×1080 dài 8 giây, tự động lặp mượt mà để đăng bài tương tác trên trang cá nhân hoặc fanpage.",
    forWho:"Quản trị viên fanpage, người xây kênh giải trí, chủ shop muốn làm nội dung vui vẻ gần gũi.",
    ideas:["Khi lương vừa về tài khoản (tiền bay ra trả hoá đơn trong 3 giây)","Định đi ngủ lúc 10 giờ tối nhưng cầm điện thoại lên đến 2 giờ sáng","Khi khách bảo để anh hỏi ý kiến vợ rồi báo lại"],
    example:"“Lương về rồi”: người que mở ví mừng rỡ → các tờ hoá đơn bay tới hút sạch tiền → tiêu đề “LƯƠNG VỀ RỒI” hiện lên." },
  { id:"science-paper", name:"Giải thích bài báo khoa học", cat:"edu", tags:["3–5 phút","biểu đồ dần"], okNoAsset:true,
    sub:"Tóm tắt nghiên cứu khoa học: cách thử nghiệm, biểu đồ kết quả và lưu ý", art:"chart", layout:"board", meshName:"PAPER → CHART",
    canDo:"Dựng video 3–5 phút giải thích một nghiên cứu khoa học: nêu câu hỏi nghiên cứu, số người tham gia, vẽ biểu đồ kết quả theo lời đọc và nêu phạm vi áp dụng.",
    need:"Tên nghiên cứu (hoặc link bài báo) + 2–4 con số kết quả chính + quy mô khảo sát.",
    result:"Video 3–5 phút trình bày nghiên cứu khoa học bằng biểu đồ trực quan, dễ hiểu và có trích dẫn rõ ràng.",
    forWho:"Người làm nội dung khoa học, bác sĩ, giảng viên, sinh viên thuyết trình nghiên cứu.",
    ideas:["Tóm tắt nghiên cứu về giấc ngủ giúp củng cố trí nhớ dài hạn","Giải thích nghiên cứu về thói quen đi bộ 7.000 bước mỗi ngày","Phân tích báo cáo so sánh hiệu quả của 3 phương pháp học ngoại ngữ"],
    example:"“Giấc ngủ và trí nhớ” — tóm tắt thí nghiệm của Walker (2002), vẽ 3 biểu đồ so sánh nhóm ngủ đủ giấc và nhóm thức trắng." },
  /* 20/12/2026: 7 kit đợt 1 và đợt 2 (Three.js, SVG isometric, sơ đồ), anh Long duyệt đưa lên giao diện công khai. */
  { id:"factory-sim-3d", name:"Mô phỏng nhà máy 3D", cat:"edu", tags:["25s", "không cần ảnh"], okNoAsset:true,
    sub:"Nhà máy 3D thu nhỏ chạy mô phỏng thật, tự chỉ ra trạm nghẽn", art:"system", layout:"board", meshName:"DES FACTORY 3D",
    canDo:"Dựng dây chuyền nhà máy 3D thu nhỏ chạy mô phỏng sự kiện rời rạc: máy quay bay tới trạm nghẽn, thêm máy rồi xem sản lượng dự báo thay đổi.",
    need:"Tên sản phẩm + sản lượng mục tiêu mỗi ngày + số ca + 6–10 trạm kèm thời gian xử lý từng trạm.",
    result:"Video dọc 9:16 khoảng 25 giây; sản lượng và trạm nghẽn đều do bộ mô phỏng tính ra.",
    forWho:"Chủ xưởng, kỹ sư sản xuất, người làm nội dung về vận hành.",
    ideas:["Dây chuyền lắp drone 400 chiếc mỗi ngày","Xưởng may 2 ca đang kẹt ở khâu nào","Bếp trung tâm nấu 1.000 suất cơm trưa"],
    example:"“Dây chuyền lắp drone”: 9 trạm, 2 ca, mục tiêu 400 chiếc/ngày → thêm 1 máy ở trạm nghẽn chỉ tăng 534 lên 538 → gỡ cả hai trạm mới lên 584 chiếc/ngày." },
  { id:"machine-sim-3d", name:"Mô phỏng máy 3D", cat:"edu", tags:["28s", "không cần ảnh"], okNoAsset:true,
    sub:"Máy móc 3D chất liệu thật: lắp ráp, chạy thử, tháo rời, số liệu do bộ giải vật lý tính", art:"tech", layout:"board", meshName:"PBR SOLVER 3D",
    canDo:"Dựng video máy móc 3D chất liệu thật: lắp từng bộ phận, chạy thử, tháo rời, cắt mặt cắt đặc; con số trên màn hình do bộ giải vật lý tính ra.",
    need:"Tên máy hoặc động cơ + 3–4 chế độ muốn xem (chạy thử, tháo rời, hỏng một bộ phận).",
    result:"Video dọc 9:16 khoảng 28 giây, máy 3D xoay chậm, chữ và số liệu đổi theo từng chế độ.",
    forWho:"Người làm nội dung kỹ thuật, giáo viên cơ khí, kênh giải thích máy móc.",
    ideas:["Động cơ phản lực turbofan chạy thử mặt đất","Vì sao văng một cánh quạt là máy phải giữ được vỏ","Bên trong máy bơm nước gia đình"],
    example:"“Turbofan chạy thử mặt đất”: lắp từng bộ phận → mở hết cần ga, lực đẩy 237 kN → tháo rời → văng một cánh quạt, vỏ máy phải giữ được." },
  { id:"machine-teardown-3d", name:"Bung máy cơ khí 3D", cat:"edu", tags:["26s", "không cần ảnh"], okNoAsset:true,
    sub:"Cụm cơ khí 3D bung từng chi tiết, đồng hồ và tiếng máy chạy khớp chuyển động", art:"teardown", layout:"board", meshName:"TEARDOWN 3D",
    canDo:"Bóc tách một cụm cơ khí 3D: các chi tiết bung ra rồi lắp lại, đồng hồ số liệu và tiếng máy chạy khớp đúng chuyển động.",
    need:"Tên cụm máy (động cơ, hộp số, máy bơm) + thứ tự các chi tiết muốn bung ra.",
    result:"Video dọc 9:16 khoảng 26 giây, máy 3D bung ra và lắp lại, có tiếng cơ khí đồng bộ.",
    forWho:"Người làm nội dung kỹ thuật, thợ máy, giáo viên cơ khí.",
    ideas:["Động cơ V8 trục khuỷu chữ thập","Hộp số sàn đổi số thế nào","Piston và xi lanh trong một chu kỳ 4 thì"],
    example:"“Động cơ V8”: bốn thì, thứ tự nổ 1-8-4-3-6-5-7-2 → bung trục khuỷu, piston, thanh truyền → lắp lại và chạy." },
  { id:"anatomy-3d", name:"Giải phẫu kỹ thuật isometric", cat:"edu", tags:["30s", "không cần ảnh"], okNoAsset:true,
    sub:"Vật thể kỹ thuật vẽ isometric, chỉ từng bộ phận kèm thông số, có hiệu ứng WebGL", art:"tech", layout:"board", meshName:"ISO ANATOMY",
    canDo:"Dựng một vật thể kỹ thuật dạng isometric: lần lượt chỉ từng bộ phận kèm thông số, kết bằng cảnh vận hành như đánh lửa.",
    need:"Tên vật thể (máy, linh kiện, thiết bị) + 6–11 bộ phận theo thứ tự muốn giải thích.",
    result:"Video dọc 9:16 khoảng 30 giây, từng bộ phận sáng lên kèm chú thích tiếng Việt.",
    forWho:"Người làm nội dung kỹ thuật, giảng viên, người thuyết trình sản phẩm phần cứng.",
    ideas:["Động cơ tên lửa Raptor 2 đốt metan","Bên trong một ổ cứng SSD","Máy nén điều hoà gồm những gì"],
    example:"“Raptor 2”: 11 bộ phận lần lượt từ khớp lái tới loa phụt → đánh lửa, buồng đốt 287 bar → tắt máy." },
  { id:"anima-science", name:"Khoa học & y sinh isometric", cat:"edu", tags:["24s", "không cần ảnh"], okNoAsset:true,
    sub:"Cơ chế sinh học, thần kinh, dược lý vẽ isometric, có dẫn nguồn khoa học", art:"chart", layout:"board", meshName:"ISO BIO",
    canDo:"Minh hoạ một cơ chế sinh học hay dược lý bằng mô hình isometric chuyển động; mỗi trạng thái có câu giải thích và nguồn nghiên cứu.",
    need:"Cơ chế cần giải thích + 2–3 trạng thái muốn so sánh + nguồn trích dẫn. Video luôn kèm ghi chú: nội dung giáo dục, không phải lời khuyên y tế.",
    result:"Video dọc 9:16 khoảng 24 giây, chuyển lần lượt từng trạng thái, nguồn ghi ở chân khung.",
    forWho:"Người làm nội dung khoa học, giảng viên y sinh, sinh viên.",
    ideas:["Cocaine và amphetamine cùng nhắm vào DAT","Caffeine chặn adenosine thế nào","Insulin mở cửa cho đường vào tế bào"],
    example:"“Cocaine và amphetamine”: không thuốc → cocaine chặn DAT, dopamine ứ lại trong khe → amphetamine đẩy dopamine ra ngược chiều; nguồn Giros 1996, Sulzer 2005." },
  { id:"seecode-diagram", name:"Sơ đồ động SeeCode", cat:"edu", tags:["16s", "không cần ảnh"], okNoAsset:true,
    sub:"Sơ đồ khối biên tập sạch, các ô và đường nối hiện dần theo luồng", art:"system", layout:"board", meshName:"FLOW SPEC",
    canDo:"Dựng sơ đồ luồng gọn gàng từ danh sách bước: từng ô và mũi tên hiện ra theo thứ tự, tối đa 9 ô để đọc rõ trên điện thoại.",
    need:"Tiêu đề + 4–9 bước hoặc thành phần và cách chúng nối với nhau.",
    result:"Video dọc 9:16 khoảng 16 giây, sơ đồ hiện dần rồi giữ trọn ở cuối.",
    forWho:"Người giải thích quy trình, kỹ sư, người dạy công nghệ.",
    ideas:["Một đơn hàng online đi qua những đâu","Đường đi của một email từ lúc bấm gửi","Một yêu cầu bảo hành qua mấy bộ phận"],
    example:"“Một đơn hàng online đi qua những đâu”: Bạn bấm mua → Sàn nhận đơn → Kho đóng gói → Xe trung chuyển → Bưu cục gần nhà → Shipper giao tận tay." },
  { id:"tinycharts-video", name:"Sơ đồ trạng thái vẽ tay (Phi thương mại)", cat:"edu", tags:["22s", "không cần ảnh"], okNoAsset:true,
    sub:"Sơ đồ trạng thái vẽ tay trên giấy kem, máy quay đi theo từng bước câu chuyện", art:"whiteboard", layout:"board", meshName:"STATECHART",
    canDo:"Dựng sơ đồ trạng thái vẽ tay: các bước chạy lần lượt như một câu chuyện, có nhánh rẽ và vòng lặp. Chỉ dùng phi thương mại (giấy phép PolyForm Noncommercial), không dùng cho video làm cho khách trả tiền.",
    need:"Một quy trình có nhánh rẽ hoặc vòng lặp + 4–8 bước + điều kiện ở mỗi chỗ rẽ.",
    result:"Video dọc 9:16 khoảng 22 giây, nét vẽ tay, kết ở trạng thái cuối của câu chuyện.",
    forWho:"Người dạy quy trình, người giải thích hệ thống trên kênh không thương mại.",
    ideas:["Một hộp pizza dính mỡ làm cả mẻ rác đi vòng lại","Đơn hàng bị trả về đi qua những trạng thái nào","Đèn giao thông đổi màu theo điều kiện gì"],
    example:"“Dây chuyền phân loại rác”: nam châm hút lon thép → vòi khí thổi chai nhựa → thuỷ tinh lọt qua sàng → camera soi phần còn lại → đủ ba kiện giấy, xe tải đầy." },
  { id:"cinematic-explain", name:"Clip giải thích điện ảnh", cat:"edu", tags:["30s","4–5 ảnh"], okNoAsset:true,
    sub:"Giải thích một hiện tượng trong 30 giây bằng hình ảnh giàu cảm xúc", art:"cinematic", layout:"photos", meshName:"SUNSET RAY 3D",
    canDo:"Giải thích một hiện tượng tự nhiên hoặc đời sống trong 30 giây: mở bằng câu hỏi gợi tò mò, giải thích nguyên lý qua 2–3 khung hình chiều sâu và kết lại ngắn gọn.",
    need:"1 câu hỏi hiện tượng + 2–3 câu giải thích nguyên lý + 4–5 ảnh minh hoạ (nếu có).",
    result:"Video 30 giây giải thích hiện tượng nhẹ nhàng, cuốn hút và có nguồn tham khảo rõ ràng.",
    forWho:"Kênh kiến thức thường thức, giáo viên, trang thông tin khoa học đời sống.",
    ideas:["Vì sao bầu trời lúc hoàng hôn lại chuyển sang màu đỏ cam?","Vì sao trời nồm ẩm thì sàn nhà và mặt kính lại đọng nước?","Vì sao chúng ta luôn thấy tia chớp trước khi nghe tiếng sấm?"],
    example:"“Vì sao hoàng hôn có màu đỏ?” → Câu hỏi mở đầu → Giải thích hiện tượng tán xạ ánh sáng qua lớp khí quyển dày → Kết luận ngắn gọn." },
  { id:"paper-collage", name:"Tư liệu cắt dán giấy", cat:"edu", tags:["75s","8–12 ảnh"], okNoAsset:true,
    sub:"Kể lại một hành trình hoặc chuỗi sự kiện bằng phong cách cắt dán giấy", art:"paper", layout:"photos", meshName:"PAPER LAYER 3D",
    canDo:"Giải thích một hành trình nhiều chặng trong 60–90 giây: các hình ảnh cắt rời nối với nhau bằng đường chỉ đỏ trên nền giấy, giúp câu chuyện khô khan trở nên cuốn hút.",
    need:"Chủ đề hành trình + 6–10 bước nối tiếp nhau + bộ ảnh minh hoạ các bước (nếu có).",
    result:"Video 60–90 giây phong cách cắt dán báo chí độc đáo, dẫn dắt người xem đi qua từng mắt xích.",
    forWho:"Kênh giải thích chuyên sâu, trang tin tức, thương hiệu muốn kể hành trình làm ra sản phẩm.",
    ideas:["Một vỏ chai nhựa đi về đâu sau khi bạn bỏ vào thùng rác tái chế?","Hành trình hạt cà phê từ nông trại Tây Nguyên tới ly cà phê buổi sáng","Tiền điện hàng tháng được tính qua các bậc thang như thế nào?"],
    example:"“Hành trình tái chế chai nhựa”: Thùng phân loại → Trạm thu gom → Xưởng nghiền nhỏ → Hạt nhựa tái sinh → Sản phẩm mới." },
  { id:"woodcut-film", name:"Phim tranh khắc biên tập", cat:"story", tags:["3 phút","12–18 hình"], okNoAsset:true,
    sub:"Kể một câu chuyện chiều sâu bằng phong cách tranh khắc cổ điển, nhịp chậm", art:"woodcut", layout:"panels", meshName:"ENGRAVING 3D",
    canDo:"Dựng video 2,5–3 phút mang màu sắc trầm lắng: mở đầu bằng một câu hỏi lớn, đi qua 3 góc nhìn phân tích và khép lại bằng một suy ngẫm sâu sắc.",
    need:"Chủ đề suy ngẫm + 3 luận điểm chính + 1 góc nhìn đối chiếu — có thể kèm bộ tranh/ảnh minh hoạ.",
    result:"Video 2,5–3 phút sâu lắng, hình ảnh đồng nhất theo tông màu giấy cổ điển và chữ có chân trang nhã.",
    forWho:"Người làm nội dung văn hoá, lịch sử, triết lý sống, giảng viên, chuyên mục góc nhìn.",
    ideas:["Lửa — phát minh đầu tiên dạy con người biết kiên nhẫn chờ đợi","Vì sao các làng nghề truyền thống vẫn giữ những nghi thức cổ xưa?","Câu chuyện đằng sau những món đồ thủ công làm bằng tay suốt nhiều tháng"],
    example:"“Lửa dạy con người biết chờ” → Mở đầu bên bếp lửa → 3 góc nhìn: nấu chín thức ăn, sưởi ấm, thắp sáng đêm tối → Suy ngẫm kết bài." },
  { id:"animated-lecture", name:"Bài giảng hoạt hình", cat:"edu", tags:["3 phút","không cần ảnh"], okNoAsset:true,
    sub:"Nhân vật hoạt hình đứng cạnh bảng giấy, vẽ dần sơ đồ theo lời giảng", art:"whiteboard", layout:"board", meshName:"LECTURE BOARD 3D",
    canDo:"Dựng bài giảng 2–3 phút sinh động: nhân vật hoạt hình đứng bên bảng giấy ấm, nét vẽ minh hoạ hiện dần theo từng ý giảng giải và chốt lại 1 bài học cốt lõi.",
    need:"Chủ đề bài giảng + 1 thông điệp chính + 3–4 ý giải thích theo thứ tự — không cần ảnh.",
    result:"Video bài giảng hoạt hình 2–3 phút trực quan, dễ hiểu, giữ nhịp chú ý từ đầu tới cuối.",
    forWho:"Giáo viên, giảng viên, người làm khoá học trực tuyến, kênh chia sẻ kiến thức.",
    ideas:["Vì sao ghi chép bằng sơ đồ giúp nhớ lâu gấp đôi chép chữ?","Nguyên lý 80/20 áp dụng vào việc học ngoại ngữ mỗi ngày","Cách chia nhỏ một kỹ năng khó thành 3 bước tập luyện"],
    example:"“Ghi chép bằng sơ đồ” → Nhân vật vẽ 3 nhánh chính trên bảng giấy → Giải thích cơ chế ghi nhớ hình ảnh → Bài tập áp dụng ngay." },
  { id:"mascot-3d", name:"Linh vật 3D thương hiệu", cat:"sell", tags:["14s","nhân vật 3D"], okNoAsset:true,
    sub:"Giới thiệu linh vật 3D của thương hiệu: xuất hiện, tạo dáng đặc trưng và chốt logo", art:"mascot", layout:"board", meshName:"MASCOT 3D",
    canDo:"Dựng video 14 giây giới thiệu linh vật (mascot) 3D của thương hiệu: bước vào khung hình, thực hiện động tác chào đặc trưng, xoay khoe đường nét và kết bằng tên thương hiệu.",
    need:"Tên thương hiệu + tên linh vật + 1 câu khẩu hiệu ngắn (kèm ảnh hoặc mô hình linh vật nếu có).",
    result:"Video 14 giây nổi bật hình tượng linh vật 3D, làm đoạn mở đầu kênh hoặc giới thiệu nhận diện thương hiệu.",
    forWho:"Thương hiệu có nhân vật đại diện riêng, chuỗi cửa hàng, kênh sáng tạo nội dung.",
    ideas:["Ra mắt linh vật Ong Vàng của nông trại mật ong nguyên chất","Giới thiệu trợ lý ảo Mèo Máy của cửa hàng phụ kiện công nghệ","Clip chào sân 14 giây cho linh vật thương hiệu trà sữa mới"],
    example:"“Linh vật Ong Vàng chào sân” → Bước vào khung hình → Vẫy tay chào & xoay 360° → Chốt logo và khẩu hiệu thương hiệu." },
  { id:"news-reel", name:"Bản tin ảnh dọc", cat:"story", tags:["55s","5–10 ảnh"], okNoAsset:true,
    sub:"Điểm tin nóng bằng ảnh báo chí, thanh tiêu đề cố định và giọng đọc tin", art:"news", layout:"photos", meshName:"NEWS IMAGE 3D",
    canDo:"Biến một tin nóng có diễn biến thành bản tin dọc 40–55 giây: mở bằng headline, 3–5 mốc có nguồn, chốt bằng hệ quả.",
    need:"1 chủ đề tin + 3–5 mốc diễn biến kèm URL nguồn + 5–10 ảnh có quyền dùng và credit từng ảnh.",
    result:"Bản tin dọc 40–55 giây có nguồn trên hình, đọc đúng trạng thái tin, không cần footage hay người lên hình.",
    forWho:"Kênh tin TikTok/Reels/Shorts, page ngành muốn điểm tin hằng ngày mà không có footage.",
    ideas:["Một vụ sập hệ thống thanh toán diễn ra trong 6 giờ thế nào?","Giá vàng lập đỉnh: 3 mốc trong tuần","Một hãng xe điện vừa đổi giá toàn dòng"],
    example:"“Apollo 11” → 7 cảnh: phóng 16/7/1969 → phi hành đoàn → hạ cánh → đi trên Mặt Trăng → thí nghiệm → trở về → kết. 55s, −14,1 LUFS, QC pass." },
  { id:"documentary", name:"Phim tư liệu", cat:"story", tags:["8 phút","40–48 ảnh"], okNoAsset:true,
    sub:"Phim tư liệu dọc 8 phút: ảnh lưu trữ thật, mốc thời gian có nguồn, một câu hỏi đi suốt phim", art:"archive", layout:"panels", meshName:"ARCHIVE 3D",
    canDo:"Dựng phim tư liệu 8 phút theo năm hồi: mở bằng một chi tiết cụ thể, ba mốc có bằng chứng, hệ quả và mặt trái, đóng đúng câu hỏi đã mở.",
    need:"1 chủ đề có hồ sơ thật + 1 câu hỏi chạy suốt + 40–48 ảnh lưu trữ có giấy phép + mỗi mốc một URL nguồn.",
    result:"Phim tư liệu dọc 8 phút, ảnh lưu trữ có credit, không số liệu vô nguồn, không bán hàng ở cuối.",
    forWho:"Kênh chiều sâu, toà soạn không có footage quay, thương hiệu kể câu chuyện nguồn gốc.",
    ideas:["Cầu Long Biên: cây cầu đã sống lâu hơn nước Việt Nam hiện đại","Một làng nghề sống qua ba thế hệ bằng một nghề duy nhất","Con sông đổi dòng và cái chợ đi theo"],
    example:"“Cầu Long Biên” → 46 cảnh, 5 hồi, 46 ảnh Commons: gỉ sét dầm cầu → bối cảnh 1902 → xây dựng, chiến tranh, xây lại → xuống cấp và cầu mới → trả lời vì sao người ta vẫn đi bộ trên cầu. 480s, −14,6 LUFS, QC pass." },
  { id:"website-build-reel", name:"Trang web tự dựng", cat:"sell", tags:["20s","khổ ngang","cần URL site"], okNoAsset:true, aspect:"16:9",
    sub:"Trang web tự lắp từng khối, khung xương xanh kèm kích thước, con trỏ bấm đặt", art:"web", layout:"wide", meshName:"BROWSER FRAME 3D",
    canDo:"Quay màn hình dựng một trang web từ đầu: khung xương hiện dần, từng khối được kéo vào đúng chỗ, con trỏ có tên bấm đặt, kết bằng CTA rơi đúng ô.",
    need:"1 URL website đang chạy + tên 5 con trỏ (mặc định lấy tên thương hiệu và 4 sản phẩm/đội ngũ); font, màu, ảnh lấy từ chính site.",
    result:"Video 15–25 giây khổ ngang 16:9: trang web tự lắp từng khối, khung xương xanh kèm số đo, kết ở CTA.",
    forWho:"Studio thiết kế web, đội sản phẩm, người bán template muốn khoe quy trình dựng site.",
    ideas:["Tôi dựng lại trang chủ shop mất 20 giây","Từ Figma tới web chạy được trong một clip","Landing page mới của tôi lắp từng khối thế nào"],
    example:"“20 giây dựng lại trang chủ” → khung xương xanh → khối hero rơi vào → 3 card sản phẩm → footer → CTA. 20s, 1920×1080." },
];

/* Kit chưa có bộ khung tạo project (thiếu scripts/new-project.mjs hoặc template/) — ẩn khỏi lưới
   cho tới khi có khung; đồng bộ với HIDDEN_KITS trong app/kits.mjs. */
const HIDDEN_KIT_IDS = new Set(["cinematic-explain", "paper-collage", "woodcut-film", "mascot-3d", "news-reel", "documentary"]); // 24/11: ảnh mẫu lộ với mọi đề
for (let i = TYPES.length - 1; i >= 0; i--) if (HIDDEN_KIT_IDS.has(TYPES[i].id)) TYPES.splice(i, 1);
const byId = Object.fromEntries(TYPES.map(t => [t.id, t]));

/* C13-C: 48 kiểu dựng gộp thành 11 VIỆC ở tầng trình bày (kit-groups.js nạp trước file này).
   Mã kit, kits.mjs, id giữ nguyên — đây chỉ là bảng nhóm để người dùng chọn theo việc. */
const KIT_GROUPS = (typeof window !== "undefined" && Array.isArray(window.KIT_GROUPS)) ? window.KIT_GROUPS : [];
if (typeof window !== "undefined" && typeof window.checkKitGroups === "function") {
  window.checkKitGroups(TYPES.map(t => t.id));
}
const GROUP_BY_KIT = {};
KIT_GROUPS.forEach(g => (g.members || []).forEach(id => { GROUP_BY_KIT[id] = g.key; }));
const MAIN_GROUPS = KIT_GROUPS.filter(g => g.key !== "lab");
const LAB_GROUP = KIT_GROUPS.find(g => g.key === "lab") || null;

function groupOfKit(id) {
  const key = GROUP_BY_KIT[id];
  return KIT_GROUPS.find(g => g.key === key) || null;
}
function kitsOfGroup(g) {
  if (!g) return [];
  return (g.members || []).map(id => byId[id]).filter(Boolean);
}
function kitInGroup(g, id) {
  return !!g && (g.members || []).indexOf(id) > -1;
}
/* So khớp tiếng Việt không phân biệt dấu và hoa thường: "tieng anh" khớp "Dạy con tiếng Anh". */
function viNorm(s) {
  return String(s == null ? "" : s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}
function kitSearchBlob(t) {
  const g = groupOfKit(t.id);
  return viNorm([t.name, t.sub, t.result, t.forWho, t.need, t.example, (t.tags || []).join(" "),
    g ? g.name : "", g ? g.when : ""].filter(Boolean).join(" "));
}
function searchKits(q) {
  const nq = viNorm(q);
  if (!nq) return [];
  // Gõ đúng tên một việc ("bất động sản", "bán sản phẩm") thì trả cả nhóm,
  // để "san" không kéo theo hàng loạt kit chỉ vì có chữ "sản phẩm" trong mô tả.
  const groupHits = KIT_GROUPS.filter(g => viNorm(g.name).indexOf(nq) > -1);
  if (groupHits.length) {
    return TYPES.filter(t => groupHits.some(g => kitInGroup(g, t.id)));
  }
  const words = nq.split(" ").filter(Boolean);
  return TYPES.filter(t => {
    const blob = kitSearchBlob(t);
    return words.every(w => blob.indexOf(w) > -1);
  });
}

/* Danh sách các kiểu sắp ra mắt */
const COMING = [];

/* Hướng dẫn làm video riêng cho từng kiểu — hiển thị khi bấm vào 1 kiểu ở trang chủ. */
const GUIDE = {
  "life-problem": {
    prep: [
      "1 câu hỏi về vấn đề đô thị, hạ tầng, chi phí hoặc chính sách sát sườn người dân",
      "Ít nhất 2 con số thực tế có nguồn đối chiếu (số km, tổng vốn, mức phí, số phút)",
      "Không cần tự quay video — hệ thống tự vẽ bản đồ đêm và thẻ số liệu"
    ],
    steps: [
      { t: "Chọn câu mẫu hoặc gõ vấn đề cần giải thích", d: "Nhập câu hỏi mở đầu kèm 2–3 con số thực tế vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chia 6 nhịp: Câu hỏi số liệu → Bản đồ đêm → Câu đố → Cơ chế thật sự → So sánh → Câu chốt." },
      { t: "Kiểm tra số liệu và nguồn dẫn", d: "Xem lại các con số hiển thị trên bản đồ và chỉnh sửa lời đọc ngay tại chỗ nếu cần." },
      { t: "Tải video MP4", d: "Tải file MP4 chuẩn 1080×1920 về đăng kênh kiến thức đời sống hoặc đô thị." }
    ],
    tip: "Đặt một con số đối lập ngay 3 giây đầu (như 19,7 km mà có tới 14 nhà ga) sẽ giữ chân người xem ở lại tìm hiểu nguyên nhân.",
    start: "Chọn một chủ đề đời sống mẫu hoặc gõ câu hỏi kèm số liệu rồi bấm Dựng video."
  },
  "footage-bum": {
    prep: [
      "1 video clip bạn tự quay dọc điện thoại (người nói từ ngực trở lên, âm thanh rõ)",
      "Các ý chính hoặc con số đắt giá muốn gắn thẻ bum nổi trên màn hình",
      "Chừa khoảng trống phía trên đầu và dưới cằm để đặt phụ đề karaoke đẹp nhất"
    ],
    steps: [
      { t: "Tải clip tự quay lên khung Ảnh/clip", d: "Kéo thả video quay bằng điện thoại vào khung tải tệp và gõ tóm tắt chủ đề." },
      { t: "Bấm Dựng video", d: "Hệ thống tự bóc băng từng từ bằng Whisper, cắt bỏ khoảng ngập ngừng và gắn thẻ bum số liệu không che mặt." },
      { t: "Rà soát phụ đề và thẻ bum", d: "Xem lại video ngay bên dưới, chỉnh lại chữ trên thẻ bum hoặc câu phụ đề nếu muốn." },
      { t: "Tải video MP4 hoàn chỉnh", d: "Tải bản dựng sắc nét đã lọc khoảng lặng về đăng TikTok, Reels hoặc Shorts." }
    ],
    tip: "Câu đầu tiên trong clip hãy nói thẳng vào sai lầm hoặc con số gây tò mò thay vì chào hỏi để giữ chân người lướt.",
    start: "Tải clip tự quay của bạn lên, nhập ý chính muốn nhấn mạnh rồi bấm Dựng video."
  },
  "unboxing": {
    prep: [
      "4–8 ảnh chụp thật lúc mở hộp tại shop (vỏ hộp nguyên seal, bên trong hộp, cận cảnh sản phẩm, phụ kiện)",
      "3 thông số hoặc điểm ăn tiền nhất khi cầm sản phẩm trên tay",
      "Giá bán rõ ràng và kênh nhận đơn (Zalo, Shopee, TikTok Shop)"
    ],
    steps: [
      { t: "Nhập tên sản phẩm, giá và 3 điểm nổi bật", d: "Gõ mô tả lô hàng mới về kèm giá bán và cách đặt mua vào ô mô tả." },
      { t: "Đính kèm 4–8 ảnh mở hộp thực tế", d: "Tải bộ ảnh chụp tại bàn đóng hàng của shop lên khung Ảnh/clip." },
      { t: "Bấm Dựng video", d: "Hệ thống tự ghép 4 nhịp mở hộp: Rạch seal → Phụ kiện bên trong → 3 thông số chính → Báo giá & cách đặt." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra giá tiền và số Zalo trên khung cuối rồi tải MP4 về đăng bán hàng." }
    ],
    tip: "Ảnh chụp thật bằng điện thoại ngay tại kho/bàn gói hàng luôn giúp khách tin tưởng 'hàng thật y hình' hơn ảnh hãng.",
    start: "Gõ thông tin lô hàng mới, thêm 4–8 ảnh mở hộp rồi bấm Dựng video."
  },
  "news-reel": {
    prep: [
      "1 dòng tiêu đề sự kiện: Chuyện gì vừa xảy ra, ở đâu, vào thời điểm nào",
      "3–5 mốc diễn biến theo trình tự thời gian kèm nguồn thông tin xác thực",
      "5–10 ảnh tư liệu/báo chí có quyền sử dụng và ghi rõ nguồn (credit)"
    ],
    steps: [
      { t: "Nhập tiêu đề tin và 3–5 mốc diễn biến", d: "Gõ tóm tắt sự kiện và các mốc thời gian chính vào ô mô tả." },
      { t: "Thêm bộ ảnh sự kiện (nếu có)", d: "Đính kèm ảnh minh họa hoặc để hệ thống dùng bộ khung bản tin tiêu chuẩn." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng bản tin dọc 45 giây với thanh tiêu đề cố định trên đỉnh, giọng đọc tin dứt khoát và credit ảnh đầy đủ." },
      { t: "Kiểm tra mốc tin và tải MP4", d: "Soát lại các con số và trạng thái xác nhận của bản tin trước khi xuất bản." }
    ],
    tip: "3 giây đầu phải đọc thẳng tiêu đề sự kiện (Cái gì · Ở đâu · Khi nào), tuyệt đối không mở đầu bằng lời chào.",
    start: "Nhập tiêu đề bản tin và các mốc diễn biến chính rồi bấm Dựng video."
  },
  "documentary": {
    prep: [
      "1 chủ đề lịch sử, công trình, làng nghề hoặc câu chuyện có hồ sơ tư liệu thật",
      "1 câu hỏi lớn xuyên suốt từ đầu đến cuối bộ phim tư liệu",
      "Các mốc năm tháng, con số có nguồn xác thực (và bộ ảnh lưu trữ CC0/Wikimedia nếu có)"
    ],
    steps: [
      { t: "Nhập chủ đề và câu hỏi lớn của phim", d: "Gõ tên chủ đề tư liệu cùng các mốc lịch sử quan trọng vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tổ chức kịch bản theo 5 hồi: Chi tiết mở → Bối cảnh & Câu hỏi → 3 mốc bằng chứng → Hệ quả → Đóng lại câu hỏi." },
      { t: "Duyệt từng hồi và lời bình", d: "Nghe lại giọng đọc tư liệu trầm lắng, chỉnh sửa câu chữ từng cảnh ngay trong khung Version." },
      { t: "Tải phim tư liệu MP4", d: "Tải bản phim tư liệu dọc hoàn chỉnh kèm phụ đề và nguồn dẫn đầy đủ." }
    ],
    tip: "Hãy mở đầu phim tư liệu bằng một chi tiết nhỏ nhìn thấy được (như vệt gỉ sét trên dầm cầu, tiếng còi tàu) trước khi đặt câu hỏi lớn.",
    start: "Chọn chủ đề tư liệu mẫu hoặc nhập câu chuyện bạn muốn kể rồi bấm Dựng video."
  },
  "english-learning": {
    prep: [
      "1 câu tiếng Anh con hay nói sai (hoặc bấm chọn ngay câu mẫu bên dưới)",
      "Độ tuổi của con (không bắt buộc) để lời giải thích gần gũi hơn",
      "Không cần chuẩn bị ảnh hay quay video"
    ],
    steps: [
      { t: "Chọn hoặc gõ câu tiếng Anh cần sửa", d: "Bấm vào một câu gợi ý có sẵn hoặc gõ câu con bạn hay nói nhầm vào ô mô tả." },
      { t: "Bấm nút Dựng video", d: "Hệ thống tự soạn lời giải thích ngắn gọn, tra phiên âm chuẩn và đọc mẫu từng từ." },
      { t: "Xem trước và chỉnh câu chữ nếu cần", d: "Sau 1–3 phút video hiện ngay bên dưới; bạn có thể sửa chữ hiển thị hoặc lời đọc của từng cảnh." },
      { t: "Tải video MP4 về máy", d: "Tải file MP4 nét chuẩn 1080×1920 kèm ảnh bìa để mở cho con xem hoặc đăng lên kênh." }
    ],
    tip: "Mỗi video chỉ nên tập trung sửa 1–2 lỗi quen thuộc để trẻ nghe một lần là nhớ ngay.",
    start: "Bạn chỉ cần chọn một câu mẫu hoặc gõ lỗi sai vào ô trên rồi bấm Dựng video."
  },
  "farm": {
    prep: [
      "3–5 ảnh chụp thực tế món hàng tại vườn hoặc tại bếp (nên chụp dọc điện thoại)",
      "Tên món hàng và giá bán rõ ràng (ví dụ: Chôm chôm Long Khánh 45.000đ/kg)",
      "Cách thức đặt mua (nhắn Zalo, gọi điện thoại hoặc nhắn Facebook)"
    ],
    steps: [
      { t: "Mô tả ngắn về món hàng", d: "Gõ 1–2 câu nêu tên món, nguồn gốc, điểm ngon nhất, giá bán và nơi nhận đơn." },
      { t: "Đính kèm 3–5 ảnh chụp thật", d: "Kéo thả ảnh từ điện thoại hoặc máy tính vào khung Ảnh/clip bên trên." },
      { t: "Bấm Dựng video và chờ 1–3 phút", d: "Hệ thống tự chia cảnh, lồng giọng đọc ấm áp, ghép nhạc nền và tạo phụ đề khớp từng câu." },
      { t: "Xem lại và tải video", d: "Kiểm tra giá bán, số điện thoại trên video rồi bấm tải file MP4 về đăng bán." }
    ],
    tip: "Ảnh chụp tự nhiên bằng điện thoại dưới ánh sáng ban ngày luôn tạo cảm giác tin cậy hơn ảnh lấy trên mạng.",
    start: "Điền mô tả món hàng, thêm vài tấm ảnh thật rồi bấm Dựng video."
  },
  "tech": {
    prep: [
      "Chủ đề hoặc thiết bị công nghệ bạn muốn giải thích, gói gọn trong 1 câu hỏi",
      "3 điểm cải tiến hoặc con số đáng chú ý nhất",
      "Tên nguồn thông tin (hãng sản xuất hoặc trang công nghệ uy tín) để trích dẫn"
    ],
    steps: [
      { t: "Gõ chủ đề và 3 ý chính", d: "Nhập câu hỏi mở đầu kèm các thông số so sánh nổi bật vào ô mô tả video." },
      { t: "Thêm ảnh thiết bị (nếu có)", d: "Bạn có thể tải lên ảnh sản phẩm hoặc để trống cho hệ thống tự dựng bảng thông số." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chia bố cục giải thích từng ý, lồng giọng đọc và gắn nguồn ở cảnh cuối." },
      { t: "Sửa nhanh từng cảnh và tải MP4", d: "Xem lại các con số trên màn hình, chỉnh sửa nếu cần rồi xuất bản MP4." }
    ],
    tip: "Mỗi video 60 giây chỉ nên giải quyết trọn vẹn 1 câu hỏi để người xem dễ nắm bắt.",
    start: "Nhập chủ đề công nghệ bạn muốn giải thích rồi bấm Dựng video."
  },
  "option-compare": {
    prep: [
      "Tên 3–4 sản phẩm hoặc phương án đang cần đặt lên bàn cân",
      "2–3 tiêu chí so sánh (ví dụ: mức giá, độ bền, tính dễ dùng)",
      "Phương án bạn khuyên người xem nên chọn ở cuối video"
    ],
    steps: [
      { t: "Nhập các lựa chọn cần so sánh", d: "Gõ tên 3–4 lựa chọn và điểm mạnh yếu của từng bên vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự dựng bảng cột so sánh trực quan, lồng tiếng phân tích và chốt phương án đáng chọn." },
      { t: "Kiểm tra điểm số và lời kết", d: "Xem video ngay trên trang, sửa lại chữ hiển thị ở từng cảnh nếu muốn đổi ý." },
      { t: "Tải file MP4 hoàn chỉnh", d: "Nhận ngay video dọc 9:16 sắc nét để đăng tư vấn cho khách hàng hoặc cộng đồng." }
    ],
    tip: "Người xem luôn chờ câu trả lời rõ ràng ở cuối: hãy chốt cụ thể phương án nào hợp với ai.",
    start: "Gõ tên các lựa chọn bạn muốn so sánh vào ô trên rồi bấm Dựng video."
  },
  "explainer": {
    prep: [
      "3 bước công việc bạn đang làm thủ công hàng ngày",
      "Khâu tốn thời gian nhất mà bạn muốn máy móc hoặc phần mềm làm thay",
      "Không cần chuẩn bị ảnh — video dùng hình minh hoạ và nhạc nền"
    ],
    steps: [
      { t: "Mô tả 3 bước quy trình", d: "Viết ngắn gọn thứ tự 3 bước từ lúc bắt đầu đến khi hoàn tất công việc." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chuyển quy trình thành 3 chặng minh hoạ trực quan kèm chữ dẫn rõ ràng." },
      { t: "Đọc soát chữ trên từng cảnh", d: "Vì kiểu video này dùng nhạc nền nhẹ nhàng, bạn hãy xem kỹ câu chữ trên hình đã dễ hiểu chưa." },
      { t: "Tải video về máy", d: "Tải file MP4 để gửi hướng dẫn nhân viên hoặc giới thiệu giải pháp cho khách hàng." }
    ],
    tip: "Dùng đúng từ ngữ quen thuộc trong công việc hàng ngày (như sổ công nợ, phiếu kho, đơn sỉ) để người xem thấy gần gũi.",
    start: "Gõ 3 bước quy trình vào ô mô tả rồi bấm Dựng video."
  },
  "comic": {
    prep: [
      "Thông báo hoặc tin mới bạn muốn công bố (ra mắt sản phẩm, khai trương, ưu đãi)",
      "Một câu chốt ngắn gọn, hào hứng ở cuối (2–5 từ)",
      "Không bắt buộc có ảnh"
    ],
    steps: [
      { t: "Gõ thông tin cần thông báo", d: "Nhập nội dung sự kiện hoặc đợt ra mắt sản phẩm mới vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chia câu chuyện thành 4 khung truyện tranh nối tiếp nhau với nhịp nhạc sôi động." },
      { t: "Xem và tinh chỉnh lời thoại", d: "Bạn có thể đổi lại chữ trong từng khung truyện ngay bên dưới rồi bấm xuất bản mới." },
      { t: "Tải video MP4", d: "Nhận video 35 giây nổi bật để đăng thông báo thu hút sự chú ý trên mạng xã hội." }
    ],
    tip: "Mỗi khung truyện chỉ nên chứa một câu thật gọn để người xem lướt qua vẫn đọc kịp ngay.",
    start: "Nhập tin vui bạn muốn thông báo rồi bấm Dựng video."
  },
  "product-promo": {
    prep: [
      "1–6 ảnh chụp sản phẩm rõ nét, sáng sủa",
      "Tên sản phẩm và mức giá bán muốn làm nổi bật",
      "Video chạy theo nhịp nhạc hiện đại, không cần thu âm giọng đọc"
    ],
    steps: [
      { t: "Gõ tên sản phẩm và mức giá", d: "Nhập thông tin mặt hàng, giá bán và ưu đãi (nếu có) vào ô mô tả hoặc mục Tuỳ chọn bán hàng." },
      { t: "Tải lên 1–6 ảnh sản phẩm", d: "Kéo thả các ảnh chụp sản phẩm đẹp nhất của shop vào khung Ảnh/clip." },
      { t: "Bấm Dựng video", d: "Hệ thống tự ghép ảnh chuyển động theo nhịp nhạc, đặt bảng giá và thông tin liên hệ rõ ràng." },
      { t: "Tải MP4 đăng bán ngay", d: "Xem lại video 20 giây hoàn chỉnh và tải về đăng lên TikTok, Reels hoặc gửi khách." }
    ],
    tip: "Chọn các tấm ảnh có cùng tông màu nền sẽ giúp video nhìn đồng bộ và bắt mắt hơn nhiều.",
    start: "Tải ảnh sản phẩm lên, điền mức giá rồi bấm Dựng video."
  },
  "profile-intro": {
    prep: [
      "3 cột mốc đáng nhớ trong công việc (năm + thành tựu hoặc số dự án đã làm)",
      "Tên nghề nghiệp, lĩnh vực chuyên môn và thông tin liên hệ",
      "1–3 ảnh chân dung hoặc ảnh làm việc thực tế (tuỳ chọn)"
    ],
    steps: [
      { t: "Nhập 3 cột mốc nghề nghiệp", d: "Gõ tóm tắt hành trình làm nghề và các con số thực tế của bạn vào ô mô tả." },
      { t: "Đính kèm ảnh (nếu có)", d: "Thêm ảnh chân dung hoặc sản phẩm tiêu biểu để hồ sơ thêm sinh động." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng video khổ ngang 16:9 lịch thiệp, trình bày rõ từng cột mốc theo dòng thời gian." },
      { t: "Kiểm tra thông tin và tải về", d: "Rà lại số năm, tên đơn vị cho thật chính xác rồi tải MP4 để gắn lên website hoặc gửi đối tác." }
    ],
    tip: "Những con số cụ thể (như 8 năm kinh nghiệm, 40 công trình hoàn thiện) luôn thuyết phục hơn lời giới thiệu chung chung.",
    start: "Gõ 3 cột mốc sự nghiệp của bạn vào ô mô tả rồi bấm Dựng video."
  },
  "big-canvas": {
    prep: [
      "Một chủ đề tổng hợp có thể chia thành 3–5 nhánh lớn",
      "Mỗi nhánh gồm 3–5 ý nhỏ ngắn gọn",
      "Không cần chuẩn bị ảnh — hệ thống tự vẽ sơ đồ tư duy"
    ],
    steps: [
      { t: "Gõ chủ đề và các nhánh chính", d: "Nhập câu hỏi trung tâm cùng các nhánh ý phụ bạn muốn giải thích vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự vẽ sơ đồ tư duy từng nhánh trên nền giấy ấm, kết hợp khung hình di chuyển theo giọng đọc." },
      { t: "Nghe lại và chỉnh sửa từng nhánh", d: "Sau khi dựng xong, bạn có thể sửa lại chữ hiển thị hoặc lời thuyết minh ở từng phần." },
      { t: "Tải video hoàn chỉnh", d: "Nhận video 90–180 giây kèm phụ đề đầy đủ để dùng cho bài giảng hoặc kênh kiến thức." }
    ],
    tip: "Giữ số lượng nhánh từ 3 đến 5 nhánh sẽ giúp sơ đồ thoáng đãng, người xem trên điện thoại đọc chữ dễ dàng.",
    start: "Nhập chủ đề bản đồ tư duy bạn muốn vẽ rồi bấm Dựng video."
  },
  "property": {
    prep: [
      "2–4 ảnh chụp thực tế căn hộ, nhà phố hoặc khu đất",
      "Tên dự án/địa chỉ và các điểm tiện ích lân cận (chợ, trường học, ga metro, sân bay)",
      "Mức giá tham khảo và số điện thoại liên hệ"
    ],
    steps: [
      { t: "Mô tả vị trí và điểm kết nối", d: "Gõ tên bất động sản cùng các địa điểm trọng tâm xung quanh vào ô mô tả." },
      { t: "Tải lên 2–4 ảnh chụp thực tế", d: "Thêm ảnh mặt tiền, phòng khách hoặc cảnh quan thực tế vào khung Ảnh/clip." },
      { t: "Bấm Dựng video", d: "Hệ thống tự ghép ảnh với bản đồ đường đi thực tế, hiển thị rõ số km và số phút di chuyển." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra tên đường, khoảng cách hiển thị trên hình rồi tải video về gửi khách." }
    ],
    tip: "Nêu rõ thời gian di chuyển tới 2–3 địa điểm quen thuộc (như cách chợ 5 phút, cách trường học 1,5 km) giúp khách hình dung vị trí nhanh nhất.",
    start: "Điền vị trí bất động sản, tải kèm vài tấm ảnh thật rồi bấm Dựng video."
  },
  "review": {
    prep: [
      "Video tour căn hộ quay dọc, đi chậm, dừng 1–2 giây trước mỗi thiết bị muốn giới thiệu",
      "Tên căn/dự án và số điện thoại liên hệ",
      "Danh sách thiết bị, tiện nghi nhìn thấy trong video (số liệu, giá chỉ khi có nguồn)"
    ],
    steps: [
      { t: "Tải video tour lên", d: "Kéo thả video tour dọc vào khung đính kèm, gõ tên căn và các thiết bị chính vào ô mô tả." },
      { t: "Xem lưới footage", d: "Bước «Lưới footage» cắt 1 khung mỗi giây để chọn chỗ dừng hình ở từng phòng." },
      { t: "Đặt nhãn thiết bị", d: "Bản dựng nhanh chỉ cắt cảnh, chưa có nhãn. Muốn có nhãn như video mẫu thì đặt trong project.json, mỗi lần dừng tối đa 3 nhãn." },
      { t: "Soát ảnh tĩnh rồi render", d: "Xem ảnh tĩnh đầu cảnh, lúc dừng và thẻ kết; đạt thì render MP4 (tự kiểm khung, âm thanh, độ to)." }
    ],
    tip: "Tên hãng chỉ ghi khi đọc được chữ trên thiết bị; giá luôn ghi «giá tham khảo» kèm tháng và nguồn.",
    start: "Tải video tour lên, gõ tên căn và thiết bị chính rồi bấm Dựng video."
  },

  "kinetic-type": {
    prep: [
      "1 cụm từ mở đầu ngắn gọn, thu hút (dưới 5 từ)",
      "1 câu trích dẫn hoặc thông điệp tâm đắc (8–14 từ) kèm 1–3 con số minh hoạ",
      "Không cần chuẩn bị ảnh hay thu âm"
    ],
    steps: [
      { t: "Nhập câu trích dẫn và số liệu", d: "Gõ thông điệp chính và các con số bạn muốn làm nổi bật vào ô mô tả." },
      { t: "Chọn phong cách màu sắc (tuỳ chọn)", d: "Có thể để hệ thống tự chọn hoặc mở mục Tuỳ chọn để đổi tông màu nền." },
      { t: "Bấm Dựng video", d: "Hệ thống tự sắp xếp nhịp chữ chuyển động khớp với tiết tấu nhạc nền trong 10–25 giây." },
      { t: "Xem thử và tải MP4", d: "Nếu muốn câu chữ gọn hơn, bạn sửa trực tiếp ở danh sách cảnh bên dưới rồi tải video." }
    ],
    tip: "Câu chữ càng ngắn và dứt khoát thì hiệu ứng chuyển động trên màn hình dọc càng đẹp mắt.",
    start: "Gõ câu thông điệp bạn muốn truyền tải vào ô trên rồi bấm Dựng video."
  },
  "saas-demo": {
    prep: [
      "3 ảnh chụp màn hình giao diện phần mềm hoặc trang web rõ nét",
      "Tên 3 tính năng quan trọng nhất giúp giải quyết việc cho khách hàng",
      "1 con số thể hiện hiệu quả thực tế (ví dụ: tiết kiệm 2 giờ/ngày, giảm 30% thao tác)"
    ],
    steps: [
      { t: "Mô tả 3 tính năng chính", d: "Gõ tên phần mềm, 3 lợi ích nổi bật và kết quả mang lại vào ô mô tả." },
      { t: "Tải lên 3 ảnh chụp màn hình", d: "Đính kèm các ảnh chụp giao diện thực tế vào khung Ảnh/clip." },
      { t: "Bấm Dựng video", d: "Hệ thống tự tạo chuyển động khung hình qua từng màn hình tính năng kèm chú thích rõ ràng." },
      { t: "Tải về bản dọc và bản ngang", d: "Kiểm tra video hoàn chỉnh và tải file MP4 để đăng mạng xã hội hoặc gắn lên trang giới thiệu." }
    ],
    tip: "Hãy ẩn hoặc làm mờ thông tin cá nhân của khách hàng trên ảnh chụp màn hình trước khi tải lên.",
    start: "Mô tả 3 tính năng phần mềm, thêm ảnh chụp màn hình rồi bấm Dựng video."
  },
  "app-teardown": {
    prep: [
      "Tên thiết bị muốn bung (vd máy pha cà phê, nồi cơm điện, tai nghe)",
      "Nếu có: 5 bộ phận và việc của từng bộ phận. Không ghi thì hệ thống tự kể các bộ phận phổ thông",
      "Nếu có: 1 ảnh thật của máy để mở đầu video"
    ],
    steps: [
      { t: "Nhập tên thiết bị", d: "Gõ tên máy vào ô mô tả, kể thêm bộ phận nào bạn muốn nhấn." },
      { t: "Thêm ảnh nếu có", d: "Không bắt buộc. Ảnh rõ nét, nền trơn sẽ mở đầu video." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng hình 3D minh hoạ, bung từng lớp và gắn nhãn việc của từng bộ phận." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra tên các bộ phận trên khung hình rồi tải video MP4 9:16 về máy." }
    ],
    tip: "Kiểu video này hợp với đồ điện tử và thiết bị gia dụng có nhiều bộ phận. Thông số chỉ hiện khi bạn tự ghi vào đề.",
    start: "Nhập tên thiết bị rồi bấm Dựng video."
  },
  "kids-story": {
    prep: [
      "Tên câu chuyện thiếu nhi bạn muốn kể (truyện dân gian, ngụ ngôn hoặc truyện tự viết)",
      "Bài học nhẹ nhàng muốn nhắn nhủ cho bé ở cuối truyện",
      "Không cần chuẩn bị ảnh — hệ thống tự minh hoạ trang sách tranh"
    ],
    steps: [
      { t: "Chọn hoặc gõ tên câu chuyện", d: "Bấm vào một gợi ý có sẵn hoặc gõ tên truyện và nội dung tóm tắt vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chia thành 7 cảnh sách tranh, tạo câu điệp khúc lặp lại vui tai và lồng giọng kể ấm áp." },
      { t: "Nghe thử và chỉnh lời kể", d: "Xem lại video ngay bên dưới; bạn có thể sửa lời kể từng cảnh cho hợp với cách gọi ở nhà." },
      { t: "Tải video MP4 cho bé", d: "Tải video hoàn chỉnh kèm phụ đề về máy để mở cho bé xem hoặc đăng kênh thiếu nhi." }
    ],
    tip: "Những câu chuyện có một câu nói vui được lặp lại 2–3 lần sẽ giúp trẻ nhỏ hào hứng đọc theo rất nhanh.",
    start: "Chọn một truyện mẫu hoặc gõ tên truyện bé thích rồi bấm Dựng video."
  },
  "food-recipe": {
    prep: [
      "1–3 ảnh chụp món ăn khi đã nấu xong (và ảnh nguyên liệu nếu có)",
      "Định lượng nguyên liệu chính (bao nhiêu gram, mấy muỗng) và thời gian nấu",
      "3 bước chế biến tóm tắt theo thứ tự"
    ],
    steps: [
      { t: "Gõ tên món và 3 bước làm", d: "Nhập tên món ăn, lượng nguyên liệu và 3 bước nấu ngắn gọn vào ô mô tả." },
      { t: "Đính kèm ảnh món ăn", d: "Tải ảnh chụp món ăn hấp dẫn nhất lên khung Ảnh/clip để mở đầu video." },
      { t: "Bấm Dựng video", d: "Hệ thống đặt hình món ăn lên giây đầu tiên, sau đó dẫn dắt qua 3 bước kèm định lượng rõ ràng." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra lại số gram, số phút nấu trên màn hình rồi tải video về chia sẻ." }
    ],
    tip: "Đặt bức ảnh món ăn hoàn chỉnh, bắt mắt nhất ở ngay cảnh mở đầu sẽ giữ chân người xem ở lại lấy công thức.",
    start: "Gõ công thức món ăn, thêm ảnh thành phẩm rồi bấm Dựng video."
  },
  "book-summary": {
    prep: [
      "Tên cuốn sách và tên tác giả bạn muốn giới thiệu",
      "1 câu trích dẫn ngắn gọn, đáng nhớ nhất trong sách",
      "3 bài học chính rút ra và 1 việc nhỏ người xem có thể áp dụng ngay"
    ],
    steps: [
      { t: "Nhập tên sách và 3 ý tâm đắc", d: "Bấm câu mẫu hoặc gõ tên sách cùng 3 điểm bạn muốn chia sẻ vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự dàn trang mở đầu bằng câu trích dẫn, giải thích 3 bài học kèm giọng đọc rõ ràng." },
      { t: "Chỉnh sửa câu chữ theo ý muốn", d: "Xem bản dựng xong, bạn có thể tinh chỉnh lại câu chữ từng cảnh ngay trên trang." },
      { t: "Tải video MP4 về máy", d: "Nhận ngay video 70 giây chỉn chu để chia sẻ lên kênh đọc sách hoặc trang cá nhân." }
    ],
    tip: "Kết thúc video bằng một hành động thật nhỏ có thể làm ngay tối nay sẽ khiến người xem muốn lưu video của bạn lại.",
    start: "Nhập tên cuốn sách bạn tâm đắc vào ô trên rồi bấm Dựng video."
  },
  "travel-spot": {
    prep: [
      "4–8 ảnh chụp cảnh đẹp tại địa điểm du lịch",
      "Lịch trình gợi ý chia theo buổi (Sáng đi đâu, Chiều ghé đâu, Ăn món gì)",
      "1 lưu ý thực tế giúp chuyến đi thuận lợi hơn (giờ mở cửa, trang phục, đường đi)"
    ],
    steps: [
      { t: "Gõ lịch trình tóm tắt", d: "Nhập tên địa điểm, số ngày đi và các điểm dừng chân theo từng buổi vào ô mô tả." },
      { t: "Tải lên 4–8 ảnh chụp chuyến đi", d: "Kéo thả các bức ảnh thực tế của bạn vào khung Ảnh/clip." },
      { t: "Bấm Dựng video", d: "Hệ thống tự sắp xếp ảnh theo dòng lịch trình, lồng giọng dẫn và chốt lưu ý hữu ích ở cuối." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra tên các địa danh trên hình rồi tải video 45 giây về đăng kênh." }
    ],
    tip: "Mỗi điểm dừng chỉ cần nêu đúng 1 lý do đáng đi nhất (ví dụ: đi buổi sáng vắng người, góc chụp đẹp) để nhịp video luôn cuốn hút.",
    start: "Gõ lịch trình gợi ý, tải ảnh chuyến đi lên rồi bấm Dựng video."
  },
  "hiring": {
    prep: [
      "Tên vị trí cần tuyển và mức thu nhập (hoặc khoảng lương)",
      "3 công việc chính hàng ngày và 3 yêu cầu đối với ứng viên",
      "Quyền lợi đi kèm (bao ăn, phụ cấp, thưởng) và số Zalo/điện thoại nhận việc"
    ],
    steps: [
      { t: "Nhập thông tin tuyển dụng", d: "Gõ vị trí, mức lương, công việc và số liên hệ vào ô mô tả." },
      { t: "Thêm ảnh nơi làm việc (tuỳ chọn)", d: "Có thể đính kèm 1–2 ảnh cửa hàng, xưởng hoặc văn phòng để ứng viên yên tâm hơn." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng video 30 giây trình bày rõ ràng: Lương → Công việc → Yêu cầu → Quyền lợi → Cách liên hệ." },
      { t: "Kiểm tra số liên hệ và tải MP4", d: "Soát kỹ mức lương và số điện thoại nhận hồ sơ trước khi tải về đăng tìm người." }
    ],
    tip: "Đưa mức lương và địa điểm làm việc lên ngay 3 giây đầu sẽ giúp bạn lọc đúng ứng viên thật sự phù hợp.",
    start: "Gõ vị trí cần tuyển, mức lương và số liên hệ rồi bấm Dựng video."
  },
  "learning-path": {
    prep: [
      "Mục tiêu cụ thể người học sẽ đạt được (ví dụ: chạy 5km, thành thạo Excel cơ bản)",
      "Tổng thời gian hoàn thành (mấy tuần, mỗi tuần mấy buổi)",
      "3–4 cột mốc tiến bộ rõ ràng từ tuần đầu tiên đến tuần cuối"
    ],
    steps: [
      { t: "Gõ mục tiêu và 4 cột mốc tuần", d: "Nhập lộ trình từ bước khởi đầu đơn giản nhất tới mục tiêu cuối cùng vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự vẽ trục lộ trình 4 chặng, lồng giọng hướng dẫn và nhấn mạnh việc cần làm ngay hôm nay." },
      { t: "Xem và tinh chỉnh từng chặng", d: "Kiểm tra nội dung các mốc tuần trên video, chỉnh lại câu chữ nếu cần." },
      { t: "Tải video MP4", d: "Tải file MP4 để gửi học viên hoặc đăng chia sẻ trên kênh dạy học của bạn." }
    ],
    tip: "Cột mốc Tuần 1 càng dễ thực hiện (chỉ mất 10–15 phút/ngày) thì người xem càng có động lực bắt đầu theo lộ trình của bạn.",
    start: "Nhập mục tiêu và các mốc tuần vào ô trên rồi bấm Dựng video."
  },
  "myth-busting": {
    prep: [
      "Một quan niệm sai lầm mà nhiều người vẫn hay truyền tai nhau",
      "Sự thật ngắn gọn, chính xác để đính chính lại",
      "2 dẫn chứng hoặc số liệu từ nguồn uy tín để giải thích vì sao"
    ],
    steps: [
      { t: "Gõ lầm tưởng và sự thật", d: "Nhập câu hiểu lầm phổ biến kèm lời giải thích đúng vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng cảnh mở đầu nêu lầm tưởng, đóng dấu đính chính và trình bày 2 bằng chứng thuyết phục." },
      { t: "Kiểm tra dẫn chứng trên hình", d: "Xem lại các con số và nguồn trích dẫn hiển thị trên video." },
      { t: "Tải video MP4", d: "Nhận video 30 giây gãy gọn, giúp người xem hiểu đúng và yên tâm chia sẻ lại." }
    ],
    tip: "Nêu thẳng quan niệm gây tranh cãi ngay câu đầu tiên sẽ khiến người xem dừng lại chờ xem câu trả lời thật sự.",
    start: "Gõ điều nhiều người hay hiểu lầm vào ô trên rồi bấm Dựng video."
  },
  "product-launch": {
    prep: [
      "Tên sản phẩm mới và bất tiện lớn nhất của khách hàng mà sản phẩm giải quyết được",
      "3–6 ảnh chụp sản phẩm thực tế (nếu có)",
      "Mức giá mở bán hoặc ưu đãi ra mắt kèm kênh đặt mua"
    ],
    steps: [
      { t: "Gõ điểm mạnh sản phẩm và mức giá", d: "Mô tả vấn đề của khách, cách sản phẩm xử lý và giá bán vào ô mô tả." },
      { t: "Tải ảnh sản phẩm lên (nếu có)", d: "Kéo thả ảnh chụp sản phẩm vào khung Ảnh/clip hoặc điền thêm ở mục Tuỳ chọn bán hàng." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng video 15 giây nhịp nhanh: Nêu vấn đề → Ra mắt sản phẩm → 3 lợi ích → Báo giá & cách đặt." },
      { t: "Tải MP4 về chạy giới thiệu", d: "Xem lại chữ trên hình đảm bảo tắt tiếng vẫn đọc rõ, rồi tải file MP4 về máy." }
    ],
    tip: "Trong video 15 giây, hãy mở đầu bằng đúng sự bất tiện mà khách hàng đang gặp mỗi ngày thay vì chỉ khen sản phẩm.",
    start: "Mô tả sản phẩm mới và mức giá ưu đãi rồi bấm Dựng video."
  },
  "english-listening": {
    prep: [
      "Một chủ đề giao tiếp tiếng Anh gần gũi (đi chợ, sân bay, gọi điện thoại, đặt bàn)",
      "3–6 câu tiếng Anh ngắn kèm nghĩa tiếng Việt (hoặc để hệ thống tự biên soạn theo chủ đề)",
      "1 câu hỏi trắc nghiệm cuối bài để người xem tự kiểm tra"
    ],
    steps: [
      { t: "Chọn chủ đề hoặc nhập các câu hội thoại", d: "Bấm chọn một chủ đề mẫu hoặc gõ các câu tiếng Anh bạn muốn đưa vào bài nghe." },
      { t: "Bấm Dựng video", d: "Hệ thống tạo giọng đọc tiếng Anh rõ chữ, cho chữ sáng dần theo câu đọc, hiện nghĩa tiếng Việt và câu đố cuối bài." },
      { t: "Nghe kiểm tra tốc độ và phụ đề", d: "Xem lại bản dựng bên dưới, có thể sửa lại câu dịch hoặc đáp án nếu muốn." },
      { t: "Tải video MP4", d: "Tải bài luyện nghe hoàn chỉnh về đăng kênh học tập hoặc gửi cho học viên." }
    ],
    tip: "Đặt một câu hỏi nhỏ ở cuối video sẽ khuyến khích người xem bình luận đáp án và nghe lại lần nữa.",
    start: "Chọn chủ đề luyện nghe hoặc nhập đoạn hội thoại rồi bấm Dựng video."
  },
  "system-decode": {
    prep: [
      "Tên một quy trình hoặc hệ thống cụ thể (xử lý đơn hàng, dây chuyền sản xuất, duyệt hồ sơ)",
      "3–5 trạm/bước nối tiếp nhau từ đầu vào đến đầu ra",
      "1 khâu dễ xảy ra chậm trễ nhất và nguyên nhân thực tế"
    ],
    steps: [
      { t: "Gõ tên hệ thống và các bước", d: "Nhập thứ tự 3–5 bước vận hành cùng điểm hay bị vướng mắc vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự vẽ sơ đồ khối kết nối các trạm, dẫn dắt đường đi và khoanh rõ điểm nghẽn kèm lời giải thích." },
      { t: "Rà soát tên các bước trên sơ đồ", d: "Kiểm tra nhãn chữ của từng khối trong video và sửa nhanh nếu cần." },
      { t: "Tải video MP4", d: "Tải file MP4 để dùng cho đào tạo nội bộ hoặc đăng kênh phân tích vận hành." }
    ],
    tip: "Đặt tên mỗi bước thật ngắn (dưới 4 từ, ví dụ: Nhận đơn → Đóng gói → Giao tuyến) để sơ đồ nhìn thoáng và dễ nhớ.",
    start: "Mô tả hệ thống gồm các bước nào và hay kẹt ở đâu rồi bấm Dựng video."
  },
  "whiteboard-draw": {
    prep: [
      "Chủ đề bài giảng hoặc kiến thức bạn muốn truyền đạt",
      "3–5 ý chính sắp xếp theo trình tự từ cơ bản đến kết luận",
      "Không cần chuẩn bị ảnh — hệ thống tự vẽ nét bút trên bảng trắng"
    ],
    steps: [
      { t: "Nhập chủ đề và các ý cần giảng", d: "Gõ nội dung bài học hoặc 3–5 bước phân tích vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tạo giọng giảng giải và vẽ dần từng sơ đồ, chữ viết lên bảng trắng khớp với lời nói." },
      { t: "Xem trước và sửa lời giảng", d: "Bạn có thể điều chỉnh lại câu chữ trên bảng hoặc lời thuyết minh của từng cảnh ngay bên dưới." },
      { t: "Tải bài giảng MP4", d: "Tải video kèm phụ đề hoàn chỉnh để gửi cho học viên hoặc đăng lên kênh chia sẻ." }
    ],
    tip: "Ở cảnh cuối cùng, sơ đồ tổng kết sẽ được giữ lại vài giây để người xem tiện chụp màn hình lưu làm ghi chú.",
    start: "Nhập chủ đề bài giảng bạn muốn vẽ lên bảng trắng rồi bấm Dựng video."
  },
  "beat-motion": {
    prep: [
      "Thông điệp ngắn bạn muốn truyền tải qua 4–6 câu chữ (mỗi câu chỉ 2–5 từ)",
      "Tinh thần của video (mạnh mẽ, hiện đại, hào hứng ra mắt)",
      "Không cần thu âm giọng đọc — chữ và hình chuyển động theo nhịp nhạc"
    ],
    steps: [
      { t: "Nhập các cụm từ muốn hiển thị", d: "Gõ thông điệp hoặc các câu khẩu hiệu ngắn gọn vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự chọn nhạc nền có tiết tấu rõ ràng và cắt chuyển khung chữ khớp đúng phách nhạc." },
      { t: "Xem thử nhịp chuyển cảnh", d: "Xem lại video vừa dựng, có thể rút gọn câu chữ ở từng cảnh để nhịp nhảy chữ dứt khoát hơn." },
      { t: "Tải video MP4", d: "Nhận ngay video mở màn hoặc giới thiệu ngắn đầy năng lượng." }
    ],
    tip: "Mỗi khung hình chỉ nên để từ 2 đến 4 chữ in hoa để tạo thị giác mạnh mẽ nhất khi chuyển cảnh theo tiếng trống.",
    start: "Gõ thông điệp ngắn gọn vào ô trên rồi bấm Dựng video."
  },
  "math-formula": {
    prep: [
      "Tên công thức toán học, vật lý hoặc tài chính bạn muốn giải thích",
      "Ý nghĩa đời thường của từng ký hiệu trong công thức",
      "1 ví dụ thay số cụ thể để người xem thấy ngay kết quả ứng dụng"
    ],
    steps: [
      { t: "Gõ tên công thức và ví dụ", d: "Nhập công thức cần giải thích và bài toán thực tế vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống trình bày từng ký hiệu, vẽ hình minh hoạ hoặc đồ thị tương ứng và tính ra kết quả ví dụ." },
      { t: "Kiểm tra ký hiệu và con số", d: "Xem kỹ các bước biến đổi và lời thuyết minh trên video, chỉnh sửa nếu cần." },
      { t: "Tải video MP4", d: "Tải bài giảng ngắn gọn về máy để chia sẻ cho học sinh hoặc đăng kênh kiến thức." }
    ],
    tip: "Đừng chỉ đọc tên ký hiệu khô khan — hãy gắn mỗi chữ cái với một hình ảnh quen thuộc (như tiền vốn, thời gian, độ dốc).",
    start: "Nhập công thức bạn muốn giải thích vào ô trên rồi bấm Dựng video."
  },
  "niche-explainer": {
    prep: [
      "Một câu hỏi thú vị trong lĩnh vực hoặc nghề nghiệp của bạn",
      "3 lời khuyên kèm theo con số cụ thể (thời gian, nhiệt độ, kích thước, chi phí)",
      "1 sai lầm người mới bắt đầu rất hay gặp phải"
    ],
    steps: [
      { t: "Nhập câu hỏi và 3 kinh nghiệm thực tế", d: "Gõ chủ đề chuyên môn cùng các con số lưu ý vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng nhân vật dẫn chuyện xuyên suốt, hiển thị thẻ số liệu so sánh và nhắc lỗi cần tránh." },
      { t: "Xem lại và tinh chỉnh từng cảnh", d: "Kiểm tra các thẻ số và lời đọc ngay bên dưới, sửa nhanh nếu muốn đổi thông số." },
      { t: "Tải video MP4", d: "Nhận video 60–90 giây sinh động để xây dựng kênh chuyên gia trong ngách của bạn." }
    ],
    tip: "Những kinh nghiệm có con số đo đếm rõ ràng (như khởi động 5 phút, nhiệt độ nước 26°C) luôn làm người xem tin tưởng tay nghề của bạn.",
    start: "Gõ câu hỏi chuyên môn bạn muốn giải đáp rồi bấm Dựng video."
  },
  "stickman-meme": {
    prep: [
      "Một tình huống đời thường hài hước (nhận lương, thức khuya, chốt đơn, đi làm)",
      "Cái kết bất ngờ tạo tiếng cười ở giây thứ 5",
      "1 dòng chữ tiêu đề ngắn gọn (dưới 5 từ)"
    ],
    steps: [
      { t: "Mô tả tình huống vui nhộn", d: "Bấm chọn một ý tưởng mẫu hoặc gõ tình huống và cú ngoặt bất ngờ vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tự vẽ hoạt hình người que trong khung vuông 1:1 dài 8 giây kèm hiệu ứng âm thanh." },
      { t: "Xem thử vòng lặp 8 giây", d: "Kiểm tra nhịp chuyển từ tình huống đầu sang cái kết và dòng chữ tiêu đề." },
      { t: "Tải MP4 về đăng tương tác", d: "Tải file MP4 nhẹ nhàng để đăng lên fanpage, hội nhóm hoặc trang cá nhân." }
    ],
    tip: "Câu chữ trên meme càng ngắn (chỉ 3–4 từ) thì người lướt mạng càng bật cười nhanh.",
    start: "Chọn một tình huống vui hoặc gõ ý tưởng của bạn rồi bấm Dựng video."
  },
  "science-paper": {
    prep: [
      "Tên bài báo nghiên cứu hoặc chủ đề khoa học bạn muốn tóm tắt",
      "2–4 số liệu kết quả quan trọng nhất và quy mô mẫu thử nghiệm",
      "Điểm giới hạn của nghiên cứu (áp dụng được cho ai, trường hợp nào cần lưu ý)"
    ],
    steps: [
      { t: "Nhập thông tin nghiên cứu", d: "Gõ tên công trình khoa học, câu hỏi nghiên cứu và các số liệu chính vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng video 3–5 phút: giới thiệu cách đo đạc, vẽ biểu đồ so sánh theo giọng đọc và nêu kết luận." },
      { t: "Rà soát biểu đồ và nguồn dẫn", d: "Xem lại từng cảnh biểu đồ và tên tác giả/năm công bố hiển thị trên màn hình." },
      { t: "Tải video MP4", d: "Tải video hoàn chỉnh kèm phụ đề để phục vụ bài giảng hoặc kênh phổ biến khoa học." }
    ],
    tip: "Luôn nhắc rõ nghiên cứu được thực hiện trên bao nhiêu người và trong điều kiện nào để thông tin chuẩn xác, khách quan.",
    start: "Nhập chủ đề hoặc kết quả nghiên cứu khoa học rồi bấm Dựng video."
  },
  "cinematic-explain": {
    prep: [
      "Một câu hỏi về hiện tượng tự nhiên, khoa học hoặc đời sống thường ngày",
      "2–3 ý giải thích nguyên nhân cốt lõi một cách dễ hiểu",
      "4–5 bức ảnh có chiều sâu liên quan tới chủ đề (hoặc để trống cho hệ thống tự chọn)"
    ],
    steps: [
      { t: "Gõ câu hỏi hiện tượng", d: "Nhập câu hỏi mở đầu và vài dòng giải thích cơ chế vào ô mô tả." },
      { t: "Đính kèm ảnh minh hoạ (nếu có)", d: "Tải lên 4–5 bức ảnh đẹp hoặc để hệ thống tự phối cảnh." },
      { t: "Bấm Dựng video", d: "Hệ thống chỉnh màu điện ảnh, tạo chuyển động khung hình chậm rãi kèm giọng đọc trầm ấm trong 30 giây." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra nhịp đọc và phụ đề rồi tải file MP4 về máy." }
    ],
    tip: "Mở đầu bằng một hiện tượng ai cũng từng nhìn thấy nhưng ít người giải thích được sẽ thu hút người xem ngay lập tức.",
    start: "Chọn một câu hỏi mẫu hoặc gõ hiện tượng bạn muốn giải thích rồi bấm Dựng video."
  },
  "paper-collage": {
    prep: [
      "Một chuỗi sự kiện nhân quả hoặc hành trình gồm 6–10 bước nối tiếp nhau",
      "Bộ ảnh chụp các vật thể hoặc chặng dừng (nếu có sẵn)",
      "Kết luận hoặc thông điệp đọng lại ở chặng cuối cùng"
    ],
    steps: [
      { t: "Mô tả các mắt xích trong hành trình", d: "Gõ câu hỏi mở đầu và thứ tự các bước chuyển dịch vào ô mô tả." },
      { t: "Tải ảnh minh hoạ (tuỳ chọn)", d: "Đính kèm các ảnh chụp liên quan vào khung Ảnh/clip nếu bạn muốn dùng hình riêng." },
      { t: "Bấm Dựng video", d: "Hệ thống tạo hiệu ứng mảnh giấy cắt dán nối với nhau bằng sợi dây đỏ, dẫn người xem đi qua từng mắt xích." },
      { t: "Xem lại và tải MP4", d: "Chỉnh sửa lại chữ trên từng chặng nếu cần rồi tải video 60–90 giây về máy." }
    ],
    tip: "Kiểu cắt dán giấy rất hợp để kể những quy trình ẩn phía sau (như đường đi của rác tái chế, hành trình làm ra một món hàng).",
    start: "Mô tả hành trình hoặc chuỗi sự kiện bạn muốn kể rồi bấm Dựng video."
  },
  "woodcut-film": {
    prep: [
      "Một chủ đề mang tính suy ngẫm, văn hoá, lịch sử hoặc câu chuyện nghề",
      "3 góc nhìn phân tích sâu sắc và 1 góc nhìn đối lập để câu chuyện đa chiều",
      "Bộ hình minh hoạ (nếu có) hoặc để hệ thống tự dựng theo tông màu khắc gỗ cổ điển"
    ],
    steps: [
      { t: "Nhập chủ đề và các luận điểm", d: "Gõ câu hỏi mở đầu cùng 3 ý phân tích chính vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng phim ngắn 2,5–3 phút với tông màu giấy trầm ấm, nhịp chuyển cảnh chậm rãi và giọng đọc sâu lắng." },
      { t: "Nghe lại và trau chuốt lời bình", d: "Xem bản dựng bên dưới, sửa lại từng câu văn cho thật tròn ý rồi bấm cập nhật phiên bản mới." },
      { t: "Tải bộ phim ngắn MP4", d: "Nhận file MP4 chất lượng cao kèm phụ đề để đăng lên các kênh nội dung chiều sâu." }
    ],
    tip: "Hãy dành cho câu kết một khoảng lặng nhỏ và một câu hỏi gợi mở để người xem cùng suy ngẫm và để lại bình luận.",
    start: "Nhập chủ đề bài luận hoặc câu chuyện bạn muốn kể rồi bấm Dựng video."
  },
  "animated-lecture": {
    prep: [
      "1 thông điệp chính duy nhất bạn muốn truyền tải trong bài giảng",
      "3–4 ý giải thích ngắn gọn theo trình tự từ dễ đến sâu",
      "Không cần chuẩn bị ảnh hay quay video"
    ],
    steps: [
      { t: "Nhập chủ đề và các ý giảng giải", d: "Chọn một chủ đề gợi ý hoặc gõ nội dung bài giảng vào ô mô tả." },
      { t: "Bấm Dựng video", d: "Hệ thống tạo nhân vật hoạt hình đứng cạnh bảng giấy và vẽ dần sơ đồ minh hoạ khớp với lời giảng." },
      { t: "Xem và chỉnh chữ trên bảng", d: "Dùng khung SoKinL AI bên dưới để chỉnh lại nhãn chữ trên bảng (tối đa 6 từ mỗi ý) hoặc lời đọc từng cảnh." },
      { t: "Tải bài giảng MP4", d: "Tải file MP4 hoàn chỉnh kèm phụ đề để đăng kênh học tập hoặc gửi cho học viên." }
    ],
    tip: "Mỗi bài giảng chỉ nên xoay quanh 1 thông điệp cốt lõi; chữ trên bảng càng ngắn gọn thì người học càng dễ theo dõi nét vẽ.",
    start: "Chọn một ý tưởng mẫu hoặc gõ chủ đề bài giảng vào ô trên rồi bấm Dựng video."
  },
  "mascot-3d": {
    prep: [
      "Tên thương hiệu và tên gọi của linh vật (mascot)",
      "1 câu khẩu hiệu ngắn gọn thể hiện cá tính thương hiệu",
      "Ảnh hoặc file linh vật (nếu có sẵn, hoặc dùng mẫu có sẵn để thử nhịp)"
    ],
    steps: [
      { t: "Mô tả linh vật và thông điệp", d: "Gõ tên linh vật, tính cách và câu chào thương hiệu vào ô mô tả." },
      { t: "Đính kèm hình linh vật (nếu có)", d: "Tải ảnh linh vật vào khung Ảnh/clip hoặc chạy thử ngay với mẫu dựng sẵn." },
      { t: "Bấm Dựng video", d: "Hệ thống dựng clip 14 giây: linh vật bước vào khung, tạo dáng đặc trưng, xoay khối 3D và chốt logo." },
      { t: "Xem lại và tải MP4", d: "Kiểm tra nhịp chuyển cảnh trên SoKinL Studio Review rồi tải file MP4 về làm đoạn mở đầu kênh." }
    ],
    tip: "Video giới thiệu linh vật hiệu quả nhất khi ngắn gọn (12–15 giây) và có một động tác chào đặc trưng lặp lại ở nhiều video.",
    start: "Nhập tên linh vật cùng khẩu hiệu thương hiệu rồi bấm Dựng video."
  }
};

function getGuideFor(t) {
  if (GUIDE[t.id]) return GUIDE[t.id];
  return {
    prep: [
      t.need || "1 câu mô tả rõ chủ đề bạn muốn làm video",
      t.okNoAsset ? "Không bắt buộc chuẩn bị ảnh hay quay clip" : "Chuẩn bị sẵn ảnh hoặc clip thực tế liên quan"
    ],
    steps: [
      { t: "Nhập yêu cầu nội dung", d: "Chọn một câu mẫu có sẵn hoặc gõ mô tả chi tiết vào ô bên dưới." },
      { t: "Đính kèm ảnh/clip (nếu có)", d: t.okNoAsset ? "Kiểu này có thể dựng ngay từ câu mô tả mà không cần ảnh." : "Kéo thả ảnh hoặc clip của bạn vào khung đính kèm." },
      { t: "Bấm Dựng video", d: "Hệ thống tự động lên kịch bản, chia cảnh và dựng thành video hoàn chỉnh trong 1–3 phút." },
      { t: "Xem lại và tải MP4", d: "Bạn có thể chỉnh sửa chữ từng cảnh ngay trên trang trước khi tải file MP4 về máy." }
    ],
    tip: t.canDo || "Mô tả càng cụ thể về đối tượng người xem và thông điệp chính thì video dựng ra càng sát ý bạn.",
    start: "Chọn một ý mẫu hoặc gõ mô tả của bạn rồi bấm Dựng video."
  };
}

const STATE = {
  gridPage: 0,
  stageMode: "grid", // "grid" | "list"
  filter: "all",     // "all" | "sell" | "edu" | "story"
  q: "",             // C13-C: từ khoá đang tìm trên trang chủ
  // [FIX 2026-11-08] Hai nhóm người dùng chọn ngay ở Trang chủ (trước đây chỉ có trong từng Kit):
  // casual = làm nhanh đăng MXH · marketer = đóng gói Project để chỉnh sâu trong SoKinL Review.
  // Nhớ lựa chọn giữa các lần mở, và mang theo khi vào Kit / khi tạo Project.
  personaMode: (() => {
    try { return localStorage.getItem("sokinlPersonaMode") === "marketer" ? "marketer" : "casual"; } catch { return "casual"; }
  })()
};

/* ============================================================================
   2. MÀN 1: LƯỚI KIỂU VIDEO & DANH SÁCH (GRID / LIST)
   ============================================================================ */
function filteredTypes() {
  if (STATE.filter === "all") return TYPES;
  return TYPES.filter(t => t.cat === STATE.filter);
}

// Kit có GIF động sinh từ chính video mẫu (tools/kit-gifs/build.sh).
const KIT_GIF = new Set(["farm","tech","option-compare","explainer","comic","product-promo","big-canvas","life-problem","property","kinetic-type","footage-bum","saas-demo","app-teardown"]);

/* Video mẫu của kit: phát file .mp4 nội bộ đã render (window.KIT_SAMPLES do /kit-samples.js nạp).
   Không dùng iframe YouTube nữa — YouTube chặn nhúng (Lỗi 153) và bắt người xem rời trang. */
function kitSample(t) {
  const all = (typeof window !== "undefined" && window.KIT_SAMPLES) || {};
  return all[t.id] || null;
}

function kitMedia(t) {
  const v = (typeof window !== "undefined" && window.KIT_VIDEOS && window.KIT_VIDEOS[t.id]) || null;
  const sample = kitSample(t);
  const aspectTag = (t.tags && t.tags[1]) || "";
  const ratio = (sample && sample.ratio) || (v && v.aspect) || t.aspect || (aspectTag === "khổ ngang" ? "16:9" : "9:16");
  return { kind: sample ? "video" : "none", sample, ratio, cssRatio: ratio.replace(":", " / ") };
}

/* Khung video mẫu ở đầu trang con: poster + nút play. Bấm là chèn thẻ <video> phát mp4 nội bộ,
   có tiếng, có thanh tua, chạy ngay không phụ thuộc mạng ngoài. */
function heroShot(t) {
  const m = kitMedia(t);
  const still = (m.sample && m.sample.poster) || `/thumbs/${t.id}.jpg`;
  /* C13-C: kit đã có mp4 mẫu thì dùng poster tĩnh + nút play, KHÔNG nạp gif nặng
     (/thumbs/tech.gif 790 KB). Không có mp4 thì ảnh jpg tải lười. */
  const img = `<img src="${still}" alt="Khung hình mẫu của kiểu ${esc(t.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='/thumbs/${t.id}.jpg'" />`;
  const play = m.kind === "video"
    ? `<button class="ap-play" type="button" data-ap-play="${esc(t.id)}" data-ap-src="${esc(m.sample.mp4)}" data-ap-poster="${esc(still)}" aria-label="Phát video mẫu của ${esc(t.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>`
    : "";
  const tag = m.kind === "video" ? "Video mẫu" : "Video mẫu đang cập nhật";
  return `<figure class="ap-shot" style="--ap-ratio: ${m.cssRatio}" data-ratio="${esc(m.ratio)}"${m.kind === "video" ? "" : ' data-empty="1"'}>
          ${img}${play}<span class="ap-shot-tag">${tag}</span>
        </figure>`;
}

/* Bấm nút play mới tạo thẻ <video> phát file mp4 nội bộ (HTTP Range) — chạy ngay, có tiếng. */
function wireKitVideos(root) {
  const scope = root || document;
  scope.querySelectorAll("[data-ap-play]").forEach((btn) => {
    if (btn.dataset.wired) return;
    btn.dataset.wired = "1";
    btn.addEventListener("click", () => {
      const src = btn.dataset.apSrc;
      const fig = btn.closest(".ap-shot");
      if (!fig || !src) return;
      const video = document.createElement("video");
      video.src = src;
      if (btn.dataset.apPoster) video.poster = btn.dataset.apPoster;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("aria-label", btn.getAttribute("aria-label") || "Video mẫu");
      fig.classList.add("playing");
      fig.querySelector("img")?.remove();
      btn.remove();
      fig.prepend(video);
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    });
  });
}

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
  const CAT_LABEL = { sell: "Bán hàng", edu: "Giải thích", story: "Kể chuyện" };
  const assetBadge = t.okNoAsset ? "Không cần ảnh" : (t.tags[1] || "Cần ảnh");
  return `<button class="vcard ${extraClass}" data-open="${t.id}" aria-label="Xem hướng dẫn làm video kiểu ${t.name}">
    <div class="vcard-media">
      ${vcardMedia(t)}
      <div class="vcard-badges"><span>${t.tags[0]}</span><span>${aspectTag}</span></div>
    </div>
    <div class="vcard-body">
      <span class="vcard-kicker">${CAT_LABEL[t.cat] || "Mẫu dựng"} · ${esc(assetBadge)}</span>
      <span class="vcard-name">${t.name}<span class="arr" aria-hidden="true">›</span></span>
      <p class="vcard-line">${t.sub || t.result}</p>
      <span class="vcard-cta">Tạo video<span aria-hidden="true"> ›</span></span>
    </div>
  </button>`;
}

/* Dòng trong chế độ Danh sách: ảnh minh hoạ trái, nội dung tóm tắt phải */
function renderListRow(t) {
  return `<article class="krow" data-open="${t.id}" data-route="${esc(t.ideas[0])}" aria-label="Dựng video kiểu ${t.name}">
    <div class="krow-body">
      <div class="krow-media">
        ${kitMediaImg(t, "width:100%;height:100%;object-fit:cover;display:block")}
        <div class="shot-hud"><span class="hud-tag">${t.tags[0]}</span></div>
      </div>
      <div class="krow-info">
        <h3 class="krow-title">${t.name}</h3>
        <p class="ki"><b>Tóm tắt</b><span>${t.result}</span></p>
        <p class="ki"><b>Phù hợp</b><span>${t.forWho}</span></p>
        <p class="ki"><b>Chuẩn bị</b><span>${t.okNoAsset ? "Không cần ảnh — chỉ cần 1 câu mô tả" : t.need}</span></p>
        <p class="ki eg"><b>Ví dụ</b><span>${t.example}</span></p>
        <div class="krow-actions">
          <span class="badge">${t.okNoAsset ? "Không cần ảnh" : t.tags[1]}</span>
          <span class="cta">Tạo video ›</span>
        </div>
      </div>
    </div>
  </article>`;
}

function renderSoonCard(c) {
  return `<div class="vsoon" aria-label="Kiểu sắp ra mắt: ${esc(c.name)}">
    <div class="vsoon-media">
      <span class="vsoon-ghost">SẮP RA MẮT</span>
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
    <span class="vsoon-cta-icon" aria-hidden="true">✦</span>
    <span class="vsoon-cta-txt">Chưa thấy kiểu video bạn cần? Gõ mô tả vào thanh tìm kiếm phía trên — hệ thống sẽ tự chọn bố cục gần nhất.</span>
  </div>`;
}

/* --- C13-C: thẻ NHÓM (10 việc) + thẻ kit + khối Thử nghiệm --- */
function renderGroupCard(g) {
  const kits = kitsOfGroup(g);
  if (!kits.length) return "";
  const t = kits[0];
  const sample = kitSample(t);
  /* Poster dùng bản 4:5 480px nhẹ (/thumbs/sm/<id>.jpg), không dùng poster gốc hàng trăm KB.
     Chỉ nạp mp4 khi rê chuột/chạm: preload="none". */
  const poster = `/thumbs/sm/${t.id}.jpg`;
  /* Ảnh nhỏ 4:5 tải lười (loading="lazy") + kích thước cố định; chỉ khi rê/chạm mới
     thay bằng <video preload="none"> để xem mẫu chuyển động. */
  const media = `<img class="gcard-still" src="${poster}" alt="" loading="lazy" decoding="async"
      width="480" height="600"${sample ? ` data-sample-video="${esc(sample.mp4)}"` : ""} onerror="kitThumbFallback(this)" />`;
  return `<button class="vcard gcard" type="button" data-open="${esc(t.id)}" data-group="${esc(g.key)}"
      aria-label="Mở việc ${esc(g.name)} — mặc định kiểu ${esc(t.name)}">
    <div class="vcard-media">${media}</div>
    <div class="vcard-body">
      <span class="vcard-kicker">${kits.length} phong cách</span>
      <span class="vcard-name">${esc(g.name)}<span class="arr" aria-hidden="true">›</span></span>
      <p class="vcard-line">Dùng khi ${esc(g.when)}</p>
      <span class="vcard-cta">Chọn việc này<span aria-hidden="true"> ›</span></span>
    </div>
  </button>`;
}

function renderLabBlock() {
  if (!LAB_GROUP) return "";
  const kits = kitsOfGroup(LAB_GROUP);
  if (!kits.length) return "";
  return `<details id="labKits" class="lab-kits">
    <summary><span>Thử nghiệm · ${kits.length} kiểu chưa ổn định</span><em>bấm để xem</em></summary>
    <div class="grid8 kgrid lab-grid">${kits.map(t => renderCardTile(t)).join("")}</div>
  </details>`;
}

function renderListGrouped() {
  return MAIN_GROUPS.map(g => {
    const kits = kitsOfGroup(g);
    if (!kits.length) return "";
    return `<section class="kgroup">
      <h3 class="kgroup-head">${esc(g.name)}<span>${kits.length} phong cách</span></h3>
      ${kits.map(t => renderListRow(t)).join("")}
    </section>`;
  }).join("");
}

function viewStageContent() {
  const q = (STATE.q || "").trim();
  if (q) {
    const hits = searchKits(q);
    if (!hits.length) {
      return `<div class="kempty" role="status">Chưa có kiểu phù hợp — cứ gõ câu của bạn ở ô phía trên, studio sẽ tự chọn.</div>`;
    }
    if (STATE.stageMode === "list") {
      return `<p class="kcount" role="status">${hits.length} phong cách khớp “${esc(q)}”</p>
        <div class="klist">${hits.map(t => renderListRow(t)).join("")}</div>`;
    }
    return `<p class="kcount" role="status">${hits.length} phong cách khớp “${esc(q)}”</p>
      <div class="grid8 kgrid">${hits.map(t => renderCardTile(t)).join("")}</div>`;
  }
  if (STATE.stageMode === "list") {
    const lab = LAB_GROUP ? kitsOfGroup(LAB_GROUP) : [];
    return `<div class="klist klist-grouped">${renderListGrouped()}</div>` + (lab.length ? `
      <details id="labKits" class="lab-kits">
        <summary><span>Thử nghiệm · ${lab.length} kiểu chưa ổn định</span><em>bấm để xem</em></summary>
        <div class="klist">${lab.map(t => renderListRow(t)).join("")}</div>
      </details>` : "");
  }
  return `<div class="grid8 kgrid">${MAIN_GROUPS.map(renderGroupCard).join("")}</div>${renderLabBlock()}`;
}

function viewHome() {
  const list = filteredTypes();
  const samplePool = list.slice(0, 6);
  const ideaChips = samplePool.map(t =>
    `<button data-say="${esc(t.ideas[0])}" title="${esc(t.name)}">${esc(t.ideas[0])}</button>`).join("");
  const persona = STATE.personaMode;
  const groupCount = MAIN_GROUPS.length || 10;
  const mainKitCount = MAIN_GROUPS.reduce((n, g) => n + kitsOfGroup(g).length, 0) || TYPES.length;
  return `<div class="chat">
      <div class="chat-hero-head">
        <span class="chat-eyebrow">SoKinL Studio · ${groupCount} việc · ${mainKitCount} phong cách dựng sẵn</span>
        <h1 class="ask">Bạn cần làm video gì?</h1>
        <p class="sub-ask">Mô tả bằng một câu tự nhiên — hệ thống tự chọn bố cục, viết kịch bản, thu âm giọng đọc và xuất MP4.</p>
      </div>
      <!-- [FIX 2026-11-08] Hai nhóm người dùng đặt ngay đầu Trang chủ (trước đây giấu trong từng Kit) -->
      <div class="home-persona" role="group" aria-label="Bạn làm video để làm gì">
        <span class="home-persona-lbl">Bạn làm video để</span>
        <button type="button" class="home-persona-btn${persona === "casual" ? " on" : ""}" data-home-persona="casual" aria-pressed="${persona === "casual"}">
          <b>⚡ Làm nhanh</b><span>Gõ một câu, studio dựng luôn video</span>
        </button>
        <button type="button" class="home-persona-btn${persona === "marketer" ? " on" : ""}" data-home-persona="marketer" aria-pressed="${persona === "marketer"}">
          <b>🎯 Edit chuyên sâu</b><span>Dựng xong mở trình chỉnh từng cảnh</span>
        </button>
      </div>
      <div class="chatbar">
        <span class="mic" aria-hidden="true">✦</span>
        <input id="say" placeholder="Con tôi nói I’m agree mỗi ngày" autocomplete="off" aria-describedby="homeSayHint" />
        <button id="go">Tạo video →</button>
      </div>
      <p class="chat-hint" id="homeSayHint" role="alert" hidden>Chưa có nội dung: chọn 1 thẻ ý tưởng bên dưới hoặc nhập mô tả ngắn, ví dụ “Nhà tôi bán mật ong rừng 250k/hũ”.</p>
      <div id="recentStrip" class="recent-strip" hidden></div>
      <div class="suggests">
        <span class="lbl">Gợi ý nhanh:</span>
        ${ideaChips}
      </div>
      <div class="reply" id="reply"></div>
    </div>

    <div class="head-row">
      <div class="section-heading">
        <h2>Hoặc chọn theo việc bạn cần làm</h2>
        <span>${groupCount} việc · ${mainKitCount} phong cách dựng sẵn</span>
      </div>
      <div class="head-controls">
        <label class="kit-search" for="kitSearch">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
          <input id="kitSearch" type="search" value="${esc(STATE.q || "")}"
            placeholder="Tìm: bán hàng, tiếng Anh, bất động sản…" autocomplete="off"
            aria-label="Tìm kiểu video theo tên, mô tả hoặc nhóm việc" />
        </label>
        <div class="mode-switch" role="tablist" aria-label="Cách bày kiểu video">
          <button data-mode="grid" class="${STATE.stageMode!=="list"?"on":""}">Lưới</button>
          <button data-mode="list" class="${STATE.stageMode==="list"?"on":""}">Danh sách</button>
        </div>
      </div>
    </div>

    <div class="stage-box" id="kitStage">
      ${viewStageContent()}
    </div>

    <footer class="home-foot">
      <div class="foot">
        <span><b>${groupCount} việc · ${mainKitCount} phong cách</b> dựng sẵn</span><span>·</span>
        <span><b>Miễn phí hoàn toàn</b></span><span>·</span>
        <span>Không cần tài khoản, dữ liệu lưu riêng trên máy bạn</span><span>·</span>
        <span>Thời lượng từ <b>8 giây đến 5 phút</b></span>
      </div>
      <section class="donate" aria-label="Mời mình ly cà phê">
        <h2 class="donate-line">Mời mình ly cà phê</h2>
        <figure class="donate-qr">
          <img src="/media/donate-qr-only.jpg" width="426" height="428" loading="lazy" decoding="async"
               alt="Mã QR ZaloPay nhận tiền" />
        </figure>
      </section>
    </footer>`;
}

/* ============================================================================
   3. MÀN 2: TRANG HƯỚNG DẪN & TẠO VIDEO CHO TỪNG KIỂU
   ============================================================================ */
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
    sel.innerHTML = `<option value="">Phong cách: tự động chọn phù hợp</option>` +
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
    // Tự động dọn sạch cache cũ "Dầu đậu phộng ép nguyên chất" trên trình duyệt
    if (!localStorage.getItem("sokinlPurgeDauPhongV10")) {
      localStorage.removeItem("sokinlDraft:farm");
      localStorage.removeItem("sokinlLastDoneProject:farm");
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("sokinlDraft:") || k.startsWith("sokinlLastDoneProject:"))) {
          const v = localStorage.getItem(k) || "";
          if (/đậu phộng|dau\s*phong|dau[-_]phong|co-thon-nu-viet-nam-ban|dau-lac-nguyen-chat/i.test(v)) {
            localStorage.removeItem(k);
          }
        }
      }
      localStorage.setItem("sokinlPurgeDauPhongV10", "1");
    }
    const raw = localStorage.getItem("sokinlDraft:" + kitId);
    if (raw) {
      if (/đậu phộng|dau\s*phong|dau[-_]phong|co-thon-nu-viet-nam-ban|dau-lac-nguyen-chat/i.test(raw)) {
        localStorage.removeItem("sokinlDraft:" + kitId);
      } else {
        draft = JSON.parse(raw);
      }
    }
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
          <span>Đã khôi phục bản nháp lúc ${hh}:${mm}</span>
          <button type="button" id="wsDraftClear" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:12px;text-decoration:underline;padding:0">Xoá nháp</button>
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

/* C13-C: đổi phong cách ngay trong trang kiểu (cùng nhóm việc). Nhóm 1 kiểu thì ẩn. */
function variantRow(t) {
  const g = groupOfKit(t.id);
  const peers = kitsOfGroup(g);
  if (!g || peers.length < 2) return "";
  const chips = peers.map(k => {
    const cur = k.id === t.id;
    return `<button type="button" class="variant-chip${cur ? " on" : ""}" data-open="${esc(k.id)}"${cur ? ' aria-current="true"' : ""} title="${esc(k.name)}">${esc(k.name)}</button>`;
  }).join("");
  return `<div class="ws-variants" role="group" aria-label="Phong cách cùng nhóm ${esc(g.name)}">
    <span class="ws-variants-lbl">Phong cách:</span>${chips}
  </div>`;
}

function viewTypeWorkspace(t) {
  const aspectTag = t.id === "profile-intro" ? "16:9" : t.id === "stickman-meme" ? "1:1" : "9:16";
  const wide = aspectTag === "16:9";
  const g = getGuideFor(t);
  const prep = g.prep.map(x => `<li>${x}</li>`).join("");
  const steps = g.steps.map(x => `<li><div><b>${x.t}</b><span>${x.d}</span></div></li>`).join("");
  const ideas = (t.ideas || []).filter(Boolean).map(x => `<button type="button" class="gd-idea" data-idea="${esc(x)}">“${esc(x)}”</button>`).join("");
  const CAT = { sell: "Bán hàng &amp; sản phẩm", edu: "Dạy &amp; giải thích", story: "Kể chuyện &amp; hồ sơ" };
  const cat = CAT[t.cat] || "Bộ dựng có sẵn";
  const ratio = aspectTag;
  const orient = aspectTag === "16:9" ? "ngang" : aspectTag === "1:1" ? "vuông" : "dọc";
  const size = aspectTag === "16:9" ? "1920×1080" : aspectTag === "1:1" ? "1080×1080" : "1080×1920";
  const secs = esc(t.tags[0] || "");
  const needAssetHint = !t.okNoAsset;
  const isSellKit = t.cat === "sell";
  const warn = wide ? " warn" : "";

  const sellInfoHtml = isSellKit ? `
    <details class="ws-adv" id="wsAdvProduct">
      <summary><span>Thông tin sản phẩm</span><em>tên món · giá · kênh nhận đơn</em></summary>
      <div class="ws-adv-body">
        <div class="gd-intake" id="wsIntake">
          <p class="ap-intake-note">Điền tên sản phẩm và mức giá để video có cảnh báo giá rõ ràng ở cuối.</p>
          <input id="wsName" placeholder="Tên sản phẩm / dịch vụ — VD: Mật ong rừng Tây Bắc" autocomplete="off" aria-label="Tên sản phẩm" required aria-required="true" />
          <input id="wsPrice" placeholder="Mức giá — VD: 250.000" inputmode="decimal" autocomplete="off" aria-label="Giá bán" />
          <input id="wsUnit" placeholder="Đơn vị tính — VD: hũ 500ml" autocomplete="off" aria-label="Đơn vị" />
          <input id="wsChannel" placeholder="Kênh đặt hàng — VD: Nhắn Zalo 090..." autocomplete="off" aria-label="Kênh nhận đơn" />
        </div>
      </div>
    </details>` : "";

  return `<div class="ap ws" data-kit="${esc(t.id)}">
    <div class="ap-bar">
      <button class="back ap-back" data-back type="button" aria-label="Chọn kiểu video khác">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        Chọn kiểu khác
      </button>
      <span class="ap-bar-sep" aria-hidden="true"></span>
      <span class="ap-bar-name">${esc(t.name)}</span>
      <span class="ap-bar-spacer"></span>
    </div>

    <section class="ws-head">
      <p class="ws-eyebrow">${cat}</p>
      <h1 class="ws-title">${esc(t.name)}</h1>
      ${variantRow(t)}
      <p class="ws-lede">${esc(t.result)}</p>
      <ul class="ws-chips" aria-label="Thông tin nhanh">
        <li>${ratio} ${orient} · ${size}</li>
        <li>${secs || "khoảng 30 giây"}</li>
        <li>${t.okNoAsset ? "không cần ảnh" : "cần ảnh hoặc clip"}</li>
      </ul>
    </section>

    <div class="ws-grid">
      <section class="ap-card ap-composer ws-compose" id="ap-composer">
        <div class="ws-field">
          <label class="ws-label" for="wsPrompt">Bạn muốn làm video gì?</label>
          <textarea id="wsPrompt" rows="3" placeholder="${esc(t.ideas[0] || t.defaultPrompt || "Mô tả ngắn bằng tiếng Việt tự nhiên…")}" autocomplete="off" aria-label="Mô tả video"></textarea>
          <div id="wsDraftSlot"></div>
        </div>

        <div class="ws-attach${needAssetHint ? " is-open" : ""}" id="wsAttach">
          <label class="ws-attach-btn" for="wsFileInput">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>
            <span>${needAssetHint ? "Thêm ảnh hoặc clip thật của bạn" : "Thêm ảnh/clip"}</span>
          </label>
          <input type="file" id="wsFileInput" multiple accept="image/*,video/*" class="gd-file-input" />
          <div class="gd-file-list" id="wsFileList"></div>
          <p class="gd-attach-hint" id="wsFileHint"${needAssetHint ? "" : ' style="display:none"'}>${needAssetHint ? "Kiểu video này đẹp nhất khi có 1–4 ảnh hoặc clip thực tế." : ""}</p>
        </div>

        <div class="su-persona-tabs ws-modes" role="tablist" aria-label="Chế độ làm việc">
          <button type="button" class="su-persona-tab on" data-persona-mode="casual" aria-selected="true">⚡ Làm nhanh</button>
          <button type="button" class="su-persona-tab" data-persona-mode="marketer" aria-selected="false">🎯 Edit chuyên sâu</button>
        </div>

        <div class="ws-cta">
          <button id="wsBuild" class="ap-btn ap-btn-primary ap-btn-lg" type="button">Dựng video</button>
          <span class="ws-cta-note" id="wsEtaNote">Khoảng 3–8 phút · miễn phí</span>
        </div>

        <div class="reply" id="wsReply"></div>
      </section>

      <aside class="ws-sample" aria-label="Video mẫu của kiểu video">
        ${heroShot(t)}
        <p class="ws-sample-note">Video mẫu của kiểu «${esc(t.name)}» — bấm ▶ để xem.</p>
      </aside>
    </div>

    <div class="ws-adv-wrap">
      <details class="ws-adv" id="wsAdvIdeas">
        <summary><span>Gợi ý ý tưởng</span><em>bấm 1 thẻ để điền</em></summary>
        <div class="ws-adv-body">
          <div class="gd-ideas">${ideas}</div>
          <div class="su-ideation-grid" id="wsIdeationCardsGrid"></div>
        </div>
      </details>

      <details class="ws-adv" id="wsAdvPlaybook">
        <summary><span>Công thức kịch bản</span><em>nhịp dựng &amp; cách kể</em></summary>
        <div class="ws-adv-body">
          <p class="ws-adv-hint" id="wsPlaybookCountHint">3 công thức riêng cho ${esc(t.name)}</p>
          <div class="su-card-list" id="wsKitPlaybooksList"></div>
          <input type="hidden" id="wsSelectedPlaybook" value="${esc(t.id)}--pb-instant-social" />
        </div>
      </details>

      <details class="ws-adv" id="wsAdvStyle">
        <summary><span>Phong cách hình ảnh</span><em>bảng màu, font, chuyển cảnh</em></summary>
        <div class="ws-adv-body">
          <p class="ws-adv-hint" id="wsStyleCountHint">Bộ phong cách chuẩn SoKinL AI</p>
          <div class="su-card-list" id="wsKitStylesList"></div>
          <div class="gd-intake">
            <select id="wsStyle" aria-label="Phong cách">
              <option value="">Phong cách: tự động chọn phù hợp</option>
              <option value="gift">Quà biếu — trang trọng, đặc sản chọn lọc</option>
              <option value="kraft">Giấy mộc — gần gũi, nông sản nhà vườn</option>
              <option value="fresh">Tươi sáng — hiện đại, nhịp nhanh</option>
            </select>
          </div>
          <input type="hidden" id="wsSelectedKitStyle" value="" />
        </div>
      </details>

      ${sellInfoHtml}

      <details class="ws-adv" id="wsAdvVault">
        <summary><span>Lưu và mở dự án từ máy bạn</span><em>dữ liệu nằm trên thiết bị của bạn</em></summary>
        <div class="ws-adv-body">
          <div class="su-vault-bar" id="wsClientVaultBar">
            <div class="su-vault-info">
              <span class="su-vault-badge">🔒 Dữ liệu lưu riêng trên thiết bị của bạn</span>
              <span>Dự án và lịch sử chỉnh sửa nằm trên <b>máy / điện thoại / cloud riêng</b> của bạn.</span>
            </div>
            <div class="su-vault-actions">
              <button type="button" class="fc-btn sm ghost" id="wsBtnBindLocalFolder" title="Gắn thư mục trên máy tính hoặc iCloud / Google Drive để tự động đồng bộ file .sokinl-project.json">📂 Gắn thư mục máy / Cloud</button>
              <label class="fc-btn sm ghost" style="cursor:pointer;margin:0" title="Mở lại file .sokinl-project.json từ máy tính hoặc điện thoại của bạn">
                📤 Mở file dự án (.json)
                <input type="file" id="wsImportVaultFile" accept=".json,application/json" style="display:none" />
              </label>
            </div>
          </div>
        </div>
      </details>

      <details class="ws-adv" id="wsAdvGuide">
        <summary><span>Cần chuẩn bị gì · Cách làm</span><em>1–2 phút chuẩn bị</em></summary>
        <div class="ws-adv-body">
          <div class="ap-guide ws-guide">
            <article class="ap-card">
              <div class="ap-card-head"><h2>Cần chuẩn bị</h2><span class="ap-hint">khoảng 1–2 phút</span></div>
              <ul class="gd-prep">${prep}</ul>
              <p class="ap-tip"><b>Mẹo nhỏ</b>${g.tip}</p>
            </article>
            <article class="ap-card">
              <div class="ap-card-head"><h2>Cách thực hiện</h2><span class="ap-hint">4 bước đơn giản</span></div>
              <ol class="gd-steps">${steps}</ol>
            </article>
          </div>
          <p class="gd-start${warn}">${g.start}</p>
        </div>
      </details>

      <details class="ws-adv" id="wsAdvFeedback">
        <summary><span>Góp ý cho kiểu video này</span><em>điều gì cần cải thiện?</em></summary>
        <div class="ws-adv-body">
          <section class="kfb" id="kfb" data-kit="${esc(t.id)}" aria-labelledby="kfbTitle">
            <div class="kfb-head">
              <h3 id="kfbTitle">Góp ý cho kiểu video này</h3>
              <span class="kfb-count" id="kfbCount">đang tải…</span>
            </div>
            <ul class="kfb-list" id="kfbList" aria-live="polite"></ul>
            <form class="kfb-form" id="kfbForm">
              <span class="kfb-label" aria-hidden="true">Góp ý của bạn</span>
              <label class="kfb-sr" for="kfbText">Góp ý của bạn về kiểu video này</label>
              <textarea id="kfbText" rows="3" maxlength="1200" required minlength="3"
                placeholder="Kiểu video này có điểm nào cần cải thiện, hoặc bạn muốn thêm tính năng gì?"></textarea>
              <div class="kfb-row">
                <button type="submit" class="ap-btn ap-btn-primary">Gửi góp ý</button>
              </div>
              <p class="kfb-msg" id="kfbMsg" role="status"></p>
            </form>
          </section>
        </div>
      </details>
    </div>

    <footer class="ap-foot">
      <span>Ảnh và clip của bạn được xử lý và lưu riêng trên máy — hoàn toàn bảo mật.</span>
    </footer>
  </div>`;
}

/* ============================================================================
   4. PLACEHOLDER TỰ ĐỘNG GÕ MẪU & ĐIỀU HƯỚNG
   ============================================================================ */
let askTimer = null;

const SAMPLE_ASK = [
  "Dựng video giới thiệu chôm chôm Long Khánh 45k/kg, đặt qua Zalo",
  "Dựng video sửa lỗi con hay nói I’m agree mỗi ngày",
  "Dựng video bán mật ong rừng Tây Bắc 250k/hũ",
  "Dựng video so sánh CapCut và Premiere cho người mới bắt đầu",
  "Dựng video giải thích chuẩn Wi-Fi 7 khác Wi-Fi 6 ở đâu",
  "Dựng video kể truyện Củ Cải Trắng cho bé 4 tuổi nghe trước khi ngủ"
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

const view = document.getElementById("view");
let currentId = null;
let pendingFiles = [];
let pendingItems = [];

/* ===== studio-next (C13-A): một câu ra video · URL/history · video gần đây ===== */
const NEXT = {
  carry: null,          // { kit, prompt, auto, needAssets } — mang câu + tệp từ trang chủ sang trang kit
  autoBuildNext: false, // lần bấm #wsBuild kế tiếp do máy tự gọi
  lastPrompt: "",
  urlInit: false,
};
const RECENT_KEY = "sokinlRecent";
const RECENT_MAX = 6;
/* Mốc "Đã chạy": ghi MỘT lần lúc người dùng bấm dựng, không đặt lại khi đổi pha hay thử lại. */
let BUILD_T0 = 0;

function isDry() {
  try { return new URLSearchParams(location.search).get("dry") === "1"; } catch { return false; }
}
function demoMode() {
  try { return new URLSearchParams(location.search).get("demo") || ""; } catch { return ""; }
}

/* ===== C13-B: ETA, tên bước bằng tiếng người, thẻ tiến trình ===== */
const ETA_FALLBACK_SEC = 150;
const ETA_CACHE = new Map();
const STEP_LABEL_MAP = {
  quickstart: "Viết kịch bản",
  "quickstart-draft": "Viết kịch bản",
  "quickstart-style": "Chọn phong cách",
  "quickstart-media": "Chuẩn bị ảnh/clip",
  "quickstart-drive": "Lấy ảnh/clip từ link",
  ingest: "Chuẩn bị ảnh/clip",
  script: "Viết kịch bản",
  draft: "Viết kịch bản",
  storyboard: "Viết kịch bản",
  schematic: "Viết kịch bản",
  voice: "Thu giọng đọc",
  tts: "Thu giọng đọc",
  align: "Khớp phụ đề",
  music: "Ghép nhạc",
  loudness: "Ghép nhạc",
  timeline: "Dựng hình",
  scenes: "Dựng hình",
  snapshots: "Dựng hình",
  render: "Dựng hình",
  assemble: "Dựng hình",
  gateA: "Kiểm tra",
  gateB: "Kiểm tra",
  aiReview: "Kiểm tra",
  deliver: "Xuất MP4",
};
function stepHumanLabel(st) {
  if (!st) return "Đang xử lý";
  return STEP_LABEL_MAP[st.id] || String(st.label || st.id || "Đang xử lý").replace(/\s+[—(].*$/, "");
}
async function fetchKitEta(kitId) {
  if (ETA_CACHE.has(kitId)) return ETA_CACHE.get(kitId);
  // 0 = "chưa có số liệu" → etaRangeLabel trả 3–8 phút, etaText dùng mốc mặc định.
  const eta = { p50Sec: 0, p90Sec: 0 };
  try {
    const r = await fetch(`/api/eta?kit=${encodeURIComponent(kitId)}`, { headers: { Accept: "application/json" } });
    if (r.ok) {
      const d = await r.json().catch(() => ({}));
      const hasData = (Number(d.n) || 0) > 0 && String(d.source || "") !== "default";
      const p50 = Number(d.p50Sec ?? d.p50 ?? d.etaSec ?? d.seconds);
      const p90 = Number(d.p90Sec ?? d.p90);
      if (hasData && Number.isFinite(p50) && p50 > 5) eta.p50Sec = p50;
      if (hasData && Number.isFinite(p90) && p90 > 5) eta.p90Sec = p90;
      else if (eta.p50Sec > 0) eta.p90Sec = 3 * eta.p50Sec;
    } else {
      await consumeOrCancel(r);
    }
  } catch {}
  ETA_CACHE.set(kitId, eta);
  return eta;
}
function fmtClock(totalSec) {
  const s = Math.max(0, Math.round(Number(totalSec) || 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
function etaRangeLabel(eta) {
  const e = eta && typeof eta === "object" ? eta : { p50Sec: Number(eta) || 0 };
  const p50 = Number(e.p50Sec) || 0;
  const p90 = Number(e.p90Sec) || (p50 ? 3 * p50 : 0);
  if (!p50 && !p90) return "3–8 phút";
  const a = Math.max(1, Math.ceil((75 + (p50 || ETA_FALLBACK_SEC)) / 60));
  const b = Math.max(a, Math.ceil((75 + (p90 || 3 * (p50 || ETA_FALLBACK_SEC))) / 60));
  return `${a}–${b} phút`;
}
async function hydrateEtaNote(kitId) {
  const eta = await fetchKitEta(kitId);
  const el = document.getElementById("wsEtaNote");
  if (el) el.innerHTML = `Khoảng <b>${esc(etaRangeLabel(eta))}</b> · miễn phí`;
}
/* Bộ nhãn tiếng người cố định, theo đúng thứ tự nghiệp vụ. */
const FRIENDLY_LABELS = [
  "Viết kịch bản", "Kiểm kịch bản", "Thu giọng đọc", "Khớp phụ đề", "Ghép nhạc",
  "Dựng khung hình", "Duyệt khung hình", "Xuất MP4", "Kiểm tra cuối",
];
const FRIENDLY_BY_INDEX = (i) => FRIENDLY_LABELS[i] || "";
/* Ánh xạ id (hoặc từ khoá trong label khi id lạ) về một nhãn cố định. */
function friendlyLabelOf(st, prevLabel) {
  const hay = String((st && (st.id || st.label)) || "").toLowerCase();
  const pick = (i) => FRIENDLY_BY_INDEX(i);
  // gateB / review-ui / aiReview phải xét trước gateA và trước "gate" chung.
  if (/gateb|gate\s*b|review-ui|aireview/.test(hay)) return pick(6);
  if (/gatea|gate\s*a|review-script|validate|check|facts/.test(hay)) return pick(1);
  if (/review/.test(hay)) return pick(1);
  if (/deliver|poster|package|\bqc\b|\bqa\b/.test(hay)) return pick(8);
  if (/render|encode|export/.test(hay)) return pick(7);
  if (/voice|\bvo\b|tts|transcribe/.test(hay)) return pick(2);
  if (/align|words|caption|srt/.test(hay)) return pick(3);
  if (/music|sfx|beat|audio|sync|loudness/.test(hay)) return pick(4);
  if (/timeline|snapshot|capture|route|geo|scene|assemble/.test(hay)) return pick(5);
  if (/quickstart|draft|script|plan|build|storyboard|schematic/.test(hay)) return pick(0);
  if (/gate/.test(hay)) return pick(6);
  return prevLabel || pick(0);
}
/* Gom bước thật thành nhãn người đọc được: mỗi nhãn một lần, đúng 1 bước current. */
function friendlySteps(rawSteps) {
  const list = Array.isArray(rawSteps) ? rawSteps : [];
  const groups = new Map();
  const order = [];
  let prev = FRIENDLY_LABELS[0];
  for (const st of list) {
    const label = friendlyLabelOf(st, prev);
    if (!label) continue;
    prev = label;
    const state = String((st && st.state) || "").toLowerCase();
    const running = state === "running" || state === "failed" || state === "error";
    const done = state === "done";
    if (!groups.has(label)) {
      groups.set(label, { label, state: running ? "current" : done ? "done" : "pending" });
      order.push(label);
    } else {
      const g = groups.get(label);
      if (running) g.state = "current";
      else if (done && g.state !== "current") g.state = "done";
    }
  }
  if (!order.length) return [{ label: FRIENDLY_LABELS[0], state: "current" }];
  const out = order.map((l) => groups.get(l));
  let iCur = out.findIndex((x) => x.state === "current");
  if (iCur === -1) {
    const iNext = out.findIndex((x) => x.state !== "done");
    if (iNext > -1) { out[iNext].state = "current"; iCur = iNext; }
  }
  if (iCur > -1) {
    for (let i = 0; i < iCur; i++) out[i].state = "done";
    for (let i = iCur + 1; i < out.length; i++) out[i].state = "pending";
  }
  return out;
}
function friendlyHead(rawStep) {
  if (!rawStep) return "Đang dựng video · Đang hoàn tất";
  const label = friendlyLabelOf(rawStep, FRIENDLY_LABELS[0]);
  return `Đang dựng video · ${label}`;
}
/* ETA: p50 → tổng dự kiến, p90 → ngưỡng chậm; cùng một mốc "Đã chạy". */
function etaText(elapsedSec, eta) {
  const sec = Math.max(0, Math.round(Number(elapsedSec) || 0));
  const e = eta && typeof eta === "object" ? eta : { p50Sec: Number(eta) || 0 };
  const p50 = Number(e.p50Sec) || 0;
  const p90 = Number(e.p90Sec) || 0;
  const base = p50 > 0 ? p50 : ETA_FALLBACK_SEC;
  const total = 75 + base;
  const slow = 75 + (p90 > 0 ? p90 : 3 * base);
  const clock = `Đã chạy ${fmtClock(sec)}`;
  if (sec > slow) return `${clock} · lâu hơn thường lệ, vẫn đang chạy`;
  const remain = total - sec;
  if (remain <= 0) return `${clock} · sắp xong`;
  return `${clock} · còn khoảng ${Math.max(1, Math.ceil(remain / 60))} phút`;
}
/* Giữ tên cũ cho các chỗ gọi khác trong trang. */
function groupJobSteps(steps) {
  return friendlySteps(steps);
}
/* Hàm thuần cho bộ nghiệm thu độc lập (tools/studio-ci/checks/check-progress.mjs). */
window.__studioNextTest = { friendlySteps, friendlyHead, etaText };
function bldStepsHtml(groups) {
  return (groups || []).map((g) => {
    const mark = g.state === "done" ? "✓" : g.state === "current" ? "•" : "";
    return `<li class="bld-step" data-state="${g.state}"><span class="bld-dot">${mark}</span><span>${esc(g.label)}</span></li>`;
  }).join("");
}
function progressCardHtml({ steps, pct, elapsed, etaText, head, jobId, showCancel = true }) {
  return `<div class="bld" id="bldCard">
    <div class="bld-head" id="bldHead">${esc(head || "⏳ Đang dựng video…")}</div>
    <div class="bld-progress-wrap"><div id="bldProgress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.max(0, Math.min(100, Math.round(pct || 0)))}" style="width:${Math.max(0, Math.min(100, Math.round(pct || 0)))}%"></div></div>
    <div class="bld-eta-row">
      <span class="bld-pct" id="bldPct">${Math.max(0, Math.min(100, Math.round(pct || 0)))}%</span>
      <span id="bldEta">${esc(etaText || "")}</span>
      ${showCancel ? `<button type="button" class="bld-cancel" id="bldCancel" data-job="${esc(jobId || "")}">Huỷ</button>` : ""}
    </div>
    <ol class="bld-steps" id="bldSteps">${bldStepsHtml(steps)}</ol>
  </div>`;
}
function paintProgressInto(box, { steps, elapsed, eta, head, jobId, showCancel = true }) {
  if (!box) return;
  const groups = steps || [];
  const total = Math.max(1, groups.length);
  const done = groups.filter((g) => g.state === "done").length;
  const p50Sec = Number((eta && eta.p50Sec) || (typeof eta === "number" ? eta : 0)) || ETA_FALLBACK_SEC;
  const currentFrac = Math.min(0.95, Math.max(0.04, (Number(elapsed) || 0) / Math.max(30, p50Sec)));
  const pct = Math.min(99, Math.max(0, Math.round((done / total) * 100 + (100 / total) * currentFrac)));
  const etaLabel = etaText(elapsed, eta);
  box.className = "reply show";
  if (!box.querySelector("#bldCard")) {
    box.innerHTML = progressCardHtml({ steps: groups, pct, elapsed, etaText: etaLabel, head, jobId, showCancel });
    return;
  }
  const headEl = box.querySelector("#bldHead");
  if (head && headEl) headEl.textContent = head;
  const bar = box.querySelector("#bldProgress");
  if (bar) bar.setAttribute("aria-valuenow", String(pct));
  const fill = box.querySelector("#bldProgressFill") || bar;
  if (fill) fill.style.width = pct + "%";
  const pctEl = box.querySelector("#bldPct");
  if (pctEl) pctEl.textContent = pct + "%";
  const etaEl = box.querySelector("#bldEta");
  if (etaEl) etaEl.textContent = etaLabel;
  const list = box.querySelector("#bldSteps");
  if (list) list.innerHTML = bldStepsHtml(groups);
}


function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((x) => x && x.id).slice(0, RECENT_MAX) : [];
  } catch { return []; }
}
function writeRecent(list) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify((list || []).slice(0, RECENT_MAX))); } catch {}
}
function setRecent(entry) {
  if (!entry || !entry.id) return;
  const list = readRecent().filter((x) => x.id !== entry.id);
  list.unshift({ id: entry.id, kit: entry.kit || "", title: entry.title || "Video mới", ts: entry.ts || Date.now(), state: entry.state || "building" });
  writeRecent(list);
}
function markRecent(id, state) {
  if (!id) return;
  const list = readRecent();
  const it = list.find((x) => x.id === id);
  if (!it) return;
  it.state = state;
  writeRecent(list);
}
function relTime(ts) {
  const secs = Math.max(0, Math.round((Date.now() - (ts || 0)) / 1000));
  if (secs < 60) return "vừa xong";
  if (secs < 3600) return `${Math.floor(secs / 60)} phút trước`;
  if (secs < 86400) return `${Math.floor(secs / 3600)} giờ trước`;
  return `${Math.floor(secs / 86400)} ngày trước`;
}
function paintRecent() {
  const strip = document.getElementById("recentStrip");
  if (!strip) return;
  const items = readRecent();
  if (!items.length) {
    strip.hidden = true;
    strip.innerHTML = "";
    return;
  }
  strip.hidden = false;
  const stateLabel = (s) => (s === "done" ? "xong" : s === "error" ? "lỗi" : "đang dựng");
  strip.innerHTML = `<div class="recent-head">Video gần đây của bạn</div>
    <div class="recent-list">${items.map((it) => {
      const kitName = (byId[it.kit] && byId[it.kit].name) || it.kit || "";
      const title = String(it.title || "Video").slice(0, 60);
      const href = `?type=${encodeURIComponent(it.kit || "")}&project=${encodeURIComponent(it.id)}`;
      return `<a class="recent-item" data-project="${esc(it.id)}" data-state="${esc(it.state || "building")}" href="${esc(href)}">
        <span class="recent-title">${esc(title)}</span>
        <span class="recent-meta">${esc(kitName)} · ${esc(stateLabel(it.state))} · ${esc(relTime(it.ts))}</span>
      </a>`;
    }).join("")}</div>`;
  checkRecentExpiry();
}

/* Trả thân phản hồi cho trình duyệt (đọc hoặc huỷ). Bỏ thân phản hồi làm Chrome giữ request
   ở trạng thái tải, khiến networkidle2 không bao giờ đạt (lỗi ca tự động 06h ngày 14/11). */
function consumeOrCancel(r) {
  try {
    if (!r) return Promise.resolve();
    if (r.body && !r.bodyUsed) return r.body.cancel().catch(() => {});
    return Promise.resolve();
  } catch {
    return Promise.resolve();
  }
}

/* Mục "video gần đây" đã bị máy chủ dọn: hiện mờ + nhãn "đã hết hạn lưu". */
function checkRecentExpiry() {
  document.querySelectorAll("#recentStrip .recent-item[data-project]").forEach(async (a) => {
    if (a.dataset.expiryChecked) return;
    a.dataset.expiryChecked = "1";
    try {
      const r = await fetch(`/api/projects/${encodeURIComponent(a.dataset.project)}`);
      await r.text().catch(() => {}); // luôn tiêu thụ thân phản hồi, kể cả khi 404
      if (r.status === 404) {
        a.classList.add("is-expired");
        a.dataset.expired = "1";
        const meta = a.querySelector(".recent-meta");
        if (meta && !/hết hạn/.test(meta.textContent)) meta.textContent += " · đã hết hạn lưu";
      }
    } catch {}
  });
}

/* ===== C13-B: chế độ demo cho nghiệm thu giao diện (không gọi mạng) ===== */
function paintDemoIfNeeded() {
  const mode = demoMode();
  if (!mode) return false;
  const box = document.getElementById("wsReply");
  if (!box) return false;
  if (mode === "progress") {
    const rawSteps = [
      { id: "quickstart-draft", label: "Viết kịch bản v1 (AI)", state: "done" },
      { id: "voice", label: "Voice — VieNeu một take", state: "done" },
      { id: "align", label: "Align — word timings", state: "done" },
      { id: "music", label: "Music — arrange bed có sẵn", state: "running" },
      { id: "timeline", label: "Timeline + captions + mix", state: "pending" },
      { id: "gateB", label: "Gate B — UI frames (review-ui, HyperFrames pinned)", state: "pending" },
      { id: "render", label: "Render + verify (cần gate A+B pass)", state: "pending" },
      { id: "deliver", label: "Đóng gói out/ (master, social, poster, SRT, QC)", state: "pending" },
    ];
    const steps = friendlySteps(rawSteps);
    const eta = { p50Sec: 161, p90Sec: 487 };
    box.className = "reply show";
    box.innerHTML = progressCardHtml({
      steps,
      pct: 42,
      elapsed: 65,
      etaText: etaText(65, eta),
      head: friendlyHead(rawSteps[3]),
      jobId: "demo-job",
      showCancel: true,
    });
    return true;
  }
  if (mode === "fail") {
    box.className = "reply show";
    box.innerHTML = `<div class="bld" id="bldCard">
      <div class="bld-head">✕ Dựng chưa xong</div>
      <div class="bld-fail">Bước “Dựng hình” bị lỗi vì thiếu ảnh nền cho cảnh 2. Bấm “Thử lại” để dựng tiếp từ bước hỏng, hoặc “Dựng lại từ đầu” nếu bạn muốn đổi nội dung.</div>
      <div class="bld-actions">
        <button type="button" class="btn primary" data-bld-retry>Thử lại</button>
        <button type="button" class="btn" data-bld-restart>Dựng lại từ đầu</button>
      </div>
    </div>`;
    return true;
  }
  return false;
}

/* URL/history: mở kit là pushState ?type=<kit>, về trang chủ thì bỏ type. */
function syncUrl(kitId, { replace = false } = {}) {
  try {
    const u = new URL(location.href);
    const cur = u.searchParams.get("type") || null;
    const next = kitId || null;
    if (cur === next) return;
    if (next) u.searchParams.set("type", next);
    else {
      u.searchParams.delete("type");
      u.searchParams.delete("project");
    }
    const state = Object.assign({}, history.state || {}, { kit: next });
    if (replace) history.replaceState(state, "", u);
    else history.pushState(state, "", u);
  } catch {}
}
function syncProjectUrl(projectId) {
  if (!projectId) return;
  try {
    const u = new URL(location.href);
    if (!u.searchParams.get("type")) return;
    if (u.searchParams.get("project") === projectId) return;
    u.searchParams.set("project", projectId);
    history.replaceState(history.state, "", u);
  } catch {}
}

function showNeedAssets(kit, prompt) {
  if (document.getElementById("needAssets")) return;
  const block = document.createElement("div");
  block.id = "needAssets";
  block.className = "need-assets";
  block.innerHTML = `<p>Kiểu «<b>${esc(kit.name)}</b>» nên có 1–4 ảnh hoặc clip thực tế. Thêm ảnh/clip rồi bấm Dựng video.</p>
    <button type="button" id="needAssetsChange" class="btn">Chọn kiểu khác</button>`;
  const anchor = document.getElementById("wsDraftSlot") || view.querySelector(".ap-block");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(block, anchor);
  else view.prepend(block);
  const btn = block.querySelector("#needAssetsChange");
  if (btn) btn.addEventListener("click", () => { NEXT.lastPrompt = prompt; render(null, { keepPrompt: true }); });
}

function applyCarry(kitId) {
  const carry = NEXT.carry;
  if (!carry || carry.kit !== kitId) return;
  NEXT.carry = null;
  const kit = byId[kitId] || { name: kitId, okNoAsset: true };
  if (!document.getElementById("routeBar")) {
    const bar = document.createElement("div");
    bar.id = "routeBar";
    bar.className = "route-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = `<span>Studio đã chọn kiểu «<b>${esc(kit.name)}</b>» cho câu của bạn.</span>
      <button type="button" id="routeChange" class="route-change">Đổi kiểu</button>
      <button type="button" id="routeClose" class="route-close" aria-label="Đóng thông báo chọn kiểu" title="Đóng">×</button>`;
    view.insertBefore(bar, view.firstChild);
    const chg = bar.querySelector("#routeChange");
    if (chg) chg.addEventListener("click", () => { NEXT.lastPrompt = carry.prompt; render(null, { keepPrompt: true }); });
    const cls = bar.querySelector("#routeClose");
    if (cls) cls.addEventListener("click", () => bar.remove());
  }
  const promptEl = document.getElementById("wsPrompt");
  if (promptEl) promptEl.value = carry.prompt;
  if (carry.needAssets) {
    showNeedAssets(kit, carry.prompt);
    return;
  }
  if (carry.auto) {
    NEXT.autoBuildNext = true;
    const btn = document.getElementById("wsBuild");
    if (btn) { try { btn.click(); } catch {} }
    const reply = document.getElementById("wsReply");
    if (reply) setTimeout(() => { try { reply.scrollIntoView({ behavior: "smooth", block: "center" }); } catch {} }, 80);
  }
}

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
      : `<li class="kfb-empty">Chưa có góp ý nào. Bạn hãy là người đầu tiên chia sẻ trải nghiệm nhé.</li>`;
  };

  try {
    const r = await fetch(`/api/kit-feedback?kit=${encodeURIComponent(kit)}`);
    const d = await r.json();
    paint(Array.isArray(d.items) ? d.items : []);
  } catch {
    count.textContent = "tạm thời chưa tải được";
    list.innerHTML = `<li class="kfb-empty">Chưa tải được danh sách góp ý.</li>`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = text.value.trim();
    if (value.length < 3) { msg.textContent = "Nội dung góp ý cần ít nhất 3 ký tự."; return; }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; msg.textContent = "Đang gửi…";
    try {
      const r = await fetch("/api/kit-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kit, text: value }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "gửi chưa thành công");
      msg.textContent = "Đã gửi góp ý. Cảm ơn bạn!";
      text.value = "";
      const cur = await (await fetch(`/api/kit-feedback?kit=${encodeURIComponent(kit)}`)).json();
      paint(Array.isArray(cur.items) ? cur.items : []);
    } catch (err) {
      msg.textContent = err.message || "Chưa gửi được, bạn thử lại giúp nhé.";
    } finally {
      btn.disabled = false;
    }
  });
}

/* --- C13-C: nối sự kiện chung cho thẻ kit/nhóm, video xem trước, và tìm kiếm --- */
function wireOpen(root) {
  (root || view).querySelectorAll("[data-open]").forEach(el => {
    if (el.dataset.openWired) return;
    el.dataset.openWired = "1";
    el.addEventListener("click", () => {
      if (el.classList.contains("variant-chip")) { openVariant(el.dataset.open); return; }
      render(el.dataset.open);
    });
  });
}

/* Video mẫu của thẻ nhóm: ảnh nhỏ hiện trước, rê/chạm mới đổi sang video (preload="none"). */
function wireGroupVideos(root) {
  (root || view).querySelectorAll("img.gcard-still[data-sample-video]").forEach(img => {
    const card = img.closest("[data-open]") || img;
    if (card.dataset.sampleWired) return;
    card.dataset.sampleWired = "1";
    let saved = "";
    const start = () => {
      const cur = card.querySelector("img.gcard-still[data-sample-video]");
      if (!cur || card.querySelector("video.gcard-vid")) return;
      const mp4 = cur.dataset.sampleVideo;
      if (!mp4) return;
      if (!saved) saved = cur.outerHTML;
      const vid = document.createElement("video");
      vid.className = "gcard-vid";
      vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "none";
      vid.setAttribute("aria-hidden", "true");
      vid.poster = cur.getAttribute("src") || "";
      vid.src = mp4;
      cur.replaceWith(vid);
      const pr = vid.play();
      if (pr && pr.catch) pr.catch(() => {});
    };
    const stop = () => {
      const vid = card.querySelector("video.gcard-vid");
      if (!vid) return;
      try { vid.pause(); vid.removeAttribute("src"); } catch {}
      if (!saved) { vid.remove(); return; }
      const holder = document.createElement("div");
      holder.innerHTML = saved;
      const back = holder.firstElementChild;
      if (back) vid.replaceWith(back); else vid.remove();
    };
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
    card.addEventListener("touchstart", start, { passive: true });
  });
}

function paintStage() {
  const box = document.getElementById("kitStage");
  if (!box) return;
  box.innerHTML = viewStageContent();
  wireKitGifs(box);
  wireGroupVideos(box);
  wireOpen(box);
}

/* Đổi phong cách ngay trong trang kiểu: giữ câu đã gõ + tệp đã đính, chỉ đổi ?type=. */
function openVariant(id) {
  if (!byId[id]) return;
  /* Đổi phong cách = người dùng đã chọn lại: ẩn thanh báo kiểu tự động. */
  const rb = document.getElementById("routeBar");
  if (rb) rb.remove();
  const cur = document.getElementById("wsPrompt");
  const keepText = cur ? cur.value : "";
  if (keepText && !keepText.trim()) {
    render(id, { keepFiles: true });
    return;
  }
  NEXT.lastPrompt = keepText;
  render(id, { keepFiles: true, keepPromptText: keepText });
}

function render(id, opts = {}) {
  if (id === "farm-market") id = "farm";
  if (pendingItems && pendingItems.length && !opts.keepFiles) {
    pendingItems.forEach(it => {
      if (it.previewUrl) {
        try { URL.revokeObjectURL(it.previewUrl); } catch {}
      }
    });
    pendingItems = [];
    pendingFiles = [];
  }
  if (askTimer) { clearInterval(askTimer); askTimer = null; }
  currentId = byId[id] ? id : null;
  if (currentId) {
    document.body.dataset.type = currentId;
    view.innerHTML = viewTypeWorkspace(byId[currentId]);
    if (opts.keepPromptText) {
      const keepEl = document.getElementById("wsPrompt");
      if (keepEl) keepEl.value = opts.keepPromptText;
    }
    wireKitVideos(view);
    wireGroupVideos(view);
    hydrateEtaNote(currentId);
    paintDemoIfNeeded();
    if (!demoMode() && window.innerWidth >= 1024) {
      setTimeout(() => {
        const p = document.getElementById("wsPrompt");
        if (p && document.activeElement === document.body) { try { p.focus({ preventScroll: true }); } catch {} }
      }, 60);
    }
    fillStyleOptions(view.querySelector("#wsStyle"), currentId).then(() => {
      initDraft(currentId);
    });
  } else {
    document.body.dataset.type = "english-learning";
    view.innerHTML = viewHome();
    wireKitGifs(view);
    wireGroupVideos(view);
    paintRecent();
    if (opts.keepPrompt && NEXT.lastPrompt) {
      const homeInp = document.getElementById("say");
      if (homeInp) homeInp.value = NEXT.lastPrompt;
    }
  }

  mountKitFeedback(document.querySelector(".kfb"));
  wireOpen(view);
  const back = view.querySelector("[data-back]");
  if (back) back.addEventListener("click", () => render(null));
  const scroller = document.getElementById("main");
  if (scroller) scroller.scrollTop = 0;

  view.querySelectorAll("[data-mode]").forEach(b => {
    b.addEventListener("click", () => {
      STATE.stageMode = b.dataset.mode;
      document.querySelectorAll("[data-mode]").forEach(x => {
        const on = x.dataset.mode === STATE.stageMode;
        x.classList.toggle("on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      paintStage();
    });
  });

  // Tìm kiếm: chỉ vẽ lại #kitStage để ô tìm giữ nguyên focus và con trỏ.
  const kitSearch = document.getElementById("kitSearch");
  if (kitSearch) {
    kitSearch.addEventListener("input", () => {
      STATE.q = kitSearch.value;
      paintStage();
    });
    kitSearch.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        kitSearch.value = "";
        STATE.q = "";
        paintStage();
      }
    });
  }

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

  const go = document.getElementById("go");
  if (go) go.addEventListener("click", sayVideo);
  const sayIn = document.getElementById("say");
  if (sayIn) {
    sayIn.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      // Bộ gõ đang ghép chữ: Enter là phím xác nhận chữ, không gửi.
      // Chrome/Firefox báo isComposing; Safari (WebKit bug 165004) reset cờ sớm nên cần keyCode 229.
      if (e.isComposing || e.keyCode === 229) return;
      sayVideo();
    });
    // Gõ lại là xoá cảnh báo "chưa có nội dung".
    // KHÔNG xoá theo sự kiện focus: hàm cảnh báo tự focus() vào ô nên listener focus sẽ
    // vừa bật vừa tắt cảnh báo trong cùng một nhịp (lỗi gặp khi test 08/11).
    sayIn.addEventListener("input", () => clearHomeInputWarning());
  }
  view.querySelectorAll("[data-say]").forEach(el => {
    el.addEventListener("click", () => {
      clearHomeInputWarning();
      document.getElementById("say").value = el.dataset.say;
      sayVideo();
    });
  });

  // [FIX 2026-11-08] Chuyển 2 nhóm người dùng (⚡ Làm nhanh MXH / 🎯 Edit chuyên sâu) ngay Trang chủ.
  view.querySelectorAll("[data-home-persona]").forEach(btn => {
    btn.addEventListener("click", () => setPersonaMode(btn.dataset.homePersona));
  });

  if (currentId) bindWorkspaceControls(currentId);
  if (!opts.noUrl) {
    syncUrl(currentId, { replace: !NEXT.urlInit });
    NEXT.urlInit = true;
  }
  if (currentId) applyCarry(currentId);
  mountAskCycle();
}

const TRANSITION_LABELS = {
  auto: "Tự động theo nhịp",
  sweep: "Quét ngang mượt",
  zoomThrough: "Phóng xuyên tâm",
  whipPan: "Lia máy nhanh",
  flipMorph: "Lật chuyển thẻ",
  splitWipe: "Tách đôi màn hình",
  lift: "Nâng khung hình"
};

function bindWorkspaceControls(id) {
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
    const needAsset = !(byId[id] && byId[id].okNoAsset);
    if (needAsset) {
      if (pendingItems.length === 0) {
        fileHint.textContent = "Kiểu video này nên đính kèm 1–4 ảnh hoặc clip thực tế để hình ảnh đẹp nhất";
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
        <button type="button" class="gd-file-del" data-del="${idx}" title="Xoá tệp" aria-label="Xoá tệp ${esc(it.name)}">❌</button>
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
          continue;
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
        showFileAlert("Tệp lớn hơn 25 MB đã được bỏ qua.");
      }
      if (hasOverCount) {
        showFileAlert("Mỗi lần đính kèm tối đa 6 ảnh hoặc clip.");
      }

      syncFiles();
      renderFiles();
    });
  }

  // Dựng thật từ trang con: 1 câu mô tả -> POST /api/quickstart kèm kit
  const wsBuild = document.getElementById("wsBuild");
  if (wsBuild) {
    const runBuild = async () => {
      const autoBuild = !!NEXT.autoBuildNext;
      NEXT.autoBuildNext = false;
      const inp = document.getElementById("wsPrompt");
      const rawInput = ((inp && inp.value) || "").trim();
      const prod = intakeProduct();
      const box = document.getElementById("wsReply");
      if (!box) return;
      // Bắt buộc bước 1: Người dùng phải nhập nội dung, chọn ít nhất 1 thẻ ý tưởng mẫu hoặc đính kèm file/sản phẩm trước khi đóng gói Project!
      if (!rawInput && (!pendingItems || pendingItems.length === 0) && !prod) {
        box.className = "reply show";
        box.innerHTML = `<div class="bld" style="border-color:#f59e0b;background:rgba(245,158,11,0.08)">
          <div class="bld-head" style="color:#d97706">👆 Bước 1 bắt buộc: Hãy nhập ý tưởng hoặc bấm chọn 1 Thẻ Ý Tưởng Tức Thì ở trên trước khi Tạo Video!</div>
          <div style="font-size:12.5px;color:var(--ink2);margin-top:4px">Giống 100% quy trình của SoKinL AI: bạn chỉ cần nhập vài từ hoặc bấm vào 1 thẻ gợi ý có sẵn ở trên, Studio sẽ đóng gói thành Project riêng cho bạn để tạo video v1 và mở trình dựng SoKinL AI chỉnh sửa.</div>
        </div>`;
        if (inp) {
          inp.focus();
          inp.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
      const v = rawInput || (prod && prod.name) || (byId[id] && byId[id].ideas && byId[id].ideas[0]) || byId[id]?.name || "";
      // Chế độ kiểm thử ?dry=1: KHÔNG gọi mạng, chỉ ghi lại lựa chọn để bộ nghiệm thu đọc.
      if (isDry()) {
        document.body.dataset.dryBuild = JSON.stringify({
          kit: id,
          prompt: v,
          files: (pendingFiles || []).length,
          auto: autoBuild,
        });
        box.className = "reply show";
        box.innerHTML = `<div class="bld"><div class="bld-head">🧪 Chế độ kiểm thử (dry): đã nhận câu và chọn kiểu «${esc(byId[id]?.name || id)}». Không tạo project.</div></div>`;
        return;
      }
      const selectedPlaybookId = document.getElementById("wsSelectedPlaybook")?.value || `${id}--pb-instant-social`;
      const selectedKitStyleId = document.getElementById("wsSelectedKitStyle")?.value || "";
      const activePersonaBtn = document.querySelector(".su-persona-tab.on");
      const personaMode = activePersonaBtn?.dataset?.personaMode || "casual";
      const oldTxt = wsBuild.textContent;
      const resetBuildBtn = () => {
        wsBuild.disabled = false;
        wsBuild.textContent = oldTxt;
      };
      wsBuild.disabled = true;
      wsBuild.textContent = "⏳ Đang đóng gói Project & dựng v1…";
      BUILD_T0 = Date.now();
      const eta = await fetchKitEta(id);
      const oldHead = "⏳ Đang chuẩn bị dự án…";
      box.className = "reply show";
      box.innerHTML = progressCardHtml({
        steps: [{ label: "Viết kịch bản", state: "current" }],
        pct: 2,
        elapsed: 0,
        etaText: etaText(0, eta),
        head: oldHead,
        jobId: "",
        showCancel: false,
      });
      const packT0 = Date.now();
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
          body: JSON.stringify({
            prompt: v,
            kit: id,
            files: pendingFiles,
            product: prod,
            style: intakeStyle(),
            styleId: selectedKitStyleId || undefined,
            playbookId: selectedPlaybookId,
            personaMode
          })
        });
        const data = await qs.json().catch(() => ({}));
        if (!qs.ok || !data.ok) {
          box.innerHTML = `<div class="bld"><div class="bld-head">✕ Chưa tạo được dự án</div><div class="bld-fail">${esc(data.message || data.error || ("Máy chủ báo lỗi " + qs.status))}</div></div>`;
          resetBuildBtn();
          return;
        }
        try { localStorage.removeItem("sokinlDraft:" + id); } catch {}
        const draftSlot = document.getElementById("wsDraftSlot");
        if (draftSlot) draftSlot.innerHTML = "";
        const pj = data.project || {};
        try { setRecent({ id: pj.id, kit: id, title: pj.title || pj.slug || "Video mới", ts: Date.now(), state: "building" }); } catch {}
        // Server trả dự án trong ~1s; kịch bản v1 là job nền, tiến độ chạy bên dưới.
        const packJob = data.job || null;
        const packSteps = (Array.isArray(data.steps) && data.steps.length) ? data.steps : ((packJob && packJob.steps) || []);
        const packSecs = Math.max(1, Math.round((Date.now() - packT0) / 1000));
        const firstGroups = groupJobSteps(packSteps);
        // Chưa có kịch bản thật thì hiện đúng câu người dùng gõ, không hiện tiêu đề mẫu của kit.
        let phase = packJob && packJob.id ? "pack" : "build";
        const cardTitle = phase === "pack"
          ? (String(v || "").slice(0, 80) || pj.title || pj.slug || pj.id || "Video mới")
          : (pj.title || pj.slug || pj.id || "Video mới");
        const bldActionsHtml = phase === "pack" ? "" : `<div class="bld-actions">
              <a class="btn primary" href="/review/rev_${encodeURIComponent(pj.id || "")}" target="_blank" rel="noreferrer">✎ Mở trình dựng ↗</a>
              <a class="btn" href="/api/vault/export/${encodeURIComponent(pj.id || "")}.zip" download>📦 Tải gói dự án (.zip)</a>
            </div>`;
        box.innerHTML = `<div class="bld" id="bldCard">
          <div class="bld-head" id="bldHead">✓ Đã tạo dự án sau ${packSecs}s — bản v1 đang dựng ở chế độ nền</div>
          <div class="bld-project">
            <div class="bld-project-info">
              <b>${esc(cardTitle)}</b>
              <span>Mã dự án<span class="sr-compat"> (Mã Project)</span>: <code>${esc(pj.id || "")}</code> · ${esc(byId[id]?.name || id)} · ${personaMode === "marketer" ? "🎯 Edit chuyên sâu" : "⚡ Làm nhanh"}</span>
            </div>
            ${bldActionsHtml}
          </div>
          <div class="bld-progress-wrap"><div id="bldProgress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div></div>
          <div class="bld-eta-row">
            <span class="bld-pct" id="bldPct">0%</span>
            <span id="bldEta">${esc(etaText(0, eta))}</span>
            <button type="button" class="bld-cancel" id="bldCancel" data-job="">Huỷ</button>
          </div>
          <ol class="bld-steps" id="bldSteps">${bldStepsHtml(firstGroups)}</ol>
        </div>`;
        fetch(`/api/projects/${encodeURIComponent(pj.id)}/schematic`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ syncDraft: true }) }).then(consumeOrCancel).catch(() => {});
        let activeJobId = packJob && packJob.id ? packJob.id : null;
        let t0 = BUILD_T0 || Date.now();
        let buildStarted = false;
        const setCancelJob = () => {
          const btn = box.querySelector("#bldCancel");
          if (!btn) return;
          btn.dataset.job = activeJobId || "";
          if (btn.dataset.wired) return;
          btn.dataset.wired = "1";
          btn.addEventListener("click", async () => {
            if (!activeJobId) return;
            if (!window.confirm("Huỷ lần dựng này? Các bước đã xong vẫn được giữ.")) return;
            btn.disabled = true;
            btn.textContent = "Đang huỷ…";
            try { const cr = await fetch(`/api/jobs/${encodeURIComponent(activeJobId)}/cancel`, { method: "POST" }); await consumeOrCancel(cr); } catch {}
            try { localStorage.removeItem("sokinlActiveJob"); } catch {}
            resetBuildBtn();
            box.innerHTML = `<div class="bld" id="bldCard">
              <div class="bld-head" id="bldHead">Đã huỷ lần dựng này</div>
              <div class="bld-project"><div class="bld-project-info"><b>${esc(pj.title || pj.slug || pj.id || "Video mới")}</b><span>Phần đã xong vẫn được giữ. Bạn dựng lại bất cứ lúc nào.</span></div></div>
              <div class="bld-actions"><button type="button" class="btn primary" id="bldRebuild">Dựng lại</button></div>
            </div>`;
            const rb = box.querySelector("#bldRebuild");
            if (rb) rb.addEventListener("click", () => { try { runBuild(); } catch {} });
          });
        };
        setCancelJob();
        const paintJob = (job, headText) => {
          const groups = friendlySteps(job.steps || []);
          const elapsed = Math.max(0, Math.round((Date.now() - t0) / 1000));
          const running = (job.steps || []).find((s) => ["running", "error", "failed"].includes(String(s.state || "").toLowerCase()));
          paintProgressInto(box, { steps: groups, elapsed, eta, head: headText || friendlyHead(job.currentStep || running), jobId: activeJobId });
          setCancelJob();
        };
        try {
          if (activeJobId) localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId: pj.id, jobId: activeJobId, kit: id, t0, steps: packSteps }));
        } catch {}
        // Kịch bản xong mới bắt đầu dựng v1 (auto-build dùng chính script vừa viết).
        const startBuild = async () => {
          if (buildStarted) return null;
          buildStarted = true;
          const ab = await fetch(`/api/projects/${encodeURIComponent(pj.id)}/auto-build`, { method: "POST" });
          const abd = await ab.json().catch(() => ({}));
          if (!ab.ok || !abd.job) {
            const headEl = box.querySelector("#bldHead");
            if (headEl) headEl.textContent = `✕ Không bắt đầu dựng được: ${abd.error || ("lỗi " + ab.status)}`;
            return null;
          }
          activeJobId = abd.job.id;
          paintJob(abd.job, "⏳ Đang dựng video — bạn giữ trang này mở nhé");
          try { localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId: pj.id, jobId: activeJobId, kit: id, t0, steps: abd.steps || [] })); } catch {}
          return abd.job;
        };
        const poll = async () => {
          try {
            if (!activeJobId) return;
            const r = await fetch(`/api/jobs/${activeJobId}`);
            const jd = await r.json();
            const job = jd.job || {};
            const secs = Math.round((Date.now() - t0) / 1000);
            const stepNow = job.currentStep || (job.steps || []).find((s) => ["running", "error", "failed"].includes(String(s.state || "").toLowerCase()));
            let headText;
            if (job.queue && typeof job.queue.position === "number") {
              const etaMin = Math.ceil((job.queue.etaSec || 0) / 60) || 1;
              headText = `⏳ Đang chờ tới lượt (#${job.queue.position + 1}) · khoảng ${etaMin} phút`;
            } else {
              headText = friendlyHead(stepNow);
            }
            paintJob(job, headText);
            if (job.state === "done") {
              // Kịch bản (pack job) xong → mới chạy auto-build để lấy script vừa viết.
              if (phase === "pack") {
                phase = "build";
                const nextJob = await startBuild();
                if (nextJob) setTimeout(poll, 1200);
                else resetBuildBtn();
                return;
              }
              try {
                localStorage.setItem("sokinlLastDoneProject:" + id, JSON.stringify({ projectId: pj.id, secs, at: Date.now() }));
                localStorage.removeItem("sokinlActiveJob");
              } catch {}
              await finishBuild(pj.id, box, secs);
              resetBuildBtn();
              return;
            }
            if (job.state === "interrupted") {
              const headEl = box.querySelector("#bldHead");
              if (headEl) headEl.textContent = `⏸ Phiên dựng tạm ngắt sau ${secs}s`;
              resetBuildBtn();
              renderInterruptedCard(box, job, pj.id, (newJob) => {
                activeJobId = newJob.id;
                wsBuild.disabled = true;
                wsBuild.textContent = "⏳ Đang chạy tiếp…";
                paintJob(newJob, "⏳ Đang chạy tiếp…");
                setTimeout(poll, 1200);
              });
              return;
            }
            if (window.SokinlReviewCard?.needsReview(job)) {
              resetBuildBtn();
              showReviewCard(box, job, pj.id);
              return;
            }
            if (job.state === "failed" || job.state === "canceled") {
              const headEl = box.querySelector("#bldHead");
              if (headEl) headEl.textContent = `✕ Dựng chưa xong sau ${secs}s`;
              resetBuildBtn();
              renderErrorCard(box, job, pj.id, (newJob) => {
                activeJobId = newJob.id;
                wsBuild.disabled = true;
                wsBuild.textContent = "⏳ Đang thử lại…";
                paintJob(newJob, "⏳ Đang thử lại…");
                setTimeout(poll, 1200);
              }, () => { try { runBuild(); } catch {} });
              return;
            }
            setTimeout(poll, 2000);
          } catch (e) {
            setTimeout(poll, 3000);
          }
        };
        // Có pack job → theo dõi job đó trước; không có (dự án đã có kịch bản) → dựng luôn.
        if (activeJobId) setTimeout(poll, 1200);
        else {
          startBuild().then((j) => {
            if (j) setTimeout(poll, 1200);
            else resetBuildBtn();
          });
        }
      } catch (err) {
        box.innerHTML = `<div class="bld"><div class="bld-fail">Không kết nối được với máy chủ: ${esc(err.message)}</div></div>`;
        resetBuildBtn();
      }
    };
    wsBuild.addEventListener("click", runBuild);
    const wsIn = document.getElementById("wsPrompt");
    if (wsIn) wsIn.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      // Bộ gõ đang ghép chữ: Enter là phím xác nhận chữ, không gửi.
      // Chrome/Firefox báo isComposing; Safari (WebKit bug 165004) reset cờ sớm nên cần keyCode 229.
      if (e.isComposing || e.keyCode === 229) return;
      runBuild();
    });
  }

  // Job dừng chờ duyệt: hiện thẻ duyệt, duyệt xong thì theo dõi lượt chạy tiếp tới lúc có video.
  // Dùng chung cho lúc đang dựng và lúc mở lại trang.
  function showReviewCard(box, job, projectId) {
    let t0 = Date.now(); // tính lại từ lúc duyệt, không cộng thời gian người dùng ngồi xem
    const paint = (j, head) => paintProgressInto(box, {
      steps: friendlySteps(j.steps || []),
      elapsed: Math.max(0, Math.round((Date.now() - t0) / 1000)),
      eta: null,
      head,
      jobId: j.id,
      showCancel: false,
    });
    const follow = async (jobId) => {
      try {
        const cur = (await (await fetch(`/api/jobs/${encodeURIComponent(jobId)}`)).json()).job || {};
        if (cur.state === "done") {
          try { localStorage.removeItem("sokinlActiveJob"); } catch {}
          await finishBuild(projectId, box, Math.round((Date.now() - t0) / 1000));
          return;
        }
        if (window.SokinlReviewCard.needsReview(cur)) return showReviewCard(box, cur, projectId);
        paint(cur, "⏳ Đã duyệt, đang xuất video…");
        if (["failed", "canceled", "interrupted"].includes(cur.state)) {
          const resume = (next) => follow(next.id);
          if (cur.state === "interrupted") renderInterruptedCard(box, cur, projectId, resume);
          else renderErrorCard(box, cur, projectId, resume);
          return;
        }
        setTimeout(() => follow(jobId), 2000);
      } catch {
        setTimeout(() => follow(jobId), 3000);
      }
    };
    const el = box.querySelector("#bldCard") || box.querySelector(".bld");
    if (el) el.remove();
    box.className = "reply show";
    window.SokinlReviewCard.render({
      box,
      job,
      projectId,
      onResume: (next) => { t0 = Date.now(); paint(next, "⏳ Đã duyệt, đang xuất video…"); setTimeout(() => follow(next.id), 1200); },
      onRestart: () => document.getElementById("wsBuild")?.click(),
    });
  }

  function renderInterruptedCard(box, job, projectId, onResume) {
    const existing = box.querySelector(".bld-fail");
    if (existing) existing.remove();
    const card = document.createElement("div");
    card.className = "bld-fail";
    card.innerHTML = `
      <div style="font-weight:600;margin-bottom:6px">Phiên dựng tạm ngắt do máy chủ vừa khởi động lại</div>
      <div style="margin-bottom:10px;font-size:12.5px;opacity:0.9">Các bước đã chạy xong vẫn được lưu nguyên vẹn. Bạn bấm “Chạy tiếp” để hoàn tất phần còn lại nhé.</div>
      <div class="bld-actions">
        <button type="button" class="btn primary" id="btnResumeInterrupted">Chạy tiếp</button>
        <a class="btn" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">Tải trọn bộ tệp (.zip)</a>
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

  function renderErrorCard(box, job, projectId, onResume, onRestart) {
    try { markRecent(projectId, "error"); } catch {}
    const existing = box.querySelector(".bld-fail");
    if (existing) existing.remove();
    const card = document.createElement("div");
    card.className = "bld-fail";

    const explain = job.explain || {};
    const title = explain.title || "Dựng chưa hoàn tất";
    const detail = explain.detail || (job.error || "Có lỗi xảy ra trong quá trình xử lý.").slice(0, 220);
    const actions = (Array.isArray(explain.actions) && explain.actions.length)
      ? explain.actions.filter(a => a !== "open_advanced" && a !== "reduce_duration")
      : ["retry_step", "resume_job", "rescue_zip"];

    const guideMap = {
      wait_queue: "Hệ thống đang xử lý nhiều yêu cầu, bạn vui lòng chờ ít phút rồi thử lại.",
      free_disk: "Bộ nhớ máy chủ đang đầy, cần giải phóng dung lượng trước khi dựng tiếp."
    };

    const guideHtml = actions
      .filter(a => guideMap[a])
      .map(a => `<div style="margin-top:6px;font-size:12px;color:var(--muted)">${esc(guideMap[a])}</div>`)
      .join("");

    let buttonActions = actions.filter(a => !guideMap[a]).slice(0, 3);
    if (!buttonActions.length) buttonActions = ["retry_step", "rescue_zip"];

    const actionDefs = {
      retry_step: { id: "retry_step", label: "Thử lại bước lỗi", isLink: false },
      resume_job: { id: "resume_job", label: "Chạy tiếp", isLink: false },
      rescue_zip: { id: "rescue_zip", label: "Tải trọn bộ tệp (.zip)", isLink: true, href: `/api/projects/${encodeURIComponent(projectId)}/rescue.zip` },
      export_capcut: { id: "export_capcut", label: "Xuất gói CapCut", isLink: false }
    };

    const btnsHtml = buttonActions.map((actKey, idx) => {
      const def = actionDefs[actKey] || { id: "rescue_zip", label: "Tải trọn bộ tệp (.zip)", isLink: true, href: `/api/projects/${encodeURIComponent(projectId)}/rescue.zip` };
      const btnCls = idx === 0 ? "btn primary" : "btn";
      if (def.isLink) {
        return `<a class="${btnCls}" href="${def.href}">${esc(def.label)}</a>`;
      }
      return `<button type="button" class="${btnCls}" data-error-act="${esc(def.id)}">${esc(def.label)}</button>`;
    }).join("");

    const failedStep = (job.steps || []).find(s => s.state === "error" || s.state === "failed");
    const failedLabel = failedStep ? (STEP_LABEL_MAP[failedStep.id] || String(failedStep.label || "").replace(/\s+[—(].*$/, "")) : "";
    card.innerHTML = `
      <div style="font-weight:600;margin-bottom:4px">${esc(title)}</div>
      <div style="font-size:12.5px;margin-bottom:6px">${esc(detail)}</div>
      ${failedLabel ? `<div style="font-size:12.5px;margin-bottom:6px">Bước hỏng: <b>${esc(failedLabel)}</b>. Thử lại bước đó trước, nếu vẫn lỗi thì dựng lại từ đầu.</div>` : ""}
      ${guideHtml}
      <div class="bld-actions" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px">
        ${btnsHtml}
        <button type="button" class="btn" data-error-act="restart">Dựng lại từ đầu</button>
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
        capcutBtn.textContent = "Đang đóng gói CapCut…";
        try {
          const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/export-capcut`, { method: "POST" });
          const d = await res.json().catch(() => ({}));
          if (res.ok && d.zipPath) {
            location.href = `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(d.zipPath)}&download=1`;
            capcutBtn.disabled = false;
            capcutBtn.textContent = "Xuất gói CapCut";
          } else {
            alert("Lỗi xuất gói CapCut: " + (d.error || ("lỗi " + res.status)));
            capcutBtn.disabled = false;
            capcutBtn.textContent = "Xuất gói CapCut";
          }
        } catch (err) {
          alert("Lỗi kết nối: " + err.message);
          capcutBtn.disabled = false;
          capcutBtn.textContent = "Xuất gói CapCut";
        }
      });
    }

    const restartBtn = card.querySelector('[data-error-act="restart"]');
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        restartBtn.disabled = true;
        restartBtn.textContent = "Đang dựng lại…";
        try { localStorage.removeItem("sokinlActiveJob"); } catch {}
        if (typeof onRestart === "function") onRestart();
        else { card.remove(); document.getElementById("wsBuild")?.click(); }
      });
    }
  }

  // Bộ nhớ đệm 12 ảnh Filmstrip & Catalog SoKinL AI dùng chung cho toàn bộ 40 Kit
  const _fjFilmstripCache = window.__fjFilmstripCache || (window.__fjFilmstripCache = new Map());
  let _fjCatalogCache = window.__fjCatalogCache || null;

  async function loadFramejamCatalogOnce() {
    if (_fjCatalogCache) return _fjCatalogCache;
    try {
      const r = await fetch("/api/framejam/catalog");
      if (r.ok) {
        _fjCatalogCache = await r.json();
        window.__fjCatalogCache = _fjCatalogCache;
        return _fjCatalogCache;
      }
      await consumeOrCancel(r);
    } catch {}
    return { styles: [], playbooks: [] };
  }

  function formatFjClock(sec, withDecimals = true) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const rest = s - m * 60;
    return withDecimals
      ? `${m}:${rest.toFixed(2).padStart(5, "0")}`
      : `${m}:${String(Math.floor(rest)).padStart(2, "0")}`;
  }

  // Vẽ chấm ghim neon #d4ff3a chuẩn hàm Ng() của SoKinL AI bản đầy đủ lên Canvas và xuất JPEG dataURL
  function captureMediaWithPin(mediaEl, pinPos) {
    if (!mediaEl) return undefined;
    try {
      const w0 = mediaEl.videoWidth || mediaEl.naturalWidth || 640;
      const h0 = mediaEl.videoHeight || mediaEl.naturalHeight || 360;
      if (!w0 || !h0) return undefined;
      const scale = Math.min(1, 640 / w0);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w0 * scale);
      canvas.height = Math.round(h0 * scale);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(mediaEl, 0, 0, canvas.width, canvas.height);
      if (pinPos && typeof pinPos.x === "number" && typeof pinPos.y === "number") {
        const radius = Math.max(9, canvas.width / 45);
        ctx.beginPath();
        ctx.arc(pinPos.x * canvas.width, pinPos.y * canvas.height, radius, 0, Math.PI * 2);
        ctx.fillStyle = "#0071e3";
        ctx.fill();
        ctx.lineWidth = Math.max(2.5, radius / 3.5);
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }
      return canvas.toDataURL("image/jpeg", 0.85);
    } catch {
      return undefined;
    }
  }

  // Trích xuất 12 khung hình Filmstrip chuẩn hàm fg() của SoKinL AI bản đầy đủ
  function extract12FilmstripFrames(videoUrl, count, onReady) {
    if (!videoUrl) return;
    if (_fjFilmstripCache.has(videoUrl)) {
      onReady(_fjFilmstripCache.get(videoUrl));
      return;
    }
    let cancelled = false;
    const v = document.createElement("video");
    v.muted = true;
    v.preload = "auto";
    v.playsInline = true;
    v.crossOrigin = "anonymous";
    v.src = videoUrl;
    const seekTo = (t) =>
      new Promise((resolve) => {
        const done = () => {
          v.removeEventListener("seeked", done);
          resolve();
        };
        v.addEventListener("seeked", done);
        try {
          v.currentTime = t;
        } catch {
          resolve();
        }
      });
    v.addEventListener("loadeddata", async () => {
      try {
        const dur = v.duration || 0;
        if (!dur || !Number.isFinite(dur)) return;
        const thumbW = Math.round(((v.videoWidth || 1080) / (v.videoHeight || 1920)) * 72) || 42;
        const c = document.createElement("canvas");
        c.width = thumbW;
        c.height = 72;
        const ctx = c.getContext("2d");
        const frames = [];
        for (let i = 0; i < count && !cancelled; i++) {
          await seekTo(((i + 0.5) / count) * dur);
          ctx.drawImage(v, 0, 0, thumbW, 72);
          frames.push(c.toDataURL("image/jpeg", 0.6));
        }
        if (!cancelled && frames.length) {
          _fjFilmstripCache.set(videoUrl, frames);
          onReady(frames);
        }
      } catch {} finally {
        v.removeAttribute("src");
        v.load();
      }
    });
  }

  // [BIG UPDATE v12] Nạp bộ Playbooks, Styles & Thẻ Ý Tưởng Tức Thì riêng của Kit + Khởi tạo Client Vault
  (async function mountKitPlaybooksAndVault() {
    const pbListEl = document.getElementById("wsKitPlaybooksList");
    const stListEl = document.getElementById("wsKitStylesList");
    const ideaGridEl = document.getElementById("wsIdeationCardsGrid");
    const pbInput = document.getElementById("wsSelectedPlaybook");
    const stInput = document.getElementById("wsSelectedKitStyle");
    const wsInp = document.getElementById("wsPrompt");
    const wsStyleSel = document.getElementById("wsStyle");

    // Chuyển tab Persona (Casual vs Marketer)
    // [FIX 2026-11-08] Id Playbook thật của kit là `<kit>--pb-…`; trước đây thiếu `pb-` nên bấm tab
    // không tìm thấy card ⇒ đổi chế độ mà Playbook vẫn là mặc định. Đồng thời nhớ lựa chọn
    // người dùng đã chọn ở Trang chủ để 2 nơi nói cùng một chuyện.
    const personaTabs = Array.from(document.querySelectorAll(".su-persona-tab"));
    const activatePersonaTab = (mode, { clickPlaybook = true } = {}) => {
      const want = mode === "marketer" ? "marketer" : "casual";
      personaTabs.forEach((b) => {
        const on = b.dataset.personaMode === want;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      STATE.personaMode = want;
      try { localStorage.setItem("sokinlPersonaMode", want); } catch {}
      const targetPb = want === "marketer" ? `${id}--pb-marketing-conversion` : `${id}--pb-instant-social`;
      if (pbInput) pbInput.value = targetPb;
      if (!clickPlaybook) return;
      const card = pbListEl?.querySelector(`[data-pb-id="${targetPb}"]`);
      if (card) card.click();
    };
    personaTabs.forEach((tab) => {
      tab.addEventListener("click", () => activatePersonaTab(tab.dataset.personaMode));
    });
    // Vào Kit thì giữ đúng chế độ đã chọn ở Trang chủ (mặc định ⚡ Làm nhanh).
    if (personaTabs.length) activatePersonaTab(STATE.personaMode || "casual", { clickPlaybook: false });

    // Nút gắn thư mục máy tính / Cloud riêng & Mở file .sokinl-project.json
    // iPhone / Safari (và mọi trình duyệt thiếu showDirectoryPicker) không gắn được thư mục:
    // đổi nút thành "📥 Tải gói Project về Điện thoại" để bấm không bị hẫng.
    const bindBtn = document.getElementById("wsBtnBindLocalFolder");
    if (bindBtn && window.SoKinLClientVault) {
      const vault = window.SoKinLClientVault;
      const canPickFolder =
        typeof vault.folderPickSupported === "function"
          ? vault.folderPickSupported()
          : typeof window.showDirectoryPicker === "function";
      if (!canPickFolder) {
        bindBtn.textContent = "📥 Tải gói Project về Điện thoại";
        bindBtn.title =
          "Trình duyệt trên điện thoại không gắn được thư mục. Bấm để tải gói .zip về máy (Files / iCloud Drive / Google Drive).";
        bindBtn.classList.remove("ghost");
        bindBtn.classList.add("primary");
      }
      const downloadPackage = async () => {
        bindBtn.disabled = true;
        try {
          const dl = await vault.downloadProjectPackageToDevice();
          if (dl && dl.ok) {
            bindBtn.textContent = "✓ Đã tải gói Project (.zip)";
            if (typeof suToast === "function") {
              suToast("Đã tải gói Project — mở bằng app Files / Drive để giữ lại.", "ok");
            }
          } else {
            alert(dl?.message || "Chưa có Project nào để tải. Tạo video trước rồi bấm lại.");
          }
        } finally {
          bindBtn.disabled = false;
        }
      };
      bindBtn.addEventListener("click", async () => {
        if (!canPickFolder) {
          await downloadPackage();
          return;
        }
        const res = await vault.bindLocalSyncDirectory();
        if (res?.ok) {
          bindBtn.textContent = `✓ Đã gắn: ${res.folderName}`;
          bindBtn.classList.add("primary");
        } else if (res?.unsupported) {
          await downloadPackage();
        } else if (res?.message) {
          alert(res.message);
        }
      });
    }
    const impInput = document.getElementById("wsImportVaultFile");
    if (impInput && window.SoKinLClientVault) {
      impInput.addEventListener("change", async () => {
        const file = impInput.files?.[0];
        if (!file) return;
        const box = document.getElementById("wsReply");
        if (box) {
          box.className = "reply show";
          box.innerHTML = `<div class="bld"><div class="bld-head">⏳ Đang khôi phục Project từ thiết bị của bạn…</div></div>`;
        }
        try {
          const res = await window.SoKinLClientVault.importProjectFromJsonFile(file);
          if (res?.projectId && box) {
            await finishBuild(res.projectId, box, null);
          }
        } catch (err) {
          alert("Không mở được file Project: " + err.message);
        }
      });
    }

    try {
      const r = await fetch(`/api/kits/${encodeURIComponent(id)}/playbooks-styles`);
      if (!r.ok) { await consumeOrCancel(r); return; }
      const bundle = await r.json();
      const playbooks = Array.isArray(bundle.playbooks) ? bundle.playbooks : [];
      const styles = Array.isArray(bundle.styles) ? bundle.styles : [];
      const ideationCards = Array.isArray(bundle.ideationCards) ? bundle.ideationCards : [];
      // Chỉ hiện thẻ có nội dung thật; không còn thẻ nào thì ẩn cả khối gợi ý.
      const realIdeas = ideationCards.filter((c) => c && (c.promptToFill || c.hookPreview || c.badge));

      if (ideaGridEl) {
        if (realIdeas.length) {
          ideaGridEl.innerHTML = realIdeas.map((card) => `
          <button type="button" class="su-idea-card" data-idea-prompt="${esc(card.promptToFill)}" data-idea-pb="${esc(card.recommendedPlaybookId)}" data-idea-st="${esc(card.recommendedStyleId)}">
            <div class="su-idea-top">
              <span class="su-idea-badge">${esc(card.badge)}</span>
              <span class="su-idea-time">⏱ ${card.estimatedSeconds || 30}s</span>
            </div>
            <div class="su-idea-title">“${esc(card.promptToFill)}”</div>
            <div class="su-idea-hook">🎯 Hook: ${esc(card.hookPreview)}</div>
          </button>
        `).join("");
        } else {
          ideaGridEl.innerHTML = "";
        }
      }
      const ideasBox = document.getElementById("wsAdvIdeas");
      if (ideasBox) ideasBox.hidden = !realIdeas.length && !((t && t.ideas) || []).filter(Boolean).length;
      if (ideaGridEl && realIdeas.length) {
        ideaGridEl.querySelectorAll("[data-idea-prompt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            ideaGridEl.querySelectorAll(".su-idea-card").forEach((b) => b.classList.remove("on"));
            btn.classList.add("on");
            if (wsInp) {
              wsInp.value = btn.dataset.ideaPrompt || "";
              wsInp.focus();
            }
            const pbId = btn.dataset.ideaPb;
            const stId = btn.dataset.ideaSt;
            if (pbId && pbListEl) {
              const pbBtn = pbListEl.querySelector(`[data-pb-id="${pbId}"]`);
              if (pbBtn) pbBtn.click();
            }
            if (stId && stListEl) {
              const stBtn = stListEl.querySelector(`[data-st-id="${stId}"]`);
              if (stBtn) stBtn.click();
            }
          });
        });
      }

      if (pbListEl && playbooks.length) {
        pbListEl.innerHTML = playbooks.map((pb, idx) => `
          <button type="button" class="su-pick-card${idx === 0 ? " on" : ""}" data-pb-id="${esc(pb.id)}" data-pb-feat="${esc((pb.featuredStyles || [])[0] || "")}">
            <div class="su-pick-head">
              <b>${esc(pb.name)}</b>
              <span class="fc-kbd">${esc(pb.format || "9:16")}</span>
            </div>
            <div class="su-pick-desc">${esc(pb.tagline)}</div>
          </button>
        `).join("");
        if (pbInput && playbooks[0]) pbInput.value = playbooks[0].id;
        pbListEl.querySelectorAll("[data-pb-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            pbListEl.querySelectorAll(".su-pick-card").forEach((b) => b.classList.remove("on"));
            btn.classList.add("on");
            if (pbInput) pbInput.value = btn.dataset.pbId || "";
          });
        });
        // [FIX 2026-11-08] Card đầu tiên luôn được render là "on"; nếu người dùng đã chọn
        // 🎯 Edit chuyên sâu ở Trang chủ thì chọn đúng Playbook Marketing thay vì Làm nhanh MXH.
        const desiredPb = STATE.personaMode === "marketer" ? `${id}--pb-marketing-conversion` : `${id}--pb-instant-social`;
        const desiredCard = pbListEl.querySelector(`[data-pb-id="${desiredPb}"]`);
        if (desiredCard && !(playbooks[0] && playbooks[0].id === desiredPb)) desiredCard.click();
      }

      if (stListEl && styles.length) {
        stListEl.innerHTML = styles.map((st, idx) => {
          const pal = st.palette || {};
          const swatches = [pal.background || pal.paper, pal.text || pal.ink, pal.accent, pal.secondary].filter(Boolean).slice(0, 4);
          return `
            <button type="button" class="su-pick-card${idx === 0 ? " on" : ""}" data-st-id="${esc(st.id)}" data-raw-st="${esc(st.rawStyleId || "")}">
              <div class="su-pick-head">
                <b>${esc(st.name)}</b>
                <span class="su-swatch-row">${swatches.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span>
              </div>
              <div class="su-pick-desc">${esc(st.tagline)}</div>
            </button>
          `;
        }).join("");
        if (stInput && styles[0]) stInput.value = styles[0].id;
        stListEl.querySelectorAll("[data-st-id]").forEach((btn) => {
          btn.addEventListener("click", () => {
            stListEl.querySelectorAll(".su-pick-card").forEach((b) => b.classList.remove("on"));
            btn.classList.add("on");
            if (stInput) stInput.value = btn.dataset.stId || "";
            if (wsStyleSel && btn.dataset.rawSt) wsStyleSel.value = btn.dataset.rawSt;
          });
        });
      }
    } catch {}
  })();

  // [BIG UPDATE v12] Tuân thủ nghiêm ngặt quy trình 2 bước của SoKinL AI:
  // - Bước 1: Người dùng vào Kit phải nhập thông tin / chọn ý tưởng + Playbook + Style rồi bấm "Tạo Video & Đóng Gói Project" ít nhất 1 lần.
  // - KHÔNG tự động nạp sẵn project mẫu của server làm mở trình dựng SoKinL AI trước khi người dùng tạo video.
  // - Chỉ khôi phục khi có Job đang dựng dở, hoặc hiển thị danh sách Project đã lưu trên chính thiết bị của người dùng (Client Vault) để họ bấm mở lại nếu muốn.
  (async function restoreSessionIfNeeded() {
    const box = document.getElementById("wsReply");
    if (!box) return;
    if (demoMode()) return;
    if (isDry()) return;
    try {
      const uParams = new URLSearchParams(location.search);
      const explicitProject = uParams.get("project");
      if (explicitProject) {
        box.className = "reply show";
        if (window.SoKinLClientVault) {
          await window.SoKinLClientVault.ensureProjectHydratedForFrameJam(explicitProject).catch(() => {});
        }
        await finishBuild(explicitProject, box, null);
        return;
      }
      const rawActive = localStorage.getItem("sokinlActiveJob");
      if (rawActive) {
        const saved = JSON.parse(rawActive);
        if (saved && saved.kit === id && saved.projectId && saved.jobId) {
          const r = await fetch(`/api/jobs/${encodeURIComponent(saved.jobId)}`);
          if (r.ok) {
            const jd = await r.json();
            const job = jd.job || {};
            if (job.state === "done") {
              localStorage.removeItem("sokinlActiveJob");
              box.className = "reply show";
              await finishBuild(saved.projectId, box, Math.max(1, Math.round((Date.now() - (saved.t0 || Date.now())) / 1000)));
              return;
            }
            if (window.SokinlReviewCard?.needsReview(job)) {
              showReviewCard(box, job, saved.projectId);
              return;
            }
          } else {
            await consumeOrCancel(r);
          }
        }
      }
      // Hiển thị gọn danh sách Project của riêng người dùng lưu trên trình duyệt/máy tính (IndexedDB Client Vault)
      if (window.SoKinLClientVault) {
        const vaultList = await window.SoKinLClientVault.listProjectsFromBrowserVault({ kit: id }).catch(() => []);
        if (Array.isArray(vaultList) && vaultList.length > 0) {
          box.className = "reply show";
          box.innerHTML = `<div class="su-vault-saved-box">
            <div class="su-vault-saved-head">
              <b>📁 Project của bạn đã lưu trên thiết bị này (${vaultList.length})</b>
              <span>Bấm để mở lại trình dựng SoKinL AI chỉnh sửa tiếp hoặc tải file .json về máy</span>
            </div>
            <div class="su-vault-saved-list">
              ${vaultList.slice(0, 6).map((vp) => `
                <div class="su-vault-saved-item">
                  <div>
                    <b>${esc(vp.title || vp.projectId)}</b>
                    <span>Cập nhật: ${new Date(vp.savedAt || Date.now()).toLocaleString("vi-VN")}</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button type="button" class="fc-btn sm primary" data-open-vault-proj="${esc(vp.projectId)}">🎬 Mở trình dựng SoKinL AI &amp; Chỉnh sửa</button>
                    <button type="button" class="fc-btn sm ghost" data-dl-vault-proj="${esc(vp.projectId)}">💾 Tải .json</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>`;
          box.querySelectorAll("[data-open-vault-proj]").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const pid = btn.dataset.openVaultProj;
              btn.disabled = true;
              btn.textContent = "⏳ Đang nạp Project…";
              await window.SoKinLClientVault.ensureProjectHydratedForFrameJam(pid).catch(() => {});
              await finishBuild(pid, box, null);
            });
          });
          box.querySelectorAll("[data-dl-vault-proj]").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const pid = btn.dataset.dlVaultProj;
              await window.SoKinLClientVault.downloadProjectJsonToDevice(pid);
            });
          });
        }
      }
    } catch {}
  })();

  // ============================================================================
  // [FRAMEJAM v7 1:1 CLONE IN KIT STUDIO]
  // Bê nguyên toàn bộ giao diện & chức năng chỉnh sửa của SoKinL AI vào từng Kit:
  // - Multi-Pin trên khung hình + Tự chụp Canvas Thumbnail có vẽ chấm ghim #d4ff3a
  // - Filmstrip 12 khung hình + Kéo chọn khoảng thời gian (Range) + Thay đổi biên
  // - Dải chữ đồng bộ trên Timeline (Timed Word Strip) + Phóng to/thu nhỏ Timeline
  // - Tab Comments (Sửa/Xoá trực tiếp, xem ảnh ghim, trạng thái Draft/Sent/Resolved)
  // - Tab Transcript (Bấm từ để tua, Bôi đen cụm từ để tạo Range Comment sửa thoại)
  // - Tab Cảnh (Sửa trực tiếp Chữ màn hình, Lời đọc, Chuyển cảnh từng cảnh)
  // - Chế độ Storyboard (Board lưới toàn cảnh & Panel ghim từng cảnh, phím B, ←/→)
  // - Kho 30 Visual Styles & 18 Playbooks có bộ lọc + xem thử + áp dụng 1 chạm
  // - Nút Finish Review (Chốt batch), Reopen Review, Copy Prompt & Dựng bản v{N+1}
  // ============================================================================
  async function finishBuild(projectId, box, secs, allKitProjects = null) {
    try { if (projectId) { markRecent(projectId, "done"); syncProjectUrl(projectId); } } catch {}
    let detail = {};
    let verData = { versions: [], hookVariants: [], scenes: [], comments: [], transcript: { words: [], paragraphs: [] } };
    let kitProjects = Array.isArray(allKitProjects) ? allKitProjects : [];
    const kitMeta = byId[id] || t || {};

    try {
      const promises = [loadFramejamCatalogOnce()];
      if (projectId) {
        promises.push(fetch(`/api/projects/${encodeURIComponent(projectId)}`).then((r) => r.json()).catch(() => ({})));
        promises.push(fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`).then((r) => r.json()).catch(() => ({})));
      }
      if (!allKitProjects) {
        promises.push(fetch("/api/projects").then((r) => r.json()).catch(() => ({})));
      }
      const results = await Promise.all(promises);
      const catalog = results[0] || { styles: [], playbooks: [] };
      if (projectId) {
        detail = results[1] || {};
        verData = results[2] || verData;
        if (!allKitProjects && results[3]) {
          const rawList = Array.isArray(results[3].projects) ? results[3].projects : (Array.isArray(results[3]) ? results[3] : []);
          kitProjects = rawList.filter((p) => p && p.kit === id);
        }
      } else if (!allKitProjects && results[1]) {
        const rawList = Array.isArray(results[1].projects) ? results[1].projects : (Array.isArray(results[1]) ? results[1] : []);
        kitProjects = rawList.filter((p) => p && p.kit === id);
      }
      verData._catalog = catalog;
    } catch {}

    const catalog = verData._catalog || _fjCatalogCache || { styles: [], playbooks: [] };
    const dl = (p) => projectId ? `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}&download=1` : (kitMeta.src || "#");
    const streamFile = (p) => projectId ? `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}` : (kitMeta.src || "");

    const versions = Array.isArray(verData.versions) && verData.versions.length
      ? verData.versions
      : (detail.videoPath
          ? [{ number: 1, label: "v1", note: "Bản dựng v1 (Gốc)", videoPath: detail.videoPath }]
          : [{ number: 1, label: "v1 (Mẫu Kit)", note: `Video mẫu của bộ kit ${kitMeta.name || id}`, videoPath: "" }]);

    let activeVersionNum = versions[versions.length - 1]?.number || 1;
    const getActiveVersionObj = () => versions.find((v) => v.number === activeVersionNum) || versions[versions.length - 1] || versions[0];
    const nextVerNum = (versions[versions.length - 1]?.number || versions.length || 1) + 1;
    const hookVariants = Array.isArray(verData.hookVariants) ? verData.hookVariants : [];

    // Nếu kit chưa có project hoặc chưa có scenes, tạo danh sách cảnh mẫu từ GUIDE để người dùng thấy ngay bố cục
    const guideObj = getGuideFor(kitMeta);
    const scenes = Array.isArray(verData.scenes) && verData.scenes.length
      ? verData.scenes
      : [
          { index: 0, id: "s01", type: "hook", start: 0, end: 3.5, duration: 3.5, on_screen_text: (kitMeta.name || id).toUpperCase(), voiceover: (kitMeta.ideas && kitMeta.ideas[0]) || kitMeta.defaultPrompt || "", transition: "sweep", snapshotPath: null },
          { index: 1, id: "s02", type: "body", start: 3.5, end: 8.5, duration: 5.0, on_screen_text: "ĐIỂM CỐT LÕI #1", voiceover: "Dẫn chứng cụ thể và cơ chế hoạt động trực quan.", transition: "zoomThrough", snapshotPath: null },
          { index: 2, id: "s03", type: "payoff", start: 8.5, end: 14.0, duration: 5.5, on_screen_text: "KẾT LUẬN & HÀNH ĐỘNG", voiceover: "Chốt thông điệp chính và câu hỏi tương tác cuối video.", transition: "whipPan", snapshotPath: null },
        ];

    // Đồng bộ danh sách comments & transcript
    let comments = Array.isArray(verData.videoReview?.comments)
      ? verData.videoReview.comments
      : (Array.isArray(verData.comments) ? verData.comments : []);
    let sbComments = Array.isArray(verData.storyboardReview?.comments) ? verData.storyboardReview.comments : [];
    const transcript = verData.transcript && Array.isArray(verData.transcript.words) && verData.transcript.words.length
      ? verData.transcript
      : (() => {
          // Tự động tổng hợp timed words từ lời thoại các cảnh nếu chưa có file transcript riêng
          const synthWords = [];
          const paragraphs = [];
          scenes.forEach((sc) => {
            const tokens = String(sc.voiceover || sc.on_screen_text || "").trim().split(/\s+/).filter(Boolean);
            if (!tokens.length) return;
            paragraphs.push(synthWords.length);
            const dur = Math.max(0.5, (sc.end || 4) - (sc.start || 0));
            const step = dur / tokens.length;
            tokens.forEach((tok, idx) => {
              synthWords.push({
                text: tok,
                start: Number(((sc.start || 0) + idx * step).toFixed(3)),
                end: Number(((sc.start || 0) + (idx + 1) * step).toFixed(3)),
              });
            });
          });
          return { words: synthWords, paragraphs: paragraphs.length ? paragraphs : [0] };
        })();

    const storyboardPanels = (() => {
      const sbVer = verData.storyboardReview?.versions?.at(-1);
      if (sbVer && Array.isArray(sbVer.panels) && sbVer.panels.length) {
        return sbVer.panels.map((p, idx) => ({
          number: idx + 1,
          title: p.title || `Cảnh ${idx + 1}`,
          caption: p.caption || "",
          imageUrl: projectId ? `/api/projects/${encodeURIComponent(projectId)}/framejam/panels/${idx + 1}?version=${sbVer.number || 1}` : (kitMeta.poster || ""),
        }));
      }
      return scenes.map((sc, idx) => ({
        number: idx + 1,
        title: `${sc.id} · ${sc.on_screen_text || sc.type}`,
        caption: `VO: "${sc.voiceover || ""}" · Chuyển cảnh: ${TRANSITION_LABELS[sc.transition] || sc.transition}`,
        imageUrl: sc.snapshotPath && projectId ? streamFile(sc.snapshotPath) : (detail.poster && projectId ? streamFile(detail.poster) : (kitMeta.poster || "")),
      }));
    })();

    // State của trình chỉnh sửa SoKinL AI v7 Clone
    const state = {
      mode: "video", // "video" | "storyboard" | "catalog" | "embed"
      sbView: "board", // "board" | "panel"
      activePanel: 1,
      sideTab: "comments", // "comments" | "transcript" | "scenes"
      sideOpen: true,
      selectedCommentId: null,
      editingCommentId: null,
      editingText: "",
      anchor: { kind: "time", time: 0 }, // { kind: "time" | "spot" | "range" | "panel", time, endTime, x, y, panel, sceneId, spoken, thumbnailDataUrl }
      whole: false,
      setFocal: true,
      draftText: "",
      rate: 1,
      zoom: 1,
      zoomStart: 0,
      duration: scenes[scenes.length - 1]?.end || 15,
      currentTime: 0,
      playing: false,
      selectedStyleId: verData.appliedStyle?.style?.id || "",
      selectedPlaybookId: verData.appliedStyle?.playbook?.id || "",
      catTab: "styles", // "styles" | "playbooks"
      catSearch: "",
      catFormat: "All",
      catPacing: "All",
      reviewFinished: Boolean(verData.videoReview?.versions?.at(-1)?.sentAt),
    };

    const initVer = getActiveVersionObj();
    const initVideoSrc = projectId && initVer.videoPath
      ? streamFile(initVer.videoPath)
      : (projectId && detail.videoPath ? `/api/projects/${encodeURIComponent(projectId)}/video` : (kitMeta.src || ""));
    const initDlHref = projectId && initVer.videoPath ? dl(initVer.videoPath) : (kitMeta.src || "#");
    const reviewId = verData.reviewId || verData.videoReview?.id || (projectId ? `rev_${projectId}` : "rev_preview");

    const projectOptionsHtml = kitProjects.length >= 1
      ? `<select id="fcProjectSelect" class="fc-btn sm" style="max-width:230px" title="Chọn dự án đã dựng trước đây hoặc tạo mới">
          <option value=""${!projectId ? " selected" : ""}>✨ Dự án mới (${esc(kitMeta.name || id)})</option>
          ${kitProjects.map((p) => `<option value="${esc(p.id)}"${p.id === projectId ? " selected" : ""}>📁 ${esc(p.title || p.id)}</option>`).join("")}
        </select>`
      : "";

    const verPillsHtml = versions.map((v) => {
      const isAct = v.number === activeVersionNum ? " active" : "";
      const vSrc = projectId && v.videoPath ? streamFile(v.videoPath) : initVideoSrc;
      const vDl = projectId && v.videoPath ? dl(v.videoPath) : initDlHref;
      return `<button type="button" class="fc-ver-pill${isAct}" data-ver-src="${esc(vSrc)}" data-ver-dl="${esc(vDl)}" data-ver-note="${esc(v.note || v.label)}" data-ver-num="${v.number}">${esc(v.label || ("v" + v.number))}</button>`;
    }).join("");

    const hookPillsHtml = hookVariants.map((hv) => {
      return `<button type="button" class="fc-ver-pill hook" data-ver-src="${esc(streamFile(hv.videoPath))}" data-ver-dl="${esc(dl(hv.videoPath))}" data-ver-note="${esc(hv.key + ": " + hv.text)}">${esc(hv.key)}</button>`;
    }).join("");

    const headStatusText = secs != null
      ? `Đã dựng xong (${secs}s) · Version ${activeVersionNum} of ${versions.length}`
      : projectId
        ? `Dự án: ${detail.title || projectId} · Version ${activeVersionNum} of ${versions.length}`
        : `Chế độ xem & cấu hình trực tiếp trên Kit ${kitMeta.name || id} (bấm Dựng video ở trên hoặc ghim chỉnh sửa ngay)`;

    // Tự động đồng bộ Project vừa đóng gói về Kho lưu trữ trên trình duyệt/máy tính của người dùng (Client Vault)
    if (projectId && window.SoKinLClientVault) {
      window.SoKinLClientVault.syncProjectFromServerToClient(projectId).catch(() => {});
    }

    const bldResultHtml = projectId ? `<div class="bld-result" id="bldResult">
      <div class="bld-head" id="bldResultHead">✓ Video đã xong${secs != null ? ` sau ${secs}s` : ""}</div>
      ${initVideoSrc ? `<video id="bldResultVideo" src="${esc(initVideoSrc)}"${kitMeta.poster ? ` poster="${esc(kitMeta.poster)}"` : ""} controls playsinline preload="metadata"></video>` : ""}
      <div class="bld-result-actions">
        ${initVideoSrc ? `<a class="fc-btn sm primary" id="bldDownload" href="${esc(initDlHref)}" download>⬇ Tải MP4</a>` : ""}
        <a class="fc-btn sm" href="/review/rev_${encodeURIComponent(projectId)}" target="_blank" rel="noreferrer">✎ Chỉnh sửa chi tiết</a>
        <button type="button" class="fc-btn sm" id="bldOther">Dựng bản khác</button>
        <button type="button" class="fc-btn sm ghost" id="bldShare">Sao chép liên kết</button>
      </div>
      <div class="bld-result-note">Video lưu tạm trên máy chủ — hãy tải về máy bạn.</div>
    </div>` : "";
    box.innerHTML = bldResultHtml + `<div class="fc-rshell${projectId ? " bld-done" : ""}" id="fcRootShell">
      <!-- [BIG UPDATE v12] BANNER ĐÓNG GÓI PROJECT & PHÂN LUỒNG 2 NHÓM NGƯỜI DÙNG -->
      ${projectId ? `<div class="su-postbuild-banner">
        <div class="su-pb-col-casual">
          <div class="su-pb-tag">🎉 ĐÃ ĐÓNG GÓI PROJECT RIÊNG · LƯU TRÊN MÁY BẠN</div>
          <h4>1. Dành cho người làm nhanh đăng MXH</h4>
          <p>Video gợi ý đầu tiên (<b>v1</b>) đã dựng xong! Bạn có thể tải ngay MP4 về điện thoại/máy tính để đăng mạng xã hội hoặc lưu gói Project về Cloud riêng.</p>
          <div class="su-pb-actions">
            ${initVideoSrc ? `<a class="fc-btn sm primary" href="${esc(initDlHref)}" download>⬇ Tải ngay Video MP4 (v1)</a>` : ""}
            <button type="button" class="fc-btn sm" id="fcBtnShareNative" title="iPhone/Android: mở bảng chia sẻ của máy để lưu 1 chạm MP4 + gói project vào Google Drive, iCloud Drive, Zalo…">📤 Chia sẻ 1 chạm (Drive · iCloud · Zalo)</button>
            <button type="button" class="fc-btn sm" id="fcBtnSaveVaultJson" title="Tải file .sokinl-project.json về máy tính, điện thoại hoặc Google Drive / iCloud của bạn">💾 Lưu Project về Máy/Cloud (.json)</button>
            <a class="fc-btn sm ghost" href="/api/vault/export/${encodeURIComponent(projectId)}.zip" download>📦 Tải Gói Đầy Đủ (.zip)</a>
            <button type="button" class="fc-btn sm ghost" id="fcBtnPurgeServerCopy" style="color:var(--fc-danger)" title="Xoá ngay bản tạm trên máy chủ sau khi đã lưu về máy bạn">🧹 Xoá bản tạm trên máy chủ</button>
          </div>
        </div>
        <div class="su-pb-col-pro">
          <div class="su-pb-tag pro">🎯 DÀNH CHO NGƯỜI CẦN EDIT CHUYÊN SÂU ĐỂ MARKETING</div>
          <h4>2. Tự do chỉnh sửa bằng bộ công cụ SoKinL AI</h4>
          <p>Muốn sửa câu chữ, chấm ghim toạ độ (Pin), khoanh vùng đoạn giây (Range), đổi Playbook/Style và xuất bản <b>v2, v3</b>? Hãy mở trình dựng SoKinL AI riêng cho Project này!</p>
          <div class="su-pb-actions">
            <button type="button" class="fc-btn sm primary" id="fcBtnOpenFramejamWindow" style="background:#d4ff3a;color:#0c0c0d;font-weight:700">🎬 Mở Trình Dựng SoKinL AI Cho Project Này ↗</button>
            <button type="button" class="fc-btn sm" id="fcBtnFocusInlineEditor">✎ Chỉnh sửa ngay bên dưới</button>
          </div>
        </div>
      </div>` : ""}

      <!-- 1. TOP HEADER BAR -->
      <div class="fc-rhead">
        <div class="fc-rhead-left">
          <span class="fc-brand-badge"><span class="dot"></span>SoKinL Studio Review v7</span>
          <div class="fc-title-wrap">
            <div class="fc-title">${esc(detail.title || kitMeta.name || projectId || id)}</div>
            <div class="fc-subline" id="fcSubline">${esc(headStatusText)} · ${storyboardPanels.length} cảnh · ${transcript.words.length} từ</div>
          </div>
          ${projectOptionsHtml}
        </div>
        <div class="fc-rhead-right">
          <div class="fc-seg" role="group" aria-label="Chế độ SoKinL AI">
            <button type="button" data-fc-mode="video" aria-pressed="true" title="Trình duyệt & ghim Video chuẩn SoKinL AI">🎬 Video Review</button>
            <button type="button" data-fc-mode="storyboard" aria-pressed="false" title="Duyệt Storyboard dạng Lưới (Board) & Từng cảnh (Panel) (Phím B)">🖼 Storyboard (${storyboardPanels.length})</button>
            <button type="button" data-fc-mode="catalog" aria-pressed="false" title="Kho 30 Visual Styles & 18 Playbooks của SoKinL AI">🎨 Styles &amp; Playbooks (${(catalog.styles || []).length}+${(catalog.playbooks || []).length})</button>
            <button type="button" data-fc-mode="embed" aria-pressed="false" title="Mở giao diện SoKinL Review ngay trong khung">⚡ SoKinL AI bản đầy đủ</button>
          </div>
          <button type="button" class="fc-btn sm" id="fcBtnCopyPrompt" title="Sao chép toàn bộ nhận xét thành Markdown Prompt chuẩn SoKinL AI (⌘C)">📋 Copy Prompt</button>
          <button type="button" class="fc-btn sm ghost" id="fcBtnShortcuts" title="Bảng phím tắt SoKinL AI (?)">⌨️ <span class="fc-kbd">?</span></button>
          <button type="button" class="fc-btn sm ghost" id="fcBtnToggleSide" title="Đóng/mở cột bên phải (⌘B)">◫ Cột bên</button>
        </div>
      </div>

      <!-- 2. VERSION & STYLE BAR -->
      <div class="fc-ver-strip">
        <span class="fc-ver-label">Phiên bản:</span>
        ${verPillsHtml}
        ${hookPillsHtml}
        <span class="fc-ver-note" id="fcVerNote">${esc(initVer.note || "Bản dựng mới nhất")}</span>
        <span id="fcActiveStyleBadge" style="font-size:11.5px;color:var(--fc-primary);font-weight:600">
          ${state.selectedStyleId ? `🎨 Style: ${esc(state.selectedStyleId)}` : ""}
        </span>
        ${initVideoSrc ? `<a class="fc-btn sm" id="fcBtnDownload" href="${esc(initDlHref)}" download>⬇ Tải MP4</a>` : ""}
        ${projectId && detail.poster ? `<a class="fc-btn sm ghost" href="${esc(dl(detail.poster))}">🖼 Ảnh bìa</a>` : ""}
        ${projectId ? `<a class="fc-btn sm ghost" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">📦 Trọn bộ (.zip)</a>` : ""}
      </div>

      <!-- 3. MAIN REVIEW WORKSPACE (STAGE + SIDEBAR) -->
      <div class="fc-review" id="fcReviewGrid">
        <!-- LEFT COLUMN: STAGE + CONTROLS + TIMELINE + COMPOSER DOCK -->
        <div class="fc-stage">
          <!-- 3A. VIDEO STAGE VIEW -->
          <div id="fcViewVideo" style="display:flex;flex-direction:column;gap:10px">
            <div class="fc-player" id="fcVideoPlayerBox">
              <div class="fc-player-fit">
                <div class="frame" id="fcVideoFrameWrap">
                  ${initVideoSrc
                    ? `<video id="fcVideoEl" class="fc-media" src="${esc(initVideoSrc)}" playsinline preload="metadata"></video>`
                    : `<div style="padding:36px;color:var(--fc-text-2);text-align:center">Chưa có video MP4 — bấm <b>Dựng video</b> ở trên hoặc chuyển sang tab <b>Storyboard / Styles</b></div>`}
                  <div class="fc-overlay interactive" id="fcVideoOverlay" data-testid="frame-overlay" title="Bấm vào vị trí bất kỳ trên khung hình để ghim nhận xét hoặc đặt tâm phóng cận (Zoom)">
                    <div id="fcVideoPinsLayer"></div>
                    <div id="fcVideoPopoverLayer"></div>
                    <div id="fcVideoFloatingLayer" class="fc-floating"></div>
                  </div>
                </div>
              </div>
              <span class="tip" id="fcStageTip">💡 Bấm lên khung hình để ghim toạ độ · Kéo trên Filmstrip để chọn khoảng giây</span>
            </div>

            <!-- TRANSPORT CONTROLS -->
            <div class="fc-controls">
              <button type="button" class="fc-play" id="fcBtnPlay" aria-label="Play/Pause (Space)">▶</button>
              <span class="fc-readout"><span id="fcTimeCur" style="color:var(--fc-text)">0:00.00</span> <span>/ <span id="fcTimeDur">0:00.00</span></span></span>
              <button type="button" class="fc-btn ghost sm fc-rate" id="fcBtnRate" title="Tốc độ phát (Phím S)">1×</button>
              <span class="fc-grow"></span>
              <div class="fc-zoom" role="group" aria-label="Phóng to Timeline">
                <button type="button" class="fc-btn ghost sm" id="fcBtnZoomOut" title="Thu nhỏ Timeline (-)">−</button>
                <button type="button" class="fc-btn ghost sm" id="fcBtnZoomReset" title="Đặt lại Zoom 1×">1×</button>
                <button type="button" class="fc-btn ghost sm" id="fcBtnZoomIn" title="Phóng to Timeline (+)">+</button>
              </div>
              <button type="button" class="fc-btn ghost sm" id="fcBtnPrevFrame" title="Lùi 1 frame (Phím , hoặc ←)">⏮ -1f</button>
              <button type="button" class="fc-btn ghost sm" id="fcBtnNextFrame" title="Tiến 1 frame (Phím . hoặc →)">+1f ⏭</button>
              <button type="button" class="fc-btn ghost sm" id="fcBtnFullscreen" title="Toàn màn hình (Phím F)">⛶</button>
            </div>

            <!-- 12-FRAME FILMSTRIP + DRAG RANGE + TIMED WORD STRIP + MARKERS -->
            <div class="fc-timeline" id="fcTimelineBox">
              <span class="fc-hover-time" id="fcHoverTime" style="display:none">0:00.00</span>
              <div class="fc-strip" id="fcFilmstrip" data-testid="timeline-scrub" title="Bấm để tua · Kéo ngang để chọn khoảng thời gian (Range Comment)">
                <div class="track" id="fcFilmstripTrack">
                  ${Array.from({ length: 12 }, (_, i) => `<div class="f" data-fidx="${i}"></div>`).join("")}
                </div>
                <div class="played" id="fcPlayedBar" style="width:0%"></div>
                <div class="fc-range in-strip" id="fcRangeBar" style="display:none">
                  <span class="fc-range-handle left" data-range-edge="start"></span>
                  <span class="fc-range-handle right" data-range-edge="end"></span>
                </div>
                <div class="fc-head" id="fcPlayhead" style="left:0%"><span class="grip"></span></div>
                <div class="fc-whole-outline" id="fcWholeOutline" style="display:none"></div>
              </div>
              <div class="fc-words" id="fcWordsStrip" title="Dải chữ theo mốc giây — bấm vào chữ để tua hoặc kéo chọn cụm từ"></div>
              <div class="fc-zoom-bar" id="fcZoomScrollbar" style="display:none" title="Kéo thanh cuộn khi đang phóng to Timeline">
                <div class="thumb" id="fcZoomThumb" style="left:0%;width:100%"></div>
              </div>
              <div class="fc-mark-Row" id="fcMarkersRow"></div>
              <div class="fc-scale">
                <span id="fcScaleStart">0:00</span>
                <span class="fc-scale-mid" id="fcScaleMid">Kéo ngang trên dải phim để bình luận theo khoảng giây (Range)</span>
                <span id="fcScaleEnd">0:15</span>
              </div>
            </div>
          </div>

          <!-- 3B. STORYBOARD VIEW (BOARD GRID + SINGLE PANEL) -->
          <div id="fcViewStoryboard" style="display:none;flex-direction:column;gap:10px">
            <div class="fc-sbar">
              <div class="fc-seg">
                <button type="button" data-sb-view="board" aria-pressed="true">⊞ Board (Lưới tất cả cảnh)</button>
                <button type="button" data-sb-view="panel" aria-pressed="false">🖼 Panel (Từng khung cảnh)</button>
              </div>
              <span class="fc-grow"></span>
              <div id="fcSbNavGroup" style="display:none;align-items:center;gap:6px">
                <span class="fc-readout" id="fcSbCounter">Panel 1 / ${storyboardPanels.length}</span>
                <button type="button" class="fc-btn ghost sm" id="fcBtnPrevPanel" title="Cảnh trước (←)">← Trước</button>
                <button type="button" class="fc-btn ghost sm" id="fcBtnNextPanel" title="Cảnh tiếp (→)">Tiếp →</button>
              </div>
            </div>
            <ol class="fc-board" id="fcBoardGrid"></ol>
            <div id="fcSinglePanelStage" style="display:none;flex-direction:column;gap:8px">
              <div class="fc-player" style="min-height:320px">
                <div class="frame" id="fcPanelFrameWrap">
                  <img id="fcPanelImg" class="fc-media" src="" alt="Storyboard panel" style="max-height:440px" />
                  <div class="fc-overlay interactive" id="fcPanelOverlay" title="Bấm vào vị trí bất kỳ trên cảnh này để ghim nhận xét">
                    <div id="fcPanelPinsLayer"></div>
                  </div>
                </div>
              </div>
              <div id="fcPanelCaptionBox" style="padding:8px 12px;background:var(--fc-surface);border:1px solid var(--fc-border);border-radius:8px;font-size:12.5px"></div>
            </div>
          </div>

          <!-- 3C. 30 STYLES & 18 PLAYBOOKS PICKER VIEW -->
          <div id="fcViewCatalog" class="fc-catalog-panel" style="display:none">
            <div class="fc-catalog-filters">
              <div class="fc-seg">
                <button type="button" data-cat-tab="styles" aria-pressed="true">🎨 30 Visual Styles</button>
                <button type="button" data-cat-tab="playbooks" aria-pressed="false">📐 18 Playbooks</button>
              </div>
              <input type="text" class="fc-catalog-search" id="fcCatSearch" placeholder="Tìm theo tên style, mood, nhịp điệu (VD: editorial, brutalist, kinetic, warm)…" />
              <select class="fc-btn sm" id="fcCatFormat">
                <option value="All">Khung hình: Tất cả</option>
                <option value="9:16">9:16 (Dọc)</option>
                <option value="16:9">16:9 (Ngang)</option>
                <option value="1:1">1:1 (Vuông)</option>
              </select>
              <select class="fc-btn sm" id="fcCatPacing">
                <option value="All">Nhịp: Tất cả</option>
                <option value="fast">Nhanh (Fast)</option>
                <option value="medium">Vừa (Medium)</option>
                <option value="slow">Chậm (Slow)</option>
              </select>
            </div>
            <div class="fc-sgrid" id="fcCatalogGrid"></div>
          </div>

          <!-- 3D. ORIGINAL FRAMEJAM REACT SPA EMBED VIEW -->
          <div id="fcViewEmbed" style="display:none;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:var(--fc-surface);border-radius:8px;border:1px solid var(--fc-border)">
              <span style="font-size:12px;color:var(--fc-text-2)">⚡ Giao diện <b>SoKinL Review</b> chạy trực tiếp trên dữ liệu dự án này (/review/${esc(reviewId)})</span>
              <a class="fc-btn sm" href="/review/${esc(reviewId)}" target="_blank" rel="noopener">Mở toàn trang ↗</a>
            </div>
            <iframe id="fcEmbedIframe" src="about:blank" style="width:100%;height:560px;border:1px solid var(--fc-border);border-radius:12px;background:#0c0c0d"></iframe>
          </div>

          <!-- 4. BOTTOM COMPOSER & HANDOFF DOCK ($h + eg) -->
          <div class="fc-dock" id="fcDockBox">
            <div class="tools">
              <span class="fc-anchor plain" id="fcAnchorChip">⏱ Tại 0:00.00</span>
              <label id="fcFocalToggleWrap" style="display:none;align-items:center;gap:5px;font-size:11.5px;color:var(--fc-primary);cursor:pointer">
                <input type="checkbox" id="fcFocalCheck" checked />
                <span>🎯 Phóng cận (Zoom) vào toạ độ ghim này</span>
              </label>
              <span class="fc-grow"></span>
              <button type="button" class="fc-btn ghost sm" id="fcBtnWholeToggle" title="Nhận xét cho toàn bộ video / storyboard (Phím W)">
                🌐 Toàn bộ video <span class="fc-kbd">W</span>
              </button>
            </div>
            <div class="entry">
              <textarea id="fcCommentInput" rows="1" placeholder="Bấm lên khung hình để ghim, kéo trên Filmstrip/Transcript để chọn đoạn, hoặc gõ nội dung cần chỉnh sửa… (Enter để thêm)"></textarea>
              <button type="button" class="fc-btn sm primary" id="fcBtnAddComment" title="Thêm nhận xét vào danh sách (Enter)">
                + Thêm nhận xét <span class="fc-kbd">↩</span>
              </button>
            </div>
            <div id="fcInlineProgressSlot" style="display:none"></div>
            <div class="send">
              <span class="fc-agent" id="fcAgentStatus">
                <span class="dot"></span>
                <span id="fcAgentStatusText">SoKinL Engine sẵn sàng · Mọi ghim, khoảng thời gian &amp; chỉnh sửa cảnh đều đồng bộ trực tiếp</span>
              </span>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <button type="button" class="fc-btn sm" id="fcBtnFinishReview" data-testid="send-to-agent" title="Chốt danh sách nhận xét của phiên bản này (⌘↩)">
                  ✓ Finish review &amp; Gửi Agent <span id="fcDraftBadge"></span> <span class="fc-kbd">⌘↩</span>
                </button>
                <button type="button" class="fc-btn sm ghost" id="fcBtnReopenReview" style="display:none" title="Mở khoá để sửa lại các nhận xét đã chốt">
                  ↺ Edit comments (Reopen)
                </button>
                <button type="button" class="fc-btn sm primary" id="fcBtnReviseBuild" title="Áp dụng toàn bộ nhận xét SoKinL AI + chỉnh sửa cảnh và dựng phiên bản mới">
                  ✨ Tạo bản v${nextVerNum} (Giữ bản cũ)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: SIDEBAR (COMMENTS / TRANSCRIPT / SCENES) -->
        <aside class="fc-side" id="fcSidePanel" aria-label="Comments, Transcript & Scenes">
          <div class="fc-side-h">
            <div class="fc-tabs" role="tablist">
              <button type="button" role="tab" data-side-tab="comments" aria-selected="true">
                💬 Comments <span class="fc-count" id="fcCommentCountBadge">${comments.length}</span>
              </button>
              <button type="button" role="tab" data-side-tab="transcript" aria-selected="false">
                📝 Transcript
              </button>
              <button type="button" role="tab" data-side-tab="scenes" aria-selected="false">
                🎬 Cảnh (${scenes.length})
              </button>
            </div>
          </div>
          <div class="fc-side-body">
            <div id="fcTabComments"></div>
            <div id="fcTabTranscript" style="display:none"></div>
            <div id="fcTabScenes" style="display:none"></div>
          </div>
        </aside>
      </div>
    </div>`;

    // Thẻ kết quả C13-B: tải, chỉnh sửa, dựng bản khác, sao chép liên kết
    const bldShareBtn = box.querySelector("#bldShare");
    if (bldShareBtn) {
      bldShareBtn.addEventListener("click", async () => {
        try {
          const u = new URL(location.href);
          u.searchParams.set("type", id);
          if (projectId) u.searchParams.set("project", projectId);
          const link = u.toString();
          if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(link);
          else {
            const ta = document.createElement("textarea");
            ta.value = link;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          bldShareBtn.textContent = "✓ Đã chép liên kết";
        } catch {
          bldShareBtn.textContent = "Chưa chép được — thử lại";
        }
      });
    }
    const bldOtherBtn = box.querySelector("#bldOther");
    if (bldOtherBtn) {
      bldOtherBtn.addEventListener("click", () => {
        const promptEl = document.getElementById("wsPrompt");
        if (promptEl) {
          if (!promptEl.value) promptEl.value = NEXT.lastPrompt || detail.title || "";
          promptEl.focus();
          try { promptEl.setSelectionRange(promptEl.value.length, promptEl.value.length); } catch {}
        }
        const composer = document.getElementById("ap-composer");
        if (composer) composer.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Tham chiếu DOM
    const shell = box.querySelector("#fcRootShell");
    const reviewGrid = box.querySelector("#fcReviewGrid");
    const videoEl = box.querySelector("#fcVideoEl");
    const videoPinsLayer = box.querySelector("#fcVideoPinsLayer");
    const videoFloatingLayer = box.querySelector("#fcVideoFloatingLayer");
    const videoOverlay = box.querySelector("#fcVideoOverlay");
    const stageTip = box.querySelector("#fcStageTip");
    const btnPlay = box.querySelector("#fcBtnPlay");
    const timeCurEl = box.querySelector("#fcTimeCur");
    const timeDurEl = box.querySelector("#fcTimeDur");
    const btnRate = box.querySelector("#fcBtnRate");
    const btnZoomOut = box.querySelector("#fcBtnZoomOut");
    const btnZoomReset = box.querySelector("#fcBtnZoomReset");
    const btnZoomIn = box.querySelector("#fcBtnZoomIn");
    const btnPrevFrame = box.querySelector("#fcBtnPrevFrame");
    const btnNextFrame = box.querySelector("#fcBtnNextFrame");
    const btnFullscreen = box.querySelector("#fcBtnFullscreen");
    const filmstrip = box.querySelector("#fcFilmstrip");
    const filmstripTrack = box.querySelector("#fcFilmstripTrack");
    const playedBar = box.querySelector("#fcPlayedBar");
    const playheadEl = box.querySelector("#fcPlayhead");
    const rangeBar = box.querySelector("#fcRangeBar");
    const videoPopoverLayer = box.querySelector("#fcVideoPopoverLayer");
    const inlineProgressSlot = box.querySelector("#fcInlineProgressSlot");
    const wholeOutline = box.querySelector("#fcWholeOutline");
    const wordsStrip = box.querySelector("#fcWordsStrip");
    const zoomScrollbar = box.querySelector("#fcZoomScrollbar");
    const zoomThumb = box.querySelector("#fcZoomThumb");
    const markersRow = box.querySelector("#fcMarkersRow");
    const hoverTimeEl = box.querySelector("#fcHoverTime");
    const scaleStartEl = box.querySelector("#fcScaleStart");
    const scaleMidEl = box.querySelector("#fcScaleMid");
    const scaleEndEl = box.querySelector("#fcScaleEnd");
    const anchorChip = box.querySelector("#fcAnchorChip");
    const focalWrap = box.querySelector("#fcFocalToggleWrap");
    const focalCheck = box.querySelector("#fcFocalCheck");
    const btnWholeToggle = box.querySelector("#fcBtnWholeToggle");
    const commentInput = box.querySelector("#fcCommentInput");
    const btnAddComment = box.querySelector("#fcBtnAddComment");
    const btnFinishReview = box.querySelector("#fcBtnFinishReview");
    const btnReopenReview = box.querySelector("#fcBtnReopenReview");
    const btnReviseBuild = box.querySelector("#fcBtnReviseBuild");
    const draftBadge = box.querySelector("#fcDraftBadge");
    const agentStatusText = box.querySelector("#fcAgentStatusText");
    const commentCountBadge = box.querySelector("#fcCommentCountBadge");
    const tabCommentsEl = box.querySelector("#fcTabComments");
    const tabTranscriptEl = box.querySelector("#fcTabTranscript");
    const tabScenesEl = box.querySelector("#fcTabScenes");

    // Chuyển project trong cùng bộ kit
    const projSel = box.querySelector("#fcProjectSelect");
    if (projSel) {
      projSel.addEventListener("change", () => {
        if (!projSel.value) {
          try { localStorage.removeItem("sokinlLastDoneProject:" + id); } catch {}
          finishBuild(null, box, null, kitProjects);
        } else {
          finishBuild(projSel.value, box, null, kitProjects);
        }
      });
    }

    // [DSH v12.1] Nối các nút của Banner "Đóng gói Project & Phân luồng 2 nhóm người dùng".
    // Bản v12 chỉ có markup, chưa gắn handler -> bấm không có tác dụng. Khối này nối lại toàn bộ:
    // Casual: tải MP4 / chia sẻ 1 chạm (Web Share API) / lưu .json / tải .zip / xoá bản tạm trên Mac mini.
    // Marketer: mở trình dựng SoKinL AI riêng /review/<reviewId> để ghim & xuất v2, v3.
    const suToast = (msg, kind = "ok") => {
      try {
        let el = document.getElementById("suToastHost");
        if (!el) {
          el = document.createElement("div");
          el.id = "suToastHost";
          el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none";
          document.body.appendChild(el);
        }
        const item = document.createElement("div");
        const bg = kind === "err" ? "#3a1013" : kind === "info" ? "#15161a" : "#12290f";
        const bd = kind === "err" ? "#ff5a5f" : kind === "info" ? "#3a3d46" : "#7be26a";
        item.style.cssText = `pointer-events:auto;max-width:min(88vw,620px);padding:10px 14px;border-radius:10px;font:600 13px/1.45 system-ui,-apple-system,"Be Vietnam Pro",sans-serif;color:#fff;background:${bg};border:1px solid ${bd};box-shadow:0 10px 30px rgba(0,0,0,.35)`;
        item.textContent = msg;
        el.appendChild(item);
        setTimeout(() => item.remove(), kind === "err" ? 7000 : 4200);
      } catch {}
    };

    if (projectId) {
      const vault = window.SoKinLClientVault;
      const projectLabel = detail?.title || kitMeta?.name || projectId;

      box.querySelector("#fcBtnShareNative")?.addEventListener("click", async () => {
        if (!vault || typeof vault.shareProjectPackage !== "function") {
          suToast("Trình duyệt này chưa nạp Client Vault — tải file bằng nút bên cạnh.", "err");
          return;
        }
        try {
          suToast("Đang gom MP4 + gói project để chia sẻ…", "info");
          const res = await vault.shareProjectPackage(projectId, {
            videoUrl: initVideoSrc || initDlHref,
            title: `SoKinL Studio · ${projectLabel}`,
            text: `Video ${projectLabel} + gói project (.sokinl-project.json) mở lại được trên SoKinL Studio`,
          });
          if (res.mode === "shared") suToast(`✓ Đã gửi ${res.count} tệp qua bảng chia sẻ của máy.`);
          else if (res.mode === "downloaded") suToast(`Máy chưa hỗ trợ chia sẻ tệp — đã tải ${res.count} tệp về máy.`, "info");
          else if (res.mode === "cancelled") suToast("Bạn đã đóng bảng chia sẻ.", "info");
        } catch (err) {
          suToast(`Không chia sẻ được: ${err.message}`, "err");
        }
      });

      box.querySelector("#fcBtnSaveVaultJson")?.addEventListener("click", async () => {
        if (!vault || typeof vault.saveToUserLocalFolder !== "function") return suToast("Client Vault chưa sẵn sàng.", "err");
        try {
          const res = await vault.saveToUserLocalFolder(projectId);
          suToast(res.mode === "directory-api"
            ? `✓ Đã ghi ${res.filename} vào thư mục bạn chọn.`
            : `✓ Đã tải ${res.filename} về máy (chọn Google Drive / iCloud trong hộp lưu).`);
        } catch (err) {
          if (err && /abort/i.test(err.name || err.message || "")) return;
          suToast(`Không lưu được: ${err.message}`, "err");
        }
      });

      box.querySelector("#fcBtnPurgeServerCopy")?.addEventListener("click", async () => {
        if (!window.confirm("Xoá bản tạm của project này trên máy chủ?\nProject đã lưu trong trình duyệt/máy bạn vẫn mở lại được.")) return;
        try {
          const r = await fetch(`/api/vault/purge/${encodeURIComponent(projectId)}`, { method: "POST" });
          await consumeOrCancel(r);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          suToast("🧹 Đã xoá bản tạm trên máy chủ. Dữ liệu vẫn nằm trên thiết bị của bạn.");
        } catch (err) {
          suToast(`Không xoá được: ${err.message}`, "err");
        }
      });

      box.querySelector("#fcBtnOpenFramejamWindow")?.addEventListener("click", () => {
        const url = `/review/${encodeURIComponent(reviewId)}`;
        const w = window.open(url, `framejam_${projectId}`, "noopener,width=1440,height=960");
        if (!w) suToast("Trình duyệt chặn cửa sổ bật lên — mở trực tiếp: " + url, "err");
      });

      box.querySelector("#fcBtnFocusInlineEditor")?.addEventListener("click", () => {
        const inp = box.querySelector("#fcCommentInput");
        if (inp) {
          inp.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => inp.focus(), 250);
        }
      });
    }

    // Helper: lấy danh sách comment của chế độ hiện tại (video vs storyboard)
    const getActiveComments = () => {
      if (state.mode === "storyboard") {
        return sbComments.length ? sbComments : comments.filter((c) => c.panel !== undefined || c.wholeVideo);
      }
      return comments.filter((c) => !c.version || c.version === activeVersionNum);
    };

    const getSceneForTime = (tSec) => {
      return scenes.find((sc) => tSec >= sc.start && tSec <= sc.end) || scenes[0] || { id: "s01" };
    };

    // Cập nhật chip Anchor dưới thanh bình luận
    const renderAnchorChip = () => {
      const a = state.anchor;
      if (state.whole) {
        anchorChip.className = "fc-anchor";
        anchorChip.innerHTML = `🌐 ${state.mode === "storyboard" ? "Toàn bộ Storyboard" : "Toàn bộ Video"} <button type="button" class="x" id="fcClearAnchor">×</button>`;
        if (focalWrap) focalWrap.style.display = "none";
      } else if (a.kind === "spot") {
        const sc = getSceneForTime(a.time);
        anchorChip.className = "fc-anchor";
        anchorChip.innerHTML = `📍 ${formatFjClock(a.time)} · Cảnh ${esc(a.sceneId || sc.id)} (${Math.round(a.x * 100)}%, ${Math.round(a.y * 100)}%) <button type="button" class="x" id="fcClearAnchor">×</button>`;
        if (focalWrap) focalWrap.style.display = "inline-flex";
      } else if (a.kind === "range") {
        anchorChip.className = "fc-anchor";
        const quote = a.spoken ? ` · “${esc(a.spoken.slice(0, 28))}${a.spoken.length > 28 ? "…" : ""}”` : "";
        anchorChip.innerHTML = `↔ ${formatFjClock(a.time)} – ${formatFjClock(a.endTime)}${quote} <button type="button" class="x" id="fcClearAnchor">×</button>`;
        if (focalWrap) focalWrap.style.display = "none";
      } else if (a.kind === "panel") {
        anchorChip.className = "fc-anchor";
        const coord = typeof a.x === "number" ? ` (${Math.round(a.x * 100)}%, ${Math.round(a.y * 100)}%)` : "";
        anchorChip.innerHTML = `🖼 Panel ${a.panel}${coord} <button type="button" class="x" id="fcClearAnchor">×</button>`;
        if (focalWrap) focalWrap.style.display = typeof a.x === "number" ? "inline-flex" : "none";
      } else {
        anchorChip.className = "fc-anchor plain";
        anchorChip.innerHTML = `⏱ Tại ${formatFjClock(state.currentTime)}`;
        if (focalWrap) focalWrap.style.display = "none";
      }
      const clearBtn = anchorChip.querySelector("#fcClearAnchor");
      if (clearBtn) {
        clearBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.whole = false;
          state.anchor = { kind: "time", time: state.currentTime };
          renderAll();
        });
      }
      if (wholeOutline) {
        wholeOutline.style.display = state.whole ? "block" : "none";
      }
    };

    // Vẽ các chấm Pin & Floating Note trên khung hình Video
    const renderVideoStageOverlay = () => {
      if (!videoPinsLayer || !videoFloatingLayer) return;
      const list = getActiveComments();
      const idxMap = new Map(list.map((c, idx) => [c.id, idx + 1]));
      const tNow = state.currentTime;
      const visible = list.filter((c) => {
        if (c.wholeVideo || c.panel !== undefined) return false;
        if (c.endTime !== undefined && c.endTime !== null) {
          return tNow >= c.time - 0.05 && tNow <= c.endTime + 0.05;
        }
        return tNow >= (c.time || 0) - 0.25 && tNow <= (c.time || 0) + 2.0;
      });

      const pins = visible.filter((c) => typeof c.x === "number" && typeof c.y === "number");
      const floating = visible.filter((c) => typeof c.x !== "number" || typeof c.y !== "number");

      let pinsHtml = pins
        .map((c) => {
          const num = idxMap.get(c.id) || "•";
          const stCls = c.status === "sent" ? " sent" : "";
          const selCls = state.selectedCommentId === c.id ? " is-selected" : "";
          return `<button type="button" class="fc-pin${stCls}${selCls}" data-pin-cid="${esc(c.id)}" style="left:${(c.x * 100).toFixed(1)}%;top:${(c.y * 100).toFixed(1)}%" title="${esc(c.text)}">${num}</button>`;
        })
        .join("");

      if (!state.whole && state.anchor.kind === "spot" && typeof state.anchor.x === "number") {
        pinsHtml += `<span class="fc-pin new" style="left:${(state.anchor.x * 100).toFixed(1)}%;top:${(state.anchor.y * 100).toFixed(1)}%" title="Điểm ghim mới">+</span>`;
      }
      videoPinsLayer.innerHTML = pinsHtml;

      // Hiển thị hộp nhập nhận xét nổi (Floating Pin Popover) ngay cạnh điểm vừa chấm trên khung hình
      if (videoPopoverLayer) {
        if (!state.whole && state.anchor.kind === "spot" && typeof state.anchor.x === "number" && !state.hideSpotPopover) {
          const leftPct = state.anchor.x > 0.62 ? Math.max(4, state.anchor.x * 100 - 48) : Math.min(64, state.anchor.x * 100 + 4);
          const topPct = state.anchor.y > 0.72 ? Math.max(6, state.anchor.y * 100 - 26) : Math.min(74, state.anchor.y * 100 + 4);
          const sc = getSceneForTime(state.anchor.time);
          videoPopoverLayer.innerHTML = `<div class="fc-pin-popover" id="fcSpotPopover" style="left:${leftPct.toFixed(1)}%;top:${topPct.toFixed(1)}%" data-stop-overlay="1">
            <div class="fc-pin-popover-head">
              <span>📍 Ghim tại ${formatFjClock(state.anchor.time)} · Cảnh ${esc(state.anchor.sceneId || sc.id)}</span>
              <button type="button" class="fc-btn ghost sm" id="fcCloseSpotPopover" style="height:22px;padding:0 6px">×</button>
            </div>
            <input type="text" id="fcSpotPopoverInput" value="${esc(commentInput ? commentInput.value : "")}" placeholder="Nhập nội dung sửa tại điểm này… (Enter)" autocomplete="off" />
            <div class="fc-pin-popover-foot">
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--fc-text-2);cursor:pointer">
                <input type="checkbox" id="fcSpotPopoverFocal" ${focalCheck && !focalCheck.checked ? "" : "checked"} />
                <span>🎯 Zoom cận</span>
              </label>
              <button type="button" class="fc-btn primary sm" id="fcSpotPopoverSubmit" style="height:26px;padding:0 10px">Thêm ↩</button>
            </div>
          </div>`;
          const popInp = videoPopoverLayer.querySelector("#fcSpotPopoverInput");
          const popSub = videoPopoverLayer.querySelector("#fcSpotPopoverSubmit");
          const popClose = videoPopoverLayer.querySelector("#fcCloseSpotPopover");
          const popFocal = videoPopoverLayer.querySelector("#fcSpotPopoverFocal");
          if (popInp) {
            popInp.addEventListener("input", () => {
              if (commentInput) commentInput.value = popInp.value;
            });
            popInp.addEventListener("keydown", (ev) => {
              if (ev.key === "Enter" && !ev.shiftKey) {
                // Bộ gõ đang ghép chữ: Enter là phím xác nhận chữ, không gửi.
                // Chrome/Firefox báo isComposing; Safari (WebKit bug 165004) reset cờ sớm nên cần keyCode 229.
                if (ev.isComposing || ev.keyCode === 229) return;
                ev.preventDefault();
                if (commentInput) commentInput.value = popInp.value;
                void addCommentNow();
              } else if (ev.key === "Escape") {
                ev.preventDefault();
                state.hideSpotPopover = true;
                videoPopoverLayer.innerHTML = "";
              }
            });
          }
          if (popFocal && focalCheck) {
            popFocal.addEventListener("change", () => {
              focalCheck.checked = popFocal.checked;
            });
          }
          if (popSub) {
            popSub.addEventListener("click", (ev) => {
              ev.stopPropagation();
              if (popInp && commentInput) commentInput.value = popInp.value;
              void addCommentNow();
            });
          }
          if (popClose) {
            popClose.addEventListener("click", (ev) => {
              ev.stopPropagation();
              state.hideSpotPopover = true;
              videoPopoverLayer.innerHTML = "";
            });
          }
        } else {
          videoPopoverLayer.innerHTML = "";
        }
      }

      videoFloatingLayer.innerHTML = floating
        .map((c) => {
          const num = idxMap.get(c.id) || "•";
          const stCls = c.status === "sent" ? " sent" : "";
          return `<button type="button" class="fc-note${stCls}" data-pin-cid="${esc(c.id)}"><span class="n">${num}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.text)}</span></button>`;
        })
        .join("");

      box.querySelectorAll("[data-pin-cid]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectCommentById(btn.dataset.pinCid, true);
        });
      });

      if (stageTip) {
        stageTip.style.display = !state.playing && list.length === 0 && state.anchor.kind === "time" ? "inline-flex" : "none";
      }
    };

    // Vẽ Timeline: Filmstrip, Played bar, Range bar, Timed Words, Markers
    const renderTimeline = () => {
      const dur = Math.max(1, state.duration || 15);
      const span = dur / state.zoom;
      const start = Math.max(0, Math.min(dur - span, state.zoomStart));
      const toPct = (tSec) => Math.max(0, Math.min(100, ((tSec - start) / span) * 100));

      if (filmstripTrack) {
        filmstripTrack.style.left = `${((-start / span) * 100).toFixed(2)}%`;
        filmstripTrack.style.width = `${(state.zoom * 100).toFixed(2)}%`;
      }
      const headPct = toPct(state.currentTime);
      if (playedBar) {
        playedBar.style.width = `${headPct.toFixed(2)}%`;
      }
      if (playheadEl) {
        playheadEl.style.left = `${headPct.toFixed(2)}%`;
      }

      // Range highlight
      if (rangeBar) {
        if (!state.whole && state.anchor.kind === "range" && state.anchor.endTime > state.anchor.time) {
          const l = toPct(state.anchor.time);
          const r = toPct(state.anchor.endTime);
          rangeBar.style.left = `${l.toFixed(2)}%`;
          rangeBar.style.width = `${Math.max(1, r - l).toFixed(2)}%`;
          rangeBar.style.display = "block";
        } else {
          rangeBar.style.display = "none";
        }
      }

      // Timed Words Strip dưới Filmstrip
      if (wordsStrip) {
        const words = transcript.words || [];
        if (!words.length) {
          wordsStrip.style.display = "none";
        } else {
          wordsStrip.style.display = "block";
          // Gom cụm từ vừa vặn theo độ phóng đại hiện tại
          const visibleWords = words.filter((w) => w.end >= start && w.start <= start + span);
          const stepGroup = Math.max(1, Math.ceil(visibleWords.length / 18));
          const chunks = [];
          for (let i = 0; i < visibleWords.length; i += stepGroup) {
            const slice = visibleWords.slice(i, i + stepGroup);
            chunks.push({
              start: slice[0].start,
              end: slice[slice.length - 1].end,
              text: slice.map((x) => x.text).join(" "),
            });
          }
          wordsStrip.innerHTML = chunks
            .map((ch) => {
              const l = toPct(ch.start);
              const r = toPct(ch.end);
              const wPct = Math.max(2, r - l);
              const isOn = state.currentTime >= ch.start && state.currentTime <= ch.end + 0.15;
              const isSel =
                state.anchor.kind === "range" &&
                ch.end > state.anchor.time &&
                ch.start < state.anchor.endTime;
              return `<span class="w${isOn ? " on" : ""}${isSel ? " sel" : ""}" data-word-start="${ch.start}" data-word-end="${ch.end}" style="left:${l.toFixed(2)}%;width:${wPct.toFixed(2)}%" title="${esc(ch.text)}">${esc(ch.text)}</span>`;
            })
            .join("");
        }
      }

      // Zoom Scrollbar
      if (zoomScrollbar && zoomThumb) {
        if (state.zoom > 1.02) {
          zoomScrollbar.style.display = "block";
          zoomThumb.style.left = `${((start / dur) * 100).toFixed(2)}%`;
          zoomThumb.style.width = `${((span / dur) * 100).toFixed(2)}%`;
        } else {
          zoomScrollbar.style.display = "none";
        }
      }
      if (btnZoomReset) {
        btnZoomReset.textContent = `${state.zoom < 10 ? state.zoom.toFixed(1).replace(/\.0$/, "") : Math.round(state.zoom)}×`;
      }

      // Timeline Comment Markers & Range Spans
      if (markersRow) {
        const list = getActiveComments();
        const idxMap = new Map(list.map((c, idx) => [c.id, idx + 1]));
        const timed = list.filter((c) => !c.wholeVideo && c.panel === undefined && c.time >= start - 0.2 && c.time <= start + span + 0.2);
        const spansHtml = timed
          .filter((c) => c.endTime !== undefined && c.endTime > c.time)
          .map((c) => {
            const l = toPct(c.time);
            const r = toPct(c.endTime);
            const stCls = c.status === "sent" ? " sent" : "";
            return `<span class="fc-mark-span${stCls}" style="left:${l.toFixed(2)}%;width:${Math.max(1, r - l).toFixed(2)}%"></span>`;
          })
          .join("");

        const pinsHtml = timed
          .map((c) => {
            const l = toPct(c.time || 0);
            const num = idxMap.get(c.id) || "•";
            const stCls = c.status === "sent" ? " sent" : "";
            const selCls = state.selectedCommentId === c.id ? " is-selected" : "";
            return `<button type="button" class="fc-mark${stCls}${selCls}" data-mark-cid="${esc(c.id)}" style="left:${l.toFixed(2)}%" title="${formatFjClock(c.time)}: ${esc(c.text)}">${num}</button>`;
          })
          .join("");

        markersRow.innerHTML = spansHtml + pinsHtml;
        markersRow.querySelectorAll("[data-mark-cid]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            selectCommentById(btn.dataset.markCid, true);
          });
        });
      }

      if (scaleStartEl) scaleStartEl.textContent = formatFjClock(start, false);
      if (scaleEndEl) scaleEndEl.textContent = formatFjClock(start + span, false);
      if (scaleMidEl) {
        if (state.anchor.kind === "range") {
          scaleMidEl.textContent = `Đang chọn khoảng: ${formatFjClock(state.anchor.time)} – ${formatFjClock(state.anchor.endTime)} (bấm × trên nhãn để xoá)`;
        } else {
          scaleMidEl.textContent = "Kéo ngang trên Filmstrip hoặc bôi đen chữ bên tab Transcript để chọn khoảng giây";
        }
      }
    };

    // Vẽ danh sách Comments bên phải (có Sửa / Xoá trực tiếp & ảnh chụp kèm chấm ghim)
    const renderCommentsTab = () => {
      if (!tabCommentsEl) return;
      const list = getActiveComments();
      if (commentCountBadge) commentCountBadge.textContent = String(list.length);
      const draftsCount = list.filter((c) => c.status === "draft").length;
      if (draftBadge) draftBadge.textContent = draftsCount ? `· ${draftsCount}` : "";
      if (btnFinishReview) btnFinishReview.style.display = state.reviewFinished ? "none" : "inline-flex";
      if (btnReopenReview) btnReopenReview.style.display = state.reviewFinished ? "inline-flex" : "none";

      if (!list.length) {
        tabCommentsEl.innerHTML = `<div style="padding:14px 8px;color:var(--fc-text-2);font-size:12.5px;display:flex;flex-direction:column;gap:8px">
          <div style="font-weight:700;color:var(--fc-text)">Chưa có nhận xét nào trên bản dựng này</div>
          <div>Bạn có thể chỉnh sửa trực tiếp bằng 4 cách chuẩn SoKinL AI:</div>
          <div style="background:var(--fc-surface-2);padding:8px 10px;border-radius:8px;display:flex;flex-direction:column;gap:6px;font-size:12px">
            <div>📍 <b>Bấm lên khung hình Video / Panel</b> để ghim vị trí cần sửa hoặc đặt tâm Zoom</div>
            <div>↔ <b>Kéo ngang trên Filmstrip</b> để khoanh vùng một đoạn thời gian (Range)</div>
            <div>📝 <b>Mở tab Transcript</b>, bôi đen các từ muốn sửa thoại hoặc bấm vào từ để tua</div>
            <div>🎬 <b>Mở tab Cảnh</b> để gõ lại trực tiếp chữ hiển thị, lời thuyết minh hoặc hiệu ứng chuyển cảnh</div>
          </div>
        </div>`;
        return;
      }

      tabCommentsEl.innerHTML = `<ul class="fc-thread">${list
        .map((c, idx) => {
          const num = idx + 1;
          const isSel = state.selectedCommentId === c.id ? " is-active" : "";
          const numCls = c.status === "resolved" ? " resolved" : c.status === "sent" ? " sent" : "";
          const whenLabel = c.wholeVideo
            ? "🌐 Toàn bộ video"
            : c.panel
              ? `🖼 Panel ${c.panel}`
              : c.endTime !== undefined && c.endTime !== null
                ? `↔ ${formatFjClock(c.time)} – ${formatFjClock(c.endTime)}`
                : `📍 ${formatFjClock(c.time || 0)}`;
          const thumbSrc =
            c.thumbnail && projectId
              ? `/api/projects/${encodeURIComponent(projectId)}/framejam/thumbs/${encodeURIComponent(c.thumbnail)}`
              : c.thumbnailDataUrl || "";
          const isEditing = state.editingCommentId === c.id;

          return `<li class="fc-item${isSel}" data-comment-card="${esc(c.id)}">
            <span class="fc-num${numCls}">${num}</span>
            <div style="min-width:0">
              <div class="top">
                <span class="when">${whenLabel}</span>
                ${c.sceneId ? `<span class="scene-tag">Cảnh ${esc(c.sceneId)}</span>` : ""}
                ${c.setFocal ? `<span class="scene-tag" style="color:var(--fc-primary)">🎯 Zoom</span>` : ""}
                ${c.status === "sent" ? `<span class="scene-tag" style="color:var(--fc-agent)">Đã chốt</span>` : ""}
              </div>
              ${
                isEditing
                  ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:4px" data-stop-click="1">
                      <textarea id="fcEditInput_${esc(c.id)}" rows="2" style="width:100%;background:var(--fc-surface);color:var(--fc-text);border:1px solid var(--fc-primary);border-radius:6px;padding:6px;font-size:12px">${esc(state.editingText)}</textarea>
                      <div style="display:flex;justify-content:flex-end;gap:4px">
                        <button type="button" class="fc-btn ghost sm" data-cancel-edit="${esc(c.id)}">Huỷ</button>
                        <button type="button" class="fc-btn primary sm" data-save-edit="${esc(c.id)}">Lưu</button>
                      </div>
                    </div>`
                  : `<p class="body">${esc(c.text)}</p>`
              }
              ${c.spoken ? `<div class="spoken-quote">“${esc(c.spoken)}”</div>` : ""}
              ${thumbSrc ? `<img class="thumb-preview" src="${esc(thumbSrc)}" alt="Pinned frame" loading="lazy" />` : ""}
            </div>
            <div style="display:flex;flex-direction:column;gap:4px" data-stop-click="1">
              <button type="button" class="fc-btn ghost sm" data-start-edit="${esc(c.id)}" title="Sửa nhận xét này" style="padding:3px 6px">✎</button>
              <button type="button" class="fc-btn ghost sm" data-del-comment="${esc(c.id)}" title="Xoá nhận xét này" style="padding:3px 6px;color:var(--fc-danger)">✕</button>
            </div>
          </li>`;
        })
        .join("")}</ul>`;

      tabCommentsEl.querySelectorAll("[data-comment-card]").forEach((li) => {
        li.addEventListener("click", (e) => {
          if (e.target.closest("[data-stop-click]")) return;
          selectCommentById(li.dataset.commentCard, false);
        });
      });

      tabCommentsEl.querySelectorAll("[data-start-edit]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.startEdit;
          const found = getActiveComments().find((x) => x.id === cid);
          if (!found) return;
          state.editingCommentId = cid;
          state.editingText = found.text || "";
          renderCommentsTab();
        });
      });

      tabCommentsEl.querySelectorAll("[data-cancel-edit]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.editingCommentId = null;
          renderCommentsTab();
        });
      });

      tabCommentsEl.querySelectorAll("[data-save-edit]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const cid = btn.dataset.saveEdit;
          const inp = tabCommentsEl.querySelector(`#fcEditInput_${cid}`);
          const nextTxt = inp ? inp.value.trim() : "";
          if (!nextTxt) return;
          const target = comments.find((x) => x.id === cid) || sbComments.find((x) => x.id === cid);
          if (target) target.text = nextTxt;
          state.editingCommentId = null;
          if (projectId) {
            const cr = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/comments/${encodeURIComponent(cid)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: nextTxt }),
            }).catch(() => null);
            await consumeOrCancel(cr);
          }
          renderAll();
        });
      });

      tabCommentsEl.querySelectorAll("[data-del-comment]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const cid = btn.dataset.delComment;
          comments = comments.filter((x) => x.id !== cid);
          sbComments = sbComments.filter((x) => x.id !== cid);
          if (state.selectedCommentId === cid) state.selectedCommentId = null;
          if (projectId) {
            const cr = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/comments/${encodeURIComponent(cid)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ _action: "delete" }),
            }).catch(() => null);
            await consumeOrCancel(cr);
          }
          renderAll();
        });
      });
    };

    // Vẽ tab Transcript (Word-by-Word Karaoke + Bấm từ để tua + Bôi đen cụm từ để tạo Range Comment)
    const renderTranscriptTab = () => {
      if (!tabTranscriptEl) return;
      const words = transcript.words || [];
      if (!words.length) {
        tabTranscriptEl.innerHTML = `<div class="fc-transcript"><p class="hint">Phiên bản này chưa có lời thoại được tách từ.</p></div>`;
        return;
      }
      const pStarts = Array.isArray(transcript.paragraphs) && transcript.paragraphs.length ? transcript.paragraphs : [0];
      const paras = pStarts.map((from, idx) => ({
        from,
        to: pStarts[idx + 1] ?? words.length,
      }));
      const rStart = state.anchor.kind === "range" ? state.anchor.time : undefined;
      const rEnd = state.anchor.kind === "range" ? state.anchor.endTime : undefined;

      tabTranscriptEl.innerHTML = `<div class="fc-transcript" id="fcTranscriptBody">
        <p class="hint">💡 <b>Bấm vào bất kỳ từ nào</b> để tua video tới đúng từ đó. <b>Bôi đen một cụm từ</b> để tạo nhận xét sửa lời thoại tại đúng khoảng giây đó.</p>
        ${paras
          .map(
            (p) =>
              `<p>${words
                .slice(p.from, p.to)
                .map((w, k) => {
                  const i = p.from + k;
                  const isOn = state.currentTime >= w.start && state.currentTime <= w.end + 0.22;
                  const isSel = rStart !== undefined && rEnd !== undefined && w.end > rStart && w.start < rEnd;
                  return `<span data-i="${i}" class="${isOn ? "on " : ""}${isSel ? "sel" : ""}">${esc(w.text)} </span>`;
                })
                .join("")}</p>`
          )
          .join("")}
      </div>`;

      const trBody = tabTranscriptEl.querySelector("#fcTranscriptBody");
      if (trBody) {
        trBody.addEventListener("mouseup", (e) => {
          const sel = window.getSelection();
          const idxOf = (node) => {
            const el = (node instanceof Element ? node : node?.parentElement)?.closest("[data-i]");
            return el ? Number(el.dataset.i) : undefined;
          };
          const aIdx = sel && !sel.isCollapsed ? idxOf(sel.anchorNode) : undefined;
          const fIdx = sel && !sel.isCollapsed ? idxOf(sel.focusNode) : undefined;
          if (aIdx !== undefined && fIdx !== undefined) {
            const i0 = Math.min(aIdx, fIdx);
            const i1 = Math.max(aIdx, fIdx);
            const t0 = words[i0].start;
            const t1 = Math.max(t0 + 0.15, words[i1].end);
            const phrase = words.slice(i0, i1 + 1).map((x) => x.text).join(" ");
            sel.removeAllRanges();
            if (videoEl) {
              videoEl.pause();
              videoEl.currentTime = t0;
            }
            state.currentTime = t0;
            state.whole = false;
            state.anchor = { kind: "range", time: t0, endTime: t1, spoken: phrase };
            renderAll();
            if (commentInput) {
              commentInput.placeholder = `Sửa cụm từ “${phrase}” thành gì?`;
              commentInput.focus();
            }
            return;
          }
          const clickedIdx = idxOf(e.target);
          if (clickedIdx !== undefined && words[clickedIdx]) {
            const tTarget = words[clickedIdx].start;
            if (videoEl) videoEl.currentTime = tTarget;
            state.currentTime = tTarget;
            renderAll();
          }
        });
      }
    };

    // Vẽ tab Cảnh (Direct Scene Inspector & Editor)
    const renderScenesTab = () => {
      if (!tabScenesEl) return;
      tabScenesEl.innerHTML = scenes
        .map((sc) => {
          const isAct = state.currentTime >= sc.start && state.currentTime <= sc.end ? " active" : "";
          const trOpts = ["auto", "sweep", "zoomThrough", "whipPan", "flipMorph", "splitWipe", "lift", "fade", "rise"]
            .map((tr) => `<option value="${tr}"${sc.transition === tr ? " selected" : ""}>${esc(TRANSITION_LABELS[tr] || tr)}</option>`)
            .join("");
          return `<div class="fc-scene-card${isAct}" data-scene-card="${esc(sc.id)}" data-start="${sc.start}" data-end="${sc.end}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <b style="font-size:12px;color:var(--fc-primary)">Cảnh ${esc(sc.id)} <span style="font-weight:400;color:var(--fc-text-2)">(${esc(sc.type)})</span></b>
              <button type="button" class="fc-btn ghost sm" data-seek-scene="${sc.start}" style="padding:2px 7px;font-size:11px">▶ ${sc.start}s – ${sc.end}s</button>
            </div>
            <div>
              <label>Chữ hiển thị trên hình (On-screen Text)</label>
              <input type="text" data-edit-ost="${esc(sc.id)}" value="${esc(sc.on_screen_text)}" placeholder="Tiêu đề ngắn trên khung hình" />
            </div>
            <div>
              <label>Lời thuyết minh (Voiceover)</label>
              <input type="text" data-edit-vo="${esc(sc.id)}" value="${esc(sc.voiceover)}" placeholder="Câu đọc của cảnh này" />
            </div>
            <div>
              <label>Hiệu ứng chuyển cảnh (Transition)</label>
              <select data-edit-tr="${esc(sc.id)}">${trOpts}</select>
            </div>
          </div>`;
        })
        .join("");

      tabScenesEl.querySelectorAll("[data-seek-scene]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tTarget = parseFloat(btn.dataset.seekScene || "0");
          if (videoEl) {
            videoEl.currentTime = tTarget;
            videoEl.play().catch(() => {});
          }
          state.currentTime = tTarget;
          renderAll();
        });
      });

      // Lưu thay đổi trực tiếp trên mảng scenes khi người dùng gõ
      tabScenesEl.querySelectorAll("[data-edit-ost]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const sc = scenes.find((x) => x.id === inp.dataset.editOst);
          if (sc) sc.on_screen_text = inp.value;
        });
      });
      tabScenesEl.querySelectorAll("[data-edit-vo]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const sc = scenes.find((x) => x.id === inp.dataset.editVo);
          if (sc) sc.voiceover = inp.value;
        });
      });
      tabScenesEl.querySelectorAll("[data-edit-tr]").forEach((sel) => {
        sel.addEventListener("change", () => {
          const sc = scenes.find((x) => x.id === sel.dataset.editTr);
          if (sc) sc.transition = sel.value;
        });
      });
    };

    // Vẽ Storyboard View (Board Grid + Single Panel)
    const renderStoryboardView = () => {
      const boardGrid = box.querySelector("#fcBoardGrid");
      const singleStage = box.querySelector("#fcSinglePanelStage");
      const navGroup = box.querySelector("#fcSbNavGroup");
      const counterEl = box.querySelector("#fcSbCounter");
      const panelImg = box.querySelector("#fcPanelImg");
      const panelPinsLayer = box.querySelector("#fcPanelPinsLayer");
      const panelCaptionBox = box.querySelector("#fcPanelCaptionBox");
      if (!boardGrid || !singleStage) return;

      box.querySelectorAll("[data-sb-view]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.sbView === state.sbView));
      });

      const allComments = getActiveComments();
      const idxMap = new Map(allComments.map((c, idx) => [c.id, idx + 1]));

      if (state.sbView === "board") {
        boardGrid.style.display = "grid";
        singleStage.style.display = "none";
        if (navGroup) navGroup.style.display = "none";

        boardGrid.innerHTML = storyboardPanels
          .map((p) => {
            const pComments = allComments.filter((c) => c.panel === p.number || c.sceneId === scenes[p.number - 1]?.id);
            const pinsHtml = pComments
              .filter((c) => typeof c.x === "number" && typeof c.y === "number")
              .map((c) => `<span class="fc-pin" style="left:${(c.x * 100).toFixed(1)}%;top:${(c.y * 100).toFixed(1)}%">${idxMap.get(c.id) || "•"}</span>`)
              .join("");
            return `<li>
              <button type="button" class="fc-bcard" data-open-panel="${p.number}">
                <span class="img">
                  ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" loading="lazy" />` : `<span style="color:var(--fc-text-3);font-size:12px">Cảnh ${p.number}</span>`}
                  ${pinsHtml}
                  <span class="n">#${p.number}</span>
                  ${pComments.length ? `<span class="cc">${pComments.length}</span>` : ""}
                </span>
                <span class="txt">
                  <span class="t">${esc(p.title)}</span>
                  <span class="c">${esc(p.caption)}</span>
                </span>
              </button>
            </li>`;
          })
          .join("");

        boardGrid.querySelectorAll("[data-open-panel]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.activePanel = Number(btn.dataset.openPanel) || 1;
            state.sbView = "panel";
            state.whole = false;
            state.anchor = { kind: "panel", panel: state.activePanel, time: 0 };
            renderAll();
          });
        });
      } else {
        boardGrid.style.display = "none";
        singleStage.style.display = "flex";
        if (navGroup) navGroup.style.display = "inline-flex";
        const p = storyboardPanels[state.activePanel - 1] || storyboardPanels[0];
        if (counterEl) counterEl.textContent = `Panel ${p.number} / ${storyboardPanels.length}`;
        if (panelImg) panelImg.src = p.imageUrl || "";
        if (panelCaptionBox) {
          panelCaptionBox.innerHTML = `<b>Panel ${p.number}: ${esc(p.title)}</b><div style="color:var(--fc-text-2);margin-top:3px">${esc(p.caption)}</div>`;
        }
        const pComments = allComments.filter((c) => c.panel === p.number || c.sceneId === scenes[p.number - 1]?.id);
        let pinsHtml = pComments
          .filter((c) => typeof c.x === "number" && typeof c.y === "number")
          .map((c) => `<button type="button" class="fc-pin" data-pin-cid="${esc(c.id)}" style="left:${(c.x * 100).toFixed(1)}%;top:${(c.y * 100).toFixed(1)}%">${idxMap.get(c.id) || "•"}</button>`)
          .join("");
        if (!state.whole && state.anchor.kind === "panel" && state.anchor.panel === p.number && typeof state.anchor.x === "number") {
          pinsHtml += `<span class="fc-pin new" style="left:${(state.anchor.x * 100).toFixed(1)}%;top:${(state.anchor.y * 100).toFixed(1)}%">+</span>`;
        }
        if (panelPinsLayer) panelPinsLayer.innerHTML = pinsHtml;
      }
    };

    // Vẽ Catalog View (30 Visual Styles & 18 Playbooks)
    const renderCatalogView = () => {
      const grid = box.querySelector("#fcCatalogGrid");
      if (!grid) return;
      box.querySelectorAll("[data-cat-tab]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.catTab === state.catTab));
      });
      const q = state.catSearch.trim().toLowerCase();

      if (state.catTab === "styles") {
        const list = (catalog.styles || []).filter((s) => {
          if (state.catFormat !== "All" && s.format !== state.catFormat) return false;
          if (state.catPacing !== "All" && s.pacing !== state.catPacing) return false;
          if (q) {
            const hay = [s.name, s.tagline, s.description, ...(s.mood || [])].join(" ").toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        grid.innerHTML = list
          .map((s) => {
            const isSel = state.selectedStyleId === s.id ? " is-selected" : "";
            const pal = s.palette || {};
            const colors = Object.values(pal).filter((v) => typeof v === "string" && v.startsWith("#")).slice(0, 5);
            const swatches = colors.map((hex) => `<span class="fc-swatch" style="background:${esc(hex)}" title="${esc(hex)}"></span>`).join("");
            return `<div class="fc-scard${isSel}" data-pick-style="${esc(s.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <b style="font-size:13px;color:var(--fc-text)">${esc(s.name)}</b>
                <span class="fc-kbd">${esc(s.format || "9:16")} · ${esc(s.pacing || "medium")}</span>
              </div>
              <div style="font-size:11.5px;color:var(--fc-text-2);line-height:1.4">${esc(s.tagline || s.description || "")}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px">
                <span class="fc-swatches">${swatches}</span>
                <button type="button" class="fc-btn sm ${isSel ? "primary" : ""}" data-apply-style="${esc(s.id)}">
                  ${isSel ? "✓ Đang dùng" : "Áp dụng Style"}
                </button>
              </div>
            </div>`;
          })
          .join("");

        grid.querySelectorAll("[data-apply-style]").forEach((btn) => {
          btn.addEventListener("click", async (e) => {
            e.stopPropagation();
            const sid = btn.dataset.applyStyle;
            state.selectedStyleId = sid;
            const badge = box.querySelector("#fcActiveStyleBadge");
            if (badge) badge.textContent = `🎨 Style: ${sid}`;
            if (projectId) {
              btn.textContent = "⏳ Đang áp dụng…";
              const ar = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/apply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ styleId: sid, applyFeedback: false }),
              }).catch(() => null);
              await consumeOrCancel(ar);
            }
            renderCatalogView();
          });
        });
      } else {
        const list = (catalog.playbooks || []).filter((p) => {
          if (q) {
            const hay = [p.name, p.tagline, p.description, p.get, ...(p.bring || [])].join(" ").toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        grid.innerHTML = list
          .map((p) => {
            const isSel = state.selectedPlaybookId === p.id ? " is-selected" : "";
            return `<div class="fc-scard${isSel}" data-pick-playbook="${esc(p.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <b style="font-size:13px;color:var(--fc-text)">${esc(p.name)}</b>
                <span class="fc-kbd">${esc(p.format || "9:16")}</span>
              </div>
              <div style="font-size:11.5px;color:var(--fc-text-2);line-height:1.4">${esc(p.tagline || p.description || "")}</div>
              <div style="display:flex;justify-content:flex-end;margin-top:auto;padding-top:6px">
                <button type="button" class="fc-btn sm ${isSel ? "primary" : ""}" data-apply-playbook="${esc(p.id)}">
                  ${isSel ? "✓ Đang dùng" : "Chọn Playbook"}
                </button>
              </div>
            </div>`;
          })
          .join("");

        grid.querySelectorAll("[data-apply-playbook]").forEach((btn) => {
          btn.addEventListener("click", async (e) => {
            e.stopPropagation();
            const pid = btn.dataset.applyPlaybook;
            state.selectedPlaybookId = pid;
            if (projectId) {
              const ar = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/apply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ playbookId: pid, applyFeedback: false }),
              }).catch(() => null);
              await consumeOrCancel(ar);
            }
            renderCatalogView();
          });
        });
      }
    };

    const selectCommentById = (cid, openCommentsTab = false) => {
      state.selectedCommentId = cid;
      const found = getActiveComments().find((x) => x.id === cid);
      if (!found) return;
      if (openCommentsTab) {
        state.sideTab = "comments";
        updateSidebarTabVisibility();
      }
      if (found.panel && state.mode === "storyboard") {
        state.activePanel = found.panel;
        state.sbView = "panel";
      } else if (!found.wholeVideo && typeof found.time === "number") {
        if (videoEl) {
          videoEl.pause();
          videoEl.currentTime = found.time;
        }
        state.currentTime = found.time;
      }
      renderAll();
    };

    const updateSidebarTabVisibility = () => {
      box.querySelectorAll("[data-side-tab]").forEach((b) => {
        b.setAttribute("aria-selected", String(b.dataset.sideTab === state.sideTab));
      });
      if (tabCommentsEl) tabCommentsEl.style.display = state.sideTab === "comments" ? "block" : "none";
      if (tabTranscriptEl) tabTranscriptEl.style.display = state.sideTab === "transcript" ? "block" : "none";
      if (tabScenesEl) tabScenesEl.style.display = state.sideTab === "scenes" ? "block" : "none";
    };

    const renderAll = () => {
      renderAnchorChip();
      renderVideoStageOverlay();
      renderTimeline();
      renderCommentsTab();
      renderTranscriptTab();
      if (state.mode === "storyboard") renderStoryboardView();
      if (state.mode === "catalog") renderCatalogView();
    };

    // Khởi chạy 12 ảnh Filmstrip cho video hiện tại
    if (initVideoSrc) {
      extract12FilmstripFrames(initVideoSrc, 12, (thumbs) => {
        if (!filmstripTrack) return;
        thumbs.forEach((dataUrl, idx) => {
          const cell = filmstripTrack.querySelector(`[data-fidx="${idx}"]`);
          if (cell) cell.style.backgroundImage = `url(${dataUrl})`;
        });
      });
    }

    // Sự kiện của Video Element
    if (videoEl) {
      videoEl.addEventListener("loadedmetadata", () => {
        if (videoEl.duration && Number.isFinite(videoEl.duration)) {
          state.duration = videoEl.duration;
          if (timeDurEl) timeDurEl.textContent = formatFjClock(state.duration);
          renderTimeline();
        }
      });
      let rafId = null;
      const tickPlayhead60fps = () => {
        if (!videoEl || videoEl.paused || videoEl.ended) {
          rafId = null;
          return;
        }
        state.currentTime = videoEl.currentTime || 0;
        if (timeCurEl) timeCurEl.textContent = formatFjClock(state.currentTime);
        const dur = Math.max(1, state.duration || 15);
        const span = dur / state.zoom;
        const start = Math.max(0, Math.min(dur - span, state.zoomStart));
        const pct = Math.max(0, Math.min(100, ((state.currentTime - start) / span) * 100));
        if (playedBar) playedBar.style.width = `${pct.toFixed(2)}%`;
        if (playheadEl) playheadEl.style.left = `${pct.toFixed(2)}%`;
        rafId = requestAnimationFrame(tickPlayhead60fps);
      };
      videoEl.addEventListener("play", () => {
        state.playing = true;
        if (btnPlay) btnPlay.textContent = "⏸";
        renderVideoStageOverlay();
        if (!rafId) rafId = requestAnimationFrame(tickPlayhead60fps);
      });
      videoEl.addEventListener("pause", () => {
        state.playing = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (btnPlay) btnPlay.textContent = "▶";
        renderVideoStageOverlay();
      });
      videoEl.addEventListener("timeupdate", () => {
        state.currentTime = videoEl.currentTime || 0;
        if (timeCurEl) timeCurEl.textContent = formatFjClock(state.currentTime);
        if (state.anchor.kind === "time") renderAnchorChip();
        renderVideoStageOverlay();
        renderTimeline();
        // Highlight từ đang đọc bên tab Transcript
        if (state.sideTab === "transcript" && tabTranscriptEl) {
          const words = transcript.words || [];
          tabTranscriptEl.querySelectorAll("span[data-i]").forEach((sp) => {
            const idx = Number(sp.dataset.i);
            const w = words[idx];
            if (w) sp.classList.toggle("on", state.currentTime >= w.start && state.currentTime <= w.end + 0.22);
          });
        }
        // Highlight card cảnh bên tab Cảnh
        if (tabScenesEl) {
          tabScenesEl.querySelectorAll("[data-scene-card]").forEach((card) => {
            const s0 = parseFloat(card.dataset.start || "0");
            const s1 = parseFloat(card.dataset.end || "999");
            card.classList.toggle("active", state.currentTime >= s0 && state.currentTime <= s1);
          });
        }
      });
    }

    // Bấm lên khung hình Video để ghim toạ độ (Spot Pin) + Chụp Canvas có vẽ chấm ghim
    if (videoOverlay && videoEl) {
      videoOverlay.addEventListener("click", (e) => {
        if (e.target.closest("[data-pin-cid]") || e.target.closest("[data-stop-overlay]")) return;
        const rect = videoOverlay.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        videoEl.pause();
        const x = Math.max(0.02, Math.min(0.98, Number(((e.clientX - rect.left) / rect.width).toFixed(4))));
        const y = Math.max(0.02, Math.min(0.98, Number(((e.clientY - rect.top) / rect.height).toFixed(4))));
        const tNow = Number((videoEl.currentTime || 0).toFixed(2));
        const hitSc = getSceneForTime(tNow);
        const thumbDataUrl = captureMediaWithPin(videoEl, { x, y });
        state.whole = false;
        state.hideSpotPopover = false;
        state.selectedCommentId = null;
        state.anchor = {
          kind: "spot",
          time: tNow,
          x,
          y,
          sceneId: hitSc.id,
          thumbnailDataUrl: thumbDataUrl,
        };
        renderAll();
        if (commentInput) {
          commentInput.placeholder = `Cần sửa gì tại điểm ghim này (${formatFjClock(tNow)} · Cảnh ${hitSc.id})?`;
        }
        const popInp = box.querySelector("#fcSpotPopoverInput");
        if (popInp) popInp.focus();
        else if (commentInput) commentInput.focus();
      });
    }

    // Bấm lên ảnh Panel trong Storyboard để ghim toạ độ trên Panel
    const panelOverlay = box.querySelector("#fcPanelOverlay");
    const panelImgEl = box.querySelector("#fcPanelImg");
    if (panelOverlay) {
      panelOverlay.addEventListener("click", (e) => {
        if (e.target.closest("[data-pin-cid]")) return;
        const rect = panelOverlay.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(0.02, Math.min(0.98, Number(((e.clientX - rect.left) / rect.width).toFixed(4))));
        const y = Math.max(0.02, Math.min(0.98, Number(((e.clientY - rect.top) / rect.height).toFixed(4))));
        const thumbDataUrl = captureMediaWithPin(panelImgEl, { x, y });
        state.whole = false;
        state.anchor = {
          kind: "panel",
          panel: state.activePanel,
          time: 0,
          x,
          y,
          sceneId: scenes[state.activePanel - 1]?.id || `s0${state.activePanel}`,
          thumbnailDataUrl: thumbDataUrl,
        };
        renderAll();
        if (commentInput) {
          commentInput.placeholder = `Cần sửa gì tại điểm ghim trên Panel ${state.activePanel}?`;
          commentInput.focus();
        }
      });
    }

    // Kéo trên Filmstrip chuẩn 3 vùng của SoKinL AI bản đầy đủ:
    // (1) Kéo mới để chọn khoảng giây (Range) hoặc bấm đơn để tua Playhead
    // (2) Kéo 2 cạnh trái/phải của Range (.fc-range-handle) để co giãn khoảng giây (ew-resize)
    // (3) Kéo thân Range (.fc-range) để trượt cả khoảng giây dọc theo Filmstrip (grab/grabbing)
    const extractSpokenBetween = (s0, s1) => {
      const words = transcript.words || [];
      if (!words.length) return undefined;
      const hit = words.filter((w) => Number(w.end) > s0 && Number(w.start) < s1);
      return hit.length ? hit.map((w) => w.text).join(" ").trim() : undefined;
    };

    if (filmstrip) {
      let dragState = null;
      const clientXToTime = (clientX) => {
        const rect = filmstrip.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
        const dur = Math.max(1, state.duration || 15);
        const span = dur / state.zoom;
        return Number(Math.max(0, Math.min(dur, state.zoomStart + ratio * span)).toFixed(2));
      };

      filmstrip.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        filmstrip.setPointerCapture(e.pointerId);
        if (videoEl) videoEl.pause();
        const tClick = clientXToTime(e.clientX);
        const edgeEl = e.target.closest("[data-range-edge]");
        const inRangeEl = e.target.closest("#fcRangeBar");

        if (edgeEl && state.anchor.kind === "range") {
          const edge = edgeEl.dataset.rangeEdge;
          dragState = {
            mode: "edge",
            fixed: edge === "start" ? state.anchor.endTime : state.anchor.time,
            moved: true,
          };
          return;
        }
        if (inRangeEl && state.anchor.kind === "range") {
          dragState = {
            mode: "move",
            offset: tClick - state.anchor.time,
            len: Math.max(0.15, state.anchor.endTime - state.anchor.time),
            moved: true,
          };
          return;
        }

        dragState = { mode: "scrub", x0: e.clientX, t0: tClick, moved: false };
        if (videoEl) videoEl.currentTime = tClick;
        state.currentTime = tClick;
        state.anchor = { kind: "time", time: tClick };
        renderAll();
      });

      filmstrip.addEventListener("pointermove", (e) => {
        const tCur = clientXToTime(e.clientX);
        if (hoverTimeEl) {
          const rect = filmstrip.getBoundingClientRect();
          const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
          hoverTimeEl.style.left = `${pct.toFixed(1)}%`;
          hoverTimeEl.textContent = formatFjClock(tCur);
          hoverTimeEl.style.display = "block";
        }
        if (!dragState) return;
        const dur = Math.max(1, state.duration || 15);
        if (dragState.mode === "edge") {
          const s0 = Number(Math.min(dragState.fixed, tCur).toFixed(2));
          const s1 = Number(Math.max(dragState.fixed, tCur).toFixed(2));
          if (s1 - s0 >= 0.1) {
            state.whole = false;
            state.anchor = { kind: "range", time: s0, endTime: s1, spoken: extractSpokenBetween(s0, s1) };
            if (videoEl) videoEl.currentTime = tCur;
            state.currentTime = tCur;
            renderAll();
          }
          return;
        }
        if (dragState.mode === "move") {
          const s0 = Number(Math.max(0, Math.min(dur - dragState.len, tCur - dragState.offset)).toFixed(2));
          const s1 = Number((s0 + dragState.len).toFixed(2));
          state.whole = false;
          state.anchor = { kind: "range", time: s0, endTime: s1, spoken: extractSpokenBetween(s0, s1) };
          if (videoEl) videoEl.currentTime = s0;
          state.currentTime = s0;
          renderAll();
          return;
        }
        if (Math.abs(e.clientX - dragState.x0) > 5) {
          dragState.moved = true;
          const s0 = Number(Math.min(dragState.t0, tCur).toFixed(2));
          const s1 = Number(Math.max(dragState.t0, tCur).toFixed(2));
          if (s1 - s0 >= 0.1) {
            state.whole = false;
            state.anchor = { kind: "range", time: s0, endTime: s1, spoken: extractSpokenBetween(s0, s1) };
            if (videoEl) videoEl.currentTime = tCur;
            state.currentTime = tCur;
            renderAll();
          }
        }
      });

      const finishDrag = () => {
        if (!dragState) return;
        const wasMoved = dragState.moved;
        dragState = null;
        if (wasMoved && state.anchor.kind === "range" && commentInput) {
          commentInput.focus();
        }
      };
      filmstrip.addEventListener("pointerup", finishDrag);
      filmstrip.addEventListener("pointercancel", finishDrag);
      filmstrip.addEventListener("pointerleave", () => {
        if (hoverTimeEl) hoverTimeEl.style.display = "none";
      });

      // Cmd/Ctrl + lăn chuột trên Filmstrip để phóng to/thu nhỏ Timeline
      filmstrip.addEventListener(
        "wheel",
        (e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.25 : 0.8;
            const dur = Math.max(1, state.duration || 15);
            const nextZoom = Math.max(1, Math.min(12, state.zoom * factor));
            state.zoom = nextZoom;
            const span = dur / nextZoom;
            state.zoomStart = Math.max(0, Math.min(dur - span, state.currentTime - span / 2));
            renderTimeline();
          }
        },
        { passive: false }
      );
    }

    // Bấm vào chữ trên dải Timed Words dưới Filmstrip
    if (wordsStrip) {
      wordsStrip.addEventListener("click", (e) => {
        const wEl = e.target.closest("[data-word-start]");
        if (!wEl) return;
        const t0 = parseFloat(wEl.dataset.wordStart || "0");
        if (videoEl) videoEl.currentTime = t0;
        state.currentTime = t0;
        renderAll();
      });
    }

    // Các nút Transport Controls
    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        if (!videoEl) return;
        if (videoEl.paused || videoEl.ended) videoEl.play().catch(() => {});
        else videoEl.pause();
      });
    }
    const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.5];
    if (btnRate) {
      btnRate.addEventListener("click", () => {
        const nextIdx = (PLAYBACK_RATES.indexOf(state.rate) + 1) % PLAYBACK_RATES.length;
        state.rate = PLAYBACK_RATES[nextIdx];
        if (videoEl) videoEl.playbackRate = state.rate;
        btnRate.textContent = `${state.rate}×`;
        btnRate.classList.toggle("on", state.rate !== 1);
      });
    }
    const stepFrame = (deltaFrames) => {
      if (!videoEl) return;
      videoEl.pause();
      const nextT = Math.max(0, Math.min(state.duration || 999, (videoEl.currentTime || 0) + deltaFrames / 30));
      videoEl.currentTime = nextT;
      state.currentTime = nextT;
      renderAll();
    };
    if (btnPrevFrame) btnPrevFrame.addEventListener("click", () => stepFrame(-1));
    if (btnNextFrame) btnNextFrame.addEventListener("click", () => stepFrame(1));
    if (btnZoomIn) {
      btnZoomIn.addEventListener("click", () => {
        const dur = Math.max(1, state.duration || 15);
        state.zoom = Math.min(12, state.zoom * 1.5);
        const span = dur / state.zoom;
        state.zoomStart = Math.max(0, Math.min(dur - span, state.currentTime - span / 2));
        renderTimeline();
      });
    }
    if (btnZoomOut) {
      btnZoomOut.addEventListener("click", () => {
        const dur = Math.max(1, state.duration || 15);
        state.zoom = Math.max(1, state.zoom / 1.5);
        const span = dur / state.zoom;
        state.zoomStart = Math.max(0, Math.min(dur - span, state.currentTime - span / 2));
        renderTimeline();
      });
    }
    if (btnZoomReset) {
      btnZoomReset.addEventListener("click", () => {
        state.zoom = 1;
        state.zoomStart = 0;
        renderTimeline();
      });
    }
    if (btnFullscreen) {
      btnFullscreen.addEventListener("click", () => {
        if (!shell) return;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else shell.requestFullscreen().catch(() => {});
      });
    }

    // Chuyển đổi 4 chế độ trên thanh Header (Video / Storyboard / Styles / Embed)
    box.querySelectorAll("[data-fc-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.fcMode || "video";
        box.querySelectorAll("[data-fc-mode]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.fcMode === state.mode));
        });
        const vVideo = box.querySelector("#fcViewVideo");
        const vSb = box.querySelector("#fcViewStoryboard");
        const vCat = box.querySelector("#fcViewCatalog");
        const vEmb = box.querySelector("#fcViewEmbed");
        if (vVideo) vVideo.style.display = state.mode === "video" ? "flex" : "none";
        if (vSb) vSb.style.display = state.mode === "storyboard" ? "flex" : "none";
        if (vCat) vCat.style.display = state.mode === "catalog" ? "flex" : "none";
        if (vEmb) {
          vEmb.style.display = state.mode === "embed" ? "flex" : "none";
          const ifr = box.querySelector("#fcEmbedIframe");
          if (state.mode === "embed" && ifr && ifr.src === "about:blank") {
            ifr.src = `/review/${encodeURIComponent(reviewId)}`;
          }
        }
        renderAll();
      });
    });

    // Chuyển đổi chế độ Board / Panel trong Storyboard
    box.querySelectorAll("[data-sb-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sbView = btn.dataset.sbView || "board";
        renderStoryboardView();
      });
    });
    const btnPrevPanel = box.querySelector("#fcBtnPrevPanel");
    const btnNextPanel = box.querySelector("#fcBtnNextPanel");
    if (btnPrevPanel) {
      btnPrevPanel.addEventListener("click", () => {
        state.activePanel = ((state.activePanel - 2 + storyboardPanels.length) % storyboardPanels.length) + 1;
        state.anchor = { kind: "panel", panel: state.activePanel, time: 0 };
        renderAll();
      });
    }
    if (btnNextPanel) {
      btnNextPanel.addEventListener("click", () => {
        state.activePanel = (state.activePanel % storyboardPanels.length) + 1;
        state.anchor = { kind: "panel", panel: state.activePanel, time: 0 };
        renderAll();
      });
    }

    // Bộ lọc kho 30 Styles & 18 Playbooks
    box.querySelectorAll("[data-cat-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catTab = btn.dataset.catTab || "styles";
        renderCatalogView();
      });
    });
    const catSearchEl = box.querySelector("#fcCatSearch");
    const catFormatEl = box.querySelector("#fcCatFormat");
    const catPacingEl = box.querySelector("#fcCatPacing");
    if (catSearchEl) {
      catSearchEl.addEventListener("input", () => {
        state.catSearch = catSearchEl.value;
        renderCatalogView();
      });
    }
    if (catFormatEl) {
      catFormatEl.addEventListener("change", () => {
        state.catFormat = catFormatEl.value;
        renderCatalogView();
      });
    }
    if (catPacingEl) {
      catPacingEl.addEventListener("change", () => {
        state.catPacing = catPacingEl.value;
        renderCatalogView();
      });
    }

    // Chuyển đổi 3 Tab bên phải (Comments / Transcript / Cảnh)
    box.querySelectorAll("[data-side-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sideTab = btn.dataset.sideTab || "comments";
        updateSidebarTabVisibility();
        renderAll();
      });
    });

    // Đóng / mở cột bên phải
    const btnToggleSide = box.querySelector("#fcBtnToggleSide");
    const sidePanel = box.querySelector("#fcSidePanel");
    if (btnToggleSide && sidePanel && reviewGrid) {
      btnToggleSide.addEventListener("click", () => {
        state.sideOpen = !state.sideOpen;
        sidePanel.style.display = state.sideOpen ? "flex" : "none";
        reviewGrid.classList.toggle("railed", !state.sideOpen);
      });
    }

    // Đổi Version pill (v1, v2, v3, Hook A/B/C)
    box.querySelectorAll(".fc-ver-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        box.querySelectorAll(".fc-ver-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const vNum = Number(pill.dataset.verNum);
        if (vNum) activeVersionNum = vNum;
        if (videoEl && pill.dataset.verSrc) {
          const resumeT = videoEl.currentTime || 0;
          videoEl.src = pill.dataset.verSrc;
          videoEl.currentTime = resumeT;
          videoEl.play().catch(() => {});
          extract12FilmstripFrames(pill.dataset.verSrc, 12, (thumbs) => {
            if (!filmstripTrack) return;
            thumbs.forEach((dataUrl, idx) => {
              const cell = filmstripTrack.querySelector(`[data-fidx="${idx}"]`);
              if (cell) cell.style.backgroundImage = `url(${dataUrl})`;
            });
          });
        }
        const verNoteEl = box.querySelector("#fcVerNote");
        if (verNoteEl && pill.dataset.verNote) verNoteEl.textContent = pill.dataset.verNote;
        const dlBtn = box.querySelector("#fcBtnDownload");
        if (dlBtn && pill.dataset.verDl) dlBtn.href = pill.dataset.verDl;
        renderAll();
      });
    });

    // Toggle Whole Video / Whole Storyboard
    if (btnWholeToggle) {
      btnWholeToggle.addEventListener("click", () => {
        state.whole = !state.whole;
        renderAll();
        if (commentInput) commentInput.focus();
      });
    }

    // Thêm nhận xét mới (Add comment ↩)
    const addCommentNow = async () => {
      const txt = commentInput ? commentInput.value.trim() : "";
      if (!txt) return;
      const a = state.anchor;
      const tVal = a.kind === "time" ? Number((state.currentTime || 0).toFixed(2)) : Number((a.time || 0).toFixed(2));
      const hitSc = getSceneForTime(tVal);
      const thumbDataUrl =
        !state.whole && a.thumbnailDataUrl
          ? a.thumbnailDataUrl
          : !state.whole && videoEl
            ? captureMediaWithPin(videoEl, a.kind === "spot" ? { x: a.x, y: a.y } : null)
            : undefined;

      const payload = {
        version: activeVersionNum,
        time: state.whole || a.kind === "panel" ? 0 : tVal,
        endTime: !state.whole && a.kind === "range" ? a.endTime : undefined,
        x: !state.whole && (a.kind === "spot" || a.kind === "panel") ? a.x : undefined,
        y: !state.whole && (a.kind === "spot" || a.kind === "panel") ? a.y : undefined,
        panel: !state.whole && (state.mode === "storyboard" || a.kind === "panel") ? (a.panel || state.activePanel) : undefined,
        wholeVideo: state.whole || undefined,
        sceneId: a.sceneId || hitSc.id,
        spoken: a.spoken || undefined,
        setFocal: a.kind === "spot" && focalCheck ? Boolean(focalCheck.checked) : undefined,
        text: txt,
        thumbnailDataUrl: thumbDataUrl,
      };

      if (commentInput) commentInput.value = "";
      state.whole = false;
      state.anchor = { kind: "time", time: state.currentTime };

      if (projectId) {
        try {
          const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const d = await r.json().catch(() => ({}));
          if (r.ok && d.comment) {
            if (payload.panel) sbComments.push(d.comment);
            else comments.push(d.comment);
            state.selectedCommentId = d.comment.id;
            state.reviewFinished = false;
          } else {
            comments.push({ id: "c_local_" + Date.now(), status: "draft", ...payload });
          }
        } catch {
          comments.push({ id: "c_local_" + Date.now(), status: "draft", ...payload });
        }
      } else {
        comments.push({ id: "c_local_" + Date.now(), status: "draft", ...payload });
      }
      state.sideTab = "comments";
      updateSidebarTabVisibility();
      renderAll();
    };

    if (btnAddComment) btnAddComment.addEventListener("click", () => void addCommentNow());
    if (commentInput) {
      commentInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
          // Bộ gõ đang ghép chữ: Enter là phím xác nhận chữ, không gửi.
          // Chrome/Firefox báo isComposing; Safari (WebKit bug 165004) reset cờ sớm nên cần keyCode 229.
          if (e.isComposing || e.keyCode === 229) return;
          e.preventDefault();
          void addCommentNow();
        } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          if (btnFinishReview) btnFinishReview.click();
        }
      });
    }

    // Hàm theo dõi tiến trình dựng bản mới ngay bên trong SoKinL Review Dock (không xoá trình phát hiện tại, tự chuyển sang v{N+1} khi xong)
    const monitorInlineRevisionJob = (revJobId, stepsList, fastRebuild) => {
      const revT0 = Date.now();
      try {
        localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId, jobId: revJobId, kit: id, t0: revT0, steps: stepsList || [] }));
      } catch {}
      if (inlineProgressSlot) {
        inlineProgressSlot.style.display = "flex";
        inlineProgressSlot.className = "fc-inline-progress";
        inlineProgressSlot.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <b id="fcInlineProgHead" style="color:var(--fc-accent)">⏳ Agent đang tạo bản v${nextVerNum} (${fastRebuild ? "Dựng nhanh giữ giọng đọc" : "Thu lại giọng & dựng mới"})… Trình phát sẽ tự chuyển sang v${nextVerNum} khi hoàn tất.</b>
          </div>
          <ul class="fc-inline-progress-steps" id="fcInlineProgSteps">
            ${(stepsList || []).map((st) => `<li data-step="${esc(st.id)}">${esc(st.label)}</li>`).join("")}
          </ul>`;
      }
      const pollInline = async () => {
        try {
          const jr = await fetch(`/api/jobs/${revJobId}`);
          const jd = await jr.json();
          const job = jd.job || {};
          if (inlineProgressSlot) {
            (job.steps || []).forEach((st) => {
              const li = inlineProgressSlot.querySelector(`[data-step="${st.id}"]`);
              if (li) li.className = st.state || "";
            });
            const headEl = inlineProgressSlot.querySelector("#fcInlineProgHead");
            const elapsed = Math.round((Date.now() - revT0) / 1000);
            if (headEl) {
              headEl.textContent = `⏳ Agent đang tạo bản v${nextVerNum} (${elapsed}s) · ${(job.currentStep && job.currentStep.label) || "đang xử lý"}…`;
            }
          }
          if (job.state === "done") {
            try {
              localStorage.setItem("sokinlLastDoneProject:" + id, JSON.stringify({ projectId, secs: Math.round((Date.now() - revT0) / 1000), at: Date.now() }));
              localStorage.removeItem("sokinlActiveJob");
            } catch {}
            await finishBuild(projectId, box, Math.round((Date.now() - revT0) / 1000));
            return;
          }
          if (job.state === "failed" || job.state === "canceled") {
            if (inlineProgressSlot) {
              inlineProgressSlot.innerHTML = `<div style="color:var(--fc-danger);font-weight:600">✕ Tạo bản v${nextVerNum} chưa hoàn tất: ${esc(job.error || "Vui lòng thử lại")}</div>`;
            }
            if (btnReviseBuild) {
              btnReviseBuild.disabled = false;
              btnReviseBuild.textContent = `✨ Tạo bản v${nextVerNum} (Giữ bản cũ)`;
            }
            return;
          }
          setTimeout(pollInline, 1800);
        } catch {
          setTimeout(pollInline, 2800);
        }
      };
      setTimeout(pollInline, 1200);
    };

    // Nút Finish review (⌘↩): Chốt danh sách nhận xét thành Batch VÀ tự động kích hoạt Agent dựng bản v{N+1} chuẩn SoKinL AI gốc!
    if (btnFinishReview) {
      btnFinishReview.addEventListener("click", async () => {
        if (commentInput && commentInput.value.trim()) {
          await addCommentNow();
        }
        const sceneEdits = scenes.map((sc) => ({
          id: sc.id,
          index: sc.index,
          on_screen_text: sc.on_screen_text,
          voiceover: sc.voiceover,
          transition: sc.transition,
        }));
        const activeList = getActiveComments();
        if (projectId) {
          btnFinishReview.disabled = true;
          const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: state.mode,
              sceneEdits,
              comments: activeList,
              styleId: state.selectedStyleId || undefined,
              playbookId: state.selectedPlaybookId || undefined,
              autoBuild: true,
            }),
          }).catch(() => null);
          btnFinishReview.disabled = false;
          if (r && r.ok) {
            const d = await r.json().catch(() => ({}));
            comments.forEach((c) => {
              if (c.version === activeVersionNum && c.status === "draft") c.status = "sent";
            });
            state.reviewFinished = true;
            if (agentStatusText) {
              agentStatusText.textContent = `✓ Đã gửi ${activeList.length} nhận xét · Agent đang dựng bản v${nextVerNum} và sẽ tự chuyển sang v${nextVerNum} khi xong!`;
            }
            if (d.job && d.job.id) {
              monitorInlineRevisionJob(d.job.id, d.steps || [], d.fastRebuild);
            }
          } else {
            await consumeOrCancel(r);
          }
        } else {
          comments.forEach((c) => (c.status = "sent"));
          state.reviewFinished = true;
        }
        renderAll();
      });
    }

    // Nút Edit comments / Reopen review
    if (btnReopenReview) {
      btnReopenReview.addEventListener("click", async () => {
        if (projectId) {
          const rr = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/reopen`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: state.mode }),
          }).catch(() => null);
          await consumeOrCancel(rr);
        }
        comments.forEach((c) => {
          if (c.version === activeVersionNum && c.status === "sent") c.status = "draft";
        });
        state.reviewFinished = false;
        if (agentStatusText) {
          agentStatusText.textContent = "Đã mở khoá nhận xét · Bạn có thể sửa, xoá hoặc thêm ghim mới";
        }
        renderAll();
      });
    }

    // Nút Copy Prompt (Sao chép Markdown Prompt chuẩn SoKinL AI)
    const btnCopyPrompt = box.querySelector("#fcBtnCopyPrompt");
    if (btnCopyPrompt) {
      btnCopyPrompt.addEventListener("click", async () => {
        let promptTxt = "";
        if (projectId) {
          const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/prompt?version=${activeVersionNum}`).catch(() => null);
          if (r && r.ok) {
            const d = await r.json().catch(() => ({}));
            promptTxt = d.prompt || "";
          } else {
            await consumeOrCancel(r);
          }
        }
        if (!promptTxt) {
          const list = getActiveComments();
          promptTxt = [
            `# Video feedback: ${detail.title || kitMeta.name || id} (v${activeVersionNum})`,
            "",
            ...list.map((c, idx) => `${idx + 1}. **[${formatFjClock(c.time || 0)}]** ${c.text}`),
          ].join("\n");
        }
        try {
          await navigator.clipboard.writeText(promptTxt);
          const orig = btnCopyPrompt.textContent;
          btnCopyPrompt.textContent = "✓ Đã chép Prompt!";
          setTimeout(() => (btnCopyPrompt.textContent = orig), 2200);
        } catch {}
      });
    }

    // Bảng phím tắt SoKinL AI (?)
    const btnShortcuts = box.querySelector("#fcBtnShortcuts");
    const openShortcutsModal = () => {
      const existing = document.getElementById("fcShortcutsModal");
      if (existing) {
        existing.remove();
        return;
      }
      const modal = document.createElement("div");
      modal.id = "fcShortcutsModal";
      modal.className = "fc-modal-backdrop";
      modal.innerHTML = `<div class="fc-modal">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:15px;color:var(--fc-primary)">⌨️ Phím tắt SoKinL Studio Review v7</b>
          <button type="button" class="fc-btn ghost sm" id="fcCloseShortcuts">Đóng (Esc)</button>
        </div>
        <div class="fc-shortcut-list">
          <div class="fc-shortcut-row"><span>Phát / Tạm dừng video</span><span><span class="fc-kbd">Space</span> / <span class="fc-kbd">K</span></span></div>
          <div class="fc-shortcut-row"><span>Lùi / Tiến 1 frame (1/30 giây)</span><span><span class="fc-kbd">,</span> <span class="fc-kbd">.</span> hoặc <span class="fc-kbd">←</span> <span class="fc-kbd">→</span></span></div>
          <div class="fc-shortcut-row"><span>Lùi / Tiến 30 frames (1 giây)</span><span><span class="fc-kbd">Shift + ←</span> / <span class="fc-kbd">Shift + →</span></span></div>
          <div class="fc-shortcut-row"><span>Đổi tốc độ phát (0.5× → 2×)</span><span><span class="fc-kbd">S</span></span></div>
          <div class="fc-shortcut-row"><span>Toàn màn hình</span><span><span class="fc-kbd">F</span></span></div>
          <div class="fc-shortcut-row"><span>Nhận xét tại thời điểm hiện tại</span><span><span class="fc-kbd">C</span></span></div>
          <div class="fc-shortcut-row"><span>Nhận xét toàn bộ video (Whole video)</span><span><span class="fc-kbd">W</span></span></div>
          <div class="fc-shortcut-row"><span>Đổi chế độ Board / Panel (Storyboard)</span><span><span class="fc-kbd">B</span></span></div>
          <div class="fc-shortcut-row"><span>Thêm nhận xét vào danh sách</span><span><span class="fc-kbd">↩ Enter</span></span></div>
          <div class="fc-shortcut-row"><span>Hoàn tất duyệt (Finish review)</span><span><span class="fc-kbd">⌘ + ↩</span></span></div>
        </div>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.id === "fcCloseShortcuts") modal.remove();
      });
    };
    if (btnShortcuts) btnShortcuts.addEventListener("click", openShortcutsModal);

    // Nút ✨ Tạo bản v{N+1} (Áp dụng toàn bộ nhận xét SoKinL AI + chỉnh sửa cảnh & dựng bản mới)
    if (btnReviseBuild) {
      btnReviseBuild.addEventListener("click", async () => {
        if (commentInput && commentInput.value.trim()) {
          await addCommentNow();
        }
        // Nếu người dùng đang ở chế độ Kit Preview mà chưa có projectId, tự động gọi nút Dựng video (#wsGo)
        if (!projectId) {
          const wsGoBtn = document.getElementById("wsGo");
          if (wsGoBtn) wsGoBtn.click();
          return;
        }

        const sceneEdits = scenes.map((sc) => ({
          id: sc.id,
          index: sc.index,
          on_screen_text: sc.on_screen_text,
          voiceover: sc.voiceover,
          transition: sc.transition,
        }));

        const activeList = getActiveComments();
        const latestNote = activeList.length
          ? `v${nextVerNum}: ${activeList.map((c) => c.text).join(" · ").slice(0, 90)}`
          : `v${nextVerNum}: Chỉnh sửa trực tiếp trên SoKinL Studio Review`;

        btnReviseBuild.disabled = true;
        btnReviseBuild.textContent = `⏳ Đang tạo bản v${nextVerNum}…`;
        try {
          const r = await fetch(`/api/projects/${encodeURIComponent(projectId)}/versions/revise`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sceneEdits,
              comments: activeList,
              styleId: state.selectedStyleId || undefined,
              playbookId: state.selectedPlaybookId || undefined,
              submitReview: true,
              note: latestNote,
              rebuild: true,
            }),
          });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.job) {
            alert("Chưa tạo được bản mới: " + (d.error || ("lỗi " + r.status)));
            btnReviseBuild.disabled = false;
            btnReviseBuild.textContent = `✨ Tạo bản v${nextVerNum}`;
            return;
          }
          const revJobId = d.job.id;
          const revT0 = Date.now();
          try {
            localStorage.setItem("sokinlActiveJob", JSON.stringify({ projectId, jobId: revJobId, kit: id, t0: revT0, steps: d.steps || [] }));
          } catch {}
          box.innerHTML = `<div class="bld">
            <div class="bld-head" id="bldHead">⏳ Đang tạo bản v${nextVerNum} (${d.fastRebuild ? "Dựng nhanh giữ giọng đọc" : "Thu lại giọng & dựng mới"})…</div>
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
              if (head) head.textContent = `⏳ Đang tạo bản v${nextVerNum} — ${elapsed}s · ${(job.currentStep && job.currentStep.label) || "đang xử lý"}`;
              if (job.state === "done") {
                try {
                  localStorage.setItem("sokinlLastDoneProject:" + id, JSON.stringify({ projectId, secs: elapsed, at: Date.now() }));
                  localStorage.removeItem("sokinlActiveJob");
                } catch {}
                await finishBuild(projectId, box, elapsed);
                return;
              }
              if (job.state === "failed" || job.state === "canceled") {
                if (head) head.textContent = `✕ Tạo bản v${nextVerNum} chưa thành công sau ${elapsed}s`;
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
          btnReviseBuild.disabled = false;
          btnReviseBuild.textContent = `✨ Tạo bản v${nextVerNum}`;
        }
      });
    }

    // Lắng nghe phím tắt toàn cục chuẩn SoKinL AI (Space/K, S, F, C, W, B, ←/→, ,/., ?)
    if (window.__fjKeyHandler) window.removeEventListener("keydown", window.__fjKeyHandler);
    window.__fjKeyHandler = (e) => {
      if (!document.body.contains(shell)) return;
      if (e.target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "k" || e.key === "K") {
        e.preventDefault();
        if (btnPlay) btnPlay.click();
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        if (btnRate) btnRate.click();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        if (btnFullscreen) btnFullscreen.click();
      } else if (e.key === "," || (e.key === "ArrowLeft" && state.mode === "video")) {
        e.preventDefault();
        stepFrame(e.shiftKey ? -30 : -1);
      } else if (e.key === "." || (e.key === "ArrowRight" && state.mode === "video")) {
        e.preventDefault();
        stepFrame(e.shiftKey ? 30 : 1);
      } else if (e.key === "ArrowLeft" && state.mode === "storyboard") {
        e.preventDefault();
        if (btnPrevPanel) btnPrevPanel.click();
      } else if (e.key === "ArrowRight" && state.mode === "storyboard") {
        e.preventDefault();
        if (btnNextPanel) btnNextPanel.click();
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        if (state.mode === "storyboard") {
          state.sbView = state.sbView === "board" ? "panel" : "board";
          renderStoryboardView();
        } else {
          state.mode = "storyboard";
          const sbBtn = box.querySelector('[data-fc-mode="storyboard"]');
          if (sbBtn) sbBtn.click();
        }
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        if (videoEl) videoEl.pause();
        if (commentInput) commentInput.focus();
      } else if (e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (btnWholeToggle) btnWholeToggle.click();
      } else if (e.key === "?") {
        e.preventDefault();
        openShortcutsModal();
      } else if (e.key === "Escape") {
        const modal = document.getElementById("fcShortcutsModal");
        if (modal) modal.remove();
        state.whole = false;
        state.selectedCommentId = null;
        state.anchor = { kind: "time", time: state.currentTime };
        renderAll();
      }
    };
    window.addEventListener("keydown", window.__fjKeyHandler);

    // Khởi tạo hiển thị lần đầu
    renderScenesTab();
    renderAll();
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

  // Khôi phục danh sách tệp đã đính khi đổi phong cách trong cùng nhóm (giữ tệp).
  renderFiles();
}

function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ============================================================================
   [FIX 2026-11-08] TRANG CHỦ · 2 nhóm người dùng + cảnh báo ô nhập + job nền
   ============================================================================ */
function setPersonaMode(mode, { persist = true } = {}) {
  STATE.personaMode = mode === "marketer" ? "marketer" : "casual";
  if (persist) {
    try { localStorage.setItem("sokinlPersonaMode", STATE.personaMode); } catch {}
  }
  document.querySelectorAll("[data-home-persona]").forEach(b => {
    const on = b.dataset.homePersona === STATE.personaMode;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

// Chế độ ở Trang chủ quyết định Playbook mặc định khi tạo Project (giống 2 tab trong Kit).
function personaPlaybookId(kitId) {
  const kit = kitId || "farm";
  return STATE.personaMode === "marketer" ? `${kit}--pb-marketing-conversion` : `${kit}--pb-instant-social`;
}

function showHomeInputWarning() {
  const inp = document.getElementById("say");
  const bar = inp ? inp.closest(".chatbar") : null;
  const hint = document.getElementById("homeSayHint");
  if (bar) bar.classList.add("needs-input");
  if (hint) {
    hint.hidden = false;
    hint.classList.add("show");
  }
  if (inp) {
    inp.focus();
    try { inp.scrollIntoView({ behavior: "smooth", block: "center" }); } catch {}
  }
}

function clearHomeInputWarning() {
  const inp = document.getElementById("say");
  const bar = inp ? inp.closest(".chatbar") : null;
  const hint = document.getElementById("homeSayHint");
  if (bar) bar.classList.remove("needs-input");
  if (hint) { hint.classList.remove("show"); hint.hidden = true; }
}

/* /api/quickstart giờ trả về trong ~1s kèm job nền viết kịch bản (xem server.mjs).
   Hàm này poll job đó để cập nhật đúng 1 dòng trạng thái cho người dùng. */
async function waitQuickstartDraft(jobId, statusEl) {
  if (!jobId) return { state: "done" };
  const t0 = Date.now();
  for (let i = 0; i < 320; i++) {
    try {
      const r = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`);
      const jd = await r.json().catch(() => ({}));
      const job = jd.job || jd || {};
      const secs = Math.round((Date.now() - t0) / 1000);
      const label = (job.currentStep && job.currentStep.label) || "";
      if (statusEl && job.state === "running") {
        statusEl.textContent = `⏳ Đang viết kịch bản v1… ${secs}s${label ? " · " + label : ""}`;
      }
      if (!job.state || ["done", "failed", "canceled", "interrupted"].includes(job.state)) {
        if (statusEl) {
          statusEl.textContent = job.state === "done"
            ? "✓ Kịch bản v1 xong — mở Project để dựng hoặc chỉnh sửa tiếp."
            : `⚠ Kịch bản v1 chưa xong (${job.state || "không rõ"}) — vẫn mở được Project, bấm Dựng video ở trang Project.`;
        }
        return job;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 1500));
  }
  if (statusEl) statusEl.textContent = "⏳ Kịch bản v1 vẫn chạy nền — mở Project trước cũng được.";
  return { state: "running" };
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
  if (btn) { btn.disabled = true; btn.textContent = "Đang xử lý…"; }
  try {
    const res = await fetch("/api/quickstart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: v, kit, files: pendingFiles, product: intakeProduct(), style: intakeStyle(), personaMode: STATE.personaMode })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      box.innerHTML = `<div>${esc(data.message || data.error || ("Máy chủ báo lỗi " + res.status))}</div>`;
      return;
    }
    try { localStorage.removeItem("sokinlDraft:" + kit); } catch {}
    const ds1 = document.getElementById("wsDraftSlot"); if (ds1) ds1.innerHTML = "";
    const p = data.project || {};
    if (p.id) fetch(`/api/projects/${encodeURIComponent(p.id)}/schematic`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ syncDraft: true }) }).then(consumeOrCancel).catch(() => {});
    box.innerHTML = `<div>✓ Đã tạo Project <b>${esc(p.slug || p.id)}</b> · kiểu <b>${esc(byId[kit]?.name || kit)}</b> — xong trong vài giây.
      ${byId[kit] && !byId[kit].okNoAsset ? "Bạn có thể bấm vào kiểu này để thêm ảnh thật và dựng ngay." : ""}
      <p class="chat-draftstatus" id="sayDraftStatus">⏳ Đang viết kịch bản v1…</p>
      <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:7px">
        <button class="btn primary" data-jump="${esc(kit)}">Mở trang dựng kiểu này →</button>
        <a class="btn" href="/review/rev_${encodeURIComponent(p.id)}" target="_blank" rel="noreferrer">🎬 Mở trình dựng SoKinL AI ↗</a>
      </div></div>`;
    bindJump(box);
    waitQuickstartDraft(data.job?.id, box.querySelector("#sayDraftStatus"));
  } catch (err) {
    box.innerHTML = `<div>Không kết nối được với máy chủ: ${esc(err.message)}</div>`;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Chọn kiểu & tạo nháp →"; }
  }
}

/* C13-A: một câu → tự chọn kiểu → vào trang dựng → tự dựng (chế độ Làm nhanh).
   Chế độ Edit chuyên sâu (marketer) giữ nguyên hành vi cũ: tạo Project rồi hiện link. */
async function sayVideo() {
  const input = document.getElementById("say");
  const v = (input?.value || "").trim();
  if (!v) {
    showHomeInputWarning();
    return;
  }
  clearHomeInputWarning();
  NEXT.lastPrompt = v;
  if (location.protocol === "file:" || STATE.personaMode === "marketer") return sayVideoMarketer();

  const box = document.getElementById("reply");
  const btn = document.getElementById("go");
  if (box) { box.className = "reply show"; box.innerHTML = `<div>⏳ Đang chọn kiểu video phù hợp…</div>`; }
  if (btn) { btn.disabled = true; btn.textContent = "Đang chọn kiểu…"; }

  let kit = null;
  try {
    const r = await fetch("/api/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: v, hasFiles: (pendingFiles || []).length > 0 })
    });
    if (r && r.ok) {
      const d = await r.json().catch(() => ({}));
      if (d && byId[d.kit]) kit = d.kit;
    } else {
      await consumeOrCancel(r);
    }
  } catch { /* router chưa có: im lặng dùng guessKitFor */ }
  if (!kit) kit = guessKitFor(v);

  if (btn) { btn.disabled = false; btn.textContent = "Tạo video →"; }
  const hasFiles = (pendingFiles || []).length > 0;
  const need = !(byId[kit] && byId[kit].okNoAsset);
  NEXT.carry = { kit, prompt: v, auto: !need || hasFiles, needAssets: need && !hasFiles };
  try { localStorage.removeItem("sokinlDraft:" + kit); } catch {}
  render(kit, { keepFiles: true, fromHome: true });
}

async function sayVideoMarketer() {
  const input = document.getElementById("say");
  const v = (input?.value || "").trim();
  const box = document.getElementById("reply");
  // [FIX 2026-11-08] Bấm Tạo video khi ô trống: focus + viền cảnh báo + dòng nhắc chọn thẻ ý tưởng.
  if (!v) {
    showHomeInputWarning();
    return;
  }
  clearHomeInputWarning();
  const guess = guessKitFor(v);
  const btn = document.getElementById("go");
  box.className = "reply show";

  if (location.protocol === "file:") {
    box.innerHTML = `<div>Trang đang mở dạng tệp tĩnh nên chưa kết nối máy chủ dựng video. Bạn có thể xem trước hướng dẫn của kiểu <b>${esc(byId[guess].name)}</b>:
      <button class="btn primary" style="margin-left:8px" data-jump="${guess}">Xem kiểu này →</button></div>`;
    bindJump(box);
    return;
  }

  box.innerHTML = `<div>⏳ Đang tạo Project cho: “${esc(v)}”…</div>`;
  if (btn) { btn.disabled = true; btn.textContent = "Đang xử lý…"; }
  try {
    const res = await fetch("/api/quickstart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: v, files: pendingFiles, product: intakeProduct(), style: intakeStyle(), personaMode: STATE.personaMode })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      box.innerHTML = `<div>${esc(data.message || data.error || ("Máy chủ báo lỗi " + res.status))}
        ${data.url ? `<a href="${esc(data.url)}" target="_blank" rel="noreferrer">Mở xưởng Flow →</a>` : ""}</div>`;
      return;
    }
    const p = data.project || {};
    if (p.id) fetch(`/api/projects/${encodeURIComponent(p.id)}/schematic`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ syncDraft: true }) }).then(consumeOrCancel).catch(() => {});
    const kitId = data.route?.kit || guess;
    try { localStorage.removeItem("sokinlDraft:" + kitId); } catch {}
    const ds2 = document.getElementById("wsDraftSlot"); if (ds2) ds2.innerHTML = "";
    const kitName = byId[kitId]?.name || kitId;
    const needAsset = byId[kitId] && !byId[kitId].okNoAsset;
    const altKit = guess !== kitId && byId[guess] ? guess : null;
    const altNeed = altKit && !byId[altKit].okNoAsset;
    box.innerHTML = `<div>✓ Đã tạo Project <b>${esc(p.slug || p.id)}</b> · kiểu <b>${esc(kitName)}</b> — xong trong vài giây.
      ${needAsset
        ? "Kiểu này nên có thêm vài tấm ảnh thật — mở Project để đính kèm ảnh rồi dựng nhé."
        : "Cửa sổ Project đã mở được ngay; kịch bản v1 đang được viết ở chế độ nền."}
      <p class="chat-draftstatus" id="sayDraftStatus">⏳ Đang viết kịch bản v1…</p>
      <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:7px">
        <button class="btn primary" data-jump="${esc(kitId)}">Mở kiểu ${esc(kitName)} để dựng →</button>
        <a class="btn" href="/review/rev_${encodeURIComponent(p.id)}" target="_blank" rel="noreferrer">🎬 Mở trình dựng SoKinL AI ↗</a>
        ${altKit ? `<button class="btn" data-alt="${esc(altKit)}">Đổi sang kiểu ${esc(byId[altKit].name)}${altNeed ? " (cần ảnh)" : ""}</button>` : ""}
      </div>
      ${data.route?.reason ? `<div style="margin-top:7px;font-size:11.5px;color:var(--muted)">Gợi ý từ hệ thống: ${esc(data.route.reason)}</div>` : ""}</div>`;
    bindJump(box);
    waitQuickstartDraft(data.job?.id, box.querySelector("#sayDraftStatus"));
    const alt = box.querySelector("[data-alt]");
    if (alt) alt.addEventListener("click", () => sayVideoWithKit(v, alt.dataset.alt));
  } catch (err) {
    box.innerHTML = `<div>Không kết nối được với máy chủ: ${esc(err.message)}.</div>`;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Chọn kiểu & tạo nháp →"; }
  }
}

// Khởi chạy từ URL query (?type=...&mode=list|grid)
const q = new URLSearchParams(location.search);
if (["list","grid"].includes(q.get("mode"))) STATE.stageMode = q.get("mode");
render(q.get("type"));

/* C13-A: Back/Forward của trình duyệt chuyển đúng màn, không rời site. */
addEventListener("popstate", () => {
  const kitParam = new URLSearchParams(location.search).get("type");
  const target = byId[kitParam] ? kitParam : null;
  NEXT.carry = null;
  NEXT.autoBuildNext = false;
  render(target, { noUrl: true, keepPrompt: true, fromHistory: true });
});

const hdrKits = document.getElementById("hdrKits");
if (hdrKits) hdrKits.addEventListener("click", (e) => {
  e.preventDefault();
  if (currentId) render(null, { keepPrompt: true });
  setTimeout(() => {
    const sec = document.querySelector(".head-row, .stage-box");
    if (sec) { try { sec.scrollIntoView({ behavior: "smooth", block: "start" }); } catch {} }
  }, 80);
});

/* ============================================================================
   MỞ trình dựng SoKinL AI — đăng ký review trước rồi mới mở (tránh "This project isn't here")
   Giữ phiên tạm (ephemeral TTL) khi tab SoKinL AI còn mở.
   ============================================================================ */
function openFramejamWindow(projectId, mode) {
  const fallback = `/review/rev_${encodeURIComponent(projectId)}`;
  let win = null;
  try { win = window.open("about:blank", "_blank"); } catch {}
  const go = (url) => {
    if (win && !win.closed) win.location.href = url;
    else window.open(url, "_blank");
  };
  fetch(`/api/projects/${encodeURIComponent(projectId)}/framejam/open`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: mode === "storyboard" ? "storyboard" : "video" }),
  })
    .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
    .then(({ d }) => go((d && (d.embeddedUrl || d.url)) || fallback))
    .catch(() => go(fallback));
  return true;
}

document.addEventListener(
  "click",
  (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href^="/review/rev_"], a[data-fj-open]') : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    const id = a.dataset.fjOpen || (href.startsWith("/review/rev_") ? decodeURIComponent(href.slice("/review/rev_".length)) : "");
    if (!id) return;
    e.preventDefault();
    openFramejamWindow(id, a.dataset.fjMode || "video");
  },
  true
);
