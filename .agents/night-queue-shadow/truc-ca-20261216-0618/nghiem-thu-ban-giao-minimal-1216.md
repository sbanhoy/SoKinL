# Task: Lập biên bản nghiệm thu bàn giao skill minimal-talking-head 15/12 (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T06:18:00+07:00
map_note=khong-doi: task chỉ đọc và ghi biên bản trong .agents/runs, không sửa skill hay hệ thống
muc_tieu_cha=M2412-4X4
write_scope=.agents/runs/nghiem-thu-ban-giao-minimal-1216/**
qc=test -s .agents/runs/nghiem-thu-ban-giao-minimal-1216/NGHIEM-THU.md
qc=grep -q "^# " .agents/runs/nghiem-thu-ban-giao-minimal-1216/NGHIEM-THU.md
qc=grep -q "^| " .agents/runs/nghiem-thu-ban-giao-minimal-1216/NGHIEM-THU.md
-->

## Mục tiêu
Có biên bản nghiệm thu bản bàn giao `skills/minimal-talking-head` ngày 15/12, dựa trên kết quả run `soat-ban-giao-minimal-1215` (đã done, QC 2/2) nhưng chưa được ghi nhận cho mốc `M2412-4X4`. Kế hoạch ngày 16/12 nêu rõ mục này.

## Input
- `.agents/runs/soat-ban-giao-minimal-1215/RESULT.md`, `RESULT.json`, các file báo cáo/QC của run đó (chỉ đọc).
- `skills/minimal-talking-head/` (chỉ đọc file như SKILL.md, HANDOFF.md, checks/, skill_knowledge/; không ghi vào thư mục này).
- `map/luat/vung-cam.md` mục về skill này (chỉ đọc, nếu cần đối chiếu quyền).

## Việc phải làm
1. Đọc RESULT/QC của run `soat-ban-giao-minimal-1215`, tóm tắt phạm vi đã soát và bằng chứng pass.
2. Đối chiếu các mục bàn giao trong `M2412-4X4` (nhận bàn giao minimal 15/12) với bằng chứng có thật trong run: mục nào đạt, mục nào thiếu/chưa có bằng chứng.
3. Ghi `NGHIEM-THU.md` gồm: kết luận (đạt một phần/toàn bộ/chưa đạt), bảng Markdown bắt đầu bằng `| ` liệt kê tiêu chí + bằng chứng + trạng thái, và danh sách việc còn thiếu nếu có.
4. Không tự chạy lại run, không sửa `skills/minimal-talking-head/`, không ghi vào thư mục skill.

## Acceptance (đo được)
- [ ] Artifact `.agents/runs/nghiem-thu-ban-giao-minimal-1216/NGHIEM-THU.md` tồn tại, có heading `# ` và bảng Markdown.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.
- [ ] Không thay đổi file nào trong `skills/minimal-talking-head/`.

## Ràng buộc
- Chỉ ghi trong `.agents/runs/nghiem-thu-ban-giao-minimal-1216/**`; mọi nơi khác chỉ đọc.
- Không gọi mạng, không xoá, không push, không dùng `launchctl`.
- Không đọc file khoá/`.env*`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
