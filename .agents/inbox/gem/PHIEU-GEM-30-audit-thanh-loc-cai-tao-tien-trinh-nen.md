# PHIEU-GEM-30: Audit, thanh lọc, cải tạo lại các tiến trình nền (chỉ soạn đề xuất + diff, chỉ huy áp)

- Bậc R1, mốc cha `M-NEN`. Báo cáo `work/2026-12-14-gem/BAO-CAO-GEM-30.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-14-30.md`.
- Nguồn lệnh: anh Long 14/12 ("audit, thanh lọc, cải tạo lại"). Cùng lúc anh đã dẹp 5 tiến trình DSH Connect (xem §Hiện trạng).
- **Anh Long duyệt trước (14/12, "C và D giao cho Gem làm luôn, không có tác dụng thì cho đi hết, nhẹ hệ thống")**: mục nào Gem gắn `TẮT` kèm bằng chứng "không ai dùng" chạy lại được thì chỉ huy áp ngay, không chờ hỏi anh lại. Mục `GIỮ`, `GỘP`, `SỬA` vẫn theo bảng 03.
- Gem vẫn chỉ soạn (Gem không có quyền chạy lệnh trên Mac): Gem cấm `launchctl`, xoá/sửa plist, kill, sửa trực tiếp ngoài `work/2026-12-14-gem/va30/`; việc áp do chỉ huy (plist/tiến trình) hoặc DSH (file trong repo) làm theo bảng 03.
- Cấm tuyệt đối đụng: `sre-daemon` (anh giữ), bộ kiểm có khoá, hạ tầng đang phục vụ (`studio` 4317, `house` 7787, `dsh-web` 3080, 3 tunnel đang có người dùng, `claude-rc`, các job sao lưu) trừ khi chứng minh được là chết. Không in giá trị khoá/token (chỉ nêu tên biến).
- Phạm vi gồm cả C (job launchd) và D (ngoài dự án: `chrome-devtools-mcp` watchdog, Postgres :5432, node :2400, `cloudflared claude-gw`, Brave/CamScanner chạy nền). Ứng dụng của anh (Brave, CamScanner, Claude.app) chỉ đề xuất đóng/tắt khởi động cùng máy, không gỡ cài đặt.
- Chỉ đọc: plist, script đích, log, `launchctl list`, `ps`, `lsof`. Mọi thay đổi ở dạng diff / lệnh để áp.

## Hiện trạng chỉ huy đã soi (14/12 10:20, kiểm lại bằng lệnh trước khi tin)
- Anh đã dẹp: `com.sokinl.dsh-connect` + `com.sokinl.dsh-connect-duty` (bootout, plist còn nguyên, hoàn lại bằng `launchctl bootstrap`) và 3 `chat-agent.mjs`. Giữ lại `sre-daemon`.
- 23 job `com.sokinl.*` đang nạp. Có chạy liên tục (KeepAlive): `dsh-web` (cổng 3080), `studio` (4317), `house` (7787), `claude-rc`, `sre-daemon`, 3 tunnel (`framejam-tunnel`, `house-tunnel`, `tunnel-studio`) + 1 `cloudflared claude-gw` không thấy plist `com.sokinl.*` tương ứng (**tìm ai khởi động nó**).
- Hẹn giờ: `tick` (600 s, `--shadow --once`), `health` (300 s), `apfs-snapshot` (24 h), `backup-drive` (03:30), `itops-backup` (05:00), `night-run` (23:30), `rc-log-trim` (1 h), 4 job `shift-00h/20h` (+retry) gọi `tools/youtube/shift-run.sh`, 4 job `user-shift-06h/17h` (+retry) gọi `run-user-shift.mjs`.
- Plist có mà **không nạp**: `agy-worker` (gem-daemon-launcher), `icloud-keepalive` (script đích `tools/icloud-keepalive.sh` **không tồn tại**), `dsh-connect*`. Còn file `.bak-*` (`dsh-web.plist.bak-1027`, `house.plist.bak-1102`, `studio-flow.plist.bak-20261102-nopass`).
- Dấu hiệu nghi chết/vô dụng: log `user-shift-17h-retry.log` lần cuối 08/12; `night-run` đêm 13→14/12 chạm trần 8 task, task cuối `failed · RESULT=missing`; `studio` báo exit `-15` (SIGTERM) dù đang có PID; `tick --shadow` chạy 10 phút/lần, log 160 KB.

## Việc
1. **Kiểm kê** `work/2026-12-14-gem/va30/01-kiem-ke.md`: bảng mọi tiến trình nền (launchd + `ps` + cổng nghe), mỗi dòng: tên, ai khởi động (plist/dòng lệnh), chức năng thật (đọc script, không đoán theo tên), tác dụng cho kênh Kin/xưởng, lần chạy thành công cuối (từ log), tốn gì (CPU/token/tiền), phụ thuộc vào ai.
2. **Phân loại** `02-phan-loai.md`: mỗi dòng một nhãn, có bằng chứng chạy lại được:
   - `GIỮ` (đang phục vụ đích kiếm tiền YouTube hoặc hạ tầng nền cần),
   - `GỘP` (trùng chức năng, vd 4 job `shift-*` và 4 job `user-shift-*`, `backup-drive` và `itops-backup`, `health` và `sre-daemon`),
   - `TẮT` (chết/lỗi/vô dụng, kèm lý do),
   - `SỬA` (còn cần nhưng hỏng: vd script thiếu, exit -15, task `RESULT=missing`).
3. **Cải tạo** `va30/NN-*.diff` + `03-ke-hoach-ap.md`: mỗi mục `GỘP/TẮT/SỬA` một diff hoặc một khối lệnh đề xuất (kèm lệnh hoàn tác). Với `SỬA`: nêu nguyên nhân gốc, không vá triệu chứng. Với `claude-gw`: tìm chỗ khai báo, đề xuất gom về 1 plist hoặc ghi rõ lý do để ngoài.
4. **An toàn**: nêu mọi thứ sẽ mất nếu `TẮT` (cổng, tên miền `*.kimminso.com`, kênh Telegram, studio, FrameJam). Cái gì người ngoài đang dùng thì mặc định `GIỮ` cho đến khi anh duyệt.
5. **Đo lợi ích**: ước lượng bằng số (số tiến trình, RAM/CPU nếu đo được, token/ngày) trước và sau.

## Điều kiện đạt
- 01, 02, 03 đủ, mọi dòng kiểm kê có nguồn (đường dẫn file:dòng hoặc lệnh dán kèm).
- Mọi diff `git apply --check` exit 0 (với file trong repo); với plist ngoài repo thì ghi lệnh thay thế rõ ràng, không tự áp.
- Không có mục `TẮT` nào mà không có bằng chứng "không ai dùng" chạy lại được.
- Chỉ huy duyệt 03 rồi mới áp, từng mục một; sau mỗi mục chạy `launchctl list | grep sokinl` và `bash tools/studio-health.sh` để chắc studio/tunnel không rớt.
