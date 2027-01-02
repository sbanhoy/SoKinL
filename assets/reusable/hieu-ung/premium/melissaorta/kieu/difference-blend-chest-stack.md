# difference-blend-chest-stack

Chữ trắng trước ngực hoà trộn Difference: trắng trên áo đen, xanh lam trên da.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, v3 đo lại 02/01/2027, anh Long duyệt 02/01/2027

- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).

## Tiếng

**A Gió sáng, bật gấp (Bright Whoosh)** · kêu: khối trước ngực vào · vì sao: khoá khối đảo màu. Mốc máy: `A@nhanh:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, bản đầu)

2-3 dòng nét 700-900, cao hoa 60-106 px, đường chân 0.85-1.1 lần cao hoa, xếp bậc thang lệch tới 160 px. Dòng Difference 100% ra #3F7E98 đến #5D95A8 trên da. Bản nhẹ: 65% trắng thường cộng 35% Difference, ra #C6D9E3. Vào: trượt từ trái 200-320 px, nhoè ngang 40-60 px về 0, 10-12 khung. Ra: mờ 2 khung hoặc cắt 1 khung, cụm sau chồng vào.

## Đo lại 02/01/2027 (thắng mọi số ở dưới)

- **Nhịp:** gốc 59,94 hình/giây; bảng trong mã là theo khung 60 và đọc ở `2k`. Bản 29/12 đọc theo nhịp 30 nên chữ chạy chậm gấp đôi. Dòng hai, ba vào sau dòng một 13 khung 60 (`nhip` 6,5).
- **Font:** `KhoiNgucVN-900` (`assets/reusable/fonts/khoi-nguc`), không phải Poppins. Cỡ 90,85 / 151,5 / 113,8, bước dòng 90,9 và 70,2 px.
- **Màu:** dòng ba đảo nền `#F6F6F6`; lúc mờ trộn theo ánh sáng tuyến tính, `tuyen: "rong"` vì chữ vắt qua cả áo đen lẫn da.
- **Vệt:** nhoè là vệt màn trập thẳng cạnh (`hopX`), không phải Gauss.
- **Chữ Việt:** dấu không được đè dòng trên (`deDau: 0`), dòng tự giãn. Cụm ngày, giờ hở chữ -0,05 em; cả dòng vào một lượt (`nhipGoc`, `mot-phat.json`).

## Chuyển động đo từng khung (29/12/2026, số cũ: khung ở đây là khung 60)

Câu trọn của gốc là ba cụm, mỗi cụm một kiểu, đặt nối nhau (30 hình/giây):

| Cụm | Kiểu | Câu gốc | bd | kt |
|---|---|---|---|---|
| 1 | `difference-blend-chest-stack` | ¡Atención / Lehigh / Acres | 0 | 64 |
| 2 | `chest-date-sweep-pair` | Este *19* / de diciembre | 66 | 121 |
| 3 | `chest-time-sweep-pair` | a las / *10* A.M | 133 | 192 |

- Cụm 1: dòng một trượt từ trái 200 px, trườn 50 khung mới đứng. Dòng hai và ba cùng vào ở khung 13: dòng hai từ 336 px, rồi đưa qua lại 22 px suốt lúc giữ; dòng ba từ 222 px, trườn 45 khung. Ra: mờ tại chỗ 4 khung.
- Cụm 2: dòng trên từ 222 px, dòng dưới vào sau 21 khung và nhanh hơn. Con số tắt hẳn ở khung 24-25, 28-29, 32-33 kể từ lúc nó vào.
- Cụm 3: hai dòng vào cùng lúc.
- Cụm 2, 3 ra: trượt tiếp sang phải, nhích dần từ 23 khung trước `kt`, mỗi dòng một đường, mờ trong 12 khung cuối.
- Nhoè ngang = 0,8 lần tốc độ (px mỗi khung).
- *Từ khoá* ở cụm 2, 3 là chữ nửa đảo màu, để cho con số.
- Chọn câu: từ to ở dòng hai cụm 1 nên là tên không có dấu trên và không có đuôi g, y (Nha, Nam, Tân); có dấu thì ba dòng tự giãn ra. Không đặt lên nền trắng: chữ trắng mất, chữ đảo ra đen.

**Font của số (v2, sửa theo lời anh «số 19 chưa giống»):** «19» và «10» ở gốc KHÔNG phải Poppins: số 1 có mỏ xéo, 9 đuôi thẳng lỗ tròn nhỏ, 0 bo kiểu viên thuốc. Quét 3.077 tệp Google Fonts không có font trùng (cao nhất 0,88), nên vẽ theo khung gốc: `assets/reusable/fonts/so-nguc-melissa/` (1 và 9 trùng mặt nạ gốc 99%; 0 đo tay ở «10 A.M», 6 là 9 xoay; 2 3 4 5 7 8 của Outfit Black, gốc không có mẫu). Vai `daoSo`, cỡ 0,97 lần chữ bên cạnh, khe trước số 1 chỉ 4 px. Số muốn ngả xanh nhạt như gốc thì phải nằm trên nền DA; trên nền tối nó ra trắng.

Mã: `../ma/nhom/dao-mau.tsx`. Bản so: `work/2026-12-27-ttg-pro/dong/33/33-so-goc.v2.mp4`.

## Khi nào dùng

Áo tối có khoảng hở da, muốn chữ dính vào người mà không cần bám.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Chỗ hai dòng Difference chồng nhau ra tối nên dấu khó đọc. Nới đường chân lên 1.15 trở lên, dòng nhiều dấu đặt trên cùng.

## Số đo từng mốc

**011-chest-letter-fade-sweep** · «¡Atención / Lehigh / Acres» · video `7717809844962594078` giây 0 đến 1.5 · độ tin cao
- Chữ: «¡Atención» sans hình học rất đậm, chưa rõ, giống Gilroy/Poppins… 800-900, cao chữ hoa A 60 px, cao x khoảng 47 px, rộng 431 px, #FFFFFF; «Lehigh» cùng họ 900, cao chữ hoa L 106 px, rộng 481 px, trắng trên áo đen, #C6D9E3 trên da; «Acres» cùng họ 900, cao chữ hoa A 80 px, rộng 335 px, trắng trên áo đen, #3F7E98 trên da
- Khoá: Khoảng cách đường chân: 90 px (dòng 1-2) và 70 px (dòng 2-3), tức 0.85 và 0.88 lần chiều cao chữ hoa của dòng dưới. Lehigh chồng lên đáy ¡Atención khoảng 16 px; đỉnh A của Acres chồng đáy Lehigh khoảng 10 px, đuôi g chui vào giữa c và r của Acres. Lệch bậc thang: mép trái Lehigh ở -20 px, Acres ở +160 px so với ¡Atención; mép phải lần lượt 588, 618, 652.
- Chất liệu: KHÔNG phải từng chữ cái mờ dần. Đây là hoà trộn Difference: chữ trắng gặp áo đen ra trắng, gặp da cam ra xanh lam, gặp chữ trắng khác ra tối. Acres là Difference gần 100% (chỗ đè Lehigh ra nâu đen). Lehigh là khoảng 65% trắng thường + 35% Difference (chỗ đè ¡Atención ra xám #B0B0B0). ¡Atención trắng thường. Không thấy bóng đổ rõ.
- Vào: don_vi: dòng · huong: từ trái · quang_px: ¡Atención khoảng 200; Lehigh khoảng 320; Acres khoảng 210 · nhoe: ngang, ước 40-60 px ở khung đầu, hết sau 7-10 khung · mo_tu: · co_tu: 1 · xoay_tu: · dai_ms: ¡Atención và Acres khoảng 400; Lehigh 330 · so_khung_30: 10-12 · giat: ¡Atención chậm dần: còn cách đích 197, 166, 136, 113, 97, 82, 69, 58, 50 px. Lehigh gần đều 35-45 px/khung trong 8 khung rồi phanh 2 khung. Acres:… · le_ms: dòng 2 và 3 cùng vào ở +233 · khac: Từ khung đầu đã hoà trộn nên màu đổi ngay khi chữ lướt qua vùng da.
- Giữ: Nền gần đứng yên; dòng Lehigh nhích qua lại khoảng 15-20 px quanh đích (mép trái 123, 115, 137 ở 0.58, 0.80, 1.02 s), Acres trôi phải chậm khoảng 30 px. Chữ không bám thân người.
- Ra: cach: mờ tắt tại chỗ · quang_px: · dai_ms: 67 (2 khung, khung giữa đục khoảng 0.5) · thu_tu: cả khối; cụm sau (Este 19) đã lao vào ngay trong khung giữa
- Không gian: Trước người, ngang ngực, hộp chữ x 285-920, y 940-1170 trong khung gốc.

**074-two-depth-split-sentence** · «Target / expected / to arrive, rồi in late / 2027» · video `7714330493793094943` giây 22.5 đến 25.6 · độ tin cao
- Chữ: «Target» sans hình học bề ngang rộng, a một tầng, t thẳng cụt chân;… 700, cao chữ hoa T 80 px, rộng 326 px, #EE100E; «expected» cùng họ 700, cao d 80 px, cao x khoảng 65 px, rộng 490 px, #050608; «to arrive» cùng họ 700, cao x khoảng 65 px, rộng 466 px, #FFFFFF; «in late» cùng họ 700, cao l 80 px, rộng 274 px, #FFFFFF; «2027» cùng họ 700, cao số 86 px, rộng 238 px, trắng trên áo đen, #5D95A8 trên da (Difference)
- Khoá: Đường chân cách đều 80 và 83 px, bằng đúng 1.0 lần cao chữ hoa. Đuôi g đỏ đè đỉnh chữ e-c của expected khoảng 18 px; chấm i trắng của arrive đè chân t của expected khoảng 14 px. Không canh trái: Target lệch +61, to arrive lệch +31 so với expected. Cụm dưới đường chân cách 95 px.
- Chất liệu: Cụm trên trời: bóng xám rất mềm khoảng 15 px đậm 0.2 quanh chữ trắng để tách nền sáng. 2027 hoà trộn Difference với da.
- Vào: don_vi: cả cụm (3 dòng cùng lúc) · huong: từ trái · quang_px: khoảng 235 (từ khung đầu thấy được) · nhoe: ngang khoảng 40 px về 0 trong 12-15 khung · mo_tu: 0.15 lên 1 chậm, trong khoảng 700 ms · co_tu: 1 · xoay_tu: · dai_ms: khoảng 800-900 · so_khung_30: 25 · giat: Đuôi dài: còn cách 234, 198, 171, 146, 129, 107, 96, 80, 69, 58, ..., 44 (+500), 25 (+600), 14 (+700), 5 (+900), 0 px · le_ms: 0 giữa các dòng; cụm hai vào sau khoảng 1300 (theo lời) · khac: Cụm hai cùng kiểu, trôi từ trái có nhoè ngang.
- Giữ: Đứng yên theo khung; vùng xanh trên 2027 đổi theo cử động của khoảng hở áo.
- Ra: cach: cắt phụt 1 khung, cụm kế trượt vào ngay cùng khung · quang_px: · dai_ms: 33 · thu_tu: cả hai cụm cùng lúc (-200)
- Không gian: Một câu, hai tầng sâu: cụm 1 SAU đầu (tóc che khoảng 20-35 px đáy arrive), cụm 2 TRƯỚC ngực. Hai cụm cách nhau khoảng 340 px, chừa trọn khuôn mặt.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/011-chest-letter-fade-sweep/`, `work/2026-12-24-chu-melissaorta/day/074-two-depth-split-sentence/`

Luật chung: `../QUY-TAC-CHU.md`.
