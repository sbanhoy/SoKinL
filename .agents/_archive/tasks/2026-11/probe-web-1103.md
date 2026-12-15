# Task: Probe — worker có tự vào web được không

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=6
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-03T16:00+07:00
write_scope=.agents/tmp/**
qc=true
-->

## Mục tiêu
Trả lời dứt điểm: agent trong CLI này có tự truy cập Internet được không (mở URL, tìm kiếm), hay chỉ đọc được file trong workspace. Đây là câu hỏi hạ tầng, không phải task sản phẩm.

## Việc phải làm
1. Thử mở `https://example.com` bằng công cụ bạn có. Ghi lại: có mở được không, tiêu đề trang là gì.
2. Thử một tìm kiếm web bất kỳ (ví dụ "Vietnamese coffee export 2025"). Ghi lại: có ra kết quả không, 1 URL cụ thể.
3. Nếu không có công cụ web: nói thẳng "không có", đừng đoán nội dung trang.

## Acceptance (đo được)
- [ ] Trả lời đúng 3 dòng: `fetch=yes|no`, `search=yes|no`, `bằng chứng=<tiêu đề trang hoặc URL>`.
- [ ] Không bịa nội dung nếu không mở được.

## Báo cáo cần có
Đúng 3 dòng trên, không thêm.
