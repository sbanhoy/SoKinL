# rgb-converge-script-wipe

Chữ viết tay hiện từng ký tự từ trái, ba kênh màu lệch nhau rồi nhập lại thành trắng; ra bằng đúng kiểu đó.

**Họ:** Neon, quầng, viết tay · **Điểm:** 4/5 · **Đã dựng nhại:** chưa, số đo đọc bằng mắt

## Tiếng

**G Tia điện nhỏ + N Nét bút, giấy (Electric Zap + Paper Flip)** · kêu: điện khi ba kênh màu nhập; nét bút khi chữ tay quét · vì sao: tách màu rồi nhập. Mốc máy: `G@hien+3:1 N@hien+6:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Ba bản đỏ, lục, lam blend screen. Ký tự i bắt đầu 300 + 18*i ms; trong 250 ms opacity 0 lên 1, lam x -13 về 0, đỏ x +13 về 0. Chữ rộng 843 px, cao E 220 px, chân y 845, sau người. Từ phụ sans nghiêng 600 cao hoa 39 px ở góc phải dưới, cách 43 px, chỉ mờ 170 ms. Bóng 0/5/8 đen 0.35. Ra trái sang phải 430 ms, lệch tới 15 px, từ phụ ra trước.

## Khi nào dùng

Chuỗi 2-3 tên đặt liên tiếp cùng một chỗ, cụm sau thế cụm trước.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): cảnh nắng ban ngày không làm tối được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dùng NFC để dấu đi cùng chữ. Chữ nối nét nên quét bằng mặt nạ mềm 100 px thay vì tách span.

## Số đo từng mốc

**107-script-chromatic-wipe-behind-head** · «Established / Communities» · video `7591889708972543262` giây 14 đến 16 · độ tin cao
- Chữ: «Established» chưa rõ, viết tay bút lông nghiêng khoảng 30 độ, nét khá… nét 14-18 px, 220 (cao E), khoảng 105 (cao chữ x), rộng 843, #FAFAF7 trái, phải trong hơn #E2E7E1; «Communities» sans hình học nghiêng giống Montserrat SemiBold Italic… 600 nghiêng, 39 (cao chữ hoa), rộng 291, #FFFFFF
- Khoá: Chân Established y 845, chân Communities y 888 (cách 43 px), canh vào góc phải dưới x 620-911; đỉnh C cao hơn đáy nét s-h khoảng 5 px nên gần chạm. Khối x 125-968.
- Chất liệu: Trắng, bóng đen mềm khoảng 0,5,8 đậm 0.35 dưới nét. Phần bên phải hơi trong, thấy vân cây. Khi chuyển: tách 3 kênh lam trái, lục giữa, đỏ phải kiểu cộng sáng.
- Vào: don_vi: ký tự, quét trái sang phải · huong: tại chỗ, kênh màu hội tụ theo trục ngang · quang_px: 0 cho chữ; mỗi kênh lệch khoảng 13 px về hai phía · mo_tu: 0 · co_tu: 1 · xoay_tu: 0 · dai_ms: mỗi ký tự khoảng 230-270; cả từ khoảng 370 (+300 tới +670) · so_khung_30: 8 mỗi ký tự, 11 cả từ · giat: tuyến tính tới chậm dần; độ lệch màu E: 13 ở +367, 10 ở +467, 5 ở +567, 0 ở +633 · le_ms: khoảng 15-20 mỗi ký tự · khac: Communities chỉ mờ dần, +333 tới +500, cả từ, không tách màu
- Giữ: Đứng yên theo khung, người bước tới che dần chữ C và chữ b-l.
- Ra: cach: đảo đúng cú vào: tách màu tăng dần và mờ, trái sang phải · huong: tại chỗ · quang_px: kênh lệch tới khoảng 15 · dai_ms: 430 (-830 tới -400) · thu_tu: Communities trước (-870 tới -700), rồi E tới d
- Không gian: Sau người, trước hàng cây; đầu che khoảng 90 px giữa từ (chữ b). Song song màn hình.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/107-script-chromatic-wipe-behind-head/`

Luật chung: `../QUY-TAC-CHU.md`.
