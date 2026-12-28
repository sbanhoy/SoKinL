# weight-contrast-stack

Từ mảnh 200-300 đi cạnh từ đậm 700, từ chốt to nhất, chuyển sắc xám sang trắng cố định, chớp tắt ba nhịp.

**Lưu ý:** Mốc 079 KHÔNG phải difference (bản nhại đã bác). Mốc 060 chưa thử: kiểm bằng bảng ở mục 4 của luật chung.

**Họ:** Khoá hai, ba dòng · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 079 khớp 87/100

## Tiếng

**A Gió sáng, bật gấp + G Tia điện nhỏ (Bright Whoosh + Electric Zap)** · kêu: gió lúc trồi; tia điện theo nhịp chớp · vì sao: từ cuối chớp. Mốc máy: `A@nhanh:1 G@chop3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 079)

Font Lexend. Dòng 1: 'fewer' 250 cỡ 102 giãn -0,056em + 'trips' 680 cỡ 117 giãn -0,027em, khe 3 px, chân lệch 2 px. Dòng 2: 'across' 250 cỡ 109 giãn -0,028em, thụt phải 109 px, chân +72. Dòng 3: 'Town' 800 cỡ 176 giãn -0,019em, chân +99, nằm DƯỚI các dòng khác, tô linear-gradient trái sang phải #C8CFC8 0%, #DCDEDA 35%, #FFF 100%. Cả khối sau mặt nạ người. Bóng 0 2px 5px đen 0,3. VÀO từng từ: translateY 195px * 0,80^k (k khung 30/giây; bảng đo 195,167,139,111,88,70,57,46,37,29,23,18,14,11,9,7,5,4,3,2,1,0), khung bắt đầu trượt: fewer 0, trips 2, across 2,5, Town 7; khung bắt đầu hiện: 2, 3, 5, 7. Nhoè dọc stdDev = 0,34 * vận tốc px/khung. Opacity 0,36;0,6;0,72;0,77;0,8;0,84;0,9;0,94;0,97;1. Town tắt hẳn 1 khung ở khung thứ 10, 12, 14 sau khi vào. GIỮ: gần như đứng yên. RA (lật ngược lối vào): translateY âm 0,1,2,3,5,8,12,16,21,28,36,45,57,71,89,108,131,160,205,270 px mỗi khung (khoảng x1,25), lệch khung Town -1, trips 0, across +0,4, fewer +2; opacity giữ khoảng 0,95 tới khung 9 rồi 0,87;0,81;0,74;0,57;0,35;0; nhoè như lúc vào.

Còn lệch: Font gốc chưa rõ tên: Lexend có thanh ngang chữ T và t rộng hơn, chữ o hẹp hơn chút. Khung ra cuối: trips cao hơn gốc khoảng 7 px. Khung đầu lúc vào hơi nhạt hơn gốc. Bản nhại dùng nền sạch 24,10 s và 25,63 s, đầu người vẽ clip-path tay từ khung gốc.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/079-thin-bold-contrast-stack.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

060: Poppins 200 cỡ 116 trên 700 cỡ 105, chân cách 84 px (0.80). 079: 300 cỡ 105 liền 800 cỡ 128, rồi 300 cỡ 110 thụt trái 109 px, rồi 900 cỡ 174; chân cách 74 và 98 px. Thanh ngang T chui vào chỗ thụt. Từng từ translateY 145-170→0, 8-15 khung ease mũ, trễ 1-2 khung. Từ chốt màu trắng, mix-blend-mode difference, opacity 0 đúng 1 khung ba lần cách nhau 1 khung (bắt đầu 5-10 khung sau khi nó vào). Ra: cắt phụt, hoặc bay lên 270 px trong 14 khung tăng tốc.

## Khi nào dùng

Câu có một từ chốt cần nhấn giọng; nền tối hoặc có người che.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dùng chỗ thụt trái làm chỗ chứa dấu mũ/hỏi của từ to. Nới còn 0.75-0.95 em. Từ chốt chọn từ ít dấu vì chớp nhanh.

## Số đo từng mốc

**079-thin-bold-contrast-stack** · «fewer trips / across / Town» · video `7709501220599205150` giây 24 đến 26.1 · độ tin cao
- Chữ: «fewer» cùng họ với 078: chưa rõ, giống Sofia Pro/League Spartan (e… 300, cao chữ x 58 px (cỡ khoảng 105 px), #FAFAF5; «trips» cùng họ 800, cao chữ x 71 px (cỡ khoảng 128 px), #FFFFFF; «across» cùng họ 300, cao chữ x 61 px (cỡ khoảng 110 px), #FAFAF5; «Town» cùng họ 900, cao chữ hoa 125 px, cao chữ x 96 px (cỡ khoảng 174 px), #FFFFFF bên phải, xám #C9CCCA ở góc trái trên
- Khoá: Khoảng chân 74 px (0.43 lần cỡ Town) và 98 px (0.56 lần). 'trips' dính ngay sau 'fewer', khe từ gần bằng 0 (khoảng 4 px). Bụng p của trips thò xuống 24 px, đè 11 px lên 'ss' của across. 'across' thụt phải 109 px so với mép trái, nên thanh ngang chữ T của Town chui vào chỗ trống đó, đỉnh T cao hơn chân across 27 px. Đỉnh 'own' chạm chân across. Mép trái 759 / 866 / 757, mép phải 1246 / 1176 / 1211 trong ô net.
- Chất liệu: 'Town' ngả xám ở chỗ nền sáng, trắng ở chỗ nền tối: khớp với hoà trộn Difference như mốc 060. Bóng rất nhẹ quanh chữ mảnh. Không viền
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: khoảng 165-170 px · nhoe: trục dọc 45 px khung đầu, 30, 18, 8, 0; vệt đậm nhất ở chữ T · mo_tu: 0.2 tới 1 trong khoảng 7 khung · co_tu: 1.0 · xoay_tu: 0 · dai_ms: khoảng 500 · so_khung_30: 14-16 · giat: nhanh rồi chậm dần dài; Town còn 170, 136, 105, 80, 69, 56, 47, 33, 29, 16, 4, 0 px · le_ms: fewer +167, trips +200, across +267, Town +333: 33-67 ms · khac: Town chớp tắt đúng 1 khung ở +667, +733, +800 (10 khung sau khi bắt đầu vào), hai khung bật ở giữa
- Giữ: Gần như đứng yên; trôi lên khoảng 20 px mỗi giây (net1 đến net2 lên 7 px trong 0.34 s)
- Ra: cach: bay lên kèm nhoè và mờ · huong: lên · quang_px: khoảng 270 px · dai_ms: khoảng 430-470 · nhoe: trục dọc tăng 0 lên khoảng 70 px · thu_tu: trips đi trước, fewer, across, rồi Town đuổi theo nên các dòng ép vào nhau; trips lệch 2, 4, 8, 18, 32, 38, 46, 56, 70, 86, 102, 128, 164, 206, 270…
- Không gian: Sau người, trước rặng cây; đỉnh đầu che chân chữ w khoảng 60 px. Mặt phẳng song song màn hình

**060-thin-over-bold-pair** · «to sell you / my new listing» · video `7698364012689427743` giây 6.1 đến 7.5 · độ tin cao
- Chữ: «to sell you» Poppins (o tròn, y đuôi thẳng, t cắt ngang, l trơn) 200, cao chữ l 86 px, cao chữ x khoảng 64 px (cỡ chữ suy ra…, #FFFDF8; «my new listing» Poppins 600-700, cao chữ x 58 px (cỡ chữ suy ra khoảng 105 px), my new #FFFDF8; listing hoà trộn Difference nên ra #DCDCDE…
- Khoá: Đường chân dòng 1 đến dòng 2 = 84 px = 0.80 lần cỡ dòng đậm. Đuôi y của 'you' thò xuống khoảng 30 px, đâm qua chấm chữ i đầu của 'listing'; chỗ giao thành vạch đen. Trong khung gốc dòng 1 ở x 362-824 (rộng 462), dòng 2 ở x 259-891 (rộng 632): dòng 2 thò trái 103 px, phải 67 px, tâm lệch nhau khoảng 18 px.
- Chất liệu: Bóng đổ mềm lệch xuống phải khoảng 3-4 px, nhoè khoảng 6 px, đậm khoảng 0.4 (ước). 'listing' (và 'gonna' ở cụm trước) dùng Difference: trên da nâu ra xanh lơ, trên chữ trắng ra đen. Không viền, không quầng, không dày 3D.
- Vào: don_vi: từ · huong: từ dưới lên · quang_px: khoảng 145 px ở khung đầu còn thấy · nhoe: nhoè chuyển động trục dọc, vệt khoảng 40-50 px ở khung đầu, 20 px khung hai, hết ở khung 5 · mo_tu: khoảng 0.3 rồi 0.5, 0.8, 1 trong 4 khung · co_tu: 1.0 (không phóng) · xoay_tu: 0 · dai_ms: khoảng 230-270 · so_khung_30: 7-8 · giat: nhanh rồi chậm dần, không nảy; 'to' còn cách đích 145, 93, 59, 31, 21, 10, 5, 0 px (mỗi khung còn khoảng 0.6 lần) · le_ms: to +300, sell/you +300 đến +333, my +467, new +533, listing +567: dòng 1 lệch 0-33 ms, dòng 2 33-67 ms, nghỉ giữa dòng 130 ms · khac: Sau khi 'listing' tới nơi thì chớp tắt…
- Giữ: Đứng yên theo khung hình, không zoom; người và tay chuyển động phía sau chữ
- Ra: cach: cắt phụt, không trượt · quang_px: 0 · dai_ms: khoảng 33-67 · thu_tu: khung +1033 cả khối xám đi chút; +1067 'to sell you' và 'my' mất trước, còn 'new listing'; +1100 mất hết, cụm sau vào ngay cùng khung
- Không gian: Phẳng, trước người, ở ngực y gốc 1410-1610

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/079-thin-bold-contrast-stack/`, `work/2026-12-24-chu-melissaorta/day/060-thin-over-bold-pair/`

Luật chung: `../QUY-TAC-CHU.md`.
