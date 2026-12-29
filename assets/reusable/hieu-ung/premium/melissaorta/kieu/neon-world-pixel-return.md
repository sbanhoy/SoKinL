# neon-world-pixel-return

Cảnh thật thành nét viền neon với chữ hoa khổng lồ, phụ đề trộn serif nghiêng, gạch đỏ, rồi ô vuông ăn từ dưới lên trả lại cảnh thật.

**Họ:** Neon, quầng, viết tay · **Điểm:** 3/5 · **Đã dựng nhại:** rồi, anh Long duyệt 29/12

## Tiếng

**G Tia điện nhỏ + K Hút ngược (Electric Zap + Reverse Cymbal)** · kêu: điện khi cảnh hoá neon; hút ngược khi trả cảnh thật · vì sao: cả thế giới đổi sang neon. Mốc máy: `G@mo:1 K@tin:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Đo lại từng khung 29/12 (mốc 105; thắng các số đọc mắt khi khác nhau)

Clip gốc 29,97 hình/giây. Khung 0 = lúc BUYERS hiện (khung 320 của clip). Component `TheGioiNeon` trong `ma/nhom/neon-ruot-b.tsx`.

- **Nháy vào:** 0-2 cảnh thật nhuộm vàng ô liu (nhân `#8E8947`), 3-4 cảnh thật, 5-7 ô liu, 8-9 cảnh thật, từ 10 mới là nét neon trên nền đen. Ba khung đầu còn nhoè ngang vì cú máy vụt tới.
- **Chữ khổng lồ:** Inter Tight 800, giãn khoảng -0,165em (chữ chạm nhau), dán lên tường; bảng bốn góc từng khung là `TUONG`. Máy lùi và vòng: mép trái đi từ x -3 (khung 11) tới 385 (khung 56), cao từ 400 còn khoảng 310.
- **Phụ đề:** đứng yên trên màn hình, canh giữa x 538. Dòng nhỏ Inter Tight 500 cỡ 81 xen Castoro Italic cỡ 90; dòng to Inter Tight 750 cỡ 139; bước dòng 92 px. Từ vào ở khung 18, 21, 24, 28, 31, 34, đều trồi từ trên xuống 44 px trong 12 khung, không nhoè.
- **Đổi chữ** ở khung 48, cắt cứng. Gạch đỏ `#FC0000` dày 16 px, dốc 5,42 độ, vọt nhanh dần trong 8 khung. Bốn khung cuối cả cụm giãn NGANG tới 1,049.
- **Ô vuông** 25,7 px bung từ CHÂN NGƯỜI (500, 1560) ở khung 33-34: ngang 213 px, lên và xuống 41 px mỗi khung; sạch màn ở khung 72. Không phải quét từ đáy lên.
- **Cụm chốt** «just to get / A deal done» ở khung 66 (`chot`), cắt vào khi chữ đang trồi dở; từ cuối vàng nghiêng.
- **Tiếng Việt:** người che mất khoảng một chữ giữa của từ khổng lồ, như gốc che chữ Y; chọn từ mà thiếu chữ đó vẫn đoán được. Dòng nhỏ có dấu đừng nằm trên từ to có dấu («chỉ để» trên «Chốt» dính nhau, trên «Em chốt» thì thoáng). Cụm serif khe hẹp, nhưng trước chữ có nét đứng cao thì giữ khe thường.
- **Nền phải đi cùng `tuongLuc(k)`** hoặc đưa `dan` riêng theo cảnh thật, kẻo chữ trôi khỏi tường. Dựng nặng: khoảng 5 giây một khung trên VPS.

## Công thức (đọc mắt, chưa dựng thử)

Nền tách biên nhân #FDFF2E trên đen. Chữ hoa hẹp 800-900 cao 400 px trên mặt tường nghiêng khoảng 10 độ, quầng 20/60/120 px, sau người; người viền sáng 4 px. Phụ đề cỡ 57 và 103 cao hoa, cách dòng 92, chờm 17 px, từ vào từ trên 33 px trong 220 ms, lệch 100 ms. Gạch đỏ 17 px dốc 5.5 độ vẽ 233 ms. Ô 25 px chạy từ đáy lên 1.2 s.

## Khi nào dùng

Đoạn tuyên bố mạnh, một lần mỗi video.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): cảnh nắng ban ngày không làm tối được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Chữ hoa có dấu cần 25% khoảng trên; dời vương miện sang chữ không dấu; cách dòng phụ đề 115 px.

## Số đo từng mốc

**105-neon-giant-behind-person** · «BUYERS + I'm not going / To tell you, To overpay» · video `7603379762844732702` giây 11 đến 13.2 · độ tin vừa
- Chữ: «BUYERS» grotesque hẹp rất đậm, chưa rõ, giống Helvetica Inserat /… 800-900, khoảng 400-420 (cao chữ hoa) lúc 11.0 s, còn 327 (chữ B) và…, #FDFF2E; «I'm» grotesque giống Inter / Helvetica Now 400-500, 57 (cao chữ hoa), #FFFFFF; «not going» serif nghiêng giống Noto Serif Display Italic (g hai bụng,… 400 nghiêng, 42 (cao chữ x), #FFFFFF; «To» grotesque đậm 800, 103 (cao chữ hoa), #FFFFFF; «tell you / overpay» cùng họ, đậm 800, 76 (cao chữ x), overpay rộng 466, #F7FB2C
- Khoá: Phụ đề: chân dòng 1 y 990, chân dòng 2 y 1082, cách 92 px; đỉnh T và l cao hơn chân dòng 1 khoảng 17 px, dòng 2 đè lên đuôi g của going. I'm thụt phải so với To khoảng 80 px, To chìa trái. Vương miện vàng đè nửa trên chữ B, nghiêng khoảng -8 độ.
- Chất liệu: BUYERS vàng phẳng cháy sáng, quầng cùng màu loang trên 120 px, ánh viền vàng 3-5 px hắt lên mép người. Nền là ảnh cảnh thật chuyển thành nét viền neon vàng trên đen. Phụ đề có bóng đen mềm khoảng 0,6,12 đậm 0.4. Gạch đỏ #E60000 dày 17 px, dốc lên phải khoảng 5.5 độ.
- Vào: don_vi: từ · huong: từ trên xuống nhẹ · quang_px: khoảng 30-36 · nhoe: không rõ · mo_tu: 0.2 · co_tu: 1 · xoay_tu: 0 · dai_ms: 200-250 · so_khung_30: 6-7 · giat: nhanh rồi chậm dần · le_ms: I'm 267, not 367, going 467, To 600, tell 700, you 800 (100 đều) · khac: BUYERS đã hiện sẵn ở ô đầu (cắt trễ), không đo được cú vào. tell, you hiện viền trước ruột sau như dập nổi. Đổi 'tell you' -> 'overpay' trong 1 khung…
- Giữ: BUYERS dính tường: máy lùi và vòng nên chữ co khoảng 0.77 trong 1.17 s, trôi phải khoảng 180 px, đầu phải to hơn đầu trái 1.13 lần. Phụ đề đứng yên theo khung.
- Ra: cach: BUYERS và cả thế giới neon bị xoá bằng mảng ô vuông 25 px ăn từ dưới lên; phụ đề cắt cứng thay bằng cụm kế · huong: dưới lên · quang_px: hết khung · dai_ms: khoảng 1200 cho mảng ô vuông (11.77 tới 12.95 s); phụ đề 33 · thu_tu: sàn, tường, chữ, trần
- Không gian: BUYERS sau người, trước tường; thân người che U và một phần Y (khoảng 250 px). Phụ đề trước người ở ngang hông.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/105-neon-giant-behind-person/`

Luật chung: `../QUY-TAC-CHU.md`.
