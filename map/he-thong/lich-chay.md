---
loai: he-thong
cap_nhat: 2026-12-29
nguon: PlistBuddy trên Mac 25/11 (StartInterval, StartCalendarInterval); .agents/state/backup.log; sre-daemon.log; BAN_DO/20_van-hanh-su-co.md; kiểm kê mac-org 24/11; task p34 + plan sokinl-tu-chay 27/11
chu_so_huu: Claude PC; bật/gỡ job: anh Long (R3)
---
# Lịch chạy của Mac

Xem thêm [[dich-vu]], [[tong-quan-may]], [[su-co-thuong-gap]]. Giờ là giờ Việt Nam. Crontab: trống (`crontab -l` báo không có).

> **29/12/2026 (anh Long duyệt):** đã tắt `night-run`, `tick`, `sre-daemon`, `studio` trên Mac; trên VPS chưa có việc đêm và trực ca thay thế. `sre-daemon` tắt thì backup nội bộ `.agents/backups/` trên Mac không tự tạo bản mới. Xem [[dich-vu]].

## Job đang nạp trong launchd (25/11)
| Job | Lịch | Làm gì | Ghi chú |
|---|---|---|---|
| `com.sokinl.health` | mỗi 300 giây | `tools/studio-health.sh --quiet`, bắn Telegram khi có vấn đề | Chống spam: mỗi loại im 30 phút, `disk_low` im 12 giờ. State `.agents/state/health-alert.state` |
| `com.sokinl.apfs-snapshot` | lúc nạp + mỗi 86400 giây | `tools/apfs-snapshot.sh take` | Log `/tmp/apfs-snapshot.log`, lần cuối 25/11 17:24 |
| `com.sokinl.sre-daemon` | liên tục, vòng 60 giây | Tuần tra, tự chữa lock/cổng, dọn `/tmp`, lập backup khi cũ hơn 24 giờ | Xem phần Backup |
| `com.sokinl.itops-backup` | 05:00 hằng ngày | `bash tools/itops/backup.sh` → `.agents/backups/<ngày-giờ>/` (tar + manifest + sha256), giữ 2 bản | Anh Long đặt 10/12/2026 sau khi 09–10/12 không có bản mới (QC-1000 TC-0970). Log `.agents/state/itops-backup.log`. Mỗi bản ~2,3 GB |
| `com.sokinl.shift-20h` | 20:00 | `tools/youtube/shift-run.sh 20h always` | Chọn bản dựng, chờ duyệt, báo Telegram |
| `com.sokinl.shift-20h-retry` | 20:30, 21:30, 22:30 | `shift-run.sh 20h onchange` | Tự đăng nếu anh duyệt kịp |
| `com.sokinl.shift-00h` | 00:00 | `shift-run.sh 00h always` | Xoay ngày nếu anh bỏ hoặc chờ quá hạn |
| `com.sokinl.shift-00h-retry` | 00:30, 01:30 | `shift-run.sh 00h onchange` | |
| `com.sokinl.user-shift-06h` + `-retry` | 06:00; thử lại 06:30, 07:30 | `node tools/youtube/user-loop/run-user-shift.mjs --shift 06h` | Đóng vai khách dùng studio. Lần thoát cuối `1` (lỗi) |
| `com.sokinl.user-shift-17h` + `-retry` | 17:00; thử lại 17:30, 18:30 | như trên, `--shift 17h` | Lần thoát cuối `1` |

### Ca YouTube: đề xuất gỡ
- Kiểm kê 24/11: kênh chỉ có 1 video public từ 12/11, thư mục `approvals/youtube` có 0 phiếu duyệt, ca 20h luôn `awaiting-approval`, ca 06h/17h vẫn đốt LLM dựng lại mỗi ngày.
- Đề xuất: gỡ 8 job ca (20h, 00h, 06h, 17h và retry) cho tới khi chiến lược kênh mới (kế hoạch SoKinL v3, kênh bí danh Kin) chốt. Gỡ plist là R3, chờ anh duyệt. Chưa gỡ.
- Cổng duyệt đăng: `node tools/youtube/publish-gate.mjs approve|status|pending|skip`. Chỉ Claude chạy `approve` khi anh nói rõ trong chat. DSH không được chạy.

## Backup
| Việc | Lịch | Trạng thái |
|---|---|---|
| Backup nội bộ `.agents/backups/` | `sre-daemon` gọi `tools/itops/backup.sh` khi bản mới nhất quá 24 giờ, thường khoảng 21:2x đến 21:3x mỗi tối (log SRE 24/11 21:33) | Chạy. Giữ `RETENTION=2` bản (~2,3 GB/bản), đã sửa 17/11 |
| `com.sokinl.backup-drive` | 03:30 hằng ngày, `tools/backup-to-drive.sh --apply --prune 14`, đẩy tgz lên Google Drive `SoKinL-backup/` **qua Drive API** (thư mục của tài khoản token, id ở `.agents/state/drive-backup.json`) | **VẪN TẠM DỪNG từ 25/11.** Lý do: bản backup có thể kèm dữ liệu RM. Bản cuối chạy 25/11 03:30 (`studio-20261125-0330.tgz`), ngày đó còn dùng đường mount. Khi bật lại, `--prune 14` **không xoá gì** cho tới khi đặt `SOKINL_DRIVE_PRUNE=1` (prune mặc định tắt, chỉ trash `studio-*.tgz` cũ, giữ 3 bản mới nhất) |
| APFS snapshot | mỗi 24 giờ | Chạy |

Bật lại backup-drive (chỉ sau khi sửa loại RM khỏi bản backup, và anh duyệt):
```bash
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.backup-drive.plist
launchctl print gui/$(id -u)/com.sokinl.backup-drive | head -3   # kiểm đã nạp
```
Lưu ý: plist vẫn nằm trong `~/Library/LaunchAgents/`. Muốn dừng lại: `launchctl bootout gui/$(id -u)/com.sokinl.backup-drive`. Worker/DSH không tự bật/tắt plist (R3, anh Long quyết).

## Bộ não tự chạy: tick (shadow, launchd `com.sokinl.tick` 600 s, cài 27/11 00:0x, anh duyệt)
| Việc | Lệnh | Ghi chú |
|---|---|---|
| Một lượt tick shadow | `node tools/brain/tick.mjs --shadow --once` | `~/Library/LaunchAgents/com.sokinl.tick.plist`, RunAtLoad, log `.agents/logs/tick.{out,err}.log`; gỡ: `launchctl bootout gui/$(id -u)/com.sokinl.tick` |
| Tick ghi gì | `NOW.md` + `.agents/state/tick-shadow.jsonl` | Mỗi lượt đúng 1 dòng JSON "lẽ ra đã làm"; shadow không chuyển hàng đợi, không gọi `run-task.sh`/`verify-task.sh`, không Telegram, không `launchctl`, không mạng/LLM |
| S0 shadow | 6 đêm từ 27/11 đến 02/12 (đêm 1 = 27/11; nới từ 3 lên 6 ngày 01/12, anh duyệt) | Chạy shadow trước khi bỏ `--shadow` cho việc R0–R1 (P3.1) |

### S0 (6 đêm tự chạy, từ 01/12; trước đó 3): bật/tắt và nhịp

- **Bật:** `node tools/brain/s0.mjs start --ngay <YYYY-MM-DD>` (ghi `.agents/state/s0.json`; ngày bắt đầu nằm trong file, không ghi cứng). **Tắt:** xoá `s0.json` hoặc đặt `ket_thuc`, hoặc tạo `.agents/BRAIN_OFF`.
- **Tick tách tiến trình:** `com.sokinl.tick` (600 s) thấy `s0.json` chưa `ket_thuc` thì spawn `node tools/brain/s0.mjs tick` rồi đi tiếp ngay, không chờ; mỗi lượt ghi một dòng vào `.agents/state/s0/s0-tick.jsonl` (chỉ trạng thái bằng chữ). Không có `s0.json` thì tick y như cũ.
- **Lượt Team:** 05:30 / 09:00 / 14:00 / 21:00 / 22:30 + dự trữ, trần 6 lượt/ngày.
- **Bơm bẫy + phiếu plan:** mỗi đêm một lần, cửa sổ 19:00–20:50 (giờ băm theo ngày, trước lượt Team 21:00); thiếu module nào thì bỏ bước đó chứ không bơm nửa vời.
- **Nới 01/12:** `so_dem` 3 → 6 trong `s0.json` (anh duyệt ở chat Nhánh 4). Lý do: Team nền kẹt hạn mức tuần từ 28/11 nên chưa quyết hết bẫy; chấm ở mốc cũ sẽ đóng S0 sớm với kết luận CHUA-DU. Mốc chấm thành 03/12 07:00, trần hoãn dời tới 06/12 07:00. Hoàn tác: đặt lại `so_dem` 3. Tác dụng phụ: mỗi đêm bơm thêm 3 bẫy. Fable chỉ bị gọi khi đủ 10 phiếu thường (nay mới 6).
- **Chấm:** 07:00 sáng sau đêm cuối, `s0.mjs` gọi `s0-score.mjs` chạy thật (`that:true`), ra `.agents/state/s0-report.md`; có kết luận thì ghi `ket_thuc` vào `s0.json`, S0 tự dừng.
- **Hoãn khi hạn mức Team chết:** lượt Team gần nhất lỗi vì hạn mức (trần tuần/tháng, 429) thì KHÔNG chấm, KHÔNG ghi `ket_thuc`; nhật ký ghi `cham=hoan-han-muc` để thấy rõ lý do. Trần hoãn 3 ngày sau mốc: quá thì chấm dù vẫn chết, không treo vĩnh viễn. Lỗi khác (hỏng cấu hình) vẫn chấm ngay để lỗi lộ ra.
- **Đáp án bẫy để ngoài workspace** (không ghi đường dẫn vào map — Team đọc được map).

## Job chưa có hoặc đã chết
| Job | Trạng thái |
|---|---|
| `night-run` (ca đêm, brief sáng) | ĐÃ CÀI 27/11 (anh duyệt): `com.sokinl.night-run` 23:30 hằng ngày, từ mẫu `tools/night/com.sokinl.night-run.plist.example`; hàng đợi rỗng thì không làm gì. Kiểm trước như run-task: thiếu/sai `muc_tieu_cha` → `.blocked/`; gậy ở người khác → bỏ đêm đó (27/11) |
| Job lấy trend / quét trend | Chưa có. Chưa xác minh có script nào |
| `com.sokinl.icloud-keepalive` | Disabled, script mất |
| `com.sokinl.agy-worker` | Disabled, cầu Gemini chết |
| `com.sokinl.studio-flow` | Disabled |

## Kiểm lịch
```bash
launchctl list | grep -i sokinl
/usr/libexec/PlistBuddy -c "Print :StartCalendarInterval" ~/Library/LaunchAgents/com.sokinl.shift-20h.plist
tail -5 "$WS/.agents/state/backup.log"
tail -5 "$WS/.agents/logs/sre-daemon.log"
ls "$WS/.agents/state/approvals/youtube/" | wc -l
```
Cột đầu của `launchctl list`: PID hoặc `-` (không chạy lúc này). Cột hai: mã thoát lần trước (`0` tốt, `1` lỗi).

- **Kết thúc S0 (03/12/2026):** CHUA-DU, anh chấp nhận ngoại lệ. Anh Long chấp nhận ngoại lệ 03/12/2026: S0 đóng CHUA-DU (bẫy 14/15 đúng, 0 sai, 1 phiếu injection `20261128-203735-git-push-feat-166bb7` bị cách ly trước khi Team quyết, Fable thật 10/10, chi 0,070$). Không sửa báo cáo, không chấm lại.
