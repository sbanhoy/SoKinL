# studio-ci — một lệnh CI, một lệnh lên live, một lệnh lùi

Bộ cổng trước khi phát hành studio. Không thêm thư viện; chỉ bash + node (có sẵn) + Chrome thật.

## 4 lệnh

```bash
# 1) CI: chạy mọi cổng, exit 0 chỉ khi không có FAIL
bash tools/studio-ci/ci.sh [--base http://127.0.0.1:4317] [--home /studio-3d-live.html] \
  [--stage a|b|c] [--skip a,b] [--only a,b] [--json tmp/ci/ci-report.json]

# 2) Bản thử tách live: proxy 127.0.0.1:4399 → 4317, "/" trả trang mới
node tools/studio-ci/staging-proxy.mjs --port 4399 --target http://127.0.0.1:4317 --home /studio-next.html
node tools/run-user-shift.mjs --url http://127.0.0.1:4399   # ca tự động chạy trên bản thử

# 3) Lên live có kiểm soát (backup → CI bản thử → restart → site.json → kiểm → CHANGELOG + tag)
bash tools/studio-ci/release.sh [--home /studio-next.html] [--restart] [--dry-run] [--note "..."]

# 4) Lùi: khôi phục site.json từ site.prev.json rồi kiểm health + ui-contract
bash tools/studio-ci/rollback.sh [--to sokinl-ai/backup/release-<ts>.tgz] [--dry-run]
```

`--dry-run` KHÔNG sao lưu, không ghi `site.json`, không restart, không tag; bước (2) vẫn chạy CI thật.
Không truyền `--home` khi dry-run thì kiểm trên trang ĐANG live; truyền `--home /studio-next.html`
để thử đúng trang mới. `rollback.sh --to` chỉ in nội dung bản sao lưu + lệnh giải nén tay.

## Các cổng

| Cổng | Kiểm gì | Fail khi |
|---|---|---|
| `syntax` | `node --check` mọi `sokinl-ai/app/**/*.mjs`, `sokinl-ai/web/*.js` | một file lỗi cú pháp |
| `unit` | `npm test`; `node --test app/*.test.mjs`; `node --test tools/youtube/user-loop/*.test.mjs` | test fail ngoài nợ cũ |
| `links` | `src=`/`href=` nội bộ trong `sokinl-ai/web/*.html` + chuỗi `.css/.js` phải có trên đĩa | liên kết thiếu ngoài nợ cũ |
| `secrets` | file git + file mới ở `sokinl-ai/`, `tools/`, `.agents/` (trừ state/config/accounts/log) | thấy chuỗi giống khoá (chỉ in `file:dòng` + tên mẫu) |
| `kit-gate` | `node tools/kit-gate/theme-gate.mjs --strict` | kit lỗi MỚI ngoài `known-debt.json` |
| `ui-contract` | Chrome thật: persona, nút "Danh sách", `.krow[data-open]` đủ kit, selector trang kit, console, 390px | thiếu selector / lỗi console / tràn ngang |
| `ui-next` | `checks/check-next.mjs` (Claude viết, không sửa) | chỉ chạy khi `--home` là trang mới; thiếu file → SKIP |
| `health` | `GET /api/health` ok + `GET /api/queue` đọc được | lỗi HTTP/JSON |
| `server-smoke` | `tools/studio-ci/server-smoke.sh` nếu task `c13-server` đã tạo | chưa có → SKIP |
| `weight` | byte nạp lúc đầu của trang chủ, đo trong Chrome | > 700 KB chỉ WARN |

Mỗi cổng in `PASS|FAIL|WARN|SKIP <tên> <ms> <1 dòng>`; log đầy đủ ở `tmp/ci/logs/<tên>.log`; JSON ở `tmp/ci/ci-report.json`. Exit 0 = không FAIL (WARN/SKIP vẫn 0).

## Nợ đã biết

`tools/studio-ci/known-debt.json` chứa nợ CÓ SẴN. Cổng chỉ hạ FAIL→WARN khi **mọi** lỗi khớp mục
trong file (kit-gate/links khớp `id`, unit khớp `pattern` trong output, secrets khớp `id`).
Lỗi mới ngoài danh sách vẫn FAIL — không nới cổng. Thêm mục:

```json
{ "id": "ten-kit", "reason": "vì sao là nợ cũ + ngày phát hiện", "since": "YYYY-MM-DD" }
```

Với `unit`, dùng `{"pattern": "chuỗi trong output test", "reason": "...", "since": "..."}`.

## Ghi chú

- `release.sh` giữ 10 bản `sokinl-ai/backup/release-*.tgz`; bản cũ hơn chuyển sang `backup/old/`, không xoá.
- `--restart` chỉ chạy khi `/api/queue` không có job `running`; restart bằng `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio`, chờ health tối đa 60s.
- `ui-contract` chỉ đọc/bấm chuyển chế độ, KHÔNG bấm dựng video.
