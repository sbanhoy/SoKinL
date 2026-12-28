# neon-sign-flicker

Biển đèn sau lưng người, bật tắt theo từng khung thay vì mờ dần, đổi từ thì đổi màu.

**Họ:** Neon, quầng, viết tay · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 029 khớp 87/100

## Tiếng

**G Tia điện nhỏ (Electric Zap)** · kêu: khung đèn neon bật và khung đổi màu · vì sao: biển neon chập chờn. Mốc máy: `G@hienTo:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 029)

Chữ Helvetica Neue 700, 405 px, letter-spacing -0.064em, chân y 721, mép trái x 130, nằm giữa tường và người. Lớp 1 quầng: bản sao chữ màu sẫm (đỏ #A6212F, vàng #9CB929, xanh #2BC225), hai lần blur chồng nhau: sigma 90 px rồi alpha x1.75, và sigma 38 px rồi alpha x1.55, trộn thường. Lớp 2 mặt chữ: linear-gradient dọc giữa màu đáy và màu sáng (đỏ #F1586C/#F78F9B, vàng #FAFF96/#FCFFAB, xanh #5CFF57/#ADFF95), dải sáng trôi chậm; drop-shadow 0 2px 2px rgba(0,20,0,.3) làm viền tối. Lớp 3: người. Không trượt, không phóng. Nhịp 30 khung/giây: Stop sáng 2 khung, tắt 1 khung, sáng hẳn (khoảng 700 ms); cùng khung đổi chữ và màu: Start vàng 1 khung, tắt 1 khung, vàng 1 khung, xanh tới hết; tắt cứng. Quầng đỏ #C8364A -> #A6212F trong khoảng 400 ms. Hai khung đầu blur 3 px theo máy.

Còn lệch: Quầng nhại đậm hơn gốc ở 14-44 px quanh mép và hụt ở đuôi xa (cách 114 px: gốc 0,12-0,17, nhại 0,06-0,08), lem lên gờ sáng phía trên yếu hơn gốc. Dải sáng trong mặt chữ đặt bằng số đo từng khung, chưa có quy luật thời gian. Cột 267 dùng nền +333 vì không có khung sạch cùng lúc; cột 800 dùng nền 1067 nên tóc và phụ đề khác; cột 1700 dùng nền 1767. Nhãn thời gian là tên tệp ảnh, sớm hơn nhãn trong day/ 1 khung (33 ms).
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/029-neon-word-color-swap.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Từ sans 700 cao hoa 200-290 px, rộng 74-76% khung, giãn -0.04 đến -0.05em, sau người. Mặt chữ nhạt (#FF7686, #8EFF80 hoặc trắng pha hồng), quầng cùng màu nhưng sẫm: blur 20-25 opacity 0.9-1 và blur 80 opacity 0.7. Bản ống: stroke 30 px #D911BE, lõi 8 px #FFE3FF, quầng 12 px, chân chữ dốc 4-5 độ. Bật: khung 1,1,0,1 rồi giữ. Đổi từ: từ mới màu trung gian 1 khung, tắt 1 khung, trung gian 1 khung, rồi màu đích; chữ đầu giữ đúng chỗ. Bản Wrong: chen từ đối lập 2 khung rồi scale 1.19 về 1, phần dư nhân khoảng 0.82 mỗi khung, 570 ms. Tắt: 1,0,1,0,1,0 hoặc cắt cứng.

## Khi nào dùng

Đúng/sai, dừng/làm, tên thành phố, từ chốt 1 từ, có người đứng trước tường.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): cảnh nắng ban ngày không làm tối được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Chọn cặp từ cùng chữ đầu để giữ mẹo đổi đuôi. Dấu ở bản ống phải vẽ đủ ba lớp, ống ở dấu mảnh còn 20 px. Hạ khối 60 px nếu có dấu trên.

## Số đo từng mốc

**002-neon-script-place-name** · «from / Miami» · video `7719893004374379807` giây 2.6 đến 4 · độ tin cao
- Chữ: «from» sans hình học, giống Poppins / Gilroy (không đủ nét riêng… 600-700, 50 (cao chữ x), 67 (cao nét f), #FFFFFF; «Miami» chưa rõ, chữ viết tay nét đều một nét kiểu ống neon, đầu… nét lõi 8 px trong…, khoảng 190 (cao M kể cả nghiêng), rộng cả từ 640, lõi #FFE3FF, thân ống #D911BE, quầng #E23AD0
- Khoá: from nằm trên-phải, x 550-762, chân chữ y 765; Miami x 225-865, y 700-895. Miami đè lên nửa chân chữ from khoảng 10 px ở bên phải. Đường chân Miami dốc lên phải khoảng 4-5 độ.
- Chất liệu: Ba lớp cùng nét: lõi trắng hồng 8 px, ống hồng cánh sen 28-32 px, quầng nhoè lan thêm khoảng 12 px. Trong khe chữ nền trời/mái nhà bị nhuộm hồng nhẹ. from có quầng trắng mờ khoảng 15 px, trên trời trắng gần như chìm.
- Vào: don_vi: cả khối (from và Miami cùng khung) · huong: từ dưới lên · quang_px: khoảng 210 · nhoe: dọc hơi chéo, vệt dài khoảng 150 px ở khung đầu, còn khoảng 40 ở khung 3, hết ở khung 6 · mo_tu: khoảng 0.5, lên 1 sau 3 khung · co_tu: 1 · xoay_tu: 0 · dai_ms: 430 (chữ đọc được sau 130) · so_khung_30: 13 · giat: nhanh rồi chậm dần: px còn thiếu theo khung 208, 164, 98, 61, 44, 22, 18, 11, 0; không nảy · le_ms: 0 · khac: Lõi ống lúc đầu hồng nhạt to #FF86EC, thu mảnh lại thành vạch trắng rõ trong khoảng 270 ms, như đèn vừa ổn định
- Giữ: Đứng yên theo khung trong lúc cảnh sau trôi sang phải (máy lia nhẹ).
- Ra: cach: chớp tắt như đèn hỏng: tắt 1 khung, bật 1 khung, tắt 1, bật 1, tắt hẳn · quang_px: 0 · dai_ms: 133 (từ +800 tới +933) · thu_tu: cả khối cùng lúc
- Không gian: Sau người. Đầu và tóc che khoảng 80 px ở chữ i và chữ a. Song song màn hình.

**029-neon-word-color-swap** · «Stop / Start» · video `7661990102331100446` giây 29.6 đến 31.6 · độ tin cao
- Chữ: «Stop» giống Inter Display Bold (đầu t cắt phẳng, S đầu cắt… 700, 290 (cao chữ hoa), 225 (cao chữ x), rộng 808, #FF7686 lúc ổn, #F23C56 lúc vừa bật; «Start» cùng font 700, 290 (cao chữ hoa), rộng 821, #FFFF8C trong 100 ms rồi #8EFF80
- Khoá: Một dòng một từ. Hai từ dùng chung S và t ở đúng chỗ cũ nên lúc đổi chỉ thấy đuôi chữ và màu thay. Chữ x 132-953, chân chữ y 726.
- Chất liệu: Mặt chữ nhạt phẳng; quầng cùng màu nhưng sẫm và đặc hơn nằm sau: đỏ #A91C2A, vàng #7F9110, xanh #2DBB2D, đậm nhất trong lòng chữ, tan sau khoảng 80-100 px. Mép chữ có viền tối 2 px. Không có quầng trắng.
- Vào: don_vi: cả khối · huong: tại chỗ · quang_px: 0 · nhoe: nhẹ khoảng 6 px ở hai khung đầu, trùng máy còn nhoè · mo_tu: 1 ngay khung đầu · co_tu: 0.98, lên 1 sau 200 ms · xoay_tu: 0 · dai_ms: 100 cho chớp · so_khung_30: 3 · giat: chớp đèn: bật 2 khung (+300, +333), tắt 1 khung (+367), bật hẳn (+400) · khac: Màu nhạt dần từ #F23C56 sang #FF7686 trong khoảng 400 ms như đèn nóng lên
- Giữ: Đứng yên, người bước tới phía trước.
- Ra: cach: Stop bị thay cứng bởi Start: vàng 1 khung (+1067), tắt 1 khung (+1100), vàng 1 khung (+1133), xanh từ +1167. Start tắt cứng ở -200 · quang_px: 0 · dai_ms: 33 · thu_tu: cả khối
- Không gian: Sau người, như biển đèn gắn trên cửa cuốn. Đầu và tóc che chữ t-o (khoảng 330 px giữa). Quầng chỉ nhuộm tường, không nhuộm người.

**119-neon-glow-keyword** · «Wrong» · video `7650116040768113951` giây 5.1 đến 6.5 · độ tin cao
- Chữ: «Wrong» giống Helvetica Now / Neue Haas Grotesk Display Bold (g một… 700, 200 (cao chữ hoa), 150 (cao chữ x), rộng 795, #FFFFFF ở mép ngoài -> #FFC3CC ở giữa cụm; «right?» cùng font 700, khoảng 100 (cao chữ x), rộng khoảng 400, #FFFFFF, quầng #4DE24A
- Khoá: Một từ, x 146-941, chân chữ y 747. right? nằm lệch phải x khoảng 480-890.
- Chất liệu: Mặt chữ gần trắng, hồng dần vào giữa; quầng đỏ #F54858 dày trong lòng chữ, loang 70-90 px nhuộm tủ bếp. Không viền, bóng đáy mảnh khoảng 3 px.
- Vào: don_vi: cả khối · huong: thu nhỏ về tâm · quang_px: 0 · nhoe: nhẹ 5-8 px ở 2 khung đầu · mo_tu: 1 · co_tu: khoảng 1.35 ở +0, 1.19 ở +133, về 1 · xoay_tu: 0 · dai_ms: khoảng 570 (+133 tới +700) · so_khung_30: 17 · giat: nhanh rồi chậm dần, không nảy; tỉ lệ theo khung từ +133: 1.19, 1.16, 1.13, 1.10, 1.08, 1.06, 1.05, 1.04, 1.03 ... 1.01 ở +500 · khac: Chớp thay từ: Wrong 2 khung (+0, +33), 'right?' xanh 2 khung (+67, +100), Wrong lại từ +133
- Giữ: Trôi rất nhẹ co dưới 1%, dính cảnh; máy cũng lùi nhẹ.
- Ra: cach: bị cú lia dọc cuốn đi cùng cảnh · huong: xuống (máy hất lên) · quang_px: trên 200 · dai_ms: 170-200 (+867 tới +1033) · nhoe: dọc 10 px ở +867, 50 ở +967, trên 80 ở +1000 · thu_tu: cả khối cùng cảnh
- Không gian: Sau người, trước tủ bếp. Đầu che đáy chữ o khoảng 130 px, bàn tay đè lên chữ W-r.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/002-neon-script-place-name/`, `work/2026-12-24-chu-melissaorta/day/029-neon-word-color-swap/`, `work/2026-12-24-chu-melissaorta/day/119-neon-glow-keyword/`

Luật chung: `../QUY-TAC-CHU.md`.
