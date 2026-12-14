# Task: Duyệt trước dựng bắt PHÓNG ĐẠI và THÊM THẮT (lượt duyệt thứ 2)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T16:55+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/content-review.mjs
write_scope=sokinl-ai/app/tools/content-review.test.mjs
write_scope=.agents/runs/c17-review2/**
qc=node --check sokinl-ai/app/tools/content-review.mjs
qc=node --test sokinl-ai/app/tools/content-review.test.mjs
qc=node tools/studio-ci/checks/check-content-review.mjs
qc=node tools/studio-ci/checks/check-review2.mjs
-->

## Bối cảnh (Claude dựng thật 14/11 16:36, comic "làm video về hesman")
Sự thật nguồn số 7: "Con số phát hành **có lúc lên đến** 180.000 bản một tập". Chữ trên màn hình: "**180.000 bản mỗi tập**" (bỏ mất giới hạn → phóng đại). Phụ đề cover: "160 tập, **một mình**" + lời đọc "Ông làm một mình" — không nguồn nào nói vậy (thêm thắt). `reviewDraft` (bản kiểm từng khẳng định) cho **pass**; `tools/review-llm.mjs` (duyệt sau render) bắt được "overclaim". Hai kiểu lỗi model hay mắc khi viết hấp dẫn hơn: **bỏ từ giới hạn** (có lúc, khoảng, đến, hơn, một số, có tập…) và **thêm chi tiết gây ấn tượng** (một mình, đầu tiên, duy nhất, kỷ lục…) không có trong nguồn.

## Việc phải làm (chỉ `content-review.mjs` + test)
1. Sau lượt kiểm từng khẳng định hiện có, thêm **lượt 2** (1 lời gọi `chat`, `caller:"content-review-2"`, json) chỉ tìm 2 loại lỗi trên: với mỗi câu lời đọc + chữ trên màn hình, so với sự thật nguồn: (a) có bỏ từ giới hạn/phạm vi làm khẳng định mạnh hơn nguồn không; (b) có chi tiết cụ thể/tính từ nhấn mạnh không có trong nguồn hay câu người dùng không. Trả `{"issues":[{"text","type":"phong-dai"|"them-that","fact":<số|null>,"why"}]}` → mọi issue vào `blocking`.
2. `verdict = blocking.length ? "fail" : "pass"`; lượt nào lỗi hạ tầng thì `skip` lượt đó nhưng vẫn dùng kết quả lượt còn lại (chỉ `skip` toàn bộ khi cả 2 lượt lỗi). Không chặn oan: câu cảm xúc/hỏi/kêu gọi không phải khẳng định; diễn đạt lại có giữ từ giới hạn ("có lúc tới 180.000 bản") là đúng.
3. Trả thêm `passes: [{name, verdict, ms}]` để biết lượt nào bắt. Giữ API cũ. Tổng thời gian 2 lượt ≤ 90 s.
4. Cập nhật test.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `server.mjs`, `tools/studio-ci/**`, `tools/llm/**`. Không restart. Gọi LLM thật ≤ 70 lần (bộ kiểm dùng ~20/lần chạy).

## Acceptance
- [ ] 4 lệnh `qc=` pass (5 ca × 2 lần đều đúng). Chưa đạt thì sửa prompt, tối đa 3 vòng.
