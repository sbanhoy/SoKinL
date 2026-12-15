# Task: Dọn sạch DeepSeek Connect (đã dừng 14/12, anh Long lệnh "dọn sạch luôn")

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T10:30+07:00
map_note=map/cong-cu/deepseek-connect.md
muc_tieu_cha=M-NEN
write_scope=tools/dsh-connect/**
write_scope=.agents/backups/dsh-connect-1214/**
write_scope=map/cong-cu/deepseek-connect.md
write_scope=.gitignore
qc=test -f .agents/backups/dsh-connect-1214/dsh-connect-data.tgz
qc=test -s .agents/backups/dsh-connect-1214/dsh-connect-data.tgz
qc=test ! -e tools/dsh-connect
qc=bash -c '! ps -axo command | grep -E "dsh-connect|chat-agent.mjs|duty.mjs" | grep -v grep | grep -q .'
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Gỡ hẳn thư mục `tools/dsh-connect/` (máy chủ phòng chat + duty + chat-agent, đã dừng bằng launchctl bootout ngày 14/12). Trước khi xoá phải sao lưu phần KHÔNG nằm trong git (không phục hồi được nếu mất).

## Input
- `tools/dsh-connect/` (36 file trong git; ngoài git: `data/`, `duty.json`, `.secrets/`).
- `map/cong-cu/deepseek-connect.md`, `.gitignore` dòng 161-163.

## Việc phải làm (đúng thứ tự, dừng nếu bước nào lỗi)
1. Xác nhận không còn tiến trình `dsh-connect`, `duty.mjs`, `chat-agent.mjs` (`ps`). Còn thì DỪNG, ghi vào RESULT, không kill.
2. Sao lưu: `mkdir -p .agents/backups/dsh-connect-1214` rồi `tar czf .agents/backups/dsh-connect-1214/dsh-connect-data.tgz -C tools/dsh-connect data duty.json .secrets` (mục nào không có thì bỏ qua, ghi lại). `chmod 600` file tgz. KHÔNG mở, KHÔNG in nội dung `secret.key`, `duty.json`, `.secrets/`, token `dsc_agent_*`; chỉ báo kích thước và danh sách tên file.
3. Kiểm tgz đọc được (`tar tzf`, chỉ đếm dòng), rồi `rm -rf tools/dsh-connect`.
4. `.gitignore`: xoá 3 dòng `tools/dsh-connect/...` (dòng 161-163 hoặc đúng 3 dòng đó nếu số dòng đã đổi).
5. `map/cong-cu/deepseek-connect.md`: thêm đầu file một khối "ĐÃ GỠ 14/12/2026 (anh Long)": lý do (dừng chạy nền, giảm tiến trình), chỗ sao lưu `.agents/backups/dsh-connect-1214/`, cách khôi phục (`git checkout -- tools/dsh-connect` + giải nén tgz). Không xoá phần còn lại của ghi chú. Chạy `python3 tools/map-lint.py map`.
6. KHÔNG đụng: `~/Library/LaunchAgents` (chỉ huy xử lý), `~/.cloudflared/house.yml`, mọi file `.agents/night-queue*` và `.agents/tasks/*` cũ nhắc tới dsh-connect (ghi vào RESULT danh sách file còn nhắc, không sửa), `sre-daemon`, `tools/llm/gateway.mjs`.
7. Không commit, không push.

## Acceptance (đo được)
- [ ] `tools/dsh-connect` không còn; tgz sao lưu tồn tại, khác rỗng, quyền 600.
- [ ] `.gitignore` không còn dòng `tools/dsh-connect`.
- [ ] Ghi chú map có khối ĐÃ GỠ; `map-lint` xanh.
- [ ] Tất cả `qc=` pass, không đụng file ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: kích thước tgz, số file đã xoá, danh sách file còn nhắc `dsh-connect` ngoài phạm vi.
