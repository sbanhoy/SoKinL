# Task: trends-pull-2611 — tools/trends/pull.mjs kéo tín hiệu xu hướng cho kênh Kin

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=35
risk=R1
approved_by=anh
approved_at=2026-11-26T09:00+07:00
resource=normal
subagents=no
write_scope=tools/trends/**
write_scope=.agents/state/trends/**
write_scope=.agents/runs/trends-pull-2611/**
qc=bash tools/night/checks/check-trends-pull.sh
qc=node --check tools/trends/pull.mjs
qc=node --test tools/trends/
-->

## Bối cảnh
Kênh "Kin": ngách AI + tiền bạc, tiếng Việt. Bước 1 dây chuyền (G1, CN) cần danh sách tín hiệu trend để Claude lọc 4 đề. Hiện `tools/trends/` chưa có. Đọc `map/cong-cu/trend.md` (nguồn, lọc đề, CẤM). Task này CHỈ viết bộ kéo dữ liệu; chưa gắn launchd, chưa sửa brief (quản lý làm sau). R1 vì không gọi dịch vụ cần khoá, không đăng gì, không sửa file ngoài scope.

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-trends-pull.sh` — chỉ chạy, đọc dòng `FAIL`.
- Node thuần ESM, không cài package, không khoá API, không đăng nhập. Dùng `fetch` có sẵn của Node; mỗi request timeout 15 s, có User-Agent chung chung `kin-trends/1.0`.
- CẤM cào TikTok hay bất kỳ API nội bộ nào; CẤM YouTube Data API (cần khoá, chưa duyệt).
- Parse RSS bằng regex/tách chuỗi gọn, giải mã `&amp; &lt; &gt; &quot; &#39;` và CDATA. Giữ nguyên dấu tiếng Việt.
- Viết kèm `tools/trends/pull.test.mjs` (node:test, dùng fixture, không mạng) + fixture mẫu trong `tools/trends/fixtures/`.
- Tách module nhỏ (parse / lọc / CLI), mỗi file < 200 dòng.

## Việc phải làm
CLI: `node tools/trends/pull.mjs [--fixture <dir>] [--out <dir>] [--date YYYY-MM-DD]`
- Mặc định `--out .agents/state/trends`, `--date` = ngày hôm nay giờ máy. Ngày sai dạng → exit 2.
- Nguồn (id cố định):
  1. `google_trends_rss`: `https://trends.google.com/trending/rss?geo=VN` (item: title, `ht:approx_traffic` dạng "20,000+", pubDate, link). Fixture: `<dir>/google-trends.xml`.
  2. `google_news_rss`: truy vấn ngách, URL `https://news.google.com/rss/search?q=<q>&hl=vi&gl=VN&ceid=VN:vi` với q lần lượt `AI ngân hàng`, `lãi suất`, `vay tiêu dùng AI` (gộp, bỏ trùng theo title). Fixture: `<dir>/google-news.xml`.
  3. (tuỳ chọn, best-effort) `kworb_vn`: `https://kworb.net/youtube/trending/vn.html`, chỉ đối chiếu; lỗi/không có fixture → `status:"skipped"` hoặc `"error"`, không làm fail cả lượt. Bỏ qua được nếu parse khó.
- Có `--fixture <dir>`: chỉ đọc file trong dir, KHÔNG gọi mạng; nguồn thiếu file → `status:"skipped"`. Không có `--fixture` → `mode:"live"`.
- Output `<out>/<date>.json` (ghi qua file tạm rồi rename; chạy lại cùng ngày thì ghi đè, không nhân đôi):
```
{"schema":"trends.v1","date":"YYYY-MM-DD","mode":"fixture|live","generated_at":"<ISO>",
 "sources":[{"id":"...","status":"ok|error|skipped","count":N,"error":"(chỉ khi error)"}],
 "items":[{"source":"id","rank":1,"title":"...","url":"(nếu có)","traffic":20000,"published":"<ISO nếu có>",
           "niche_hits":["từ khoá ngách trúng"],"excluded":false,"exclude_reason":"(bắt buộc khi excluded)"}]}
```
  - `rank` = thứ tự trong nguồn, từ 1. `traffic` = số nguyên (bỏ dấu phẩy và "+"), bỏ trường nếu không có. `count` = số item của nguồn.
  - `niche_hits`: so khớp KHÔNG phân biệt dấu/hoa-thường với danh sách ngách ở `tools/trends/keywords.mjs` (xuất `NICHE` và `EXCLUDE`): NICHE gồm ít nhất `ai`(từ nguyên), `trí tuệ nhân tạo`, `chatgpt`, `ngân hàng`, `lãi suất`, `vay`, `thẻ tín dụng`, `nợ xấu`, `cic`, `tiết kiệm`, `lương`, `thuế`, `bảo hiểm`, `đầu tư`, `tiền`. EXCLUDE (theo `map/cong-cu/trend.md`) gồm `bóng đá`, `phim`, `trailer`, `mv`, `ca nhạc`, `vụ án`, `chính trị`, `chính phủ`... Trúng EXCLUDE → `excluded:true` + `exclude_reason:"<từ>"`; vẫn ghi vào file, không xoá.
  - Một nguồn lỗi (fetch lỗi, XML rác) → `status:"error"`, các nguồn khác vẫn ghi, exit 0. Mọi nguồn đều error/skipped (không có item nào) → KHÔNG ghi file ngày, exit 1.
- In 1 dòng tổng kết: `trends: <date> <mode> items=<N> niche=<M> excluded=<K>`.
- Chạy đủ các `qc=`. Fail thì sửa tối đa 2 vòng. Chạy thật 1 lần live để kiểm (`--out .agents/runs/trends-pull-2611/live`), ghi kết quả (số item mỗi nguồn) vào RESULT.md; nếu mạng chặn thì ghi rõ, không bịa.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `tools/night/checks/**`, `~/claude-bridge/**`, launchd/plist, `tools/youtube/**`, không commit, không ghi khoá/token vào file.

## Acceptance (đo được)
- [ ] `check-trends-pull.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/trends/` xanh; `node --check` xanh
- [ ] Không có chuỗi khoá API trong `tools/trends/**`
- [ ] Không đụng file ngoài `write_scope`
- [ ] RESULT.md có mục `Lệch spec`; RESULT.json đúng hợp đồng: `{"status":..., "files":[...], "qc":[{"cmd":..., "status":"PASS|FAIL"}], "lech_spec":[]}`

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); số item thật mỗi nguồn; lệch spec; rủi ro; việc tiếp theo.
