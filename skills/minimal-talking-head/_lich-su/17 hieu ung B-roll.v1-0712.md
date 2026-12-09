# 17 hiệu ứng B-roll (anh Long gửi 07/12/2026)

## Lời anh

Anh Long nói về B-roll Kin 2 v5 do Opus vẽ, nguyên văn:

> «tạm ổn, nhưng nếu gọi là đẳng cấp thì chưa … Chưa đẳng cấp vì chưa có hiệu ứng, chuyển động. Nếu em làm được 1 b-roll ví dụ có áp dụng 1/17 hiệu ứng trên mà đẹp, thì đó mới gọi là đẳng cấp.»

## Luật

1. **Mỗi FS, FS-T và B-roll vẽ bằng mã phải mang ít nhất 1 hiệu ứng trong danh sách dưới.** Hiệu ứng phải là cách kể nghĩa của câu nói. Ví dụ: tiền lãi tăng thì cho cột mọc lên.
   - Không đạt nếu cảnh chỉ có thẻ phẳng đứng yên kèm số đếm, kể cả khi đẹp. Bản v5 cảnh LaiKep bị trượt vì đúng kiểu này.
2. **Máy quay không đứng hình.** Phải có chuyển động 3D thật, như xoay quanh vật, cúi nhìn hay đẩy vào. Chỉ phóng 2D 1 → 1,045 thì không tính.
3. **Hiệu ứng vẫn tuân luật 14b.** Giàn phải có từ khung 0, mốc lời chỉ để điền. Không dùng hiệu ứng để lấp khoảng trống chờ lời.
4. **Không lặp một hiệu ứng quá 2 cảnh liền nhau.** Một video nên có 3–5 hiệu ứng khác nhau.
5. **Ghi tên hiệu ứng vào shotlist** cho từng cảnh, kèm cột `hieu_ung`.

## Danh sách

Anh chỉ gửi tên. Phần mô tả là cách em hiểu, **chưa được anh xác nhận**. Mục nào ghi «chưa chắc» thì phải hỏi anh trước khi dùng.

| # | Hiệu ứng | Em hiểu là | Hợp cảnh kiểu |
|---|---|---|---|
| 1 | Orbit | Máy quay bay vòng quanh một vật 3D | Thẻ, điện thoại, vật chính |
| 2 | Couch Wall | (chưa chắc) Tường nhiều khung hình hoặc ảnh xếp lớp | Hỏi anh |
| 3 | UI World | Giao diện app bung thành không gian 3D, máy quay đi giữa các thẻ UI | App ngân hàng, màn chuyển tiền |
| 4 | Frame Break | Vật hoặc người phá ra khỏi viền khung | Nhấn mạnh, cú sốc |
| 5 | Digital Zoom | Phóng vào chi tiết trong cùng cảnh quay (punch-in) | Số dư, dòng chữ nhỏ |
| 6 | Phone Mockup | Clip hoặc màn hình đặt trong điện thoại 3D đang xoay | Mở app, thông báo |
| 7 | Animated Checklist | Danh sách được tick dần theo lời | «2 cách», các bước |
| 8 | Headline Wall | Tường tít báo hoặc ảnh chụp màn hình xếp lớp | Bằng chứng, tin tức |
| 9 | Zoom-through | Máy quay lao xuyên qua vật để sang cảnh sau | Chuyển ý giữa 2 FS |
| 10 | **Chart Grow** | Biểu đồ mọc theo lời | Số tăng hoặc giảm theo thời gian. **Đã có mẫu.** |
| 11 | Pull-back Reveal | Mở cận chi tiết, rồi kéo lùi để lộ toàn cảnh | Lật ngược vấn đề |
| 12 | Background Removal | Tách người khỏi nền, đặt chữ hoặc đồ hoạ phía sau người | Hook, từ khoá lớn |
| 13 | Paper Cut | Đồ hoạ cắt giấy nhiều lớp, có bóng | Ẩn dụ, câu chuyện |
| 14 | Doodle | Nét vẽ tay động đè lên footage | Chỉ dẫn, khoanh vùng |
| 15 | Vertigo | Dolly zoom: chủ thể đứng yên, nền co giãn | Khoảnh khắc nhận ra |
| 16 | Cover Story | Bìa tạp chí, người nói làm ảnh bìa | Mở đầu, thẻ tên |
| 17 | Glass Typography | Chữ kính mờ nổi trên nền | Từ khoá, trích dẫn |

## Mẫu đã làm: Chart Grow (07/12/2026, Opus tự vẽ)

- **Cảnh:** Kin 2, n=26 LaiKep, lời «10 triệu mà 20 phần trăm thì 3 năm sau là bạn đã mất đi khoảng 8 triệu tiền lãi».
- **Mã:** `work/2026-12-06-kin-tap2-dung/remotion/src/kin2/kc/chartgrow.tsx`. Bản xem trong khung FS-T, có phụ đề cụm từ: `kin2/DemoChartGrow.tsx`, composition `DemoChartGrow`.
- **Video:** `work/2026-12-06-kin-tap2-dung/work/p4/broll-mau/laikep-chartgrow.v3.mp4`, dài 8,4 s, tiếng lấy từ v5.
- **Cách dựng:**
  - Mỗi cột là một hộp CSS 3D có mặt trước, hai cạnh và nóc. Cảnh dùng `perspective` 1700, với `transform-style: preserve-3d`.
  - Máy quay xoay `rotateY` từ −38° tới −10° và `rotateX` từ 26° tới 13°. Nó đẩy vào cột Năm 3 sau mốc «8».
  - Cột lãi của từng năm «chép» mức của năm trước rồi mọc tiếp, nên các cột thành bậc thang liền.
  - Đường đỏ nằm trên mặt phẳng trước của cột. Đầu đường bằng đúng mức lãi thật, và số đếm khớp với đầu đường.
  - Vệt sáng quét qua mặt cột 2 lần, ở mốc «20» và mốc «8». Sàn có lưới mờ, bóng tiếp đất dưới chân cột và quầng đỏ.
- **Giàn từ khung 0:**
  - Tiêu đề «Tiền lãi phải trả» với số «0» xám.
  - Chip lãi suất để viền đứt.
  - 4 chỗ cột mờ.
- **Lỗi đã gặp khi dựng:** đầu đường nội suy tới cột chưa mọc nên tụt xuống. Phải lấy toạ độ y từ giá trị thật, không lấy từ đỉnh cột kế tiếp.
- **Chưa:** anh chưa duyệt mẫu này, chưa ghép vào bản v6, chưa chạy `check-mth-fst.py` trên mẫu.
