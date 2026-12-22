# Task: Đếm số đêm night-run ổn cho mốc NIGHT10 trước hạn 24/12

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
map_note=khong-doi: chỉ đọc sổ/chạy và ghi báo cáo đếm trong .agents/reports/dem-dem-night-run-on-1222
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/dem-dem-night-run-on-1222/**
qc=test -s .agents/reports/dem-dem-night-run-on-1222/REPORT.md
qc=grep -q "^| " .agents/reports/dem-dem-night-run-on-1222/REPORT.md
qc=grep -q "^## Kết luận" .agents/reports/dem-dem-night-run-on-1222/REPORT.md
-->

## Mục tiêu
Đo xem tới 2026-12-22 đã có đủ ≥10 đêm night-run ổn cho mốc `M2412-NIGHT10` (hạn 24/12) chưa. Chỉ đếm và báo cáo; thiếu bằng chứng thì ghi chưa nghiệm thu, không tự kết luận đạt.

## Input
- `NOW.md` (mục 1, mục 2, mục 6) và `map/kenh/lo-trinh.md` (bảng Mốc `M2412-NIGHT10`).
- `.agents/state/run-ledger.csv` (chỉ đọc các dòng liên quan night-run/night-*) và thư mục `.agents/runs/` gần đây (chỉ đọc metadata/tên + `RESULT.json`/`QC.json`).
- Không quét `.agents/tasks/`; không đọc bộ kiểm; không đọc file khoá.

## Việc phải làm
1. Nêu tiêu chí đếm rõ ràng: một "đêm ổn" = một ngày có run night-run kết thúc `done`, exit 0, mọi `qc=` PASS, không failed/blocked; nêu căn cứ từ ledger/NOW/RESULT.
2. Liệt kê từng đêm tìm được (ngày, tên run, trạng thái, QC, nguồn bằng chứng) và đếm tổng; nêu số đêm còn thiếu so với ≥10.
3. Nếu 24h qua có run failed (NOW nêu 2 run failed) thì ghi rõ có tính hay không theo tiêu chí và ảnh hưởng.
4. Ghi `.agents/reports/dem-dem-night-run-on-1222/REPORT.md` (≤ 30 dòng): bảng `| đêm | run | trạng thái | exit | QC | bằng chứng |`, số đêm ổn, mục `## Kết luận` (ghi chưa nghiệm thu nếu thiếu bằng chứng).
5. Không sửa dữ liệu đầu vào, không chạy lại run nào.

## Acceptance (đo được)
- [ ] `.agents/reports/dem-dem-night-run-on-1222/REPORT.md` tồn tại, có bảng markdown, số đêm ổn và mục `## Kết luận`
- [ ] Mỗi đêm/kết luận kèm nguồn bằng chứng; không đoán khi thiếu dữ liệu
- [ ] Không ghi file ngoài `write_scope`; không đụng `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
