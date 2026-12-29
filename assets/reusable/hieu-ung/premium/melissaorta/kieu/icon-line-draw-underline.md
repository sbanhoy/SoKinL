# icon-line-draw-underline

Biểu tượng nét (ghim, ô tích) và gạch chân vẽ dần trước hoặc cùng lúc từ rơi vào.

**Họ:** Phụ kiện và thẻ · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, đo từng khung 29/12/2026 (anh Long duyệt)

## Tiếng

**N Nét bút, giấy + H Bật tròn (Paper Flip + UI Pop)** · kêu: nét bút khi vẽ ghim; bật khi gạch chân xong · vì sao: vẽ biểu tượng. Mốc máy: `N@bd+4:1 H@bd+12:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Ghim 115x170 px nét 4 px, vẽ 14 khung. Ô tích 114 px nét 8 px, mỗi ô khoảng 18 khung, trễ 4 khung. Gạch 326x22 px màu #EE1000, mọc trái sang phải 22 khung easeInOut, cách đường chân 32 px. Từ chốt trồi khoảng 140 px, nhoè dọc 100 về 0, chậm hơn ghim 8 khung, có thể chớp tắt 1 khung ba lần rồi yên.

## Số đo từng khung (29/12/2026, thay phần đọc mắt khi hai bên lệch nhau)

Mã: `ma/nhom/the-ket-a.tsx`, component `GhimGach`. Khung rộng 1080; số khung dưới đây tính ở 60 hình/giây, khung 0 là lúc từ đầu tiên vào. Bảng đầy đủ nằm trong mã.

- **Cả câu:** «estás / buscando / en el lugar» đứng sau đầu người (`tren`, `lop="sau"`), «equivocado» trước ngực (`chu`, `lop="truoc"`).
- **Font:** Poppins Bold 700, giãn -0,068 em, chồng khít cả sáu từ (thẻ cũ ghi 800-900 là sai). Cỡ 119 / 103,5 / 110, từ chốt 110. Dòng hai đen thuần.
- **Nghiêng:** dòng một -1,8 độ, dòng hai +1, dòng ba từng từ -0,7 / +1,6 / +4,2; từ chốt thẳng.
- **Vào:** mọi từ trồi từ dưới lên, rõ dần, nhoè dọc; dòng một khung 0, dòng hai 12, dòng ba từ khung 30, mỗi từ trễ 6.
- **Ghim:** vào sau từ cuối dòng ba 13 khung; vừa vẽ (32 khung) vừa trồi 104 px, vượt lên 15 px rồi lùi về. Lõi tròn nở 10 lên 45 px.
- **Gạch:** sau ghim 4 khung, #FB2100, 326 x 22 px, cách chân chữ 33 px, chạy 47 khung, đầu chạy nhoè.
- **Từ chốt:** sau ghim 16 khung, trồi 184 px; tắt hẳn 2 khung ở khung 7, 11, 15 của nó.
- **Ra:** từ chốt nhạt một nửa đúng 1 khung rồi cả cảnh cắt cứng.
- **Tiếng Việt:** dấu, chấm nặng và đuôi g phải hở nên dòng có dấu thưa hơn gốc; gạch tự hạ dưới chấm nặng, ghim hạ theo gạch. Muốn khít như gốc thì chọn dòng một không có dấu nặng, đuôi g, y.

## Khi nào dùng

Liệt kê đạt/không đạt, chỉ địa điểm, nhấn chữ sai.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Đẩy gạch xuống 40-45 px để tránh dấu nặng.

## Số đo từng mốc

**063-red-underline-pin-draw** · «equivocado + gạch đỏ + ghim bản đồ» · video `7694408250212486430` giây 16.1 đến 18 · độ tin cao
- Chữ: «equivocado» sans hình học rất đậm, a một tầng, chấm i tròn; chưa rõ,… 800-900, cao x khoảng 65 px, cao d (nét lên) 82 px, rộng 604 px, #FFFFFF
- Khoá: Gạch đỏ 326 x 22 px bắt đầu ngay dưới chân q (mép trái 180, chữ bắt đầu ở 67), cách đường chân 32 px, vừa chạm đáy đuôi q. Ghim 115 x 170 px nằm sau chữ và sau gạch, tâm x=342, đáy nhọn cách đường chân 142 px. Thứ tự: ghim < gạch < chữ.
- Chất liệu: Chữ có bóng lệch phải xuống khoảng 4,4 px nhoè 5, đậm 0.45. Gạch đỏ #EE1000 phẳng, đầu vuông. Ghim chỉ có nét trắng 4 px, lõi vòng tròn đường kính nở 0, 30, 43 px.
- Vào: don_vi: cả từ; gạch và ghim vẽ dần · huong: chữ từ dưới lên; gạch trái sang phải; ghim từ đuôi trái vòng theo chiều kim đồng hồ · quang_px: chữ khoảng 130-150 · nhoe: dọc rất mạnh khoảng 100 px ở khung đầu, giảm 60, 45, 25, 10 · mo_tu: khoảng 0.3 · co_tu: 1 · xoay_tu: · dai_ms: chữ khoảng 400; gạch khoảng 750; ghim khoảng 480 · so_khung_30: 12 / 22 / 14 · giat: Chữ còn cách đích: 132, 122, 78, 42, 23, 10, 8, 6, 0 px (theo khung thấy được). Gạch dài (px) mỗi khung từ +333: 13, 23, 36, 57, 90, 134, 181, ...,… · le_ms: ghim +233, gạch +300, chữ +500 · khac: CHỚP: chữ mất hẳn ở các khung +633, +700, +767 xen giữa…
- Giữ: Đứng yên theo khung khoảng 0.6 s; người ngả nhẹ.
- Ra: cach: chữ mờ 1-2 khung, rồi cắt cảnh loé cháy sáng · quang_px: · dai_ms: 33-67 · thu_tu: chữ mờ trước (-400), ghim và gạch bị cắt ở -367
- Không gian: Trước người, ngang ngực; phía trên đầu còn cụm 3 dòng sau người (estás / buscando / en el lugar).

**025-rolling-stack-with-checkboxes** · «Now / this / home / checks / every / box» · video `7664592463520156958` giây 26.2 đến 28.5 · độ tin cao
- Chữ: «Now» grotesk kiểu Helvetica, chưa rõ, giống Neue Haas Grotesk /… 700, cao chữ hoa N 344 px, rộng 884 px, #000000; «this» cùng họ 500, cao h 52 px, rộng 98 px, #FFFFFF; «home» cùng họ 700, cao h 119 px, cao x khoảng 89 px, rộng 385 px, #3DB9E1; «checks / every / box» cùng họ 500-600, cao h 82 px, cao x khoảng 65 px; rộng 337 / 253 / 171 px, #FFFFFF
- Khoá: Cụm 1: this cưỡi vai chữ h của home (đáy this thấp hơn đỉnh h khoảng 30 px); checks chồng đáy home khoảng 14 px, đường chân home tới checks 68 px. Cụm 2: canh phải thẳng ở x=655; đường chân checks tới every 63 px, every tới box 82 px (0.77 và 1.0 lần cao h); đuôi y của every cắm xuống bên phải chữ x của box. Ô tích: cạnh 114 px, nét 8 px, cách nhau 149 px, mép trái x=777.
- Chất liệu: Chữ trắng có bóng mềm nhỏ (khoảng 0,3 px, nhoè 8, đậm 0.35). Now đen có bóng sát tường mờ xuống dưới khoảng 4 px. Không viền, không quầng. Ô tích đen có bóng mềm.
- Vào: don_vi: từ · huong: Now từ dưới lên; this, home, checks bật cứng tại chỗ; every, box trượt từ trái · quang_px: Now khoảng 280; every khoảng 410; box khoảng 420 · nhoe: không nhoè chữ dù cảnh nhoè mạnh khi cắt · mo_tu: bật cứng 1; every, box từ khoảng 0.4 · co_tu: 1 · xoay_tu: · dai_ms: Now khoảng 300; bật cứng 1 khung; every/box khoảng 300 · so_khung_30: 9 / 1 / 9 · giat: Now còn cách đích 277, 202, 150, 104, 68, 42, 23, 10, 3, 0 px (chậm dần đều). every (mép phải) còn cách 414, 218, 137, 91, 59 px · le_ms: Now +133, this +467, home +600, checks +800, every +1033, box +1100 · khac: Khi every vào thì this và home…
- Giữ: Đứng yên theo khung; cụm 2 co về mép phải chung trong khoảng 300 ms.
- Ra: cach: thay từng từ vào đúng dòng cũ, cắt cứng · quang_px: · dai_ms: 1 khung mỗi từ · thu_tu: checks thành Are (-567), every thành you (-467), box thành going (-367), to thêm vào (-267); ô tích mờ dần 300 ms
- Không gian: Now ở SAU người và sau tấm khung tranh, mặt che gần hết chữ o; chữ nhỏ ở TRƯỚC ngực; ô tích ở nền tường bên phải, ô dưới sát sau vai.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/063-red-underline-pin-draw/`, `work/2026-12-24-chu-melissaorta/day/025-rolling-stack-with-checkboxes/`

Luật chung: `../QUY-TAC-CHU.md`.
