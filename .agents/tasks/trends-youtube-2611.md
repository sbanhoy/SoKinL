# Task: trends-youtube-2611 — thêm nguồn YouTube Data API v3 (chỉ đọc) vào tools/trends/pull.mjs

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=40
risk=R3
approved_by=anh
approved_at=2026-11-26T17:00+07:00
resource=normal
subagents=no
write_scope=tools/trends/**
write_scope=tools/youtube/oauth-token.mjs
write_scope=.agents/runs/trends-youtube-2611/**
qc=bash tools/night/checks/check-trends-youtube.sh
qc=bash tools/night/checks/check-trends-pull.sh
qc=node --check tools/trends/pull.mjs
qc=node --test tools/trends/
qc=git diff --quiet -- tools/youtube/upload.mjs
-->

## Bối cảnh
`tools/trends/pull.mjs` (task trends-pull-2611, schema `trends.v1`) đang có 3 nguồn: `google_trends_rss`, `google_news_rss`, `kworb_vn`. Anh Long duyệt R3 (26/11/2026) cho thêm nguồn thứ 4 `youtube` bằng YouTube Data API v3, dùng OAuth CÓ SẴN trong `.agents/state/youtube.env` (biến `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`). Đọc `map/cong-cu/trend.md`, `.agents/tasks/trends-pull-2611.md` (luật nền), `tools/trends/*.mjs`.

## LUẬT LÀM VIỆC (R3: sai là mất quota hoặc lộ khoá)
- KHÔNG sửa `tools/night/checks/check-trends-youtube.sh` và `check-trends-pull.sh`: chỉ chạy, đọc dòng `FAIL`.
- KHÔNG sửa `tools/youtube/upload.mjs` (qc `git diff --quiet` kiểm). Cách đổi refresh token lấy access token nằm ở `upload.mjs` hàm `getAccessToken` (quanh dòng 110-130): TÁCH LOGIC TƯƠNG ĐƯƠNG sang file MỚI `tools/youtube/oauth-token.mjs` (xuất `readEnvFile(file)` và `getAccessToken(env, fetchImpl?)`), pull dùng file này. Không import từ `upload.mjs` (nó chạy CLI khi import).
- CHỈ GET tới `www.googleapis.com/youtube/v3/` (`search`, `videos`; `channels` nếu cần). Duy nhất 1 POST được phép: `https://oauth2.googleapis.com/token`. CẤM mọi insert/update/delete/upload/PUT/PATCH/DELETE trên YouTube. Chuỗi `upload/youtube` không được xuất hiện trong mã.
- Access token gắn bằng header `authorization: Bearer ...`, KHÔNG đưa vào URL, KHÔNG in, KHÔNG ghi vào file output/log/RESULT. Lỗi phải được làm sạch: không chứa giá trị client_secret / refresh_token / access_token (cắt `truncateErr` như cũ, thay giá trị bí mật bằng `***`).
- Không đọc `.agents/state/youtube.env` để in; không copy nó đi đâu. Không thêm file khoá vào git.
- Node thuần ESM, không cài package. Mỗi file < 200 dòng. Giữ hành vi 3 nguồn cũ không đổi.

## Hợp đồng inject (bộ kiểm dựa vào đây, đừng đổi tên)
- Biến môi trường `YT_ENV_FILE`: đường dẫn file env (mặc định `.agents/state/youtube.env`). Thiếu file, hoặc thiếu 1 trong 3 biến → source `youtube` `status:"error"`, `error:"thiếu env youtube"` (không nêu giá trị).
- Fixture (`--fixture <dir>`, không gọi mạng): `youtube-search.json` = JSON thật của `search.list` (`items[].id.videoId`, `items[].snippet.{title,channelTitle,channelId,publishedAt}`); `youtube-videos.json` = JSON thật của `videos.list?part=statistics` (`items[].id`, `items[].statistics.viewCount` dạng chuỗi). Một file `youtube-search.json` dùng chung cho MỌI từ khoá. Thiếu 1 trong 2 file → `status:"skipped"`.
- `youtube-token.json` (tuỳ chọn, trong fixture): thay phản hồi của oauth2 token endpoint. Có `{"access_token":"..."}` → dùng; có `{"error":"invalid_grant"}` hoặc thiếu file → coi như lỗi token (`status:"error"`, `error` chứa `refresh token lỗi`, không chứa giá trị bí mật). Trong fixture mode vẫn phải đọc `YT_ENV_FILE` đủ 3 biến TRƯỚC khi xét token (đúng như live), nhưng KHÔNG gọi mạng.
- `youtube-search.json` có dạng `{"error":{"code":403,"errors":[{"reason":"quotaExceeded"}]}}` → `status:"error"`, `error` chứa `quotaExceeded` (hoặc `403`); lượt vẫn exit 0 nếu nguồn khác có item.
- Tham số CLI mới: `--yt-max-search N` (mặc định 12, số lệnh `search.list` tối đa/lượt, 0 = tắt nguồn → `skipped`), `--yt-days N` (mặc định 10, `publishedAfter` = hiện tại trừ N ngày; fixture mode không lọc theo ngày). Từ khoá tìm kiếm lấy từ export mới `YT_QUERIES` trong `tools/trends/keywords.mjs` (≥ 3 chuỗi ngách tiếng Việt, vd `AI kiếm tiền`, `lãi suất ngân hàng`, `vay tiêu dùng`), mỗi từ khoá 1 lệnh search (cắt theo `--yt-max-search`).
- Search: `part=snippet&type=video&regionCode=VN&relevanceLanguage=vi&order=viewCount&maxResults=10&q=<q>&publishedAfter=<ISO>`. Gộp, bỏ trùng theo videoId, rồi `videos.list?part=statistics&id=<tối đa 50 id/lệnh>`.
- Quota: `search`=100, `videos`=1/lệnh. Nguồn `youtube` trong `sources[]` có thêm `quota_units` (số nguyên = 100 × số search + 1 × số videos.list đã gọi/giả lập). Mặc định ≤ 1.213 < 1.500; mọi cấu hình hợp lệ phải ≤ 1.500 (kẹp `--yt-max-search` tối đa 14).
- Item: `{"source":"youtube","rank":N,"title","url":"https://youtu.be/<id>","views":<số nguyên>,"traffic":<views>,"channel":"<channelTitle>","published":"<ISO publishedAt>","niche_hits":[],"excluded":bool,...}`. `rank` theo `views` giảm dần, từ 1. Thiếu `viewCount` (ẩn lượt xem) → `views:0`. Lọc ngách/loại trừ dùng chung `keywords.mjs` cho `title`.
- Lỗi mọi kiểu của nguồn này (thiếu env, token lỗi, 403/quota, JSON rác, mạng) → `status:"error"` + lý do ngắn, KHÔNG làm fail lượt; quy tắc cũ "mọi nguồn không có item → exit 1" giữ nguyên (youtube chỉ cộng item).
- Dòng tổng kết `trends: ...` giữ nguyên định dạng.

## Việc phải làm
1. Viết test trước (`tools/trends/youtube.test.mjs`, node:test, fixture mới `tools/trends/fixtures/youtube-search.json`, `youtube-videos.json`; chạy không mạng).
2. `tools/youtube/oauth-token.mjs`, `tools/trends/youtube.mjs` (nguồn) nối vào `build.mjs`/`fetch.mjs`/`pull.mjs` mà không phá 3 nguồn cũ; thêm `YT_QUERIES`.
3. Chạy đủ `qc=`; fail sửa tối đa 2 vòng.
4. Chạy thật 1 lần live: `node tools/trends/pull.mjs --out .agents/runs/trends-youtube-2611/live --yt-max-search 3` (≤ ~303 đơn vị quota). Ghi vào RESULT.md: `status` của youtube, `count`, `quota_units`. Lỗi mạng/403/token → ghi nguyên văn status, KHÔNG bịa, KHÔNG thử lại quá 1 lần, KHÔNG in token.

## Acceptance (đo được)
- [ ] `check-trends-youtube.sh` và `check-trends-pull.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/trends/` xanh; `node --check` xanh; `git diff --quiet -- tools/youtube/upload.mjs` xanh
- [ ] Không có giá trị bí mật trong mã, output, RESULT.md/json, log
- [ ] Không đụng file ngoài `write_scope`
- [ ] RESULT.md có mục `Lệch spec`; RESULT.json đúng hợp đồng `{"status":..., "files":[...], "qc":[{"cmd":..., "status":"PASS|FAIL"}], "lech_spec":[]}`

## Cấm
Đăng/sửa/xoá gì trên YouTube; sửa `upload.mjs`, `tools/night/checks/**`, `~/claude-bridge/**`, launchd/plist; commit; in/chép `youtube.env`.

## Lệch spec
- Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); kết quả live (status, count, quota_units); lệch spec; rủi ro; việc tiếp theo.
