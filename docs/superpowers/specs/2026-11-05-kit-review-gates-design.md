# Thiết kế: gate A/B cho kit Review nhà (agentvid-house-review-9x16)

Ngày: 2026-11-05 · Trạng thái: anh Long duyệt 2026-11-05, đã thi công (thêm luật pháp lý + tiến độ bàn giao theo yêu cầu)

## Vì sao

`aiReview` của studio gọi `<skill>/scripts/review-script.py` (gate A) và `<skill>/scripts/review-ui.py`
(gate B) cho các kit có reviewer riêng. Skill `agentvid-house-review-9x16` chỉ có `SKILL.md` + `template/`,
không có `scripts/`, nên gate A/B của kit Review nhà bị bỏ qua (từ 2026-11-05 studio nói thật là "bỏ qua,
không stamp" thay vì tick ✓ giả). Kit này đang là kit duy nhất không có reviewer.

## Mục tiêu

1. `review-script.py`: kiểm nội dung `project.json` trước khi render, bắt đúng 5 luật của kit.
2. `review-ui.py`: kiểm khung hình đã render (Pillow), xuất contact sheet để người duyệt mở xem.
3. Cả hai ghi report vào `<project>/review/`, KHÔNG tự stamp pass (người duyệt stamp tay như hiện nay).

## Không làm

- Không tự stamp pass, không gọi model AI trong 2 script này (deterministic).
- Không sửa `tools/house-review/build.mjs` ngoài phần đọc report.
- Không đụng UI studio.

## Gate A — luật kiểm (error = fail gate, exit 1)

1. Mỗi số hiện trên hình (hook/map/stats/chips/price/outro) phải có mục `sources[]` với URL + ngày truy cập.
2. Giá phải có chuỗi "giá tham khảo" + tháng (`11/2026`), không được viết như báo giá chào bán.
3. Km/phút trong `map-spokes.json` phải là số thực, và mỗi spoke phải có `km` + `phut` (thiếu = error).
4. Credit cảnh kết phải nêu nguồn (khớp `sources`), không để trống.
5. Ảnh AI phải có dòng disclosure (nếu `scenes.*.imgAi` bật).
6. Không có claim tuyệt đối ("tuyệt đối", "chắc chắn", "cam kết sinh lời", "100%").

Warning (không fail): số nói trong VO mà không hiện trên hình; hook quá dài; cảnh không có ảnh/bản đồ;
tỷ suất thuê thiếu công thức.

## Gate B — luật kiểm khung hình

1. Đủ frame cho từng cảnh (hook, map, stats, chips, price, outro), đúng 720×1280.
2. Không frame nào trống (mật độ mực dưới ngưỡng trong dải nội dung).
3. Nội dung không lấn vào lề an toàn 4% (trừ nền).
4. Contact sheet `review/ui-contact-sheet.jpg` để người duyệt mở.

## Cách làm (đã cân nhắc)

| Cách | Đánh đổi |
|---|---|
| A. Viết mới từ đầu | Kiểm soát tốt nhưng lặp lại phần đã có (Pillow, contact sheet, schema) |
| **B. Copy `review-gate.py` + `review-ui.py` đã chạy, thêm loader + luật riêng của kit** | Giữ schema `review/gates.json`, ít rủi ro nhất — **chọn cách này** |
| C. Bỏ script, dùng reviewer AI đọc packet | Nhanh nhưng cần key, tốn token mỗi lần dựng, không deterministic |

## Chỗ đặt script (thực tế khi thi công)

`~/.claude/skills/...` bị sandbox của DSH chặn ghi, nên bản chính nằm ở
`tools/house-review/review-script.py` và `tools/house-review/review-ui.py`.
`aiReview` trong `sokinl-ai/app/server.mjs` dò theo thứ tự: `<skill>/scripts/<tên>` → `tools/house-review/<tên>`.
Khi có quyền ghi vào skill, chỉ cần copy 2 file vào `<skill>/scripts/` là đường dò đầu tiên tự dùng.

## Nghiệm thu

- Chạy trên `danh-gia-du-an-vinhomes-grand`: gate A exit 0 (dữ liệu đã đủ nguồn) hoặc lỗi đúng chỗ nếu thiếu.
- Tạo một bản copy cố tình sai (xoá `sources`, bỏ chữ "giá tham khảo"): gate A phải exit 1 và chỉ đúng dòng.
- Gate B chạy trên `out/frames` của dự án thật: ra `review/ui-review.json` + contact sheet, không crash.
- `aiReview` trong studio chạy lại: log ghi report đã tạo, không còn "bỏ qua gate".
