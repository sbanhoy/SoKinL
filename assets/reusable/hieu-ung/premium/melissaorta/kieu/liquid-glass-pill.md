# liquid-glass-pill

Câu kêu gọi trắng nằm trong viên kính lỏng nở từ tâm, mép viên bẻ hình nền và tách màu.

**Lưu ý:** Khác `liquid-glass` (số 26) trong DANH-MUC-KIEU-CHU. Mặc định không phủ trắng, chỉ khúc xạ và tăng tương phản.

**Họ:** Phụ kiện và thẻ · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 080 khớp 78/100

## Tiếng

**M Chạm kính (Glass Clink)** · kêu: viên kính nở xong · vì sao: kính lỏng. Mốc máy: `M@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 080)

Viên bo tròn hết, tâm (534,5; 726,5), đứng 794x147 px, TRƯỚC người. Shader với e = khoảng cách tới mép, n = pháp tuyến ra ngoài, m = max(0, 1 - e/49): mẫu.x = x - n.x*52*m^1,8; mẫu.y = y + n.y*(20*min(1; 1,2m) + 58*|n.x|*m^2); R lấy tại x - c, B lấy tại x + c, c = 5*max(0, 1 - e/40) + 1 ở hai đầu tròn; mỗi kênh trung bình 4 mẫu ngang +-2,4 px. Đường cong màu: 25->0, 100->93, 170->178, 218->227; sát mép trả dần về màu gốc +8; hai đầu sáng thêm 0,08 trong 3 px mép. Chữ Lexend 470, 73,4 px, trắng, rộng 591 px, chân chữ dưới tâm 25,5 px, KHÔNG bị bẻ. Vào (T0 = +320 ms, r = (1-p)^1,9, p = (t-T0)/357 ms): nửa rộng 414 - 385r (cộng 30r cho mép mềm), cao 130 - 38r, mép mặt nạ mềm 75*sqrt(r) px, nhoè chữ 0,4 + 4,5r px. Cỡ chữ theo ms: 333:1,14; 433:1,09; 467:1,075; 500:1,055; 533:1,015; 567:0,982; 600:0,973; 633:0,966; 700:0,969; 767:0,985; 900:1. Viên sau khi nở: nửa rộng 414 (700), 411 (767), 399 (900), 397 (1000); cao 130, 132, 141, 145, rồi 148 (1370). Ra: 3-4 khung nhân sáng 1,12 / 1,62 / 1,9 / 2,2, cộng trắng 0 / 18 / 42 / 55, quầng nhoè 14 px chế độ lighter 0 / 0,35 / 0,5 / 0,6, rồi cắt cứng.

Còn lệch: Hàm khúc xạ là suy ra từ ảnh, không phải hàm thật. Đầu phải: khối đen, vành tối và lõi sáng đúng chỗ nhưng ở +1370 lõi mờ và nhỏ hơn gốc; ở +600 đầu phải ra vàng cam trong khi gốc đen đỏ mép mềm. Đầu trái: kệ gỗ lọt vào viên thành vệt mảnh, gốc không có; ánh xà cừ gắt hơn gốc. Dải dưới tách màu thiên cam xanh nhạt, gốc đỏ thẫm xanh đậm. Dải trên lặp mép trần yếu hơn gốc. Khung loé còn thấy trần và khung cửa rõ hơn gốc. Nền là MỘT khung sạch (+300 ms) nắn từng đoạn theo máy quay, đèn trái và…
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/080-liquid-glass-pill-cta.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Viên bo tròn hết: 835x104 px (bản mỏng) hoặc 795x146 px (bản dày). Chữ nét 600, cao hoa 42-53 px, bằng 0.36-0.40 chiều cao viên, lề ngang 67-100 px. Vẽ lại khung video trong viên. Chỉ dải sát mép bẻ hình: 12-25 px ở trên dưới, tới 60-65 px ở hai đầu bản dày. Tách R/B 3-10 px.15, giữa viên không nhoè. Vào: mặt nạ nở ngang từ 0 trong 9 khung easeOutCubic, mép mềm 50 về 0. Sau đó viên co lại 2-4% bề ngang trong 9-11 khung (bản dày còn cao lên 127 về 146), chữ nới từ 0.96 lên 1. Bản 014 thêm chữ trồi 90 px từ đáy viên. Ra: đảo chiều 7 khung, hoặc loé trắng 3 khung rồi cắt.

## Khi nào dùng

Câu kêu gọi cuối video, 2-3 từ, nền có chi tiết để khúc xạ lộ ra.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Viên từ 104 px trở lên đủ chỗ cho dấu hai tầng nếu giữ cao hoa 42 px. Nền quá sáng làm chữ trắng khó đọc thì phủ đen 0.12.

## Số đo từng mốc

**014-glass-pill-cta** · «Escribenos para ayudar» · video `7717809844962594078` giây 13.6 đến 15.2 · độ tin cao
- Chữ: «Escríbenos para ayudar» sans hình học rộng, a một tầng, y đuôi thẳng; chưa rõ,… 600-700, cao chữ hoa E 42 px, cao x khoảng 33 px, rộng 700 px, #FFFFFF
- Khoá: Một dòng, canh giữa viên 835 x 104 px; lề ngang khoảng 67 px, chữ cao bằng 0.40 viên.
- Chất liệu: Kính lỏng: viên bo tròn hết (bán kính 52). Trong viên sáng hơn nền, phủ trắng khoảng 0.10-0.15, da đậm màu hơn. Dải mép trên và dưới dày 12-18 px bẻ hình thành bậc ngang (ảnh nền bị lặp/gập), hai đầu tròn bẻ mạnh nhất. Mép có viền màu xanh/đỏ tách khoảng 3-5 px ở chỗ tương phản. Viền sáng 1-2 px mờ. Giữa viên nền rõ, không nhoè. Chữ không bóng, không bị bẻ.
- Vào: don_vi: cả khối · huong: viên nở từ tâm ra hai bên; chữ trồi từ đáy viên · quang_px: chữ khoảng 90 px lên; viên từ 0 tới 835 px · nhoe: mép mặt nạ mềm khoảng 40-60 px khi đang nở; chữ nhoè dọc nhẹ · mo_tu: · co_tu: chữ khoảng 0.96 · xoay_tu: · dai_ms: khoảng 270-300 nở hết ngang, thêm 300 chữ nới · so_khung_30: 9 · giat: Phần chữ lộ (px gốc) từ +400: 350, 480, 590, 670, 715 rồi đủ; đường chân chữ tụt so với đích khoảng 55, 45, 32, 22, 13, 6, 0 px; chậm dần · le_ms: viên +300, chữ +400 · khac: Bong bóng nhỏ hiện giữa ngực trước (+333), sau đó mới dài ra thành viên.
- Giữ: Viên đứng theo khung; chữ rộng từ 679 lên 703 px trong 300 ms rồi yên, viên co từ khoảng 851 xuống 838 px.
- Ra: cach: ngược lối vào: viên co về tâm, chữ tụt xuống đáy bị mặt nạ cắt · huong: hai đầu vào giữa, chữ xuống · quang_px: chữ khoảng 60 · dai_ms: khoảng 230 (7 khung, -433 đến -200) · nhoe: mép mềm · thu_tu: cả khối; từ y kế tiếp cắt vào 1 khung sau
- Không gian: Trước người, ngang ngực, x 122-957, y 1082-1186.

**080-liquid-glass-pill-cta** · «Contáctame hoy» · video `7716569817007918366` giây 50 đến 52 · độ tin cao
- Chữ: «Contáctame hoy» sans hình học rộng, a một tầng, t thẳng cụt chân, y đuôi… 600-700, cao C khoảng 53 px (tròn), cao x khoảng 40 px, rộng 592 px, #FFFFFF
- Khoá: Viên 795 x 146 px, bán kính 73; chữ cao bằng 0.36 viên, lề ngang khoảng 100 px.
- Chất liệu: Kính lỏng dày: giữa viên trong, chỉ phủ trắng khoảng 0.08-0.12; hai đầu tròn bẻ mạnh như thấu kính trong dải rộng khoảng 60-65 px (khung cửa đen phình thành khối đen, đầu trái ánh xà cừ hồng xanh). Tách màu R và B rất rõ, 5-10 px, ở mép trong dải bẻ. Dải trên dưới 15-25 px lặp lại hình đèn chùm. Không nhoè nền, không bóng thấy được.
- Vào: don_vi: cả khối · huong: nở từ tâm ra hai bên · quang_px: viên 0 tới khoảng 827; chữ không dịch dọc · nhoe: mép mặt nạ mềm khoảng 50-60 px, chữ hơi nhoè khi đang mở · mo_tu: · co_tu: chữ khoảng 0.96 · xoay_tu: · dai_ms: khoảng 270 nở, thêm 350 ổn định · so_khung_30: 9 + 11 · giat: Bề rộng phần chữ lộ (px) từ +333: 80, 190, 300, 415, 540, 625 (đủ): gần đều rồi phanh. Sau đó viên co 827 xuống 795 px trong khi cao 127 nở lên 146… · le_ms: viên và chữ cùng lúc · khac: Hai đầu kính chỉ bẻ hình rõ khi đã nở hết (+600).
- Giữ: Đứng yên theo khung khoảng 1 s; hình khúc xạ ở hai đầu vẫn chạy theo máy nên trông sống.
- Ra: cach: loé trắng cháy 3 khung rồi cắt sang logo · quang_px: · dai_ms: 100 · thu_tu: chữ mất trong nền trắng trước, đầu kính tối mất sau
- Không gian: Trên đầu người, trước người (đỉnh đầu bị kính bẻ thành hình lặp), x 138-933, y 1228-1374.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/014-glass-pill-cta/`, `work/2026-12-24-chu-melissaorta/day/080-liquid-glass-pill-cta/`

Luật chung: `../QUY-TAC-CHU.md`.
