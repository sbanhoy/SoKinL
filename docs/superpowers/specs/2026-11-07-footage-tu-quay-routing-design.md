# Design ngắn — Đưa yêu cầu footage vào kit "Video tự quay" (2026-11-07)

## Ý và lý do

Anh Long: "Đưa vào video tự quay nha em." Sau khi khai tử trang Flow (cổng 4318), router
không còn nhánh nào cho yêu cầu dựng video từ **clip thật** — chúng rơi về Tech brief
(explainer đồ hoạ), sai hoàn toàn: người dùng đã có footage, cần cắt thừa + phụ đề karaoke + thẻ bum.
Kit `footage-bum` ("Video tự quay") đã có trong registry 41 kit nhưng auto-route chưa bao giờ chọn nó.

## Mục tiêu

- Câu có tín hiệu footage tự quay (quay điện thoại, talking-head, bóc băng, vlog, b-roll…) → kit `footage-bum`.
- Câu kiểu cũ của Flow ("phim AI", "quay bằng AI", "Veo", ref nhân vật) → cũng về `footage-bum`,
  kèm `missing` nói rõ cần clip tự quay thay vì trông chờ sinh clip AI.

## Không làm

- Không thêm radio `footage-bum` vào landing 8 kit (đụng UI công khai, §14.1 cần anh duyệt riêng).
- Không hồi sinh app Flow, không sinh clip AI.

## Cách làm (đã chọn)

Route qua chính `routeForKit("footage-bum", …)` để dùng đúng metadata kit (aspect 9:16,
voice `footage`, style mặc định `bang-kem`, runtime kẹp 45–60s), chỉ đè `reason/confidence/scores`.
Nhánh nhận dạng đặt sau `preFilterKits`, trước phân loại intent.

Đã cân nhắc và loại:
- Sửa classifier intent cho kit footage — phải đụng bảng điểm toàn cục, dễ lệch 41 kit.
- Thêm kit mới — trùng lặp `footage-bum` đã có, vi phạm luật "1 kit = 1 kỹ năng".

## Điểm còn để builder tự quyết

- Trọng số tín hiệu yếu (FOOTAGE_WEAK) và ngưỡng kích hoạt.
- Từ vựng tín hiệu mạnh: lấy từ kit + từ vựng Flow cũ.
