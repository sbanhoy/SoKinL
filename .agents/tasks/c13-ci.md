# Task: Bộ CI một lệnh + proxy bản thử + lên live/lùi một lệnh cho studio

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026 — xem .agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md)
approved_at=2026-11-13T06:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=tools/studio-ci/ci.sh
write_scope=tools/studio-ci/lib/**
write_scope=tools/studio-ci/staging-proxy.mjs
write_scope=tools/studio-ci/release.sh
write_scope=tools/studio-ci/rollback.sh
write_scope=tools/studio-ci/known-debt.json
write_scope=tools/studio-ci/README.md
write_scope=tmp/ci/**
write_scope=.agents/runs/c13-ci/**
qc=bash -n tools/studio-ci/ci.sh
qc=bash -n tools/studio-ci/release.sh
qc=bash -n tools/studio-ci/rollback.sh
qc=node --check tools/studio-ci/staging-proxy.mjs
qc=bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home /studio-3d-live.html --skip ui-next
qc=bash tools/studio-ci/release.sh --dry-run
-->

## Mục tiêu
Workspace chưa có "một lệnh chạy mọi cổng trước khi lên live", chưa có bản thử tách live, chưa có lên live + lùi một lệnh (xem `.agents/reports/claude-2026-11-13/process-audit.md` mục 5). Task này dựng 3 thứ đó cho studio, gọn, không thêm thư viện. Thiết kế đã được Claude duyệt: thi công thẳng, không cần brainstorming.

## Việc phải làm
1. **`tools/studio-ci/ci.sh [--base URL] [--home PATH] [--stage a|b|c] [--skip a,b] [--only a,b] [--json tmp/ci/ci-report.json]`** — chạy lần lượt các cổng, mỗi cổng in `PASS|FAIL|WARN|SKIP <tên> <thời gian> <1 dòng>`, cuối in bảng tổng, ghi JSON, exit 0 chỉ khi không có FAIL. Các cổng (tên dùng cho `--skip/--only`):
   - `syntax`: `node --check` mọi `sokinl-ai/app/**/*.mjs` + mọi `sokinl-ai/web/*.js` (file dùng `import/export` thì kiểm như module).
   - `unit`: `cd sokinl-ai && npm test`; `node --test sokinl-ai/app/*.test.mjs`; `node --test tools/youtube/user-loop/*.test.mjs`.
   - `links`: mọi `src=`/`href=` nội bộ trong `sokinl-ai/web/*.html` và các chuỗi `"/thumbs/…"`, `"…​.css"`, `"….js"` nội bộ trong HTML phải tồn tại trên đĩa (bỏ qua URL ngoài, `data:`, route động như `/kit-samples.js`, `/api/…`).
   - `secrets`: quét file được git theo dõi + file mới trong `sokinl-ai/`, `tools/`, `.agents/` (trừ `.agents/state`, `.agents/config`, `.agents/accounts`, log) tìm chuỗi giống khoá (`Bearer <≥20 ký tự>`, `sk-…`, `AIza…`, `ghp_…`, `xox[bp]-…`, `-----BEGIN … PRIVATE KEY-----`). CHỈ in `file:dòng` + tên mẫu, KHÔNG in giá trị. Có phát hiện → FAIL.
   - `kit-gate`: `node tools/kit-gate/theme-gate.mjs --strict`; nợ đã biết liệt kê trong `tools/studio-ci/known-debt.json` (khởi tạo: `footage-bum`, `stickman-meme` thiếu G3) → WARN; lỗi MỚI ngoài danh sách → FAIL.
   - `ui-contract`: kiểm hợp đồng của ca tự động trên `<base><home>` bằng Chrome thật (puppeteer-core theo cách `tools/browse.mjs` import): 14 mục selector trong `ux-audit.md` mục 3 phải tồn tại/hoạt động ở trang chủ + trang một kit (mở qua `?type=tech`): `.home-persona-btn[data-home-persona]` bấm nhận `on`/`aria-pressed`, có nút chữ đúng "Danh sách", sau khi bấm có `.krow[data-open]` đủ số kit của `/api/kits`, trang kit có `#wsPrompt #wsFileInput #wsFileList #wsBuild #wsReply .su-persona-tab[data-persona-mode]`; không lỗi console; 390px không tràn ngang. Viết trong `tools/studio-ci/lib/ui-contract.mjs`. KHÔNG bấm dựng.
   - `ui-next`: gọi `node tools/studio-ci/checks/check-next.mjs --base <base> --home <home> --stage <stage>` (file do Claude viết, KHÔNG sửa; chỉ chạy khi `--home` là trang mới; bỏ qua được bằng `--skip ui-next`).
   - `health`: `GET <base>/api/health` ok; `GET <base>/api/queue` đọc được.
   - `weight`: tổng byte nạp lúc đầu của trang chủ (đo trong Chrome: `performance.getEntriesByType('resource')` + document) — in số; > 700 KB → WARN (không FAIL).
2. **`tools/studio-ci/staging-proxy.mjs --port 4399 --target http://127.0.0.1:4317 --home /studio-next.html`** — reverse proxy tối giản bằng `node:http`: `/` → `<home>`, mọi đường khác chuyển nguyên (kể cả POST, upload, SSE stream, Range); chỉ nghe `127.0.0.1`; in PID; thoát sạch khi nhận SIGTERM. Mục đích: cho ca tự động (`run-user-shift.mjs --url http://127.0.0.1:4399`) và CI thử trang chủ MỚI trên dữ liệu thật mà không đổi trang chủ live.
3. **`tools/studio-ci/release.sh [--home /studio-next.html] [--restart] [--dry-run] [--note "..."]`** — lên live có kiểm soát:
   (1) sao lưu `sokinl-ai/app sokinl-ai/web sokinl-ai/data` (bỏ media lớn) vào `sokinl-ai/backup/release-<YYYYmmdd-HHMMSS>.tgz`, giữ 10 bản mới nhất (bản cũ hơn CHUYỂN sang `sokinl-ai/backup/old/`, không xoá);
   (2) chạy `ci.sh` trên bản thử (tự bật `staging-proxy` cổng 4399 trỏ trang `--home`, chạy xong tắt); FAIL → dừng, không đổi gì;
   (3) nếu có `--restart`: chỉ restart khi `/api/queue` không có job `running` (có thì dừng và báo), bằng `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio`, chờ `/api/health` tối đa 60 giây;
   (4) ghi `sokinl-ai/data/site.json` (`{"home": "<home>", "releasedAt": "...", "note": "..."}`), lưu giá trị cũ vào `sokinl-ai/data/site.prev.json`;
   (5) kiểm sau lên live: `ci.sh --base http://127.0.0.1:4317 --home / --only health,ui-contract`; FAIL → tự gọi `rollback.sh` rồi exit 1;
   (6) nối một mục vào `sokinl-ai/CHANGELOG.md` (ngày giờ, `--note`, trang chủ cũ → mới, `git diff --stat` của `sokinl-ai/app sokinl-ai/web` so với lần phát hành trước nếu có tag `studio-release-*`, tên file sao lưu) và tạo tag git cục bộ `studio-release-<YYYYmmdd-HHMM>` (không push).
   `--dry-run`: in từng bước sẽ làm, chạy bước (2) thật ở chế độ chỉ đọc (với `--home /studio-3d-live.html` nếu trang mới chưa có), KHÔNG sao lưu, KHÔNG ghi `site.json`, KHÔNG restart, KHÔNG tag.
4. **`tools/studio-ci/rollback.sh [--to <file.tgz>] [--dry-run]`** — mặc định: khôi phục `site.json` từ `site.prev.json` (không có thì xoá hiệu lực bằng cách ghi `{"home":"/studio-3d-live.html"}`), kiểm `health` + `ui-contract`. Với `--to`: liệt kê nội dung bản sao lưu và in lệnh giải nén cần chạy tay (KHÔNG tự ghi đè mã).
5. **`tools/studio-ci/README.md`** (≤ 60 dòng): cách dùng 4 lệnh, ý nghĩa từng cổng, cách thêm nợ đã biết.

## Lưu ý phối hợp (task khác đang chạy song song)
- `tools/studio-ci/checks/**` là của Claude: chỉ gọi, không sửa. `tools/studio-ci/server-smoke.sh` do task `c13-server` viết: nếu file tồn tại thì `ci.sh` có thêm cổng `server-smoke` (chạy khi `--only`/không skip và file có mặt), chưa có thì SKIP.
- Trang chủ mới `studio-next.html` và việc đọc `data/site.json` phía server do task khác làm; ở task này chỉ cần script đúng. Vì vậy `qc=` chạy với trang cũ và `--dry-run`.

## Acceptance
- [ ] 6 lệnh `qc=` pass. `ci.sh` trên trang cũ: không FAIL (cổng nào FAIL thật do nợ có sẵn thì KHÔNG nới cổng; ghi vào RESULT kèm bằng chứng và đưa vào `known-debt.json` nếu đúng là nợ cũ, mỗi mục có lý do).
- [ ] RESULT có bảng kết quả `ci.sh` lần chạy cuối + thời gian chạy tổng.

## Ràng buộc
- Bash chạy được trên macOS (không có `timeout`, không GNU `sed -i` trần, không `readarray`). Không thêm thư viện npm, không `npx`.
- Không restart dịch vụ, không ghi `sokinl-ai/data/site.json` thật, không sửa `sokinl-ai/app/**`, `sokinl-ai/web/**`, `tools/youtube/**`.
- Thời gian tối đa 45 phút.
