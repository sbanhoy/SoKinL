# cutout-dim-ground-type

Cả cảnh tối đi 50%, chữ là lỗ khoét để cỏ gốc sáng lên, đường mòn cắt ngang phía trên chữ.

**Họ:** Dán vào kiến trúc · **Điểm:** 5/5 · **Đã dựng nhại:** chưa, số đo đọc bằng mắt

## Tiếng

**K Hút ngược + E Đập trầm điện ảnh (Reverse Cymbal + Cinematic Impact)** · kêu: dồn khi cảnh tối đi; đập trầm rất nhẹ khi chữ sáng · vì sao: chữ khoét sáng trên đất. Mốc máy: `K@bd+4:1 E@bd+5:1:-6`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Lớp trên phủ rgba(0,0,0,.5), khoét hình chữ và hình con đường; trong chữ giữ 0,88 độ sáng gốc; viền tối 0 0 6 px đen 0,5. Sans 600 cao 205 px và 290 px, bước dòng 315 px, lệch phải 99 px, rotate -8 độ, skew khoảng 3 độ, track đất. Nền tối trong 6 khung; mỗi dòng opacity 0->1 và blur 28->0 trong 7 khung, trễ 3 khung. Đốm sáng chạy dọc đường khoảng 20 khung. Ra dòng trên trước, trễ 4 khung, rồi nền sáng lại 6 khung.

## Khi nào dùng

Cảnh bay có mặt nền rộng: cỏ, nước, sân, ruộng.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): không bám được máy quay; mặt phẳng quá nhỏ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nét 700, nền tối 60% để dấu nhỏ còn đọc được.

## Số đo từng mốc

**115-grass-texture-ground-type** · «Walking / Trail» · video `7649000525660310815` giây 35.1 đến 37.6 · độ tin cao
- Chữ: «Walking» chưa rõ: sans, l có đuôi cong phải, a hai tầng, g một tầng,… 600, cao chữ hoa khoảng 205 px, dài 874 px (35,98 s), trong suốt: thấy cỏ gốc #A7B53F tới #B59A5C; «Trail» cùng font 600, cao chữ hoa khoảng 290 px, dài 650 px, như trên
- Khoá: Chân Walking tới chân Trail khoảng 315 px ở cột trái = 1,1 lần cao chữ hoa Trail. T bắt đầu lệch phải 99 px so với W, kết thúc lùi trái 125 px so với g. Đuôi g thò xuống khoảng 45 px, chấm i và đỉnh l của Trail thọc lên khe chân 'in'. Không chỗ nào đè nhau.
- Chất liệu: Chữ KHÔNG có màu riêng: phủ đen khoảng 50% lên cả cảnh rồi khoét lỗ hình chữ, nên bên trong là vân cỏ thật, cây con, bụi. Mép chữ có viền tối mờ khoảng 5-8 px (bóng ngoài) cho nổi khối. Con đường mòn cũng được khoét sáng và chạy một đốm trắng dọc đường.
- Vào: don_vi: dòng · huong: tại chỗ · quang_px: 0 (chỉ trôi theo đất) · nhoe: mọi hướng khoảng 25-30 px ở khung đầu, 10 px ở khung thứ 4, 0 ở khung thứ 7 · mo_tu: 0 · co_tu: 1 · xoay_tu: 0 · dai_ms: mỗi dòng khoảng 230 · so_khung_30: 7 · giat: chậm dần về cuối · le_ms: 100: Walking +367, Trail +467 · khac: nền tối dần từ +267 tới +467 (6 khung), trước chữ 3 khung
- Giữ: Dính mặt đất: dài Walking 722 -> 740 px lưới (+2,5% trong 0,84 s, khoảng 3%/giây), trôi trái khoảng 50 px và lên khoảng 10 px gốc.
- Ra: cach: mờ từng dòng rồi nền sáng lại · quang_px: 0 · dai_ms: mỗi dòng khoảng 200 · nhoe: rất nhẹ · thu_tu: Walking -767 tới -567; Trail -633 tới -467; nền sáng lại -600 tới -400; cú xoáy nhoè bắt đầu -367
- Không gian: Nằm nghiêng theo sườn đất: chân chữ dốc lên phải 8 độ, nét dọc ngả trái khoảng 3 độ (skew nhẹ, không nằm bẹp hẳn). Con đường và bụi cây ở TRÊN chữ, cắt qua W và T.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/115-grass-texture-ground-type/`

Luật chung: `../QUY-TAC-CHU.md`.
