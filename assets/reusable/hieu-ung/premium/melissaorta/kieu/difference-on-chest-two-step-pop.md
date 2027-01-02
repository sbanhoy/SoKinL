# difference-on-chest-two-step-pop

Chữ trắng trừ nền đè lên ngực người (da hoá xanh lơ, tóc hoá trắng), vào rồi mới phóng to thêm một nhịp.

**Họ:** Đảo màu nền · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, bản 071 đo từng khung 01/01/2027, anh Long duyệt 01/01; bản 076 chưa đo lại

## Tiếng

**H Bật tròn (UI Pop)** · kêu: nhịp phóng thứ hai · vì sao: phóng hai nhịp. Mốc máy: `H@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo đã dựng, bản 071 (mã: `nhom/khoi-dau-b.tsx`, hàm `khoiNem`; tia ở `TiaToa.tsx`)

- Câu mẫu đã duyệt: «_có_ | *ngay*». Phải có cụm `_giọng mềm_` thì mới ra bản này; không có thì ra bản Poppins (076).
- Font: `MoNemXien` (`NemXienVN-800.ttf`), nét dò từ khung gốc, chữ còn lại từ Newsreader Italic 800. Từ khoá cỡ 257,6, chữ thường 150,1 màu `#ECEBEA`.
- Nhịp (60 hình/giây): vào một phát, hai dòng cùng lúc. Từ khoá vào cỡ 0,745, chúc phải 4,5 độ, phóng lên 1 quanh khung 10-16, đu về thế chếch -2,7 độ trong khoảng 27 khung; chữ thường lướt 88 px từ trái trong 8 khung. Ra: từ khoá tắt phụt cùng tia, chữ thường mờ trong 3 khung.
- Tia: color-dodge toả từ giữa từ khoá, làm sáng cả cảnh, không phủ lên chữ thường.
- Khớp gốc 071, khung 19-46: lệch lớn nhất 0,45 / 0,91 px, góc 0,11 độ. Hai khung đầu quá mờ, vị trí là ngoại suy.
- Đặt dòng: bước gốc 0,4715 cỡ chữ khi mực không chạm. Từ khoá có chữ cao, chữ hoa, số hoặc dấu trên thì dòng nhỏ tự dời vào chỗ trống, hết chỗ mới nới dòng.
- Từ khoá nên một âm tiết: «Bình Thạnh» phải thu nhỏ nhiều mới vừa bề ngang.

## Công thức cũ (đọc mắt, chỉ để tham khảo)

Chữ trắng difference trên toàn video, không mặt nạ người. Serif nghiêng 900 thân 172 px rộng 454 px, hoặc Poppins 600 cao chữ x 88 px rộng 448 px. Nhịp 1: vào từ phải 25-50 px hoặc từ dưới 110 px trong 4-6 khung, cỡ ~0,75. Nhịp 2: scale 0,75-0,76 lên 1 trong 4 khung, bắt đầu ngay (071) hoặc sau ~270 ms (076). Từ phụ trắng thường cỡ 0,55-0,77 ngồi trên. Biến thể chữ hoa nghiêng: hiện từng ký tự lệch 20 ms. Riêng 071 thêm quầng sáng nền mềm bán kính ~200 px bật và tắt cùng chữ.

## Khi nào dùng

Khi người đứng trung hoặc cận, ngực và tóc làm nền; từ khoá cần cú nhấn thứ hai theo giọng.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Hiện từng ký tự phải tách theo ký tự NFC để dấu đi cùng chữ. Dòng phụ nâng thêm 0,35 cao chữ hoa.

## Số đo từng mốc

**071-glass-refraction-serif** · «my / land» · video `7711726345088224543` giây 0.6 đến 1.6 · độ tin cao
- Chữ: «my» serif nghiêng rất đậm như mốc 070, chưa rõ, gần Playfair… 900, cao chữ x 65 px, rộng 177 px, #F0EFEC, có chuyển sắc trắng ngà rất nhẹ; «land» như trên 900, thân l ~172 px, cao chữ x ~105 px, rộng 454 px, đảo nền: trắng trên tóc, xanh mòng két #7F9EA8 trên da,…
- Khoá: my ngồi giữa thân l và thân d, chân my y 180, đỉnh a/n y 195, hở 15 px; đuôi y chạm chữ n. my canh lệch trái 40 px so với tâm land.
- Chất liệu: Không phải khúc xạ: hình trong chữ trùng vị trí với nền, chỉ âm bản (mặt dây chuyền trắng hoá đen, da hoá xanh). Đó là DIFFERENCE với chữ trắng. Tổng nền+chữ ~280-318, cao hơn 255 vì đúng lúc đó cả vùng quanh chữ được đẩy sáng: đường nhựa cháy trắng, có tia loang ra trái dưới, tắt cùng khung với land. Tức có thêm một lớp quầng sáng/exposure quanh chữ, bán…
- Vào: don_vi: từ · huong: my từ trái sang, land từ phải sang · quang_px: my ~75 px, land ~25-50 px · nhoe: ngang, my tan thành vệt ~100 px ở ô đầu, hết ở +100 · mo_tu: 0,2 · co_tu: land 0,76 lên 1,0 ở nhịp hai · xoay_tu: 0 · dai_ms: 133 vào, 133 phóng · so_khung_30: 4 + 4 · giat: nhịp 1: trượt vào nhanh rồi chậm; nhịp 2: bề ngang land theo khung từ +133 (px gốc): 346, 353, 386, 428, 445, 454, 456 rồi giữ · le_ms: 33 · khac: ở +67 và +100 land còn xám mờ phẳng, tới +133 mới hoá đảo màu
- Giữ: Đứng yên ~200 ms.
- Ra: cach: land cắt cứng, my mờ 3 khung · quang_px: 0 · dai_ms: 33 và 100 · thu_tu: land trước, my sau
- Không gian: Trước ngực, đè lên tóc, da, cánh tay. Mặt phẳng.

**076-front-chest-split-tone** · «And the / REPO? rồi lineup» · video `7709501220599205150` giây 14.1 đến 16 · độ tin cao
- Chữ: «And the» sans hình học mảnh, giống Poppins Light (d tròn, t cắt… 300, cao chữ hoa ~67 px, rộng ~280 px, #FFFFFF; «REPORTED» giống Poppins Bold Italic 700, cao chữ hoa ~87 px, rộng ~534 px, đảo nền: gần đen trên đường trắng, trắng trên tóc, xanh lơ…; «lineup» Poppins (e, u, p tròn đều) 600, cao chữ x ~88 px, thân l ~112 px, rộng 448 px ở cỡ cuối, đảo nền: #2A2D2D trên đường, #EDF9F9 trên tóc, #7FB0C2 trên…
- Khoá: And the nằm sát trên REPORTED, chân And the chạm đỉnh REPORTED (chồng ~2-5 px), đè lên trên; thụt phải ~130 px so với R. lineup đứng một mình.
- Chất liệu: REPORTED và lineup là chữ trắng DIFFERENCE: tổng nền+chữ đo 274-298 gần hằng số từ nền 38 tới 250 (dư do cảnh tăng tương phản). Phần xanh lơ là da đảo màu, không phải kính. And the trắng thường, bóng nhẹ.
- Vào: don_vi: And the: từ; REPORTED: ký tự; lineup: cả từ · huong: And the từ dưới; REPORTED tại chỗ, quét trái sang phải; lineup từ dưới · quang_px: And ~70 px; lineup ~110 px · nhoe: lineup dọc ~20 px · mo_tu: 0 · co_tu: lineup 1 rồi phóng nhịp hai · xoay_tu: lineup +6 độ (chúc phải) về -3 độ · dai_ms: REPORTED 167; lineup vào 200 rồi phóng 133 · so_khung_30: 5; 6 + 4 · giat: REPORTED: +333 R, +367 REP, +400 REPO, +433 REPORTE, +467 đủ. lineup rộng theo khung từ +933 (px gốc): 329, 340, 344, 353, 385, 414, 429, 438, 448… · le_ms: ~20 ms mỗi ký tự; And +167, the +267 · khac: nhịp phóng của lineup đến sau lúc vào ~270…
- Giữ: lineup trôi nhẹ theo máy cầm tay.
- Ra: cach: And the + REPORTED mờ trong 2 khung; lineup bay theo cú quất máy · huong: lineup xuống trái · quang_px: ra khỏi hộp trong 4 khung · dai_ms: 67 và 130 · nhoe: chéo ~60 px · thu_tu: cùng lúc
- Không gian: Trước ngực, đè lên người. lineup nghiêng nhẹ theo vai.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/071-glass-refraction-serif/`, `work/2026-12-24-chu-melissaorta/day/076-front-chest-split-tone/`

Luật chung: `../QUY-TAC-CHU.md`.

**Nhánh Poppins (076), 02/01/2027:** dấu của từ khoá luôn hở dòng trên một sợi; dòng trên có đuôi g, j, p, q, y thì đo trọn đuôi rồi dòng dưới mới xếp. Hai màu đè nhau là ra vệt đen.
