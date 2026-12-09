# BÁO CÁO & CHỈ THỊ: BÊ NGUYÊN (CLONE 1:1) TOÀN BỘ FRAMEJAM v7 VÀO SOKINL KIT STUDIO

**Ngày ban hành**: `2026-11-06`
**Người lập & Thi công**: Chỉ huy trưởng Gemini
**Phạm vi áp dụng**: Toàn bộ **40/40 bộ Kit** trên `studio.kimminso.com` (`sokinl-ai`)

---

## 1. Sự khác biệt giữa "Bản Mod cũ" và "Bản Clone 1:1 FrameJam v7 mới"

| Hạng mục | Bản Mod trước đây | Bản Clone 1:1 FrameJam v7 mới trong Kit Studio |
|---|---|---|
| **Hiển thị trong từng Kit** | Chỉ hiện sau khi dựng xong video; giao diện rút gọn | **Luôn hiển thị đầy đủ ngay khi mở bất kỳ Kit nào trong 40 Kit** (cả trước và sau khi dựng video) |
| **Ghim trên khung hình (`Multi-Pin & Canvas Capture`)** | Chỉ có 1 thẻ `<div id="fjPinBadge">` tạm thời, không lưu ảnh chụp có chấm ghim | **Multi-Pin (`#1, #2, #3...`) chuẩn FrameJam** (`draft` màu neon `#d4ff3a`, `sent` màu `#7cc4ff`, `resolved` màu `#4ade80`) + **Tự chụp khung hình `<canvas>` có vẽ chấm ghim `#d4ff3a` (`captureMediaWithPin`)** gửi thẳng lên server lưu thành `thumbs/<cid>.jpg` + **Floating Notes (`.fc-floating`)** ở góc dưới trái khung hình |
| **Thanh Timeline & Filmstrip (`Mg` + `fg` + `Eg`)** | Không có, chỉ dùng thanh `<video controls>` mặc định của trình duyệt | **12 khung hình Filmstrip tự trích xuất từ video (`extract12FilmstripFrames`)** + **Kéo chuột trên Filmstrip để chọn khoảng thời gian (`Range Comment` `[start..end]`)** + **Dải chữ đồng bộ ngay dưới Filmstrip (`Timed Word Strip .fc-words`)** + **Phóng to/thu nhỏ Timeline (`1×..12×`, `Cmd/Ctrl + Scroll`)** kèm thanh cuộn `.fc-zoom-bar` + **Hover Time Tooltip** + **Thanh Span & Marker số thứ tự** |
| **Điều khiển phát chính xác từng Frame (`.fc-controls`)** | Không có | **Play/Pause (`Space`/`K`)**, đồng hồ `0:00.00 / 0:00.00`, **Tốc độ phát (`1×, 1.25×, 1.5×, 2×, 0.5×` phím `S`)**, **Lùi/Tiến từng frame `1/30s` (`,`, `.` hoặc `←`, `→`; giữ `Shift` nhảy 30 frames)**, **Toàn màn hình (`F`)** |
| **Cột bên 3 Tab (`Comments` + `Transcript` + `Cảnh`)** | Chỉ có cột nhập 3 ô chữ từng cảnh | **Tab 1 `Comments (N)`**: Danh sách thẻ nhận xét đánh số, hiện nhãn mốc giây/khoảng giây/cảnh, hiện ảnh chụp khung hình có chấm ghim, bấm vào thẻ tự tua tới đúng giây, có nút **Sửa (`✎`)** và **Xoá (`✕`)** trực tiếp từng nhận xét.<br>**Tab 2 `Transcript`**: Phụ đề Karaoke từng từ (`span[data-i]`) tự sáng theo giọng đọc; **bấm vào từ bất kỳ để tua ngay tới từ đó**; **bôi đen một cụm từ bằng chuột để tạo Range Comment sửa đúng cụm từ thoại đó**!<br>**Tab 3 `Cảnh (Scenes)`**: Sửa trực tiếp Chữ trên hình (`on_screen_text`), Lời thuyết minh (`voiceover`), Hiệu ứng chuyển cảnh (`transition`) của từng cảnh |
| **Chế độ Storyboard (`Board` & `Panel`)** | Phải bấm nút mở tab ngoài | **Tích hợp trực tiếp trên thanh chế độ (`.fc-seg`)**: Chuyển mượt giữa **Board (Lưới toàn bộ các cảnh có hiện chấm ghim & số lượng comment)** và **Panel (Xem từng cảnh lớn, phím `B`, `←`/`→`, bấm lên ảnh cảnh để ghim toạ độ và chụp thumbnail)** |
| **Kho 30 Visual Styles & 18 Playbooks (`Catalog Picker`)** | Không có giao diện chọn trên Studio | **Đóng gói trọn bộ 30 Styles + 18 Playbooks gốc của FrameJam (`framejam-catalog-bundle.json`)** ngay trong Kit Studio, có ô tìm kiếm, lọc theo Khung hình (`9:16`, `16:9`, `1:1`), Nhịp điệu (`fast`, `medium`, `slow`), xem bảng màu swatch và bấm **Áp dụng Style / Playbook** 1 chạm |
| **Khung FrameJam React SPA Gốc (`Embed 1:1`)** | Phải chạy riêng `localhost:2400` | Nhúng toàn bộ `framejam-dist` (`index-C-R5yz4r.js` + `index-CK-RjDv3.css`) và **25+ API routes gốc (`/api/reviews/*`, `/api/presets/*`, `/api/playbooks/*`, `/api/picks/*`)** ngay trong `sokinl-ai/app/server.mjs` (cổng `4317` / `studio.kimminso.com`), có tab **⚡ FrameJam Gốc** mở ngay trong lòng Kit Studio mà không cần dịch vụ rời |
| **Quy trình Chốt & Dựng bản mới (`Dock & Batch Lifecycle`)** | Chỉ gửi 1 ghim tạm | Đầy đủ chu trình **`+ Thêm nhận xét (↩)`** -> **`✓ Finish review (⌘↩)`** (khóa batch nhận xét) -> **`↺ Edit comments (Reopen)`** (mở khóa sửa lại) -> **`📋 Copy Prompt`** (xuất Markdown chuẩn FrameJam) -> **`✨ Tạo bản v{N+1}`** (tự động ánh xạ toàn bộ các ghim, khoảng thời gian, cụm từ bôi đen trên Transcript, ghim Storyboard, ghi chú toàn video và chỉnh sửa cảnh vào `script.json`, `storyboard.json`, `media.json`, `framejam-style.css` rồi render `v{N+1}` giữ nguyên các bản cũ) |

---

## 2. Lệnh cài đặt & khởi động lại cho DSH / Anh Long

Chạy 1 lệnh duy nhất dưới đây để chép toàn bộ bản Clone 1:1 FrameJam v7 vào dự án và khởi động lại dịch vụ Studio:

```bash
bash /private/tmp/apply-framejam-full-clone.sh
```
