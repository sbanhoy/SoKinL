# Task: F6 — research G1 cho 3 kit (farm, tech, comic)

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
approved_at=2026-11-03T16:40+07:00
write_scope=sokinl-ai/docs/research/**
qc=test -f sokinl-ai/docs/research/KIT-FARM-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-TECH-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-COMIC-2026-11.md
qc=grep -c "http" sokinl-ai/docs/research/KIT-FARM-2026-11.md
-->

## Mục tiêu
Viết 3 file research G1 cho 3 kit đang nợ: `farm` (bán nông sản), `tech` (tech brief), `comic` (comic hype). Mỗi file là hồ sơ nghiên cứu để người khác dựng video mà không cần hỏi lại.

## Input
- Mẫu bắt buộc: `sokinl-ai/docs/research/KIT-LIFE-PROBLEM.md` (đọc trước, bám đúng 5 mục).
- Luật kit: `sokinl-ai/docs/KIT-FORMATION-RULE.md`.
- Danh sách kit + mô tả: `sokinl-ai/app/kits.mjs` (khoá `farm`, `tech`, `comic`).

## Việc phải làm
1. Với mỗi kit, tìm ≥ 3 nguồn thật trên web: video mẫu cùng thể loại, số liệu ngành, hướng dẫn nền tảng. Mỗi nguồn ghi: URL, ngày truy cập, "lấy được gì", "độ tin".
2. Ghi lại khuôn nội dung đo được từ video tham chiếu (cấu trúc lời, nhịp đổi hình, quy tắc chữ trên màn hình, thời lượng).
3. Liệt kê claim bị cấm và disclosure bắt buộc của từng kit.
4. Mục **Luật tách (G2)**: bảng so với 2–3 kit gần nhất, nói rõ khác ở đâu.
5. Quyết định triển khai: engine, giọng, nhạc, tỉ lệ.

## Acceptance (đo được)
- [ ] 3 file đúng tên: `KIT-FARM-2026-11.md`, `KIT-TECH-2026-11.md`, `KIT-COMIC-2026-11.md`.
- [ ] Mỗi file ≥ 3 URL thật, mỗi URL trả về 200 khi mở.
- [ ] Mỗi file có đủ 5 mục, mục 4 có chữ "Luật tách".
- [ ] Không bịa số liệu: số nào không kiểm được thì ghi "chưa kiểm".
- [ ] Không đụng file ngoài `sokinl-ai/docs/research/`.

## Ràng buộc
- Tiếng Việt, đúng dấu, câu ngắn.
- Cấm chép nguyên văn tiếng Anh dài; dịch và tóm.
- Nếu công cụ web không mở được URL nào, ghi rõ ở RESULT và bỏ nguồn đó, không thay bằng URL đoán.

## Báo cáo cần có
- 3 file đã ghi; số URL mỗi file; URL nào mở được; phần nào "chưa kiểm"; rủi ro.
