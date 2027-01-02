# difference-blend-over-scene

Chữ đảo màu theo thứ nằm sau nó, như bị cắt lát theo khung cửa; người đứng trước chữ.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo lại 02/01/2027, anh Long duyệt 02/01/2027

## Tiếng

**B Gió sáng êm + G Tia điện nhỏ (Soft Whoosh + Electric Zap)** · kêu: gió lúc trồi; 3 tia điện theo chớp · vì sao: chữ cắt lát chớp ba cái. Mốc máy: `B@hien+2:1 G@chop3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Đo lại 02/01/2027 (thắng mọi số ở dưới)

- **Nhịp:** gốc 59,94 hình/giây; bảng trong mã theo khung 60, đọc ở `2k`. Cả câu vào một phát (`nhipGoc`, `mot-phat.json`): trồi từ dưới lên, từ to tắt ba lần, mỗi lần hai khung 60, rồi bay lên và mờ. Không có đoạn đứng hẳn.
- **Font:** Poppins Bold 700 cả hai dòng. Dòng nhỏ cỡ 84,2 giãn -0,0825; dòng to cỡ 144,4 giãn -0,091; bước dòng 87,65 px.
- **Viết hoa:** kiểu tự viết hoa cả hai dòng như gốc; từ có ² hoặc ³ giữ chữ thường.
- **Màu:** dòng to đảo thuần, màu hiện = 251 trừ màu nền, `tuyen: "sang"` kèm mức sàn (`mucSan`) cho chỗ đè chữ trắng; bóng khoét khỏi lòng nét. Dòng nhỏ trắng.
- **Chữ Việt:** dấu của dòng to không đè dòng trên (`deDau: 0`), dòng tự giãn.
- **Người:** ở gốc người đứng trước chữ.

## Công thức (đọc mắt, số cũ)

color #fff với mix-blend-mode difference: tường sáng ra than #38342F, khung cửa đen ra #C9C7CC, kính trắng ra đen, da cam ra xanh lam. HERE cao hoa 102 px, NOT trắng cao 60 px chồng 15 px. Vào translateY 90 px về 0 trong 18 khung, ease-out-expo, kèm 3 lần tắt đúng 1 khung ở khung 4, 6, 8. Giữ khoảng 7 khung. Ra translateY -260 px trong 18 khung tăng tốc, nhoè dọc 8-10 px, dòng to đi nhanh hơn dòng nhỏ.

## Khi nào dùng

Nền có mảng sáng tối rõ như cửa, khung, cột. Không dùng trên nền xám trung bình.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Gộp dấu và thân chữ thành một hình trước khi hoà trộn, kẻo chỗ chồng bị đảo hai lần.

## Số đo từng mốc

**038-slice-glitch-in** · «NOT / HERE» · video `7690573140879101215` giây 20.7 đến 22.6 · độ tin cao
- Chữ: «NOT» giống Poppins/Montserrat hoa (O tròn đều), chưa đủ nét để… 700, cao chữ hoa ~60, rộng ~160, #FFFFFF; «HERE» như trên 800, cao chữ hoa ~102, rộng ~304, trên tường: #38342F; trên khung cửa tối: #C9C7CC; trên kính…
- Khoá: NOT lệch trái, lề trái thụt vào ~32 px so với HERE. Chân NOT chui ~15 px vào đỉnh HERE; chỗ chồng hoá đen. Chân hai dòng cách ~87 px.
- Chất liệu: KHÔNG phải xé lát: HERE hoà trộn kiểu difference (chữ trắng trừ nền). Tường sáng cho ra than, khung cửa đen cho ra trắng, kính sáng cho ra đen, đè NOT trắng cho ra đen. Các 'lát' ngang chính là đường khung cửa phía sau và chúng đứng yên theo cửa khi chữ trôi qua. Bóng mềm dx ~4, dy ~4, nhoè ~4-6, đậm ~0.35.
- Vào: don_vi: cả khối · huong: lên · quang_px: ≥ 90 (đã đang vào ở +0) · nhoe: nhẹ ~6 px dọc ở +0 đến +67 · mo_tu: đang ~0.6 ở +0 · co_tu: 1 · xoay_tu: · dai_ms: ≥ 600 · so_khung_30: ≥ 18 · giat: nhanh rồi chậm dần: chân HERE (px) -12, -14, -11, rồi -7 mỗi khung, -4, -2, về 0 khoảng +600 · le_ms: không thấy · khac: HERE nháy tắt đúng 1 khung ở +133, +200, +267; NOT không nháy
- Giữ: ~+600 đến +830 gần như đứng, rồi bắt đầu nhích lên chậm dần nhanh: không có đoạn dừng hẳn, vào và ra nối thành một đường.
- Ra: cach: trôi lên và mờ · huong: lên · quang_px: ~260 tính từ lúc đứng · dai_ms: ~600 (tăng tốc) · nhoe: dọc ~8-10 px, tăng dần · thu_tu: HERE đi nhanh hơn NOT nên vượt lên che NOT (NOT chìm sau HERE từ -633)
- Không gian: Trên tường, sau đầu người (đầu che chữ E, R vài chục px lúc cúi). Phẳng, không phối cảnh.

**102-word-by-word-drop-out** · «Contact Me Today» · video `7617841189844290846` giây 40.1 đến 42.5 · độ tin cao
- Chữ: «Contact Me Today» chưa rõ, serif nghiêng, giống Source Serif 4 italic 500-600, cao chữ hoa ~70, cao chữ x ~52, rộng ~637, #FFFFFF
- Khoá: Một dòng ở y ~1155 khung gốc (ngang bụng). Khi chuyển động, ba từ xếp bậc thang.
- Chất liệu: Bóng mềm dx ~2, dy ~4, nhoè ~5, đậm ~0.4. Cụm trước: chữ HOME đổi màu theo nền (đen trên nền sáng, xanh lam trên cánh tay da cam, trắng trên áo đen): hoà trộn đảo màu, không phải chuyển sắc.
- Vào: don_vi: từ · huong: xuống · quang_px: ~155 · nhoe: không đáng kể · mo_tu: ~0.15 lên 1 trong ~10-12 khung · co_tu: 1 · xoay_tu: · dai_ms: ~600-700 · so_khung_30: 20 · giat: nhanh rồi chậm dần, đuôi rất dài. Contact (px): 33, 27, 22, 13, 9, 9, 7, 11 trong 2 khung, rồi 1-2 mỗi khung · le_ms: 100 (Contact +200, Me +300, Today +400) · khac: cụm trước mờ tại chỗ 4 khung, chồng thời gian với từ đầu
- Giữ: Đứng yên theo màn hình ~0.7 giây trong khi máy lia.
- Ra: cach: rơi xuống và mờ, từng từ · huong: xuống · quang_px: ~125 mỗi từ · dai_ms: ~300 mỗi từ · nhoe: rất nhẹ (<4 px) · thu_tu: Contact, Me, Today, trễ ~50-67 ms; Contact (px): 6, 6, 8, 10, 14, 18, 29, 33; mờ 1, 0.9, 0.8, 0.6, 0.4, 0.15
- Không gian: Trước người, lớp trên cùng, phẳng.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/038-slice-glitch-in/`, `work/2026-12-24-chu-melissaorta/day/102-word-by-word-drop-out/`

Luật chung: `../QUY-TAC-CHU.md`.
