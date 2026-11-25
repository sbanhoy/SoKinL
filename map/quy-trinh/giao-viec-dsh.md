---
loai: quy-trinh
cap_nhat: 2026-11-25
nguon: $WS/.agents/PROTOCOL.md §3, §4; $WS/.agents/task-template.md; $WS/AGENTS.md §10; CLAUDE.md
chu_so_huu: claude-team-pc
---
# Giao việc cho DSH

Nguồn sự thật: `$WS/.agents/PROTOCOL.md`, `$WS/.agents/task-template.md`. Đây chỉ là tóm tắt.

## 1. Viết task file
Đường dẫn: `$WS/.agents/tasks/<id>.md` (từ `task-template.md`). Meta:
- `write_scope`: hẹp, đường dẫn cụ thể.
- `qc=`: lệnh chạy bằng máy, mỗi dòng một lệnh.
- `timeout_min`.
- `risk` (R0–R3; cũ normal/low = R1, high = R3), `approved_by`.
- Kế hoạch v3 thêm: `tier`, `model`, `effort`, `video_id`. Chưa xác minh template đã có đủ.
- Mục "Lệch spec" bắt buộc.

## 2. Bộ kiểm viết TRƯỚC
- Claude viết bộ kiểm (vd `tools/studio-ci/checks/*.mjs`, `tools/night/checks/`) trước khi DSH code.
- DSH không sửa. Sửa bộ kiểm thì chụp khoá lại: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json` (cú pháp chưa xác minh, xem `tools/night/gate-lock.mjs`).
- Bộ kiểm hiện nằm ở `~/claude-bridge/checks/`. Thư mục `~/claude-bridge/gates/` theo kế hoạch là dự kiến, chưa tạo.

## 3. Chạy
Từ PC:
- `.\tools\dsh-task.ps1 start -Id <id> -TaskFile <task.md> -TimeoutSec N`
- `.\tools\dsh-task.ps1 peek -Id <id>` (đọc 1 dòng trạng thái)
- `.\tools\dsh-task.ps1 stop -Id <id>`

Trên Mac (`~/claude-bridge/`):
- `bash ~/claude-bridge/run-task.sh <id>` (detached)
- `bash ~/claude-bridge/wait-task.sh <id>`
- `bash ~/claude-bridge/verify-task.sh <id>`: chạy lại độc lập mọi `qc=`, không tin lời DSH.
- Đêm: xếp vào `.agents/night-queue/`, số thứ tự trong tên file (night-run chưa cài, xem [[may-launchd]]).
- Dừng khẩn: tạo `$WS/.agents/STOP`.

## 4. Khoá ghi (scope-claim)
- `DSH_SESSION_ID=<tên-phiên>` đặt TRƯỚC cả hai lệnh claim và release (khác SSH thì mã phiên mới).
- Mã phiên ≤24 ký tự (bảng `status` cắt ở 26).
- `bash tools/scope-claim.sh claim <thư-mục> "<việc>"`; thấy `BỊ GIỮ` thì dừng, báo.
- `release <thư-mục>` hoặc `release --all`. Khoá quá 8h coi là chết.
- Một render mỗi lúc: `mkdir agentvid-kits-2026-10/.claims/render`; xem `bash tools/core/render-lock.sh status|reap`.
- Chỉ đọc thì không cần claim.

## 5. "Xong" là gì (PROTOCOL §4, kế hoạch §6)
1. Artifact có thật (file, URL, MP4) và có sha256.
2. Mọi `qc=` xanh khi chạy lại độc lập (`verify-task`), `QC.json` do tiến trình ngoài vùng ghi của DSH tạo.
3. Bằng chứng nhìn được: ảnh `tmp/eyes/**` (UI), khung hình + số đo (video).
4. `RESULT.json` hợp `result.schema.json` + (người) anh đã nghe với video.

(PROTOCOL còn đòi dòng CHANGELOG nếu người dùng thấy thay đổi.) Thiếu một thứ = "chưa nghiệm thu". `result-check` gắn vào `run-task.sh`: chưa gắn (kiểm 25/11).

## 6. Nghiệm thu và đóng
- Đọc `RESULT.md` (≤40 dòng) + `QC.json`, soi 1–3 ảnh, `git diff --stat`.
- Fail 1 lần: +1 effort. Fail 2 lần: lên model, dừng, báo anh. Không vòng 3.
- Cấm: goal auto-continuation và team DSH tự giám sát cho việc dài trên 10 phút (luật chi phí 27/10).
- Đừng tin chữ "xong".

Liên quan: [[dsh-tho]], [[r0-r3]], [[bao-cao-va-ban-giao]], [[vung-cam]].
