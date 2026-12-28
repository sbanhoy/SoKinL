# knockout-bar-behind-head

Thanh trắng ngang tầm mắt, chữ khoét thủng nhìn xuyên ra nền, đầu người chen giữa hai từ.

**Họ:** Phụ kiện và thẻ · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 041 khớp 91/100

## Tiếng

**D Quất máy (Whip Whoosh)** · kêu: thanh trắng bung từ giữa · vì sao: bung ngang. Mốc máy: `D@bd+2:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 041)

Thanh 820x111 px góc vuông tại x140 y476 (khung 1080x1920), nằm SAU người, trước nền. Nền thanh = trắng nhân hai gradient: (a) góc trên trái linear từ rgb176 tại góc tới trắng sau 78 px theo hướng (0.37, 0.93), chặng 0:176, .25:204, .55:232, 1:255; (b) góc trên phải linear theo hướng (0.568, -0.823), rộng 58 px, tâm tại (681, 4) trong thanh, smoothstep trắng sang #606060. Chữ KHOÉT THỦNG (destination-out hoặc mask) Inter 640, 97,6 px, ls -0,2 px: PRICED bắt đầu cách mép trái 23,5 px (mép chữ P 29 px), OUT cách mép trái 595 px, chân chữ cách đỉnh thanh 92 px. Vào từ T0: thanh rộng đủ ngay, cao theo khung 30 fps = 3, 14, rồi 111 - 68*0,6^(k-2), nở đều từ đường giữa. Chữ cắt trong thanh, translateY = 62*(1-p)^2, p = (t-T0)/400 ms; OUT trễ 97 ms. Không nhoè, không mờ. Ra: opacity = 1 - (t/267 ms)^1,4 cho cả thanh.

Còn lệch: Mép tóc là mặt nạ tự dò, cứng hơn bản gốc. Nền dưới thanh dùng khung sạch 333 ms (vào) và 2333 ms (ra) nên màu trong lỗ chữ lệch nhẹ khi máy trôi (vệt lá xanh trong chữ O). Người lấy từ chính khung gốc nên không phải phần được chứng minh. Mép xám góc phải bản gốc có trôi nhẹ hay không thì chưa đo.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/041-solid-bar-behind-head.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Thanh 821x111 px góc vuông, trắng, góc trên phải chuyển chéo sang #5A5A5A. Chữ hoa cao 70 px là lỗ khoét. Khe giữa hai từ khoảng 265 px, bằng bề rộng đầu. Vào: rộng đủ ngay, cao 3 lên 111 px trong 10 khung (3, 13, 44, 72, 87, 97, 102, 107, 109, 111). Chữ trồi 17-39 px trong lỗ, từ hai trễ 3 khung. Lớp sau người. Ra: mờ 6 khung.

## Khi nào dùng

Kết luận hai từ, người quay cận, nền sau tối hoặc nhoè.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nâng thanh lên 135-140 px để chứa dấu chữ hoa. Lề dưới ít nhất 26 px cho dấu nặng.

## Số đo từng mốc

**041-solid-bar-behind-head** · «PRICED OUT» · video `7689535909376625951` giây 6 đến 8.7 · độ tin cao
- Chữ: «PRICED OUT» grotesk kiểu Helvetica (R chân thẳng, C miệng ngang), chưa… 600-700, cao chữ hoa 70 px; từ mép P tới mép T 770 px; khe giữa hai…, không có màu: chữ KHOÉT THỦNG, nhìn thấy nền bếp mờ phía sau
- Khoá: Thanh 821 x 111 px; chữ cách mép trái 29 px, mép phải 22 px, trên 23, dưới 18. Hai từ bị kéo xa để lộ hai bên mặt.
- Chất liệu: Thanh trắng #FFFFFF đặc, góc vuông, góc trên phải chuyển chéo sang xám tối #5A5A5A trong khoảng 130 px cuối (dải mờ chéo chừng 45 độ), góc trên trái hơi xám rất nhẹ. Không bóng, không viền.
- Vào: don_vi: thanh, rồi từng từ · huong: thanh nở dọc từ đường giữa; chữ trồi lên trong lỗ khoét · quang_px: chữ PRICED khoảng 17 sau khi thanh mở; OUT khoảng 39 · mo_tu: 1 · co_tu: cao thanh 3 px · xoay_tu: · dai_ms: thanh 330; chữ 430 (OUT chậm hơn PRICED khoảng 100-130) · so_khung_30: 10 · giat: Cao thanh (px) mỗi khung từ +367: 3, 13, 44, 72, 87, 97, 102, 107, 109, 111. OUT còn cách đích: 39, 35, 32, 24, 21, 15, 12, 8, 6, 3, 0 · le_ms: OUT trễ PRICED khoảng 100 · khac: Rộng thanh đủ ngay từ khung đầu (một vạch mảnh dài 821 px).
- Giữ: Đứng yên theo khung 1.4 s; nền sau lỗ khoét vẫn động nên màu chữ tự đổi.
- Ra: cach: mờ tắt · quang_px: · dai_ms: khoảng 200 (6 khung, gần tuyến tính) · thu_tu: cả thanh
- Không gian: SAU người, ngang tầm mắt; đầu và tóc che khoảng 220-270 px giữa thanh; che chữ D gần hết.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/041-solid-bar-behind-head/`

Luật chung: `../QUY-TAC-CHU.md`.
