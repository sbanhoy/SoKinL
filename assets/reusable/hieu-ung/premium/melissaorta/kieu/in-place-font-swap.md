# in-place-font-swap

Một cụm lặp lại ba lần tại cùng chỗ, mỗi lần đổi font, trượt ngang.

**Họ:** Khoá hai, ba dòng · **Điểm:** 3/5 · **Đã dựng nhại:** rồi, đo từng khung 01/01/2027, anh Long duyệt 01/01

## Tiếng

**O Tích đếm (UI Tick)** · kêu: đúng khung đổi font · vì sao: đổi font tại chỗ. Mốc máy: `O@dot2:1 O@chop+1:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo đã dựng (mã: `doi-font.tsx`, đường chuyển động: `doi-font.json`)

- Font: cụm một Inter 842 cỡ 176; cụm hai Inter 655 cỡ 137; cụm ba Castoro nghiêng cỡ 143. Chân cụm hai cao hơn 4 px, cụm ba cao hơn 24,5 px. Câu có cụm thứ tư thì quay lại font cụm một.
- Chuyển động: mỗi cụm 28,5 khung: 5 khung trượt từ trái vào (116 px, nhoè ngang, rõ dần), đứng đưa nhẹ quanh 20 px, 5 khung trượt ra phải, 2 khung trống. Cụm cuối không trượt ra.
- Khớp lời nói: `truoc.mjs` chỉ co giãn lúc chữ đứng yên; vào và ra luôn đúng tốc độ gốc.
- Bản chữ Anh lệch gốc thường khoảng 0,5 px, nhiều nhất 1,4 px. Câu Việt đã duyệt: «Nhà / rồi đến nhà / rồi đến nhà». Chữ nằm sau đầu thì tránh chữ có đuôi (p, g, y) ở chỗ tóc che.

## Công thức cũ (đọc mắt, chỉ để tham khảo)

Heavy cỡ 174, Bold cỡ 137 giãn -0.07 em, serif nghiêng cỡ khoảng 158; chân gần cùng đường (y 562, 560, 538). Vào translateX -80→0 trong 6 khung, nhoè ngang 25 px; ra 0→80 trong 5 khung; trống 2-3 khung giữa hai cụm; mỗi cụm khoảng 0.85 s. Bám khung xe, sau đầu người. Cụm cuối kết bằng cắt cảnh.

## Khi nào dùng

Lời lặp hoặc liệt kê, muốn cảm giác nối tiếp.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Một dòng nên an toàn; giãn chữ -0.04 em.

## Số đo từng mốc

**062-repeat-phrase-font-swap** · «House / after house / after house» · video `7696867497915682079` giây 9.2 đến 12.4 · độ tin cao
- Chữ: «House» chưa rõ, giống Helvetica/Neue Haas Heavy (o bầu dục, u có… 800, cao chữ hoa 125 px (cỡ chữ khoảng 174 px), #FBFBFA; «after house (lần 1)» như House 700, cao chữ x 73 px, cao thân h 98 px (cỡ chữ khoảng 137 px),…, #FBFBFA; «after house (lần 2)» serif nghiêng của cô, giống Times/Noto Serif Display Italic… 400, cao thân h khoảng 107 px, cao chữ x khoảng 75 px (cỡ chữ…, #FBFBF5
- Khoá: KHÔNG phải ba dòng xếp chồng: ba cụm thay nhau tại cùng một chỗ. Chân chữ gốc y khoảng 562, 560, 538; mép trái x khoảng 123, 52, 85
- Chất liệu: Trắng đặc, bóng đổ rất nhẹ lệch xuống khoảng 3-4 px, nhoè khoảng 6 px, đậm khoảng 0.3 (thấy trên nền cửa sổ trắng). Không viền
- Vào: don_vi: cả cụm · huong: từ trái sang phải · quang_px: khoảng 80 px (đã trừ phần máy lia khoảng 6 px mỗi khung) · nhoe: trục ngang, khoảng 25 px ở khung đầu, hết ở khung 4 · mo_tu: 0.25, 0.5, 0.75, 0.95, 1 · co_tu: 1.0 · xoay_tu: 0 · dai_ms: khoảng 200-230 · so_khung_30: 6-7 · giat: nhanh rồi chậm dần; mép trái H ở ô 17, 27, 45, 56, 63, 68, 70, 72 (nhân 1.71 ra px) · le_ms: không lệch trong cụm
- Giữ: Bám theo khung trong xe (tay nắm trần, cửa sổ), trôi vài px mỗi khung cùng máy; mỗi cụm sống khoảng 0.85 s
- Ra: cach: trượt tiếp sang phải và mờ dần · huong: sang phải · quang_px: khoảng 75-80 px · dai_ms: khoảng 167 · nhoe: trục ngang, khoảng 25 px khung cuối · thu_tu: House: +967 còn đủ, +1000 mờ 0.9, +1033 0.75, +1067 0.5, +1100 0.2, +1133 hết; nghỉ 2-3 khung rồi cụm sau vào. Cụm serif cuối không trượt, bị cắt cảnh
- Không gian: Lớp giữa: trước trần xe, sau đầu người. Đỉnh tóc che chân 'ter ho' 10-45 px, tăng dần khi máy hạ xuống

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/062-repeat-phrase-font-swap/`

Luật chung: `../QUY-TAC-CHU.md`.
