# brick-block-spring

Cả câu bảy từ thành tường gạch, vào một phát, nảy nhẹ.

**Họ:** Khối chữ sau đầu · **Điểm:** 4/5 · **Đã dựng nhại:** mốc 088, đo lại từng khung, anh Long duyệt 29/12/2026

## Tiếng

**A Gió sáng, bật gấp + E Đập trầm điện ảnh (Bright Whoosh + Cinematic Impact)** · kêu: gió lúc bung; đập trầm khi chạm chỗ · vì sao: cả câu nảy vào một phát. Mốc máy: `A@nhanh:1 E@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 088, đo lại 29/12/2026, bản anh Long duyệt)

Gốc: «So are / gonna you / buy one of / these», clip gốc 29,97 hình/giây, đo ở nhịp 60. Khác với mục «Công thức» ở dưới thì lấy số ở đây.

- **Font:** từ đầu câu là Nem Serif VN 900 nghiêng, cỡ 165,3, ép ngang 1,05 (Source Serif 4 Black Italic vót nhọn chân chữ S, thay font thương mại của gốc). Còn lại là Montserrat: «are» 500 cỡ 98,5 giãn -0,09; «gonna» 300 cỡ 78,9 giãn -0,14; «you, buy, these» 700 nghiêng cỡ 117,2 giãn -0,087; «one of» 400 nghiêng cỡ 70 giãn -0,083.
- **Xếp:** bước chân 58,1 / 79,8 / 72,3 px.
- **Vào:** cả bảy từ chung một lò xo tắt dần, từ 166 px bên dưới, vọt 20 px, nửa chu kỳ 7,1 khung, mỗi nhịp còn 0,35; lên 1 px thì sang phải 0,129 px. Bảng `NHUN_Y`, `NHUN_NHOE`, `NHUN_RO` trong `dong.ts` (`vaoNhun`).
- **Ra:** cắt cứng, không mờ.
- **Câu Việt đã duyệt:** «Sao anh / chưa mua / ngay một căn / nào».
- **Dấu Việt:** hàng chốt có quầng nên bộ xếp tưởng khác màu và cho dấu chui vào chữ dòng trên; kiểu này khoá `deDau: 0, deNang: 0`. Dòng ba có dấu nặng nằm ngay trên dấu của hàng chốt («Quận» trên «tăng») thì hai dấu sát nhau, khó đọc: chọn câu khác.
- **Lệch còn lại:** đường đi tối đa khoảng 0,5 px ở các từ to (trừ khung đầu quá nhoè). Chưa thử trên clip người cử động.

## Công thức (đọc mắt, chưa dựng thử)

Bốn hàng, chân cách 66/74/73 px. So Didone nghiêng 900 cỡ 155; mỗi hàng sau ghép Montserrat 800 nghiêng cỡ 117 với Montserrat 300-400 cỡ 74-87, đậm đổi bên. Đuôi y chui vào khe hàng dưới 27-30 px. Khối translateY 160→0 kiểu lò xo vọt 17 px, tới nơi sau 3 khung, yên sau khoảng 400 ms. Bóng cứng 4px 4px 3px xám đen 0.6. Vệt sáng cam 6 khung ở chỗ nối. Ra cắt phụt.

## Khi nào dùng

Câu hỏi nhanh, vào cảnh mới, cần hiện trọn câu.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Montserrat và Playfair Display có đủ dấu nên dựng được ngay; nới 0.6 lên 0.75 em, dùng khe cho dấu nặng.

## Số đo từng mốc

**088-brick-stack-mixed-weight** · «So are / gonna you / buy one of / these» · video `7677579629233769758` giây 20 đến 21.1 · độ tin cao
- Chữ: «So» chưa rõ, serif nghiêng rất béo tương phản cao kiểu Didone,… 900, cao chữ hoa 113 px (cỡ khoảng 155 px), #FFFFFF; «are» Montserrat (a hai tầng, e cắt ngang) 500-600, cao chữ x 54 px (cỡ khoảng 100 px), #FFFFFF; «gonna» Montserrat 300, cao chữ x 46 px (cỡ khoảng 87 px), #FFFFFF; «you» Montserrat Italic 800, cao chữ x 64 px (cỡ khoảng 118 px), #FFFFFF; «buy» Montserrat Italic 800, cao thân b 87 px (cỡ khoảng 117 px), #FFFFFF; «one of» Montserrat Italic 400, cao chữ x 40 px, cao f 53 px (cỡ khoảng 74 px), #FFFFFF; «these» Montserrat Italic 800, cao thân h 86 px (cỡ khoảng 117 px), #FFFFFF
- Khoá: Chân các hàng: 182 (are 169), 236-241, 315, 387 px: cách 66, 74, 73 px = 0.56-0.63 lần cỡ chữ đậm. Mỗi hàng ghép một từ đậm và một từ mảnh, đậm đổi bên: phải, trái, phải. Đuôi y của 'you' thò 30 px chui giữa buy và one; đuôi y của 'buy' thò 27 px chui trước chữ t của these; đỉnh b của buy đứng cạnh đuôi g của gonna. Mép trái 797 / 773 / 724 / 912, mép phải 1105 / 1190 / 1184 / 1205: khối chéo, dòng cuối thụt 188 px.
- Chất liệu: Bóng cứng xám đen lệch (4,4) px, nhoè khoảng 3 px, đậm khoảng 0.6. 'these' có thêm quầng trắng mờ dưới chân, lan khoảng 25 px, độ sáng khoảng 0.2
- Vào: don_vi: cả khối · huong: từ dưới lên · quang_px: khoảng 150 px ở khung còn thấy đầu tiên (mốc cắt hơi trễ: ô 0 đã đang vào, ô 0 và 33 trùng khung) · nhoe: trục dọc khoảng 130 px khung đầu (bóng ma nhiều nấc), 25, 0 · mo_tu: 0.3, 0.7, 1 · co_tu: 1.0 · xoay_tu: 0 · dai_ms: 100 tới nơi, khoảng 400 để yên · so_khung_30: 3 tới nơi, 12 để yên · giat: lò xo nảy nhẹ: còn 150, 63, 22, 2, -6, -17 (vọt lên quá 17 px ở +200), -13, -7, +2, +4, 0 px · le_ms: 0, bảy từ vào cùng lúc · khac: Vệt rò sáng cam vàng phủ khung tan trong khoảng 200 ms
- Giữ: Đứng yên theo khung khoảng 0.7 s; máy và người chuyển động phía sau
- Ra: cach: cắt phụt · quang_px: 0 · dai_ms: 33 · thu_tu: cả khối mất ở +900, một khung trống rồi 'Or am I gonna have' vào từng từ, mỗi từ một hướng
- Không gian: Phẳng trước ngực, tâm gốc khoảng (482,1090)

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/088-brick-stack-mixed-weight/`

Luật chung: `../QUY-TAC-CHU.md`.
