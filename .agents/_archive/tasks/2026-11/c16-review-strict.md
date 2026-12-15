# Task: Duyệt nội dung trước dựng bắt được lỗi gán sai số (Đợt 2A)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T10:45+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/content-review.mjs
write_scope=sokinl-ai/app/tools/content-review.test.mjs
write_scope=.agents/runs/c16-review-strict/**
qc=node --check sokinl-ai/app/tools/content-review.mjs
qc=node --test sokinl-ai/app/tools/content-review.test.mjs
qc=node tools/studio-ci/checks/check-content-review.mjs
qc=node tools/studio-ci/checks/check-review-strict.mjs
qc=node tools/studio-ci/checks/check-content-review.mjs --live
-->

## Bối cảnh (Claude đã đo trên video thật 14/11)
Nguồn (Wikipedia): "mỗi tuần ra một tập; họa sĩ mất **1,5 ngày để phân cảnh kịch bản và viết trên giấy can**". Kịch bản ghi chữ trên màn hình "**1,5 ngày mỗi tập**". `reviewDraft` (duyệt TRƯỚC dựng) cho **pass**; `tools/review-llm.mjs` (duyệt SAU render) bắt được "overclaim". Duyệt trước dựng phải chặt ít nhất bằng.

## Việc phải làm (chỉ `content-review.mjs` + test)
1. Đổi prompt + định dạng trả lời sang **kiểm từng khẳng định**: LLM liệt kê mọi con số, năm, tên riêng, khẳng định cụ thể trong lời đọc VÀ chữ trên màn hình → mỗi mục ghi fact nguồn tương ứng (chỉ số) hoặc `null`, và `ok` = khớp ĐÚNG nghĩa (cùng chủ thể, cùng đơn vị, cùng việc). Gán con số sang việc/chủ thể khác = bịa (ví dụ trong prompt: nguồn "1,5 ngày để phân cảnh" → "1,5 ngày mỗi tập" là SAI; nguồn "72 trang mỗi tập" → "72 tập" là SAI). JSON: `{"claims":[{"text","fact":<số|null>,"ok":true|false,"why"}], "blocking":[...], "minor":[...]}`; mọi claim `ok:false` hoặc `fact:null` mà là số liệu/khẳng định cụ thể → vào `blocking`.
2. Giữ nguyên API `reviewDraft(...) → {verdict, blocking, minor, ms}` (+ được thêm `claims`), luật `skip` khi LLM lỗi, coi kịch bản là dữ liệu. Đừng chặn oan: câu cảm xúc/kêu gọi không có số liệu thì không phải claim; diễn đạt lại đúng nghĩa ("một ngày rưỡi để phân cảnh") là đúng.
3. Cập nhật `content-review.test.mjs` theo định dạng mới.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `server.mjs`, `tools/studio-ci/**`, `tools/llm/**`. Không restart. Gọi LLM thật ≤ 40 lần (bộ kiểm strict dùng 6/lần chạy).

## Acceptance
- [ ] 5 lệnh `qc=` pass (strict: 3 ca × 2 lần đều đúng). Chưa đạt thì sửa prompt, tối đa 3 vòng; vẫn chưa thì `status=failed` kèm bảng.
- [ ] RESULT.md ≤ 30 dòng, dán prompt hệ thống cuối cùng.
