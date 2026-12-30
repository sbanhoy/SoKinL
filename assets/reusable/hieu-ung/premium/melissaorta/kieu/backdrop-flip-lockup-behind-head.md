# backdrop-flip-lockup-behind-head

Khối so le sau đầu người, màu chữ đổi theo nền sáng hay tối (vàng nghệ/vàng kem, navy/mint).

**Họ:** Khối chữ sau đầu · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, đo từng khung

## Tiếng

**B Gió sáng êm (Soft Whoosh)** · kêu: từ màu đầu tiên trồi · vì sao: trồi so le, chữ mềm. Mốc máy: `B@nhanh+3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đo từng khung 30/12/2026, gốc 110; anh Long duyệt 30/12)

Ba lớp nền / chữ / người. Bốn mảnh ĐỨNG THEO MÀN HÌNH, nền và người trôi phía sau nên màu chữ đổi liên tục. Số theo khung 30 hình/giây.

- **Chữ:** dòng 1 Castoro nghiêng ép 0,872, cỡ 95,6, trắng, từ thứ hai nâng 0,274 cỡ; dòng 2 Khối Đứng (`KhoiDungVN`, từ Inter Tight nét 600) ép 0,904, cỡ 192,8; dòng 3 Castoro nghiêng ép 0,911, cỡ 199,8; dòng 4 Inter Tight nghiêng nét 450 ép 0,966, cỡ 115,1.
- **Màu:** theo độ sáng nền ngay sau nét chữ, bằng đường cong trơn, không phải hai bậc. Dòng 2 từ kem (255, 250, 185) sang vàng nghệ (184, 148, 24); dòng 3, 4 từ xanh ngọc (191, 251, 251) sang xanh đậm (20, 54, 103). Bóng đổ thẳng xuống khoảng 5 px (bản đọc mắt cũ ghi xéo phải là sai).
- **Vào:** khung 0, 5, 14, 20 (từ thứ hai của dòng 1 ở khung 8). Dòng 1 và 2 từ dưới lên 66 và 227 px, dòng 3 từ trái 147 px, dòng 4 từ phải 150 px; nhanh rồi chậm dần, dòng 2 mất 17 khung, dòng khác 5 đến 8. Lúc mới vào màu còn nhạt rồi đậm dần.
- **Ra:** tan tại chỗ theo thứ tự đọc, mỗi mảnh khoảng 6 khung, vừa tan vừa ngả xám.
- **Mã:** `DoiNen` trong `nhom/khoi-dau-b.tsx`. Phải truyền ảnh nền của đúng khung đang chiếu, để nguyên tương phản.

## Khi nào dùng

Cảnh ngoài trời nhiều trời và cây, máy lia, người đi qua trước chữ.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Dòng đầu tự nhấc lên, dòng ba và bốn tự hạ xuống vừa đủ để dấu không bị từ khoá che. Chữ t đứng sau nguyên âm mang dấu sắc («nhất», «tốt») dùng dạng t thấp để dấu không đâm vào nhau.

## Số đo từng mốc

**110-behind-head-mixed-lockup** · «Just a / client / Voice / memo» · video `7656796951094070559` giây 2.1 đến 4 · độ tin cao
- Chữ: «Just a» serif nghiêng của cô, giống Times/Noto Serif Display Italic… 400, cao từ đỉnh J đến chân dòng khoảng 70 px (cỡ khoảng 100 px), #FFFFFF; «client» giống Poppins (chữ x bằng 0.75 thân, chấm i tròn, t cắt… 600, cao thân l 142 px, cao chữ x 106 px (cỡ khoảng 192 px),…, #B99C22 trên trời, #FFF3A0 chỗ qua cột điện tối; «Voice» như dòng 1, đậm hơn chút 500, cao chữ hoa 141 px (cỡ khoảng 205 px), rộng 354 px, #21427A trên trời, #A0F5E8 chỗ qua cây tối; «memo» chưa rõ, giống Helvetica Light Oblique 300-400 nghiêng, cao chữ x 66 px (cỡ khoảng 125 px), rộng 291 px, #2C5080 trên trời, mint trên cột
- Khoá: Chân: Just 145, a 116 (nâng 29 px), client 238, Voice 341, memo 319 px trong hộp. client cách Voice 103 px = 0.54 lần. Ba dòng so le: Just ở x 180, client bắt đầu 320, Voice bắt đầu 88 (lùi trái 232 px). Chấm i của Voice nhô lên nằm sát trái bụng c của client; đỉnh 'oice' chạm chân client. memo nâng 22 px so với chân Voice, mép phải 757 qua client 35 px.
- Chất liệu: Màu đảo theo nền: trên nền sáng ra màu đậm (vàng nghệ, navy), trên nền tối (cột, cây) ra màu sáng nhạt cùng họ (vàng kem, mint), thấy vân lá qua chữ. Không khớp Difference thuần (thử số không ra), coi như hai màu chọn theo độ sáng nền. Bóng mềm rất nhẹ, thẳng xuống khoảng 5 px (đo lại 30/12)
- Vào: don_vi: từ · huong: mỗi từ một hướng: Just từ dưới, client từ dưới, Voice từ trái, memo từ phải · quang_px: Just khoảng 40, client khoảng 190, Voice khoảng 50, memo khoảng 60 px · nhoe: theo hướng đi: client trục dọc khoảng 30 px, Voice và memo trục ngang khoảng 35 px · mo_tu: 0.1 đến 1 trong 6-8 khung; lúc mờ ngả vàng nhạt/mint, rõ dần mới thành vàng nghệ/navy · co_tu: 1.0 · xoay_tu: 0 · dai_ms: 200-270 cho Just, Voice, memo; khoảng 450 cho client · so_khung_30: 6-14 · giat: nhanh rồi chậm dần; client còn 191, 146, 119, 99, 77, 63, 52, 34, 31, 27, 18, 9, 5, 0 px · le_ms: Just +100, client +300, a +367, Voice…
- Giữ: Đứng yên theo khung trong khi máy và người lia; nhờ vậy cột và cây trượt dưới chữ làm màu đổi liên tục
- Ra: cach: mờ tại chỗ lần lượt theo thứ tự đọc · quang_px: 0 · dai_ms: khoảng 170-230 mỗi cụm · thu_tu: Just a +1067 đến +1233, client -667 đến -467, Voice memo -533 đến -367; lệch khoảng 130-200 ms
- Không gian: Trước trời, cột, cây; sau đầu người. Đầu che nửa dưới 'mem' rồi 'ice', tới khoảng 40-60 px, điểm che chạy theo người quay đi

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/110-behind-head-mixed-lockup/`

Luật chung: `../QUY-TAC-CHU.md`.
