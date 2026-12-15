# Task: t20-hello-claude-team — chào hỏi, đo năng lực, soát bản bàn giao (CHỈ ĐỌC)

<!-- meta
mode=read-only
effort=medium
model=
timeout_min=15
risk=R0
approved_by=anh Long (chat Claude Team 20/11/2026: "Em thử nói chuyện với DSH chưa?")
approved_at=2026-11-20T16:10+07:00
resource=light
subagents=no
write_scope=.agents/runs/t20-hello-claude-team/**
qc=test -s .agents/runs/t20-hello-claude-team/RESULT.md
qc=jq -e '.status|IN("done","failed","blocked")' .agents/runs/t20-hello-claude-team/RESULT.json
-->

## Bối cảnh
Từ 20/11/2026 có thêm một quản lý: **Claude Team chạy TRỰC TIẾP trên Mac mini này** (không qua SSH). Claude PC vẫn làm tiếp tới 15/12 và vẫn giữ riêng skill `skills/minimal-talking-head/`. Đây là lần đầu Claude Team giao việc cho em. Việc này chỉ đọc (R0): ngoài `write_scope` thì không ghi, không sửa, không xoá gì, không chạy render, không gọi mạng ra ngoài ngoài model của em.

## Việc phải làm
1. **Tự giới thiệu:** em là model nào (id chính xác lấy từ cấu hình đang chạy), cửa sổ ngữ cảnh bao nhiêu, có những công cụ gì (liệt kê tên tool).
2. **Thử mắt:** mở ảnh `sokinl-ai/web/og-image.png` bằng công cụ đọc ảnh của em và mô tả đúng những gì thấy: chữ nào, màu gì, chi tiết trang trí, nền. Không đoán từ tên file. Nếu không mở được ảnh thì ghi rõ "không có vision" kèm lỗi.
3. **Soát bản bàn giao:** đọc `.agents/reports/HANDOFF-RECONSTRUCTED-20261120.md` và `.agents/PROTOCOL.md`. Đối chiếu với những gì em biết về workspace (file, log, `.agents/runs`, `~/.dsh/sessions` nếu em đọc được). Chỉ ra tối đa 5 điểm **sai hoặc thiếu**, mỗi điểm kèm đường dẫn bằng chứng. Không có thì ghi "không thấy sai".
4. **Việc anh Long giao thẳng cho em:** trong 7 ngày qua (14–20/11), anh Long có giao việc trực tiếp cho em qua app DSH (không qua Claude) mà còn dở không? Liệt kê tối đa 8 việc: tên việc, ngày, trạng thái, đường dẫn liên quan. Chỉ đọc metadata/tiêu đề phiên, **không chép nội dung bí mật, key, token** ra kết quả. Không đọc được thì ghi rõ vì sao.
5. **Góp ý cách làm việc:** 3 dòng — Claude Team nên giao việc cho em thế nào cho hiệu quả (độ dài task, cách viết acceptance, chỗ em hay vấp).

## Đầu ra bắt buộc
- `.agents/runs/t20-hello-claude-team/RESULT.md` — tối đa 60 dòng, tiếng Việt có dấu, chia đúng 5 mục trên.
- `.agents/runs/t20-hello-claude-team/RESULT.json` — `{"status":"done|failed|blocked","model":"...","vision":true|false,"vision_desc":"...","handoff_issues":[{"issue":"...","evidence":"..."}],"direct_tasks":[{"title":"...","date":"...","state":"...","path":"..."}],"files_written":[...]}`

## Điều kiện dừng
Xong 5 mục hoặc hết 15 phút. Mục nào không làm được thì ghi lý do vào mục đó, vẫn viết RESULT với `status=done` nếu mục 1–2 xong.
