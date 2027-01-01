# two-line-roll-up

Luôn chỉ còn hai dòng: dòng mới vào dưới, cả khối cuộn lên, dòng cũ mờ đi.

**Họ:** Khoá hai, ba dòng · **Điểm:** 4/5 · **Đã dựng nhại:** mốc 103 khớp 88/100

- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).

## Tiếng

**B Gió sáng êm (Soft Whoosh)** · kêu: sớm hơn chữ khoảng 0,2 giây, đuôi trôi theo cú cuộn · vì sao: cuộn êm, gốc có tiếng thật. Mốc máy: `B@mo-6:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 103)

Ba dòng canh giữa. Dòng 1 Inter Tight 500 cỡ 80 giãn -0,02em trắng (130-591). Dòng 2 Times Italic 400 cỡ 157 giãn -0,074em #FBEA18, chân +76, trên dòng 1 (138-591). Dòng 3 Inter Tight Italic 680 cỡ 82 giãn -0,05em trắng, chân +47, trên cùng (107-612). Mỗi đơn vị (từ với chữ trắng, KÝ TỰ với chữ vàng): translateY 50px * 0,85^k, không nhoè, opacity 0,12;0,3;0,43;0,52;0,6;0,65;0,7;0,75;0,8;0,84;0,88;0,92;0,96;1. Khung vào: Homes 0, priced 3, On hope 10-16 (1 khung mỗi ký tự kể cả dấu cách), Instead 23, of 26, data 29. Từ khung 25 cả chồng cuộn lên 0,1,2,4,6,11,16,22,30,36,40,44,46,48,51,52,54,55,56,57,58,59,60 px; dòng 1 mờ từ khung 31: 1;0,85;0,65;0,5;0,35;0,22;0,13;0,06;0. Kết từ khung 54: scale 1;1,006;1,011;1,022;1,035;1,05;1,075;1,10 quanh tâm khối rồi thay cụm chữ mới. Bóng 2px 3px 5px đen 0,38.

Còn lệch: Máy quay lia, không có khung sạch: nền là khung gốc cùng thời điểm đã xoá chữ bằng lấp màu, nên quanh chữ nền bị mờ; chỉ thử chữ. Chữ gốc có nhoè nhẹ do nén, bản nhại sắc hơn.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/103-two-line-lock-roll-up.png`

## Chuyển động đo lại 29/12/2026 (30 hình/giây, từng khung; thắng số ở trên khi khác nhau)

- **Mọi từ, mọi ký tự vào chung một đường:** từ dưới lên 52, 42, 35, 30, 25, 21 px, về chỗ ở khung 21; độ rõ 0,16; 0,36; 0,46; 0,55; 0,62, rõ hẳn ở khung 20. Không nhoè. Bảng `CUON_Y`, `CUON_RO` trong `ma/dong.ts`.
- **Dòng ba vào thì cả chồng cuộn lên 59,7 px** (1,17 lần bước dòng) trong 30 khung, nhanh nhất ở khung 9 và 10. Dòng một mờ từ khung 7 tới khung 16 kể từ lúc dòng ba vào.
- **Ra:** phồng quanh tâm khối 1 tới 1,102 trong 10 khung, tăng dần, rồi cắt.
- **Cụm hai «Listings / Uploaded»** (`track-in-swell-pair`): hiện ngay; chữ giữa từ bằng 0,8 cỡ, chữ ngoài rìa chỉ 0,56 và hở, lớn dần khép lại trong 11 khung (dòng trắng 17 khung). Dòng vàng dừng ở 0,88 tới khung 14 rồi phồng tiếp. Ra: bị đẩy lên 51 px và mờ còn 0,3 thì cắt, khung 9.
- **Cụm ba «Not launched»** (`roll-up-coda`): vào khi cụm hai đang bị đẩy (khung thứ 3 lúc ra), từ sau trễ 3 khung, hết thì cắt.
- Bám lại bằng cùng một thước trên đúng chữ gốc: lệch dọc trung bình 0,2 tới 0,5 px (chữ «h» 1,1 px vì lúc mới hiện quá mờ), cỡ dưới 0,01, độ rõ dưới 0,03.
- Mẫu so với gốc: mục "17" trong `so-60.xem.tsx`; "17e" là đúng chữ gốc để đo.

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Sans 500 cỡ 80 trắng, serif nghiêng cỡ 145 vàng #F8FB20, sans 800 nghiêng cỡ 81 trắng; chân cách 75 và 47 px. Mỗi đơn vị opacity 0→1 trong 10 khung kèm nổi 40 px; trắng theo từ trễ 3 khung, vàng theo ký tự trễ 1 khung. Khối cuộn lên 66 px, dòng 1 mờ trong 8 khung. Kết phóng 1→1.10 trong 6 khung rồi thay cụm.

## Khi nào dùng

Câu ba vế dài 1.5-2 s, cần một cụm màu nổi bật.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Khác màu nên chịu được đè dấu; nới 0.32 lên 0.50 em ở dòng cuối. Tách ký tự theo chữ đã ghép dấu.

## Số đo từng mốc

**103-two-line-lock-roll-up** · «Homes priced / On hope / Instead of data» · video `7610423948815256862` giây 8.7 đến 11 · độ tin cao
- Chữ: «Homes priced» chưa rõ, giống Helvetica/Neue Haas hoặc Inter Medium 500, cao chữ hoa 58 px (cỡ khoảng 80 px), rộng 465 px, #FFFFFF; «On hope» serif nghiêng của cô, giống Times/Noto Serif Display Italic… 400-500, cao chữ O 103 px (cỡ khoảng 145 px), rộng 454 px, #F8FB20; «Instead of data» chưa rõ, giống Helvetica/Inter đậm nghiêng (a hai tầng) 800 nghiêng, cao chữ hoa 58 px (cỡ khoảng 81 px), rộng 505 px, #FFFFFF
- Khoá: Khoảng chân Homes tới On hope 73-78 px (0.52 lần cỡ vàng), đỉnh O và h vàng đè lên chân dòng trắng 25 px. On hope tới Instead 47 px (0.32 lần), đỉnh chữ I trắng đè lên chân vàng 10 px; đuôi p vàng xuyên xuống sau chữ 'd' của data 33 px. Mép trái 110 / 118 / 90, mép phải 575 / 572 / 595: gần bằng nhau, dòng cuối thò mỗi bên khoảng 25 px.
- Chất liệu: Bóng mềm tối quanh chữ, lệch xuống phải khoảng 3-4 px, nhoè khoảng 10 px, đậm khoảng 0.35 (rõ quanh chữ vàng trên nền đá trắng). Không viền
- Vào: don_vi: trắng theo từ, vàng theo ký tự · huong: nổi nhẹ từ dưới lên kèm hiện dần · quang_px: khoảng 20-50 px · nhoe: hầu như không (chỉ khung đầu dính nhoè máy lia) · mo_tu: từ 0.1 đến 1 trong khoảng 300-350 ms · co_tu: 1.0 · xoay_tu: 0 · dai_ms: khoảng 330 mỗi đơn vị · so_khung_30: 10 · giat: chậm dần mềm; 'Homes' còn 57, 47, 40, 36, 24, 22, 18, 10, 4, 0 px · le_ms: Homes +33, priced +133; O +367, n +400, h +467, o +500, p +533, e +567 (33 ms mỗi ký tự); Instead +800, of +900, data +1000
- Giữ: Cả chồng cuộn dần lên: chân 'On hope' ở 258 (9.52 s), 213 (9.90 s), 192 px (10.28 s); không bám cảnh dù máy lia ngang
- Ra: cach: dòng cũ mờ tại chỗ khi dòng mới vào; hai dòng cuối phóng to nhanh rồi cắt phụt · huong: phóng vào · quang_px: rộng 505 tăng lên khoảng 555 px (thêm 10%) · dai_ms: dòng 1 mờ khoảng 270; cú phóng khoảng 200 · thu_tu: Homes priced mờ từ +1067 đến khoảng +1330; hai dòng còn lại phóng 1.00, 1.02, 1.05, 1.10 từ -400 đến -233, mất ở -200, cụm 'Listings / Uploaded' vào…
- Không gian: Phẳng, trước người, ngang hông; vòi nước lia qua SAU chữ

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/103-two-line-lock-roll-up/`

Luật chung: `../QUY-TAC-CHU.md`.
