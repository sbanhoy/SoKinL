# script-headline-behind-person

Một từ thư pháp rộng gần hết khung nằm sau đầu, đi kèm sans nhỏ hoặc sans đậm vào ngược chiều.

**Họ:** Neon, quầng, viết tay · **Điểm:** 4/5 · **Đã dựng nhại:** chưa, số đo đọc bằng mắt

## Tiếng

**B Gió sáng êm + N Nét bút, giấy (Soft Whoosh + Paper Flip)** · kêu: gió lúc chữ thu về; nét bút theo nét viết · vì sao: thư pháp lớn viết dần. Mốc máy: `B@mo+5:1 N@hien+6:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Copperplate rộng 800-820 px, cao hoa 172-235 px, sau người; đầu che 120-230 px. Bản đỏ: nền khử màu, sans 800 cao hoa 145 trượt từ phải 550 px, viết tay từ trái trên 750 px, phần dư nhân 0.75 mỗi khung, 500-570 ms, nhoè ngang 60-80 px, giãn chữ 0.15em về 0, màu #8C1022 sáng dần thành #FF9DB6, quầng 12 px và 70 px; ra mờ 200 ms. Bản trắng: chữ dính cảnh khi máy lia, trượt 330 px trong 670 ms, xoay -6, +4, về 0; sans 300 cao x 57 nằm trước người, từng từ lên từ dưới 145-330 px trong 330-400 ms; ra cắt cứng.

## Chuyển động bản đỏ, đo từng chữ cái (29/12/2026)

- Mọi chữ cái bay cùng một đường, chữ sau vào trễ hơn: «Some» 0,33 khung mỗi chữ kể từ trái, «Homes» 0,9 khung mỗi chữ kể từ phải. Chữ thưa lúc bay rồi khép lại là do trễ, không phải do đổi giãn chữ.
- Quãng còn lại (px, 30 hình/giây): Some 592, 422, 319, 241, 189, 145, 111, 84, 63, 46, 33, 22, 14, 8, 3, 0; Homes chậm hơn 1 đến 2 khung, từ 1050.
- «Homes» vào đỏ sẫm, nét sáng nở từ giữa ra hai bên trong khoảng 10 khung, quầng lên sau nét.
- Cả cụm lùi dần quanh điểm (540, 680), càng gần lúc tắt càng nhanh: 1 → 0,968 lúc bắt đầu tắt → 0,885. Tắt trong 6 khung.
- Từ nối «deserve / to / be»: prop `noi`, đổi cứng, đứng trước người. Câu chốt «seen in / color»: prop `chot`, hiện cứng ở 1,112 rồi co về 1 trong 12 khung, dòng dưới sau 2 khung, tắt 13 khung.
- Gốc có «seen in» nhỏ chớp 2 khung (35, 36) rồi trống 1 khung: chủ ý không chép.
- Dùng: `<ChuScriptSauDau cau="Nhiều|căn nhà" bd={3} kt={28} noi={[{tu:"xứng",moc:18},…]} chot={{tren:"lên màu",duoi:"rực rỡ",moc:38,kt:60}} …/>` (mốc theo khung của video).

## Chuyển động bản trắng, đo từng khung (29/12/2026)

Số ở mục «Số đo từng mốc» của 096 là đọc mắt, chỗ nào khác thì theo mục này. Anh Long duyệt v1 29/12/2026.

- Phông đúng: thư pháp là **Luxurious Script** (`MoLuxurious`, khớp 0,986), không phải Great Vibes; dòng nhỏ Inter Tight 350, giãn -0,045em; phụ đề Inter Tight 750.
- Cỡ 296 / 98 / 109; chân dòng nhỏ dưới chân thư pháp 179 px; khe từ dòng nhỏ khoảng 1,03 cỡ chữ (rất thoáng). Không có bóng tối, chỉ có quầng trắng mềm quanh chữ.
- «Thank you» là một khối cứng: trượt từ phải (bảng `TRANG_X`), phóng 0,88 → 1,01 → 1, nghiêng -8° → +1,9° (khung 13) → -1,55° (khung 24) → đứng ở +0,46° (khung 32). Đầu dòng nét hơn cuối dòng lúc trượt.
- Từ nhỏ đi chung một đường trồi 373, 219, 136, 90, 58, 36, 22, 11, 5, 1, 0; bắt đầu ở khung 13,2 / 16,4 / 22. Đổi giờ bằng prop `mocNho`.
- Cắt cứng ở `kt`, rồi phụ đề từng từ đứng trước người: prop `noi`, `tre` chọn vào giữa đường trồi (0 trồi đủ, 7 hiện cứng).
- Dùng: `<ChuScriptSauDau bienThe="trang" cau="Cảm ơn|tới từng khách" bd={1} kt={37} noi={[{tu:"đã",moc:37,tre:1},…]} …/>`. Dòng nhỏ hợp ba từ ngắn; dài hơn thì khe bị bóp. Đặt sao cho đầu người không che dấu của dòng trên.

## Khi nào dùng

Lời cảm ơn, tên dự án, từ cảm xúc; khi người đứng giữa khung và hai bên còn trống.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): cảnh nắng ban ngày không làm tối được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Phải Việt hoá font thư pháp thật: móc ơ ư nối nét, dấu có thanh đậm cùng tương phản. Tránh đặt chữ có dấu sau đầu.

## Số đo từng mốc

**017-script-behind-head-red-glow** · «Some / Homes» · video `7669787267111619870` giây 0 đến 1.6 · độ tin cao
- Chữ: «Some» chưa rõ, grotesque đậm kiểu Helvetica Now / Inter Display… 800, 145 (cao chữ hoa), 110 (cao chữ x), rộng 505, #FFFFFF, chỗ H đè lên ngả hồng #F7C9D3; «Homes» chưa rõ, copperplate nghiêng tương phản cao, H có nét vung… 400, 235 (cao H kể nét vung), rộng 820 lúc to nhất, thân #FF9DB6, đuôi trái và mép #C2203F, phải #F0566F
- Khoá: Chân Some y 488 gốc, chân Homes y 650. Nét vung ngang của H đè lên nửa dưới chữ S khoảng 60 px. Homes thò trái Some 298 px, mép phải hai dòng gần bằng nhau (x 888 và 905). Đỉnh nét vung cao hơn chân Some khoảng 65 px.
- Chất liệu: Homes có chuyển sắc theo nét + mép đỏ mảnh 2-3 px + quầng đỏ hai tầng: sát chữ khoảng 12 px #D01038, loang 60-80 px đỏ rượu #5A0015 hoà vào vùng tối phía sau. Some trắng phẳng, không quầng.
- Vào: don_vi: dòng, hai dòng ngược chiều · huong: Some từ mép phải sang trái, Homes từ mép trái sang phải · quang_px: Some khoảng 550 (từ ngoài mép phải), Homes trên 750 · nhoe: trục ngang, khoảng 60-80 px ở khung đầu, hết sau 7-8 khung · mo_tu: 1 (vào từ ngoài khung, chỉ nhoè làm nhạt) · co_tu: 1 · xoay_tu: 0 · dai_ms: 500-570 · so_khung_30: 15-17 · giat: nhanh rồi chậm dần, không nảy. Some còn thiếu theo khung (px): 552, 405, 304, 235, 178, 144, 106, 80, 62, 46, 31, 21, 10, 8, 0; mỗi khung còn khoảng… · le_ms: 0-33 · khac: Homes vào ở dạng đỏ sẫm tắt đèn #8C1022, chữ rời; từ +330 tới +670 khép giãn chữ và sáng dần…
- Giữ: Co dần theo máy lùi: Homes rộng 820 lúc 0.61 s, 775 lúc 0.85 s, 700 lúc 1.09 s (khoảng 23-30% mỗi giây); Some 505, 495, 445. Giãn chữ Homes vẫn khép dần nên co nhanh hơn Some.
- Ra: cach: mờ dần · quang_px: 0 · dai_ms: 200 (từ +933 tới +1133) · thu_tu: cùng lúc; quầng tắt cùng chữ
- Không gian: Sau người. Đầu và tóc che chữ m, nửa chữ o của Homes (khoảng 230 px bề ngang), đỉnh đầu chạm chân Some. Mặt phẳng song song máy.

**096-calligraphy-script-behind-body** · «Thank you / to every client» · video `7672388435298094366` giây 35 đến 37 · độ tin cao
- Chữ: «Thank you» chưa rõ, thư pháp copperplate, T vung hai nét, h k nối… 400, 172 (cao T), khoảng 85 (cao chữ x), rộng 810, #FFFFFF hơi ngà #FBF8EE; «to every client» sans hình học mảnh, chưa rõ, giống Gilroy Light / Poppins… 300, 57 (cao chữ x), 70 (cao nét l), #FFFFFF
- Khoá: Chân Thank you y 788, chân dòng nhỏ y 963, cách 175 px. Dòng nhỏ x 195-868, từ giãn rộng để 'every' rơi đúng thân người, 'client' bên phải tay. Đuôi y của you thò xuống y 858 nằm khe phía trên 'client', hở khoảng 35 px.
- Chất liệu: Đặc trắng, bóng mềm rất nhẹ. Quanh 'you' nền lá được làm sáng ấm (vầng sáng ngà khoảng 100 px) hoà vào bokeh. Không viền.
- Vào: don_vi: Thank you: cả khối dính cú lia; dòng nhỏ: từ · huong: khối lớn từ phải sang trái theo máy; từ nhỏ từ dưới lên · quang_px: khối lớn trên 320 (đo từ +367, trước đó đã lướt); từ nhỏ 145-330 · nhoe: khối lớn: ngang trên 100 px ở +333, còn 40 ở +467, hết khoảng +700; từ nhỏ dọc khoảng 40 px · mo_tu: khoảng 0.4 · co_tu: khối lớn khoảng 0.9 lên 1 · xoay_tu: khối lớn: khoảng -6 độ, võng qua +4 độ ở +600, về 0 ở +1000 · dai_ms: khối lớn khoảng 670; từ nhỏ 330-400 · so_khung_30: 20; 10-12 · giat: nhanh rồi chậm dần. Mép trái Thank còn thiếu (px): 324, 200 (+500), 123 (+600), 57 (+700), 23 (+800), 0 (+1000). 'to'…
- Giữ: Đứng yên, người bước ngang nên phần bị che đổi dần từ chữ a-n sang n-k.
- Ra: cach: cắt cứng (-533 còn, -500 mất), phụ đề 'that' thế chỗ · quang_px: 0 · dai_ms: 33 · thu_tu: cùng lúc
- Không gian: Kẹp người giữa hai lớp: Thank you sau đầu (che khoảng 120 px), to every client trước thân. Song song máy.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/017-script-behind-head-red-glow/`, `work/2026-12-24-chu-melissaorta/day/096-calligraphy-script-behind-body/`

Luật chung: `../QUY-TAC-CHU.md`.
