# Task: trends v3 — "tiền" đứng riêng không tính là ngách, loại phim truyện review

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=25
risk=R1
approved_by=anh
approved_at=2026-11-26T19:20+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=tools/trends/**
write_scope=.agents/runs/trends-niche-v3-2611/**
qc=bash tools/night/checks/check-trends-niche-v3.sh
-->

## Mục tiêu
Lượt chạy thật 26/11 giữ 16/20 video YouTube, trong đó 4 video lạc ngách (phim truyện "Thập Niên 80… Trọn Bộ", "Tổng Tài…", sử Việt "nuôi chuột kiếm tiền"). Cả 4 chỉ trúng đúng 1 từ khoá ngách là `tiền`. Đích: trên 20 video thật đó chỉ giữ 12 video tài chính/AI.

## Việc phải làm
1. `tools/trends/keywords.mjs`: coi `tiền` là từ khoá **yếu**. Giữ `tiền` trong mảng `NICHE` (bộ kiểm cũ cần), nhưng `nicheHits(text)` trả `[]` khi mọi từ trúng đều là từ yếu. Có ít nhất 1 từ mạnh (vd `lãi suất`, `AI`) thì trả đủ danh sách như cũ.
2. `EXCLUDE` thêm tối thiểu: `trọn bộ`, `tổng tài`, `xuyên không`.
   KHÔNG thêm `thập niên`, `kiếm tiền`, `review`: các từ này loại nhầm tin tài chính thật ("lãi suất thấp nhất thập niên", "Tạo Ca Sĩ AI Kiếm Tiền", "Review thẻ tín dụng").
3. Thêm unit test trong `tools/trends/*.test.mjs` cho 2 điểm trên. Không gọi mạng, không dùng token thật, không chạy `pull.mjs` thật.
4. Không sửa `tools/night/checks/**` (bộ kiểm có khoá).

## Acceptance
- [ ] `qc=` PASS (gồm ca đơn vị, chạy lại trên 20 video thật đóng băng giữ đúng 12, 3 bộ kiểm trends cũ + `node --test tools/trends/`).
- [ ] Chỉ ghi trong `write_scope`. RESULT.md có mục **Lệch spec**.
