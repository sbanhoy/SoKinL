# Task: Đọc log 3 LaunchAgent exit khác 0 trong workspace, ghi nhận nguyên nhân (không restart)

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
approved_at=2026-12-18T06:09:00+07:00
map_note=khong-doi: báo cáo đọc log, không đổi dịch vụ
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/doc-log-launchagent-1218/**
qc=test -s .agents/reports/doc-log-launchagent-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/doc-log-launchagent-1218/BAO-CAO.md
qc=grep -q "^| " .agents/reports/doc-log-launchagent-1218/BAO-CAO.md
-->

## Mục tiêu
Đọc log có sẵn trong workspace cho 3 LaunchAgent `com.sokinl.studio` (exit -15), `com.sokinl.sre-daemon` (exit -15), `com.sokinl.claude-rc` (exit 1) như NOW.md mục 5 ghi, để ghi nhận nguyên nhân hoặc thiếu bằng chứng. Bổ sung cho task `kiem-pid-launchagent-1218` (chỉ kiểm pid): task này chỉ đọc log và báo cáo, không khởi động lại và không bật/tắt dịch vụ.

## Input (chỉ đọc, trong workspace)
- `logs/` hoặc `.agents/logs/` hoặc `.agents/state/` các file log có tên liên quan `studio`, `sre`, `claude-rc`, `launchagent` (nếu có)
- `NOW.md` mục 5 (mã exit gần nhất)
- `.agents/runs/` các `RESULT.md` gần đây có nhắc 3 dịch vụ trên (chỉ đọc nếu tồn tại)

## Việc phải làm
1. Tìm trong workspace các file log liên quan 3 dịch vụ trên (chỉ đọc; không đọc ngoài workspace, không đọc file khoá).
2. Với mỗi dịch vụ, ghi: có log không, đường dẫn, 3-5 dòng lỗi/exit gần nhất (trích nguyên văn ngắn), nguyên nhân đoán được nếu rõ.
3. Lập bảng `| dịch vụ | mã exit | có log trong workspace? | dòng lỗi gần nhất | nguyên nhân/ghi chú |` trong `.agents/reports/doc-log-launchagent-1218/BAO-CAO.md`.
4. Ghi mục `## Kết luận`: nguyên nhân nào có bằng chứng, nguyên nhân nào chưa đủ bằng chứng, việc cần làm tiếp (đưa phiếu restart nếu cần, không tự làm).
5. Không có log trong workspace thì ghi rõ "không có log trong workspace" và nêu nơi cần cung cấp để có bằng chứng; không đoán bừa.

## Acceptance (đo được)
- [ ] `.agents/reports/doc-log-launchagent-1218/BAO-CAO.md` tồn tại, có bảng 3 dịch vụ, có mục `## Kết luận`.
- [ ] Không ghi ngoài `write_scope`; không đọc file khoá; không gọi launchctl trong báo cáo trừ khi ghi rõ "chưa kiểm".
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ đọc log trong workspace và ghi báo cáo trong `write_scope`. Không restart/bật/tắt dịch vụ, không chạy launchctl, không mạng, không xoá.
- Không đọc file khoá (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`).
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
