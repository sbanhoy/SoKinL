# weight-contrast-stack

Từ mảnh đi cạnh từ đậm, dòng cuối to nhất, mặt xám nhạt giữa chữ rồi trắng dần, chớp tắt ba nhịp.

**Lưu ý:** Mốc 079 KHÔNG phải difference (bản nhại đã bác). Mốc 060 chưa thử: kiểm bằng bảng ở mục 4 của luật chung.

**Họ:** Khoá hai, ba dòng · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo từng khung (gốc 079)

## Tiếng

**A Gió sáng, bật gấp + G Tia điện nhỏ (Bright Whoosh + Electric Zap)** · kêu: gió lúc trồi; tia điện theo nhịp chớp · vì sao: từ cuối chớp. Mốc máy: `A@nhanh:1 G@chop3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đo từng khung 30/12/2026, gốc 079; anh Long duyệt 30/12)

Hai dòng trên nhỏ, dòng cuối to và đậm nhất. ĐỨNG THEO MÀN HÌNH, cả khối sau người. Số theo khung 30 hình/giây, px theo khung 1080 ngang.

- **Chữ:** font Khối Tròn (`KhoiTronVN`, thân Lexend, vẽ lại f r w e t theo gốc). Từ mảnh nét 255 cỡ 102 ở dòng đầu, 110 ở dòng giữa; từ khoá nét 620 cỡ 129; dòng cuối nét 830 cỡ 177,5. Bước dòng 71 rồi 99,6 px, dòng giữa thụt phải 109 px, dòng cuối nằm DƯỚI các dòng khác.
- **Màu:** trắng; mặt dòng cuối là dải tròn dẹt xám nhạt ở giữa, trắng dần ra ngoài, gắn theo chữ. Bóng nhẹ, nét mảnh bóng nhạt hơn.
- **Vào:** một phát, không chờ lời. Từng từ trồi từ dưới lên ở khung 0; 1; 2,5; 5,5, mỗi giọng chữ một đường riêng, về chỗ cùng lúc. Câu nhiều từ thì dồn nhịp để từ cuối vẫn vào ở 5,5.
- **Nháy:** cả dòng cuối tắt cùng lúc ba lần, ở 9,5; 11,5; 13,5 khung sau khi từ cuối ló.
- **Ra:** bay lên chậm rồi vút, nhoè dọc, tan hết sau 20,5 khung.
- **Mã:** `tuong-phan.ts`.

## Công thức gốc (đọc mắt)

Chỉ còn dùng cho biến thể 060, chưa dựng thử: 060: Poppins 200 cỡ 116 trên 700 cỡ 105, chân cách 84 px (0.80). Từ chốt màu trắng, mix-blend-mode difference, opacity 0 đúng 1 khung ba lần cách nhau 1 khung (bắt đầu 5-10 khung sau khi nó vào). Ra: cắt phụt.

## Khi nào dùng

Câu có một từ chốt cần nhấn giọng; nền tối hoặc có người che.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Dòng cuối nên là một, hai từ ngắn; dài quá thì cả khối phải co nhỏ. Đuôi p, y và dấu nặng của dòng trên tự né nguyên âm dòng dưới (`neDuoi`), kẻo «ra» đọc thành «rà».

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
