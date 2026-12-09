# studio-ci — một lệnh CI, một lệnh lên live, một lệnh lùi

Bộ cổng trước khi phát hành studio. Không thêm thư viện; chỉ bash + node (có sẵn) + Chrome thật.

## 4 lệnh

```bash
# 1) CI: chạy mọi cổng, exit 0 chỉ khi không có FAIL
bash tools/studio-ci/ci.sh [--base http://127.0.0.1:4317] [--home /studio-3d-live.html] \
  [--stage a|b|c] [--skip a,b] [--only a,b] [--with a,b] [--json tmp/ci/ci-report.json]

# stage mặc định là c. route-eval gọi LLM thật (~1 phút) nên MẶC ĐỊNH TẮT:
# chỉ chạy khi --only route-eval hoặc --with route-eval.

# 2) Bản thử tách live: proxy 127.0.0.1:4399 → 4317, "/" trả trang mới
node tools/studio-ci/staging-proxy.mjs --port 4399 --target http://127.0.0.1:4317 --home /studio-next.html
node tools/run-user-shift.mjs --url http://127.0.0.1:4399   # ca tự động chạy trên bản thử

# 3) Lên live có kiểm soát (backup → CI bản thử → restart → site.json → kiểm → CHANGELOG + tag)
bash tools/studio-ci/release.sh [--home /studio-next.html] [--stage a|b|c] [--restart] [--dry-run] [--note "..."]
# --stage mặc định c; biến STUDIO_CI_STAGE vẫn là dự phòng khi không truyền cờ.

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
| `ui-next` | `checks/check-next.mjs` (Claude viết, không sửa) | chạy khi trang chủ THẬT là trang mới (`--home /` tra `sokinl-ai/data/site.json`); thiếu file → SKIP |
| `asset-versions` | `stamp-versions.mjs --check`: `?v=` của mọi `src=`/`href=` js/css phải khớp sha256 nội dung file | lệch (kèm tên file); chỉ áp cho `studio-next.html`, trang cũ đóng `?v=` tay → SKIP |
| `ui-progress` | `checks/check-progress.mjs` (Claude viết, không sửa): nhãn thân thiện, ETA, thẻ tiến trình trên Chrome thật | exit ≠ 0; chỉ chạy khi trang chủ đang kiểm là trang mới |
| `route-eval` | `evals/route-eval.mjs --min 20` chấm bộ chọn kit bằng LLM thật, 24 ca | exit 1 (điểm < 20); exit 2 (không gọi được LLM) = WARN "không chấm được"; mặc định SKIP |
| `health` | `GET /api/health` ok + `GET /api/queue` đọc được | lỗi HTTP/JSON |
| `server-smoke` | `tools/studio-ci/server-smoke.sh` nếu task `c13-server` đã tạo | chưa có → SKIP |
| `weight` | byte nạp lúc đầu của trang chủ, đo trong Chrome | > 700 KB chỉ WARN |

Mỗi cổng in `PASS|FAIL|WARN|SKIP <tên> <ms> <1 dòng>`; log đầy đủ ở `tmp/ci/logs/<tên>.log`; JSON ở `tmp/ci/ci-report.json`. Exit 0 = không FAIL (WARN/SKIP vẫn 0).

## Vì sao phải đóng dấu `?v=`

Server trả file tĩnh có `?v=…` với `Cache-Control: immutable, max-age=1 năm`: trình duyệt **không hỏi lại**
file đó nữa. Sửa `studio-next.js`/`studio-next.css` mà quên đổi `?v=` thì người dùng cũ (và cả máy đã mở
trang trước đó) chạy mãi bản cũ, dù live đã có bản mới. Vì vậy `?v=` phải là **sha256 của chính nội dung file**
(8 hex đầu), không phải số tay: `stamp-versions.mjs` ghi lại theo nội dung, `asset-versions` chặn lên live
nếu lệch. Trang cũ đóng `?v=` bằng tay là nợ cũ nên cổng chỉ áp cho `studio-next.html`.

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
- `release.sh` bước (1b) đóng dấu `?v=` trước khi chạy CI trên bản thử (trang mới); `--dry-run` chỉ chạy `--check` và in kết quả, không ghi.
- Bước (5) sau khi lên live chạy `asset-versions,ui-next,ui-progress,health,ui-contract`; FAIL thì tự `rollback.sh`.
- `--restart` chỉ chạy khi `/api/queue` không có job `running`; restart bằng `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio`, chờ health tối đa 60s.
- `ui-contract` chỉ đọc/bấm chuyển chế độ, KHÔNG bấm dựng video.
