---
loai: he-thong
cap_nhat: 2026-11-25
nguon: CLAUDE.md (PC) Hạ tầng, Bảo mật web và GitHub, Bài học bí mật; BAN_DO/20_van-hanh-su-co.md mục Runbook; kiểm kê 24/11; commit b03181e; đọc studio-health.sh
chu_so_huu: Claude PC
---
# Sự cố thường gặp và cách xử

Xem thêm [[dich-vu]], [[studio]], [[house]], [[cau-claude-bridge]], [[tong-quan-may]]. Hành động đổi dịch vụ (restart, plist, tunnel, xoá) là R3: chỉ làm khi anh nói rõ.

## Lỗi môi trường và cách tránh
| Triệu chứng | Nguyên nhân | Cách xử |
|---|---|---|
| Lệnh bị `Operation not permitted` khi chạy từ `~/Documents` (SSH hoặc launchd) | macOS TCC chặn thư mục Documents | Đặt thư mục làm việc ở `~/VScode/...`. KHÔNG dùng `~/Documents` cho phiên SSH |
| `git push` qua `origin` (https) báo keychain `-25308` | Keychain Mac khoá khi không có màn hình | Đẩy bằng remote `origin-ssh`: `GIT_SSH_COMMAND="ssh -o BatchMode=yes" git push origin-ssh <nhánh> < /dev/null`. Không đẩy `.env`, token, `.agents/config/*.yml`, video. Quét khoá trước MỖI lần push |
| `gh` chưa đăng nhập, PC không có git | Cấu hình | Làm git trên Mac |
| PowerShell 5.1 nuốt ngoặc kép khi gọi ssh | Cách truyền tham số | Dùng `mac-run.ps1 -Script @'...'@` (here-string, LF) hoặc ghi `.sh` rồi `\| ssh ... "bash -s"` |
| Lệnh trên Mac báo `command not found` (node, brew, gflow) | SSH không tương tác và launchd không nạp PATH Homebrew | `export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH` ở đầu script. Script chạy bằng launchd phải tự có dòng này (bài học 04/11: thiếu PATH làm `studio-health.sh` bắn Telegram mỗi 5 phút) |
| `ffmpeg`, `ssh`, `read` ăn mất phần script còn lại | Đọc stdin | Thêm `< /dev/null` |
| `screencapture` lỗi `could not create image from display` qua SSH | Thiếu quyền Screen Recording cho SSH | Dùng `~/claude-bridge/shot.sh` (Chrome thật). Quyền Screen Recording: chưa sửa |
| `command not found: timeout` | macOS không có `timeout` | `perl -e 'alarm 120; exec @ARGV' <lệnh>` |

## DSH và task
| Triệu chứng | Nguyên nhân | Cách xử |
|---|---|---|
| DSH ngắt giữa chừng, ghi file dài bị cắt, hỏng 3/3 lần | Trần `maxTokens`. Commit `b03181e` (25/11) nâng headless 16384 lên 65536 (đã thử Command Code nhận) | Chia task 1-3 hàm, `write_scope` hẹp. Task quá rộng thì giao lại một lần với phạm vi hẹp, cấm tái cấu trúc |
| Run không có RESULT | DSH chết hoặc ghi sai khoá JSON | Từ 24/11 18:41 `fallback-result.mjs` tự ghi RESULT `failed`. Mẫu JSON đúng: xem `$WS/.agents/result.schema.json` |
| DSH báo `does not declare image input` | Thiếu `input_modalities` trong config | Đã thêm 14/11. Đưa ảnh bằng đường dẫn tuyệt đối. Không sửa config (chứa khoá) |
| DSH sửa bộ kiểm cho qua | Bộ kiểm nằm trong vùng DSH ghi được | Từ 24/11 `verify-task.sh` kiểm `gate-lock.json` hash ngoài workspace. Xem [[cau-claude-bridge]] |
| Cần dừng khẩn mọi run mới | Công tắc | Tạo file `$WS/.agents/STOP` (bậc rủi ro: chưa xác minh). `run-task.sh` sẽ thoát mã 3 |
| Chi phí tăng nhanh, nhiều phiên | Subagent song song, goal auto-continuation | Không bật goal auto-continuation. Báo anh ngay |

## Dịch vụ
| Triệu chứng | Kiểm | Xử lý |
|---|---|---|
| Studio 4317 chết | `curl -s http://127.0.0.1:4317/api/health`; `tail -30 $WS/.agents/logs/studio.log` | `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio` (khi `/api/queue` trống). SRE cũng tự kickstart |
| Domain 502 hoặc 1033 | `ps` tìm cloudflared, log tunnel | Restart tunnel tương ứng, kiểm ingress yml (R3) |
| Job treo, không render | `.studio/jobs/<id>.log`, `hyperframes.lock` | Xoá lock chết hoặc để SRE gỡ. Lock mồ côi: `tools/core/render-lock.sh` (commit `67ce58c`) |
| 429 `queue_full` | `GET /api/queue` | Chờ job xong |
| Trang chủ mới lỗi | `curl` mã HTTP; `cat sokinl-ai/data/site.json` | `bash tools/studio-ci/rollback.sh` |
| FrameJam không mở | cổng 2400 | `npx -y framejam` (không có launchd) |
| DSH web 401 | Cookie hết hạn | Đăng nhập lại ở `dsh.sokinl.io.vn` (qua Cloudflare Access trước) |
| MCP framejam không lên | Log DSH | `failOnStartupError: true`; tắt dòng trong `tools/dsh-framejam/cordis.patch.yml` |
| Telegram `Polling Error` nhiều | `server.log` của House | Chưa xác minh nguyên nhân. Vô hại với xưởng |
| Cảnh báo ổ đĩa thấp mỗi ngày | `.agents/state/health-alert.state` | Từ 24/11 (P09) `disk_low` im 12 giờ. Dọn ổ thì xin lệnh anh |

## Ổ đĩa
- Ổ đầy là nguyên nhân gốc của nhiều sự cố. 17/11 từng còn 1,1 GB. Sau dọn 25/11 (xoá `~/ComfyUI`, tar đối chiếu ở `E:\luu-tru-mac\ComfyUI.tar`) trống khoảng 32-37 GB.
- Công cụ: `df -h /`, `tools/disk-top.sh`. Script dọn đã dùng: `~/claude-bridge/don-o-2511.sh`, log `~/cleanup-2026-11-25.log`.
- Còn khoảng 3,2 GB cache Brave/Zalo/CamScanner/Gemini chờ anh thoát app.
- Backup nội bộ giữ 2 bản; `backup.sh` đã sửa lỗi mảng không bọc ngoặc kép (17/11). Bộ thử `~/claude-bridge/checks/check-backup-retention.sh`.
- Xoá lớn: kiểm snapshot trước và hỏi anh. Bài học 31/10: dọn `scratch/` mất 2,2 GB không cứu được.

## Bí mật
- KHÔNG `cat`/`sed`/`head` file cấu hình có khoá, kể cả kèm lệnh che. Đêm 13/11 lệnh che lọt, token Command Code in ra transcript. Cần xem cấu trúc: `grep -c` hoặc in tên khoá.
- File chứa khoá (chỉ ghi đường dẫn): `$WS/.agents/config/*.yml`, `$WS/.agents/state/*.env` (`cmdcode.env`, `cloudflare.env`, `fosta.env`), `$WS/.agents/state/cc-chat.token`, `$WS/.agents/budget/budget.json`, `~/cf_token.txt`, `~/.cloudflared/` (credentials), `~/.ssh/`.
- Khoá SSH `~/.ssh/id_ed25519` là khoá cấp TÀI KHOẢN GitHub, vào được mọi repo của anh. Chỉ dùng cho `origin-ssh`.
- Khoá Command Code đã xoay 25/11 bằng `~/claude-bridge/p03-sync-env.sh` (script dùng một lần, đừng chạy lại). Báo cáo `BAN_DO/P03_xoay-khoa-command-code_2026-11-24.md`.

## Khi vẫn không rõ
Dừng, báo anh, không tự đoán làm tiếp (luật 3). Ghi sự cố vào log; không thử lại quá 2 lần (luật 6).
