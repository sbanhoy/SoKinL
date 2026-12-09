# Task: Bộ duyệt AI của studio chỉ gọi DeepSeek 4.1 Flash (gỡ Gemini và model chết)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=15
risk=normal
approved_by=anh Long (lệnh trực tiếp tối 13/11/2026: "Loại bỏ ngay gọi API google/gemini-3.8-flash trong CC, chỉ dùng đúng DS 4.1 flash")
approved_at=2026-11-13T19:20+07:00
resource=light
subagents=no
write_scope=tools/review-llm.mjs
write_scope=.agents/runs/c14-ds-only/**
qc=node --check tools/review-llm.mjs
qc=node tools/studio-ci/checks/check-ds-only.mjs
qc=node tools/studio-ci/checks/check-ds-only.mjs --live tools/studio-ci/checks/fixtures/review-live/review/ai-review-A.md --live tools/studio-ci/checks/fixtures/review-live/review/ai-review-B.md
-->

## Bối cảnh (Claude đã đo, không cần đo lại)
`tools/review-llm.mjs` gọi `deepseek/deepseek-v4.1-flash` với `max_tokens: 1200`. Model này có phần suy nghĩ (`reasoning_content`); 1200 token bị phần suy nghĩ dùng hết nên `content` rỗng, `finish_reason: "length"`. Mã coi "empty content" là lỗi không thử lại, rồi đi tiếp chuỗi dự phòng: `reflection/beam:free` (403, đã ngừng) → `poolside/laguna-s-2.1-free` (403, đã ngừng) → `google/gemini-3.8-flash` (trả lời được, tính tiền). Trong log job 14 ngày: 28 lần gọi DeepSeek, 21 lần rỗng, 22 lần Gemini trả lời thay. Claude gọi thử cùng packet với `max_tokens: 8000`: DeepSeek trả JSON verdict, `finish_reason: "stop"`, dùng khoảng 3000–4000 token, 20–29 giây.

## Việc phải làm (chỉ sửa `tools/review-llm.mjs`)
1. Chuỗi model chỉ còn đúng một model: `deepseek/deepseek-v4.1-flash`. Xoá mọi model khác khỏi mã (kể cả trong tập `VISION_CAPABLE`, kể cả biến môi trường `REVIEW_VISION_MODEL`: bỏ hẳn, không cho đổi model qua môi trường). Sửa cả phần chú thích đầu file cho đúng thực tế.
2. `max_tokens` mặc định 8000, đổi được bằng `REVIEW_MAX_TOKENS` nhưng không bao giờ thấp hơn 6000.
3. Thử lại với CÙNG model, tổng cộng tối đa 3 lần gọi cho một packet, khi: `content` rỗng, lỗi mạng/quá giờ, HTTP 429, HTTP ≥ 500. Lỗi 4xx khác (401, 403…) thì dừng ngay, không thử lại. Giữ khoảng nghỉ ngắn giữa các lần như cũ.
4. Hết lượt mà chưa có nội dung: giữ hành vi cũ (ghi log ra stderr, `exit 1`, không in gì ra stdout).
5. Giữ nguyên: cách đọc khoá, cách tìm và gửi ảnh, prompt hệ thống, định dạng log (`[review-llm] → <model> (lần N)`, `✓ <model>`, `✕ <model> [mã] lý do`), stdout chỉ có câu trả lời của model.

## Cấm
- Không sửa `tools/studio-ci/checks/**` (bộ kiểm của Claude). Không sửa `sokinl-ai/**`. Không restart dịch vụ nào.
- Không in, không ghi khoá ra bất cứ đâu. Không `cat` file `.env`, `.yml` có khoá.
- Không tái cấu trúc file: sửa đúng các chỗ trên, giữ phần còn lại.
- Tổng số lần gọi LLM thật cho cả task ≤ 8 (lệnh qc thứ 3 gọi thật 2 lần mỗi lượt chạy).

## Acceptance
- [ ] 3 lệnh `qc=` pass (lệnh 2: 7/7; lệnh 3: 9/9, trong đó packet B phải ghi `images=1`).
- [ ] RESULT.md ghi: các dòng đã đổi (trước → sau), kết quả từng qc, số lần gọi LLM thật đã dùng.
