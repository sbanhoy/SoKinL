# Task: Đọc log LaunchAgent studio, sre-daemon, claude-rc có exit khác 0 (chỉ đọc)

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
approved_at=2026-12-17T06:39+07:00
map_note=khong-doi: chỉ đọc log và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-log-agent-1217/**
qc=test -f .agents/runs/soat-log-agent-1217/REPORT.md
qc=test -s .agents/runs/soat-log-agent-1217/REPORT.md
-->

## Mục tiêu
Tìm nguyên nhân 3 LaunchAgent `com.sokinl.studio`, `com.sokinl.sre-daemon`, `com.sokinl.claude-rc` có exit khác 0 ghi trong NOW.md (06:39 ngày 17/12), chỉ bằng đọc log. Không restart, không sửa dịch vụ.

## Input
- `NOW.md` mục 5 (3 agent exit khác 0).
- Log của 3 agent (đường dẫn log trong plist hoặc `~/Library/Logs`, chỉ đọc).
- Lưu ý: exit `-15` là mã thoát lần trước, không phải bằng chứng dịch vụ đang chết; muốn khẳng định chết phải `launchctl list | grep <nhãn>`.

## Việc phải làm
1. Chạy `launchctl list | grep com.sokinl.` ghi PID hiện tại của 3 nhãn (chỉ đọc).
2. Tìm log của từng agent (chỉ đọc), trích dòng lỗi và thời điểm liên quan.
3. Riêng `com.sokinl.claude-rc` exit 1: nêu lỗi cụ thể nếu log đủ; thiếu log thì ghi rõ phần thiếu.
4. Ghi báo cáo `.agents/runs/soat-log-agent-1217/REPORT.md` (≤ 40 dòng) và `RESULT.md`/`RESULT.json` đúng hợp đồng.

## Acceptance (đo được)
- [ ] `REPORT.md` có bảng 3 dòng cho 3 agent: nhãn, PID hiện tại, mã exit, bằng chứng log, chẩn đoán, đề xuất.
- [ ] Không chạy lệnh restart/bật/tắt dịch vụ; không ghi ngoài `write_scope`.
- [ ] Mọi `qc=` pass.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Ràng buộc
- Chỉ đọc. Cấm `launchctl kickstart/bootstrap/bootout`, sửa plist, restart, gửi tin, chi tiền, gọi mạng ngoài.
- Không đọc file khoá; không in token.
