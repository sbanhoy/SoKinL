# Task: P12 — sửa learnings.md: chữ/số trên màn hình do người duyệt chốt

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("OK, tiến hành đi em. Giao việc đơn giản cho DSH" — sửa 25 lỗi DSH, 24/11/2026)
approved_at=2026-11-24T18:30+07:00
resource=light
subagents=no
write_scope=content-kit/learnings.md
write_scope=.agents/runs/p12-learnings-nguon-su-that/**
qc=grep -q '^## Thứ bậc nguồn sự thật cho chữ và số trên màn hình' content-kit/learnings.md
qc=test "$(grep -c 'ĐÃ BÃI BỎ 2026-11-24' content-kit/learnings.md)" -eq 2
qc=grep -q 'Đo phổ để chốt nguyên âm' content-kit/learnings.md
qc=test "$(git diff --numstat content-kit/learnings.md | awk '{print $2}')" -le 4
qc=test "$(head -40 content-kit/learnings.md | grep -c 'Thứ bậc nguồn sự thật')" -eq 1
-->

## Bối cảnh
`content-kit/learnings.md` được skill video nạp vào mọi phiên. Trong mục `## 2026-11-01 (e)` có hai bài học tự mâu thuẫn với mục 1 và 6 cùng phần:
- mục 8 "**Đo phổ để chốt nguyên âm…**" kết luận "đá" bằng đo phổ, trong khi trang sách (vật thể thật) ghi "đò" và anh Long đã xác nhận "đò";
- mục 9 "**Đừng đổi chữ theo 1 câu nói ngắn của người duyệt nếu đo được bằng chứng ngược**" dạy máy thắng người duyệt.
Hai mục này khiến agent tin máy (OCR/ASR/đo phổ) hơn người duyệt (lỗi P12).

## Việc phải làm
1. Thêm một khối mới gần đầu file (trong 40 dòng đầu, ngay sau tiêu đề/đoạn mở đầu đầu tiên, trước mục ngày đầu tiên), đúng tiêu đề:
   `## Thứ bậc nguồn sự thật cho chữ và số trên màn hình`
   Nội dung 4–6 dòng, ý chính:
   1. Người duyệt (anh Long / người xem được bản gốc) chốt cuối cùng.
   2. Vật thể/nguồn gốc trong hình (trang sách, bao bì, dữ kiện người bán) đứng thứ hai.
   3. Máy (OCR, ASR, vision, đo phổ) chỉ để gợi ý và phát hiện mâu thuẫn, không bao giờ là nguồn cuối.
   4. Máy mâu thuẫn với người duyệt → nêu bằng chứng một lần, rồi làm theo người duyệt.
2. Ở mục 8 và mục 9 của phần `## 2026-11-01 (e)`: KHÔNG xoá chữ cũ. Chèn vào đầu dòng đầu tiên của mỗi mục đúng cụm `**[ĐÃ BÃI BỎ 2026-11-24 — xem "Thứ bậc nguồn sự thật" ở đầu file]**` rồi giữ nguyên phần còn lại. (Cụm này xuất hiện đúng 2 lần trong file.)
3. Không sửa chỗ nào khác của file. Diff chỉ được xoá/thay tối đa 4 dòng cũ (qc kiểm).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `AGENTS.md`, không sửa skill, không commit.

## Acceptance (đo được)
- [ ] 5 `qc=` đều PASS
- [ ] RESULT.md + RESULT.json ở `.agents/runs/p12-learnings-nguon-su-that/`
