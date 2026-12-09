---
loai: quy-trinh
cap_nhat: 2026-12-08
nguon: $WS/.agents/PROTOCOL.md §3, §4; $WS/.agents/WORKER.md; $WS/.agents/task-template.md; $WS/AGENTS.md §0.1, §10; ~/claude-bridge/run-task.sh (đọc 26/11); CLAUDE.md
chu_so_huu: claude-team-pc
---
# Giao việc cho DSH

Nguồn sự thật: `$WS/.agents/PROTOCOL.md`, `$WS/.agents/task-template.md`. Đây chỉ là tóm tắt.

## 0. Chia việc: Opus thẩm mỹ, DSH cơ khí (anh Long duyệt 04/12/2026)

![Sơ đồ giao việc](so-do-opus-chi-huy-deepseek.png)

1. **Chỉ huy (Opus):** phân tích đề, thiết kế, viết code gốc và mẫu (JSON/`QC.md`/prompt), làm luôn mọi phần cần gu (thiết kế cảnh, vẽ đồ hoạ, chuyển động).
2. **Thực thi (DSH, DeepSeek):** việc cơ khí số lượng lớn theo mẫu: cắt, mux, render, xuất lưới, chạy bộ kiểm, nhân bản; tự sửa theo `QC.md` tới khi đạt.
3. **Nghiệm thu (Opus):** đọc log tổng, soi mẫu ngẫu nhiên, tự sửa ca khó (thẩm mỹ, rủi ro), đóng gói, render, đẩy.

Bằng chứng: bài thử lồng ghép 2 (`work/2026-12-01-minimal-long-ghep/thu2/`): DSH ra v1, v2 bị chê "B-roll cẩu thả", dù phiếu có template và skill `motion-design`; Opus dựng v3 trên cùng bảng cảnh, anh khen "đẳng cấp khác hẳn". So `qc/luoi_broll.v2.jpg` với `qc/luoi_broll.v3.jpg`.

## 1. Viết task file
Đường dẫn: `$WS/.agents/tasks/<id>.md` (từ `task-template.md`). Meta nằm trong khối `<!-- meta ... -->`, mỗi dòng `khoá=giá trị`; `write_scope=` và `qc=` lặp một dòng một mục:
- `write_scope`: hẹp, đường dẫn cụ thể.
- `qc=`: lệnh chạy bằng máy, mỗi dòng một lệnh.
- `timeout_min`.
- `risk` (R0–R3; cũ normal/low = R1, high = R3), `approved_by`, `approved_at`. Template mặc định `risk=R1`, `approved_by=lead` (26/11). Ca đêm `night-run.sh` chặn cả `high` lẫn `R3`.
- Template có thêm: `mode`, `effort`, `model`, `resource` (`render` = độc quyền), `depends_on`, `subagents`, `constitution`. Chưa có `tier`, `video_id` của kế hoạch v3 (kiểm 26/11).
- `subagents`: `run-task.sh` chỉ nhận `subagents=yes` (tối đa 4 subagent). Template đã sửa theo (26/11). Ghi `allow` thì wrapper bỏ qua.
- Mục "Lệch spec" bắt buộc.

## 2. Bộ kiểm viết TRƯỚC
- Claude viết bộ kiểm (vd `tools/studio-ci/checks/*.mjs`, `tools/night/checks/`) trước khi DSH code.
- DSH không sửa. Sửa bộ kiểm thì chụp khoá lại: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json` (AGENTS.md §10).
- Bộ kiểm có khoá băm nằm trong `$WS`: `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/` (AGENTS.md §10; khoá băm 73 file, kiểm 26/11). Bản khoá ở `~/claude-bridge/checks/gate-lock.json`.
- `~/claude-bridge/checks/*.py|*.sh` là bộ kiểm riêng của Claude, nằm ngoài khoá băm. Thư mục `~/claude-bridge/gates/` theo kế hoạch là dự kiến, chưa tạo.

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
- `release <thư-mục>`, `release --all` (khoá đúng SID chính) hoặc `release --mine` (khoá của mọi danh tính chat này: SID chính + `session-cc-*`). Khoá quá 8h coi là chết. `chat-handoff.sh new` gọi `release --mine`.
- SID tự lấy `session-cc-<8 ký tự đầu CLAUDE_CODE_SESSION_ID>` khi chat Claude Code quên đặt `DSH_SESSION_ID`, nên claim và release (mỗi lệnh một shell) vẫn khớp; không có cả hai mới rơi về `session-<giờ>` kèm cảnh báo stderr. Khoá của thư mục bắt đầu bằng dấu chấm (`.agents/*`) cũng hiện trong `status` và được trả.
- Một render mỗi lúc: `mkdir agentvid-kits-2026-10/.claims/render`; xem `bash tools/core/render-lock.sh status|reap`.
- Chỉ đọc thì không cần claim.

## 5. "Xong" là gì (PROTOCOL §4, kế hoạch §6)
1. Artifact có thật (file, URL, MP4) và có sha256.
2. Mọi `qc=` xanh khi chạy lại độc lập (`verify-task`), `QC.json` do tiến trình ngoài vùng ghi của DSH tạo.
3. Bằng chứng nhìn được: ảnh `tmp/eyes/**` (UI), khung hình + số đo (video).
4. `RESULT.json` hợp `result.schema.json` + (người) anh đã nghe với video.

(PROTOCOL còn đòi dòng CHANGELOG nếu người dùng thấy thay đổi.) Thiếu một thứ = "chưa nghiệm thu". `result-check` chạy gián tiếp: `run-task.sh` gọi `fallback-result.mjs`; RESULT.json sai khung hợp đồng thì bị đổi tên `RESULT.invalid.json` và thay bằng RESULT `failed`. Khung giữ lại lỏng hơn `result-check` (chấp nhận `qc` rỗng). Kiểm 26/11.

## 6. Nghiệm thu và đóng
- Đọc `RESULT.md` (≤40 dòng) + `QC.json`, soi 1–3 ảnh, `git diff --stat`.
- Fail 1 lần: giao lại hẹp hơn hoặc +1 `effort`. Fail 2 lần: dừng, báo anh kèm phương án (PROTOCOL §3 bước 8). Không vòng 3. DSH chỉ có một model (AGENTS.md §0.1), nên không có nấc "lên model" cho DSH.
- Cấm: goal auto-continuation và team DSH cho việc trên 10 phút (AGENTS.md §5, luật chi phí 27/10). DSH headless thì cấm hẳn (WORKER.md).
- Đừng tin chữ "xong".

## 7. Thẻ vai và NOW.md
- 5 thẻ vai ngắn ở `.agents/roles/<vai>/CARD.md` (truc-ca, tho, chi-huy, team-nen, fable), trần 8000 byte mỗi thẻ.
- Kiểm trần byte: `node tools/brain/card-size.mjs --max-bytes 8000`; exit 0 là qua.
- `NOW.md` ở gốc workspace sinh bằng `node tools/brain/now.mjs` (≤ 40 dòng), file sinh lại nên không vào git.
- Brief (`tools/night/brief.mjs`) và `NOW.md` dùng chung các section trong `tools/brain/sections.mjs`.

## 8. Hồ sơ việc (09/12/2026)
Việc ≥ 2 bước có `work/<ngày>-<việc>/JOB.md` (mẫu `.agents/templates/JOB-template.md`); phiếu DSH ghi một dòng trỏ về `JOB.md`; đổi bên cầm = sửa «Đang cầm» + nhật ký. Chi tiết: [[ho-so-viec]].

Liên quan: [[dsh-tho]], [[r0-r3]], [[bao-cao-va-ban-giao]], [[vung-cam]], [[ho-so-viec]].
