---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §2; $WS/AGENTS.md §9
chu_so_huu: claude-team-pc
---
# Subagent Claude

Tầng 3. Claude con do [[chi-huy]] hoặc [[tang-2-claude-mac]] sinh ra.

## Dùng cho
- Phản biện độc lập (review khác author).
- Nghiên cứu song song, kiểm chéo nguồn.
- Việc chỉ đọc, đọc nhiều file.

## Model theo việc
| Việc | Model · effort |
|---|---|
| Mặc định | Sonnet · medium |
| Chỉ đọc, đo, kiểm kê | Haiku · low |
| Tổng hợp, quyết định khó | Opus · high |

## Giới hạn
- Trên 3 agent cùng lúc: phải anh gật.
- Ngày thường 1–2 agent.
- Hạn mức tuần dưới 30%: chỉ Haiku hoặc Sonnet low.
- Cấm fast mode, mức `max`.

## Luật khi chạy
- Chỉ ĐỌC trừ khi task nói rõ `write_scope`.
- Không in nội dung file có khoá. Chỉ ghi đường dẫn. Xem [[bi-mat]].
- Không đọc vùng cấm. Xem [[vung-cam]].
- Không đọc, chép, suy ra gu `ds-gu-anh-long` (chỉ khi anh gõ đúng `/ds-gu-anh-long`).
- Không có ký ức giữa các lần: mọi ngữ cảnh nằm trong file task.
- Trả về kết quả ngắn, có bằng chứng. Chưa kiểm thì ghi "chưa nghiệm thu".
- Review khác author: ai viết thì bên kia review.

## Khi nào KHÔNG dùng subagent
- Việc thi công khối lượng lớn: giao [[dsh-tho]].
- Việc chỉ gồm lệnh máy: chạy script detached, xem [[may-launchd]].
