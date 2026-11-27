---
loai: phong-ban
cap_nhat: 2026-11-27
nguon: launchctl list trên Mac ngày 25/11; plans/claudeteam-th-suy-ngh-polished-fox.md §4, §5, §7
chu_so_huu: claude-team-pc
---
# Máy: launchd và script (tầng 5)

0 token. Việc lặp lại giao cho script, không giao LLM.

## Kiểm
`.\tools\mac-run.ps1 -Script 'launchctl list | grep -i sokinl'`

## Dịch vụ đang nạp (đo 25/11/2026)
Đang chạy (có PID):
- `com.sokinl.studio`: studio, cổng 4317.
- `com.sokinl.house`: House.
- `com.sokinl.dsh-web`: DSH web.
- `com.sokinl.sre-daemon`: canh dịch vụ mỗi 60 giây.
- `com.sokinl.tunnel-studio`, `com.sokinl.framejam-tunnel`, `com.sokinl.house-tunnel`: tunnel.

Theo lịch (không có PID là bình thường):
- `com.sokinl.health`, `com.sokinl.apfs-snapshot`.
- `com.sokinl.shift-00h`, `shift-00h-retry`, `shift-20h`, `shift-20h-retry`: ca YouTube.
- `com.sokinl.user-shift-06h`, `17h` và bản `-retry`: ca user. Trạng thái thoát gần nhất = 1 (lỗi). Nguyên nhân: chưa xác minh.

## TẠM DỪNG
- `com.sokinl.backup-drive`: dừng từ 25/11 vì bản backup có thể kèm dữ liệu RM. Không còn trong `launchctl list`.
- Bật lại chỉ sau khi sửa loại RM và anh duyệt (R3): `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.backup-drive.plist`.

## SRE daemon
- `tools/itops/sre-daemon.mjs`. Gỡ khoá chết, xoay log, tự khởi động lại cổng 4317 (tối đa 2 lần/10 phút). Cổng 4318 (Flow) đã chết, không còn canh.
- Rảnh thì gọi `tools/itops/backup.sh` khi bản mới nhất quá 24 giờ (~21:20). Giữ 2 bản.
- Trạng thái: `.agents/state/sre-status.json`.
- Canh gác `tools/itops/canh-tick.mjs` (p35, gọi ở Bước 3b mỗi vòng): tick im > 30 phút, hoặc House `polling`/`connected` hỏng liên tục > 30 phút → Telegram 1 lần/sự cố + báo hồi phục.
- Trạng thái canh gác: `.agents/state/canh-tick.json`; thử bằng `CANH_*` + `CANH_DRY_SEND` (`node tools/itops/canh-tick.mjs --once --json`), không gửi thật.

## Cầu giao việc (`~/claude-bridge/`)
- `run-task.sh`, `wait-task.sh`, `verify-task.sh`, `shot.sh`. Đã gắn `fallback-result` + `ledger-sync` + `token-log`. `result-check`: chưa gắn.
- Dừng khẩn cấp: tạo file `$WS/.agents/STOP`.

## Ca đêm (kế hoạch, CHƯA CÀI)
- Theo kế hoạch: 22:30–06:00 night-run (`tools/night/night-run.sh`), hàng đợi `.agents/night-queue/`. Hiện chỉ có `tools/night/com.sokinl.night-run.plist.example`, không có plist trong LaunchAgents (kiểm 25/11). Cài là R3, anh duyệt.
- Theo kế hoạch: 06:30 brief `.agents/reports/brief-<ngày>.md`. Chưa có vì night-run chưa cài.
- Trend 06:00 và 18:00: kế hoạch, chưa có (`tools/trends/pull.mjs` chưa viết).
- Tự dọn ổ 03:30: kế hoạch, chưa có. Tuân thủ 3 ngày dry-run trước.

## Luật
- Đổi plist, tunnel, domain là R3. Xem [[r0-r3]].
- Kế hoạch dịch vụ: gỡ 8 plist ca YouTube cũ, `agy-worker`, `gemini-provider`, `icloud-keepalive`. Chưa làm, anh duyệt từng lệnh.
- Một render mỗi lúc: `bash tools/core/render-lock.sh status|reap`.
- Mất điện: tự khởi động lại đang TẮT (chưa xác minh đã bật).
- Tránh dọn ổ 21:15–21:50 (giờ backup).
