# Task: Tìm nguyên nhân 4/4 QC FAIL của dem-dem-night-run-1216 và đề xuất bản vá

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T06:39+07:00
map_note=khong-doi: chỉ chẩn đoán và ghi báo cáo, không sửa code hay bộ kiểm
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/dem-night-1216-nguyen-nhan/**
qc=test -f .agents/runs/dem-night-1216-nguyen-nhan/NGUYEN-NHAN.md
qc=test -s .agents/runs/dem-night-1216-nguyen-nhan/NGUYEN-NHAN.md
-->

## Mục tiêu
Xác định nguyên nhân gốc khiến `dem-dem-night-run-1216` có 4/4 QC FAIL trong đêm 16/12, và chốt bản vá R0–R1 hẹp nhất. Task này chỉ chẩn đoán, không sửa code thật.

## Input
- Log, `QC.json`, `RESULT.md` của run `dem-dem-night-run-1216` (tìm trong `.agents/runs/`).
- Output 4 check FAIL của run (chỉ đọc; không sửa bộ kiểm).
- `NOW.md` mục 2 (QC đỏ 24h) và kế hoạch ngày 17/12 mục 2.

## Việc phải làm
1. Liệt kê đúng 4/4 check FAIL kèm mã lỗi/dòng lỗi trích từ QC output và log.
2. Truy nguyên nhân chung bằng bằng chứng (môi trường, dữ liệu vào, quyền, bàn giao, thời điểm). Nếu log không đủ để kết luận thì ghi rõ phần thiếu.
3. Đề xuất bản vá hẹp nhất: file cần sửa (chưa sửa trong task này), cách kiểm chứng, rủi ro. Nếu lỗi thuộc bộ kiểm thì ghi rõ, không sửa bộ kiểm.
4. Ghi `NGUYEN-NHAN.md` (≤ 40 dòng) và `RESULT.md`/`RESULT.json` đúng hợp đồng.

## Acceptance (đo được)
- [ ] `NGUYEN-NHAN.md` liệt kê đủ 4 check FAIL, mỗi check có lỗi trích từ output/log.
- [ ] Có ít nhất 1 nguyên nhân gốc kèm bằng chứng, hoặc ghi rõ chưa đủ log để chốt.
- [ ] Có đề xuất bản vá kèm lệnh kiểm chứng chạy lại được.
- [ ] Không sửa file ngoài `write_scope`; không sửa bộ kiểm; không chạy task thật.
- [ ] Mọi `qc=` pass.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Ràng buộc
- Không sửa `tools/night/checks/**`, không xoá file, không gọi mạng, không push, không launchctl.
- Không đọc file khoá; không in token.
