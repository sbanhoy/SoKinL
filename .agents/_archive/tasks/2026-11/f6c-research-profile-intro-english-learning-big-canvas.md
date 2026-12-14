# Task: F6 — research G1 cho 3 kit (profile-intro, english-learning, big-canvas)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-03T16:55+07:00
write_scope=sokinl-ai/docs/research/**
qc=test -f sokinl-ai/docs/research/KIT-PROFILE-INTRO-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-ENGLISH-LEARNING-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-BIG-CANVAS-2026-11.md
-->

## Mục tiêu
Viết 3 file research G1 cho 3 kit đang nợ: `profile-intro` (giới thiệu hồ sơ 16:9); `english-learning` (dạy tiếng Anh); `big-canvas` (bản đồ tư duy 90-180s). Mỗi file là hồ sơ để người khác dựng video mà không phải hỏi lại.

## Input
- Mẫu bắt buộc: `sokinl-ai/docs/research/KIT-LIFE-PROBLEM.md` (đọc trước, bám đúng 5 mục).
- Luật kit: `sokinl-ai/docs/KIT-FORMATION-RULE.md`.
- Mô tả kit: `sokinl-ai/app/kits.mjs`.

## Việc phải làm
1. Mỗi kit tìm ≥ 3 nguồn thật trên web: video mẫu cùng thể loại, số liệu ngành, hướng dẫn nền tảng. Ghi URL, ngày truy cập, "lấy được gì", "độ tin".
2. Khuôn nội dung đo được từ video tham chiếu: cấu trúc lời, nhịp đổi hình, quy tắc chữ trên màn hình, thời lượng.
3. Claim bị cấm và disclosure bắt buộc.
4. Mục **Luật tách (G2)**: bảng so với 2–3 kit gần nhất.
5. Quyết định triển khai: engine, giọng, nhạc, tỉ lệ.

## Acceptance (đo được)
- [ ] 3 file đúng tên: `KIT-PROFILE-INTRO-2026-11.md`, `KIT-ENGLISH-LEARNING-2026-11.md`, `KIT-BIG-CANVAS-2026-11.md`.
- [ ] Mỗi file ≥ 3 URL thật, mở được.
- [ ] Đủ 5 mục, mục 4 có chữ "Luật tách".
- [ ] Số nào không kiểm được thì ghi "chưa kiểm", không bịa.
- [ ] Không đụng file ngoài `sokinl-ai/docs/research/`.

## Ràng buộc
- Tiếng Việt, đúng dấu, câu ngắn. Không chép nguyên văn tiếng Anh dài.
- Nếu không mở được URL, ghi rõ ở RESULT và bỏ nguồn đó.

## Báo cáo cần có
- 3 file đã ghi; số URL mỗi file; URL nào mở được; phần "chưa kiểm"; rủi ro.
