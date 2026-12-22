# Task: Soát QC đỏ dot2-dong-goi-lo7-2112 (1/4 FAIL) và chỉ nguyên nhân

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-22T09:02:53+07:00
map_note=khong-doi: chỉ đọc QC và ghi báo cáo chẩn đoán trong .agents/reports/soat-qc-do-dong-goi-lo7-1222
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-qc-do-dong-goi-lo7-1222/**
qc=test -s .agents/reports/soat-qc-do-dong-goi-lo7-1222/REPORT.md
qc=grep -q "dot2-dong-goi-lo7-2112" .agents/reports/soat-qc-do-dong-goi-lo7-1222/REPORT.md
qc=grep -q "^| " .agents/reports/soat-qc-do-dong-goi-lo7-1222/REPORT.md
-->

## Mục tiêu
Chỉ ra tiêu chí QC nào đã trượt trong run `dot2-dong-goi-lo7-2112` (QC 1/4 FAIL, NOW mục 2), số đo được và nguyên nhân nghi, để chọn hướng sửa ở task sau. Task chỉ đọc và ghi báo cáo, không sửa gì.

## Input
- `NOW.md` mục 2 (QC đỏ `dot2-dong-goi-lo7-2112` 1/4 FAIL).
- `.agents/runs/dot2-dong-goi-lo7-2112/RESULT.md`, `RESULT.json`, `QC.json` và log QC (nếu có); nếu tên thư mục khác thì tìm trong `.agents/runs/` theo tiền tố `dot2-dong-goi-lo7` (chỉ đọc).
- `.agents/state/run-ledger.csv` để đối chiếu tên/trạng thái run.
- Không quét `.agents/tasks/`; không đọc bộ kiểm; không đọc file khoá.

## Việc phải làm
1. Mở run `dot2-dong-goi-lo7-2112`, ghi lệnh QC đỏ, mục QC FAIL, số đo kỳ vọng/thực tế (nếu log có).
2. Đối chiếu `RESULT.md`/`RESULT.json` để xác định nguyên nhân nghi; thiếu log thì ghi rõ chưa đủ bằng chứng, không đoán bừa.
3. Ghi `.agents/reports/soat-qc-do-dong-goi-lo7-1222/REPORT.md` (≤ 30 dòng): bảng `| mục QC | kỳ vọng | thực tế | nguyên nhân nghi | hướng sửa đề xuất |`, kèm mục `## Kết luận`.
4. Không chạy lại render, không sửa code, không xoá file, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-qc-do-dong-goi-lo7-1222/REPORT.md` tồn tại, nêu tên run `dot2-dong-goi-lo7-2112`, có bảng markdown và mục `## Kết luận`
- [ ] Không ghi file ngoài `write_scope`; không đụng `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl, không gọi `gflow`.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
