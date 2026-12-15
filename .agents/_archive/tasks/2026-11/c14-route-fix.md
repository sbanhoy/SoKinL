# Task: Bộ chọn kiểu video hết bị rơi về bộ từ khoá (lỗi "hết token suy nghĩ" + 6 giây)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=anh Long (lệnh trực tiếp tối 13/11/2026: "Chọn sai kit: bạn anh tạo video hesman mà auto book kit sai")
approved_at=2026-11-13T19:50+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/route-llm.mjs
write_scope=sokinl-ai/app/route-llm.test.mjs
write_scope=tools/studio-ci/evals/**
write_scope=.agents/runs/c14-route-fix/**
qc=node --check sokinl-ai/app/route-llm.mjs
qc=node --test sokinl-ai/app/route-llm.test.mjs
qc=node tools/studio-ci/evals/route-eval.mjs --min 20 --max-null 1
qc=node tools/studio-ci/evals/route-eval.mjs --cases tools/studio-ci/evals/route-cases-vague.json --min 6 --max-null 0 --p95-ms 20000
qc=bash tools/studio-ci/server-smoke.sh
-->

## Bối cảnh (Claude đã đo)
- 15:58 ngày 13/11 một người dùng gõ "làm video về hesman" (Hesman = bộ truyện tranh "Dũng sĩ Hesman" của hoạ sĩ Hùng Lân, thập niên 1990). Studio dựng bằng kit `tech`, kịch bản mở bằng "5 robot ghép lại, vì sao Hesman chưa phải robot thật?".
- 19:40 Claude gọi lại `POST /api/route {"prompt":"làm video về hesman"}` → `source:"rules"`, `kit:"tech"`, `reason:"Phù hợp kiểu «Giải thích công nghệ»"`. Tức là đường LLM trả `null` và bộ từ khoá (đúng 2/24 ca) chọn thay.
- Nguyên nhân rất có thể giống lỗi vừa sửa ở `tools/review-llm.mjs`: `defaultRouteLlm` đặt `max_tokens: 1600` và hết giờ 6000 ms, trong khi `deepseek/deepseek-v4.1-flash` có phần suy nghĩ (`reasoning_content`) tính vào `max_tokens`; câu mơ hồ thì nghĩ lâu → `content` rỗng (`finish_reason:"length"`) hoặc quá 6 giây → `null`. Ở review-llm, cùng packet: 1200 token → rỗng 2/2 lần; 8000 token → trả lời, dùng 3000–4000 token, 20–29 giây.
- Trang web gọi `/api/route` bằng `fetch` không đặt giờ, nên máy chủ chờ lâu hơn được. `server.mjs` đọc giờ từ `SOKINL_ROUTE_LLM_TIMEOUT_MS`, không có thì dùng mặc định của `route-llm.mjs`.

## Việc phải làm
1. Tái hiện trước (≤ 4 lần gọi thật): gọi `defaultRouteLlm` với câu hesman, in `finish_reason`, độ dài `content`, độ dài `reasoning_content`, `usage.completion_tokens`, số ms. Ghi vào RESULT nguyên nhân THẬT (hết token, quá giờ, hay JSON sai).
2. Sửa `sokinl-ai/app/route-llm.mjs`:
   - `max_tokens` đủ cho phần suy nghĩ (sàn 6000). Mặc định `ROUTE_TIMEOUT_MS` 20000. Thử lại 1 lần với cùng model khi `content` rỗng / lỗi mạng / 429 / ≥ 500, nhưng tổng thời gian không vượt `timeoutMs`.
   - Thử (≤ 6 lần gọi) xem cổng Command Code có nhận tham số giảm suy nghĩ cho riêng lời gọi này không (`reasoning_effort: "low"`, hoặc `thinking: {"type":"disabled"}`). Chỉ dùng nếu cổng nhận VÀ bộ chấm vẫn đạt; không nhận thì bỏ, ghi lại kết quả thử.
   - Model vẫn chỉ là `deepseek/deepseek-v4.1-flash`. Không thêm model dự phòng nào.
   - Prompt hệ thống thêm luật cho câu mơ hồ / chủ thể lạ: không biết chủ thể là gì thì KHÔNG mặc định `tech`; tên truyện, nhân vật, phim, kỷ niệm, con người, quê hương → nhóm kể chuyện; chỉ chọn `tech` khi chủ đề là công nghệ/phần mềm/thiết bị/AI. Câu trả lời thêm trường `"confidence":"high"|"low"`; `routeWithLlm` trả kèm `confidence` (máy chủ hiện chưa dùng, không cần sửa `server.mjs`).
3. `tools/studio-ci/evals/route-eval.mjs`: thêm `--cases <file>` (mặc định như cũ), `--max-null N` (số ca LLM trả null tối đa, vượt → exit 1), `--p95-ms N` (p95 thời gian gọi LLM vượt → exit 1), và hỗ trợ ca có `reject` (kit bị cấm; ca đúng khi kit ∉ `reject` và, nếu có `accept`, kit ∈ `accept`). In thêm p50/p95 ms và số ca null.
4. Tạo `tools/studio-ci/evals/route-cases-vague.json` ĐÚNG nội dung sau (Claude chốt, không sửa):
```json
[
 {"q":"làm video về hesman","reject":["tech","saas-demo","app-teardown","system-decode","explainer"]},
 {"q":"làm phim hoạt hình hesman","accept":["kids-story","comic","animated-lecture","paper-collage","woodcut-film","documentary"]},
 {"q":"làm video giới thiệu Fable 5.2 mới ra mắt","accept":["tech","comic","product-launch","niche-explainer","option-compare"]},
 {"q":"video về quê tôi","reject":["tech","saas-demo","app-teardown","system-decode","explainer","option-compare"]},
 {"q":"kể về ông nội tôi đi bộ đội","reject":["tech","saas-demo","app-teardown","system-decode","explainer","option-compare","product-promo"]},
 {"q":"làm cái gì đó vui vui về con mèo nhà tôi","reject":["tech","saas-demo","app-teardown","system-decode","explainer","hiring","property","review"]},
 {"q":"abc","reject":[]}
]
```
5. Cập nhật `route-llm.test.mjs` cho hành vi mới (thử lại khi rỗng, có `confidence`, vẫn `null` khi hết giờ). Test cũ phải còn pass.

## Cấm
- Không sửa `tools/studio-ci/evals/route-cases.json` (24 ca cũ), không nới `--min`. Không sửa `server.mjs`, `studio-next.*`, `tools/studio-ci/checks/**`.
- KHÔNG restart dịch vụ live (Claude restart sau khi nghiệm thu, lúc hàng đợi trống).
- Không in/ghi khoá. Tổng số lần gọi LLM thật cho cả task ≤ 160.
- Không tái cấu trúc file; sửa đúng các chỗ trên.

## Acceptance
- [ ] 5 lệnh `qc=` pass. Chưa đạt thì sửa PROMPT hoặc tham số, tối đa 2 vòng; vẫn chưa đạt → `status=failed` kèm bảng.
- [ ] RESULT.md: nguyên nhân thật của ca hesman (số đo), tham số trước → sau, kết quả thử tham số giảm suy nghĩ, bảng 7 ca mơ hồ (kit · confidence · ms), điểm 24 ca cũ, p50/p95 ms, số lần gọi LLM đã dùng.
