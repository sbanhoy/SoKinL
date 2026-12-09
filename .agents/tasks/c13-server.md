# Task: Máy chủ studio — nén, 404, định tuyến kit, ETA, trang chủ đổi được không cần restart, mẫu kit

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
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/http-extras.mjs
write_scope=sokinl-ai/app/http-extras.test.mjs
write_scope=sokinl-ai/web/404.html
write_scope=tools/studio-ci/server-smoke.sh
write_scope=.agents/runs/c13-server/**
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/http-extras.mjs
qc=node --test sokinl-ai/app/http-extras.test.mjs
qc=node --test sokinl-ai/app/jobs.test.mjs sokinl-ai/app/scheduler.test.mjs sokinl-ai/app/job-journal.test.mjs sokinl-ai/app/p0-guards.test.mjs sokinl-ai/app/error-map.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
-->

## Mục tiêu
Sáu cải tiến phía máy chủ cho studio, viết sao cho bản đang chạy (cổng 4317) KHÔNG bị ảnh hưởng cho tới khi Claude tự restart. Thiết kế đã được Claude duyệt thay anh Long: không cần brainstorming, thi công thẳng.

## Nguyên tắc
- Logic mới đặt trong module mới `sokinl-ai/app/http-extras.mjs` (hàm thuần, có test `node:test`), `server.mjs` chỉ gọi vào — sửa `server.mjs` ít dòng nhất có thể. `server.mjs` đang có sửa đổi chưa commit của phiên khác: KHÔNG hoàn tác, KHÔNG định dạng lại, chỉ chèn thêm.
- KHÔNG restart dịch vụ live, KHÔNG đụng plist. Tự kiểm bằng instance tạm cổng 4399 (xem mục Smoke).
- Mọi thay đổi phải tương thích ngược: client cũ (`studio-3d-live.js`) chạy y như trước.

## Việc phải làm
1. **Trang chủ đổi được lúc chạy**: đường `/` hiện gán cứng `/studio-3d-live.html` (server.mjs ~dòng 3091). Đổi thành: đọc `sokinl-ai/data/site.json` → `{ "home": "/studio-next.html" }` (cache theo mtime, kiểm lại tối đa mỗi 2 giây; chỉ nhận giá trị khớp `^/[a-z0-9-]+\.html$` VÀ file tồn tại trong `web/`); biến môi trường `SOKINL_HOME_PAGE` thắng file; mặc định vẫn `/studio-3d-live.html`. KHÔNG tạo `site.json` trong task này (Claude tạo lúc lên live).
2. **Nén**: file tĩnh dạng chữ (`.html .js .css .json .svg .txt .srt`) và JSON của API > 1 KB: nếu `Accept-Encoding` có `br` thì brotli (quality 5), không thì `gzip`; thêm `Vary: Accept-Encoding`; file tĩnh nén được cache trong RAM theo `đường dẫn + mtime + encoding` (trần tổng 30 MB). KHÔNG nén: media (mp4/webm/mp3/wav/jpg/png/gif/webp/woff2), response có `Range`, SSE (`/api/jobs/:id/stream`), HEAD.
3. **404 có giao diện**: request điều hướng trang (`Accept` có `text/html`, không phải `/api/`) tới file không tồn tại → 404 kèm `web/404.html` (trang nhỏ tiếng Việt, cùng tông trang đăng nhập: logo SK, "Không tìm thấy trang", nút "Về trang chủ" `/`, nút "Video của tôi" `/advanced.html`; CSS nội tuyến, không phụ thuộc file ngoài). Asset/API giữ như cũ.
4. **`POST /api/route`** body `{ prompt, hasFiles?, aspect? }` → `{ ok, kit, style, reason, needAssets, missing, alternatives:[kitId…] }`, dùng `routeRequest` có sẵn trong `app/router.mjs`; KHÔNG tạo project, không ghi đĩa; prompt rỗng → 400. Đi qua access gate + rate limit như API nhẹ khác.
5. **`GET /api/eta?kit=<id>`** → `{ kit, p50Sec, p90Sec, n, source }` tính từ lịch sử job dựng thành công trong `.studio/jobs/*.json` 14 ngày gần nhất (lọc theo kit nếu job có ghi kit/project → kit; không đủ 5 mẫu thì dùng số liệu chung, `source:"global"`); cache 10 phút; không có dữ liệu → `{p50Sec:150,p90Sec:480,n:0,source:"default"}`.
6. **Mẫu kit đủ 41** (`scanKitSamples`, ~dòng 2327–2365): nhận thêm `master-16x9.mp4`, `master-1x1.mp4`; nhận mẫu `unboxing` ở `sokinl-ai/kits/unboxing/out/master-9x16.mp4`; trường tỉ lệ trả đúng thật (theo tên file) thay vì gán cứng `"9:16"`. Route phát file mẫu phải phục vụ được các tên file mới. Giữ nguyên dạng dữ liệu cũ cho các kit đang chạy.

## Smoke (`tools/studio-ci/server-smoke.sh`, do task này viết)
- Trước hết ĐỌC phần khởi động của `server.mjs`/`jobs.mjs`/`job-journal.mjs`/`scheduler.mjs`: instance thứ hai chạy cùng workspace có tự "khôi phục/retry" job dở, quét xoá project tạm (`sweepExpiredEphemeralProjects`), hay ghi journal không? Nếu có tác dụng phụ: thêm cờ môi trường `SOKINL_SMOKE=1` (chỉ khi có cờ mới tắt các việc nền đó), ghi rõ trong RESULT. Bản live không có cờ nên không đổi hành vi.
- Script: khởi instance tạm `SOKINL_SMOKE=1 PORT=4399 HOST=127.0.0.1 SOKINL_HOME_PAGE=/studio-3d-live.html node sokinl-ai/app/server.mjs` chạy nền, chờ `/api/health`, rồi kiểm bằng curl: (a) `/` 200 + có `Content-Encoding` khi gửi `Accept-Encoding: br, gzip`, và nội dung giải nén trùng byte với không nén; (b) `/khong-co.html` với `Accept: text/html` → 404 + `text/html` + có chữ "Về trang chủ"; `/khong-co.js` → 404 thường; (c) `POST /api/route` `{"prompt":"Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu"}` → `ok:true` + `kit` là một id có trong `/api/kits`; prompt rỗng → 400; (d) `/api/eta?kit=tech` có `p50Sec` số dương; (e) `/api/kit-samples` có ≥ 41 mục, gồm `profile-intro` và `unboxing`; (f) với `SOKINL_HOME_PAGE=/studio-3d-live.html` thì `/` trả đúng trang đó; (g) request `Range` tới một mp4 mẫu vẫn 206 và không có `Content-Encoding`. Luôn kill instance tạm ở cuối (trap EXIT), in bảng PASS/FAIL, exit ≠ 0 nếu có FAIL. Tuyệt đối không đụng tiến trình cổng 4317.

## Acceptance
- [ ] 5 lệnh `qc=` pass (test cũ của app vẫn xanh).
- [ ] `git diff --stat refs/claude/pre-night-20261113 -- sokinl-ai/app/server.mjs` ghi vào RESULT (số dòng thêm/bớt), kèm danh sách dòng đã chèn.
- [ ] RESULT nêu rõ: tác dụng phụ khi chạy instance thứ hai (đã kiểm ra sao), và các bước Claude cần làm để đưa lên live (restart, tạo `data/site.json`).

## Ràng buộc
- Không thêm thư viện (chỉ `node:zlib`, `node:fs`…). Không sửa `web/studio-3d-live.*`, `web/studio-next.*`, `router.mjs`, `kits.mjs`.
- Không in giá trị bí mật. Thời gian tối đa 45 phút.
