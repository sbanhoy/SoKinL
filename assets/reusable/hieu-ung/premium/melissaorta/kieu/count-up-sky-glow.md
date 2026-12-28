# count-up-sky-glow

Con số khổng lồ mọc từ sau nóc nhà, đếm thẳng tới đích trong 0.4 giây rồi có vệt sáng quét qua.

**Họ:** Neon, quầng, viết tay · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 124 khớp 80/100

## Tiếng

**O Tích đếm + J Lấp lánh (UI Tick + Shimmer)** · kêu: tích dày rồi thưa; lấp lánh khi số dừng · vì sao: đếm số. Mốc máy: `O@keo:1 J@hien:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 124)

Lớp từ dưới lên: trời và cây; bóng tối #2A1020 lệch 9,9 px blur 11 đục .62; quầng #DA1F38 blur sigma 12 rồi alpha x1.45; mặt số = ảnh mây chiều cố định theo khung hình (trên #F9BE50, giữa #F7AE3B, đốm #F59F24 và #DB9A1F, dưới y 704 vàng #FFE92C với lõi #FFFF7A) cắt theo chữ bằng clip-path; dòng nhỏ trắng; mái nhà. Số: Arial Bold 319 px đắp nét 6,4 px, giãn -0.062em, canh giữa x 541, chân y 728 rồi 736. value = min(2000, 5000*(t-83ms)), đổi mỗi khung. Vào: scale 0.43, 0.68 (+67 ms), 0.86 (+133), 0.96 (+200), 1; chân số từ y 766 lên 728; blur đều 6, 5, 3, 1.2, 0 px. Dòng nhỏ: Helvetica Neue Bold 98 px, -0.068em, chìa quá mép phải 16 px, chân +47 px; square bắt đầu +233, feet +433; trồi 74 -> 28 -> 10 px (nhân 0,6 mỗi khung), blur dọc 9 -> 4 -> 0, đục .35 -> .8 -> 1. Vệt sáng: tâm x = 415 + 1,23*(t-700) px, skewX 29 độ, #FFF02E -> #FFFB8C -> #FFFEF0 -> đối xứng, rộng 270 px, thêm quầng vàng sigma 11 alpha x2. Ra: rơi 0, 9, 22, 42, 65, 111 px mỗi khung, blur dọc 5 px tăng dần, đục 0,9 rồi về 0.

Còn lệch: Thớ mây vẽ tay nên hoa văn không trùng, cạnh mây gốc sắc và nhiều sọc hơn. Ở +100 số 83 gốc cam đỏ, nhoè và có bóng ma, nhại vàng hơn và rõ hơn; +167 và +233 gốc vàng nhiều hơn ở nửa dưới. Đầu nét số 2 xiên trong khi gốc cắt ngang; giữa các số 0 còn khe đỏ mảnh. Quầng đỏ nhại sát và gắt hơn. Khung +267 (917 chồng đôi) không thử. Lối ra chỉ dựng tới +1267; +1300 và +1333 chỉ đo, chưa dựng. Nền dùng 033 (trước khi số hiện) và 1367 (sau khi mất) nên nhà lệch vài px và phụ đề Almost/with khác gốc.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/124-count-up-orange-glow.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Tách trời khỏi nhà, chữ nằm giữa. Sans 700 cao số 232 px, giãn -0.06em, chân y 737. value = min(2000, 5000*(t-83ms)), đổi mỗi khung, tuyến tính. scale 0.42 lên 1 expo-out 300 ms từ đáy, blur 12 về 0 trong 100 ms. Chuyển sắc #FBB84A sang #FFF03A, trộn sáng với trời, quầng đỏ #D8203C 20 px. Dừng đếm 33 ms rồi vệt trắng vàng rộng 120 px nghiêng 30 độ quét 600 ms. Đơn vị trắng cao x 50 px chờm chân số 9-28 px, từ vào từ dưới 80-100 px. Ra chìm 100 px sau mái, mờ, 170 ms.

## Khi nào dùng

Diện tích, giá, số năm, số căn, trên cảnh có trời hoặc khoảng trống phía sau vật.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): cảnh nắng ban ngày không làm tối được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dấu trên của 'mét vuông' chọc vào đáy số: hạ 12 px và để trên z. Dấu chấm nghìn cần tabular-nums nếu muốn bớt rung.

## Số đo từng mốc

**124-count-up-orange-glow** · «1917 đếm lên 2000 / square feet» · video `7654585752730242334` giây 36.5 đến 38.2 · độ tin cao
- Chữ: «2000» giống Helvetica Now / Inter Display Bold (số 1 có cờ, không… 700-800, 232 (cao số), rộng 618 lúc to nhất, 593 khi yên, #FBB84A thân -> #FFF03A chân; quầng #D8203C; «square feet» cùng họ 700, 50 (cao chữ x), rộng 437, #FFFFFF
- Khoá: Chân số y 737, chân square feet y 778 (cách 41 px). Dòng nhỏ canh phải, chìa quá mép số 12 px, thụt trái 193 px; đỉnh chữ x cao hơn chân số 9 px, đỉnh f cao hơn 28 px nên đè lên đáy ba số 0.
- Chất liệu: Màu cam nhân sáng với trời: chỗ có mây thành vàng cháy, chỗ trời thành cam (kiểu linear light / color dodge với nền). Quầng đỏ sẫm bán kính khoảng 18-22 px, thêm bóng tối mềm lệch phải xuống. Vệt sáng trắng vàng nghiêng khoảng 30 độ, rộng 110-130 px. Dòng nhỏ có bóng xám nhẹ.
- Vào: don_vi: cả con số; dòng nhỏ theo từ · huong: phóng to và trồi từ sau mái nhà lên · quang_px: số khoảng 45; square khoảng 80; feet khoảng 100 · nhoe: đều, khoảng 12 px ở hai khung đầu, hết ở khung 4 · mo_tu: 0.6 · co_tu: 0.42 · xoay_tu: 0 · dai_ms: phóng 270-300; đếm 400 · so_khung_30: 8-9; đếm 12 · giat: nhanh rồi chậm dần: tỉ lệ theo khung 0.42, 0.62, 0.70, 0.79, 0.85, (0.90), 0.94, 0.95, 0.98, 1 · le_ms: số 100, square 233, feet 433 · khac: Số đổi mỗi khung: 83, 250, 417, 583, 750, 917, 1083, 1250, 1417, 1583, 1750, 1917, 2000 = tuyến tính 5000 đơn vị/giây, không chậm lại ở cuối. Số chữ…
- Giữ: Co khoảng 4% theo máy lùi trong 600 ms rồi yên.
- Ra: cach: chìm xuống sau mái nhà và mờ · huong: xuống · quang_px: khoảng 100 · dai_ms: 170 (-500 tới -333) · nhoe: dọc khoảng 20 px · thu_tu: square feet chìm trước khoảng 1 khung
- Không gian: Trước trời và cây, SAU mái nhà: số mọc lên từ nóc và lặn xuống nóc. Song song màn hình.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/124-count-up-orange-glow/`

Luật chung: `../QUY-TAC-CHU.md`.
