# difference-lockup-converge

Khối 4 mảnh chữ khoá chặt, mỗi mảnh bay vào từ một hướng, màu tự đảo theo nền sáng tối phía sau.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo lại theo gốc 111 ngày 02/01/2027, anh Long duyệt 02/01/2027

## Đo lại 02/01/2027 theo 111 (thắng mọi số ở dưới)

- **Nhịp:** gốc 29,97 hình/giây. Cả cụm vào một phát (`nhipGoc`, `mot-phat.json`): từ khoá từ dưới lên trước, hai từ serif từ trái sau 1 khung, dòng thường từ phải sau 3 khung. Ra mờ tại chỗ, mỗi mảnh 5 khung: dòng thường, từ khoá sau 2 khung, serif sau 4 khung; khung thứ 9 là hết.
- **Font:** Khối Mai (`KhoiMaiVN`, từ Inter và Inter Tight, OFL): từ khoá nét 770, dòng thường nét 500 nghiêng; serif là Castoro nghiêng. Cả khối ép ngang khoảng 0,91.
- **Màu:** KHÔNG phải mix-blend difference. Màu chữ chỉ theo độ sáng nền, tra bảng 18 mức (`bangMau`, `BangMau.tsx`): nền tối chữ gần trắng, nền vừa chữ vàng hoặc xanh ngọc, nền sáng chữ nâu vàng hoặc xanh dương. Mảnh trên khoét khỏi mảnh dưới nên chỗ đè không ra vết đen. Không dán lên mặt phẳng (`dan`) được.
- **Phủ tối:** không cần. Cảnh nào có phủ tối thì truyền `nenCon` (phần sáng còn lại).
- **Chữ Việt:** câu có dấu chừa khe 6 px và dời ngang cho đuôi chữ, dấu rơi vào khe. Câu không dấu giữ số đo gốc, đuôi y đè từ khoá.
- Câu dài («Biệt thự / gần Nguyễn Huệ») vẫn vừa hộp nhưng chữ nhỏ hẳn: dòng cuối nên từ 3 tiếng trở xuống.

## Tiếng

**K Hút ngược (Reverse Cymbal)** · kêu: dồn tới đúng khung bốn mảnh khoá · vì sao: bốn mảnh bay về. Mốc máy: `K@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Phủ nền đen 35% trong 8 khung. Hộp gốc (160,410): your serif nghiêng cao x 70 px, chân y160, x458-708; Duplex grotesk 700-800 cao chữ hoa 141 px, chân 283, x142-668; in serif nghiêng cao x 100, chân 392, x66-212; Lehigh grotesk nghiêng 500 cao chữ hoa 141, chân 443, x230-698. Đuôi y đè trước Duplex 33 px, đuôi p chui khe L-e 35 px. mix-blend-mode difference màu #FFFFB0 / #B0FFF5 / #FFFFFF, bóng 3 4 6 px đen 0,5 ở lớp riêng. Vào 10 khung cubic-bezier(.16,1,.3,1): Duplex từ dưới 152 px, your từ trái 100 px, in từ trái 65 px, Lehigh từ phải khoảng 140 px; trễ 1 khung mỗi mảnh; blur theo hướng 40->0 trong 5 khung; opacity 0,25->1 trong 9 khung. Đứng yên tuyệt đối trên khung. Quét sáng mái 6 khung sau khi chữ dừng 2 khung. Ra: mờ từng dòng từ dưới lên, 6 khung mỗi dòng, trễ 2 khung.

## Khi nào dùng

Câu chốt tên sản phẩm và địa điểm trên cảnh bay hoặc cảnh có nền nhiều mảng sáng tối.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không có `backdrop-filter`.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nới bước dòng từ 1,13 lên 1,3; chọn từ nhỏ có đuôi y/g để cài khe; gộp dấu vào path trước khi blend.

## Số đo từng mốc

**111-roof-anchored-lockup** · «your / Duplex / in Lehigh» · video `7656796951094070559` giây 28.4 đến 30 · độ tin cao
- Chữ: «your» serif nghiêng của cô ấy, chưa rõ, giống STIX Two Text /… 400, cao chữ x 70 px, dài 250 px, #A5FFEE trên nền tối; «Duplex» chưa rõ, giống Helvetica Now / Neue Haas Grotesk đậm (u có… 700-800, cao chữ hoa 141 px, chữ x 105 px, dài 526 px, #FFFFE8 trên nền tối, #FDFB9A trên nền trung tính, #C9A02E…; «in» như your 400-500, cao chữ x 100 px, dài 146 px, #F2FFFF; «Lehigh» chưa rõ, giống Helvetica nghiêng (g một tầng móc phẳng, i… 500, cao chữ hoa 141 px, dài 468 px, #A5FFEE trên nền tối, #4A7FB3 trên đường nhựa sáng
- Khoá: Chân chữ (y hộp cắt): your 160, Duplex 283, in 392, Lehigh 443. Bước dòng your-Duplex 123 px, Duplex-Lehigh 160 px = 1,13 lần cao chữ hoa. Đuôi y của your đè TRƯỚC lên l-e của Duplex 33 px. Đuôi p của Duplex thò 35 px chui vào khe L-e của Lehigh. Đuôi g thò 37 px đè lên nóc nhà. in nâng cao hơn chân Lehigh 51 px, khe tới L 18 px, thò trái ra ngoài D 76 px. your canh phải, thò phải ra ngoài x 40 px. Khối thành hình…
- Chất liệu: Hoà trộn nghịch sáng kiểu Difference: nền tối thì chữ gần trắng/vàng/xanh ngọc, nền sáng (đường, xe trắng) thì chữ sẫm lại thành xanh dương hoặc vàng nâu, viền vật nền thấy rõ trong thân chữ. Bóng đen mềm khoảng dx 3, dy 4, nhoè 6 px, đậm 0,5. Không viền, không dày 3D. Nền bị làm tối khoảng 30-40% trong lúc có chữ và sáng lại khi chữ tan.
- Vào: don_vi: từ/dòng, mỗi dòng một hướng · huong: Duplex từ dưới lên; your và in từ trái; Lehigh từ phải · quang_px: Duplex: đỉnh D ở ô (bỏ gốc hàng) +167: 123, +200: 111, +233: 101, +267: 87, +300: 79, +333: 74, +367: 69, +400: 64, +433: 62, +467: 60, +500: 59… · nhoe: theo hướng đi: Duplex dọc khoảng 25 px ở khung đầu; your, in, Lehigh ngang 40-60 px ở khung đầu, còn 15 px ở khung thứ 3, 0 ở khung thứ 5-6 · mo_tu: khoảng 0,25 ở khung đầu, 0,6 ở khung 4, 1 ở khung 9-10 · co_tu: 1 · xoay_tu: 0 · dai_ms: mỗi dòng 270-330 · so_khung_30: 8-10 · giat: nhanh rồi chậm dần (bước 12, 10, 14, 8, 5, 5, 5, 2, 2, 1 px ô), không…
- Giữ: Đứng yên tuyệt đối trên khung (lệch 0-1 px ô) từ +500 tới hết; cảnh phía sau quay quanh nhà, nhà được khoá dưới chân chữ.
- Ra: cach: mờ tại chỗ từng dòng, từ dưới lên · quang_px: 0 · dai_ms: mỗi dòng 170-200 · nhoe: 0 · thu_tu: Lehigh -500 tới -300; Duplex -433 tới -267; in và your -367 tới -200. Độ trễ 67 ms. Nửa trái mỗi dòng nhạt trước nửa phải.
- Không gian: Lớp phẳng trước cảnh, ngay trên nóc nhà. Không phối cảnh. Mái không che chữ, đuôi g đè lên mái.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/111-roof-anchored-lockup/`

Luật chung: `../QUY-TAC-CHU.md`.
