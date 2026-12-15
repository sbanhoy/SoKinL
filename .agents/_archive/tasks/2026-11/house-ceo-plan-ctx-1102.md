# Task: House CEO — context builder + planner (Task 2–3)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T23:00+07:00
write_scope=sokinl-house/server/company-context.mjs
write_scope=sokinl-house/server/planner.mjs
write_scope=sokinl-house/test/company-context.test.mjs
write_scope=sokinl-house/test/planner.test.mjs
qc=cd sokinl-house && node --test test/company-context.test.mjs
qc=cd sokinl-house && node --test test/planner.test.mjs
-->

## Mục tiêu

Viết hai module ESM thuần cho `sokinl-house/server/`: một cái dựng context cho CEO, một cái gọi LLM ra kế hoạch với ba tầng dự phòng. Kèm test `node:test` chạy được.

Đọc kế hoạch đầy đủ ở `docs/superpowers/plans/2026-11-02-house-ceo-that.md`, mục Task 2 và Task 3. Đọc spec ở `docs/superpowers/specs/2026-11-02-house-ceo-that-design.md` mục 7.1.

## Input

- `docs/ECOSYSTEM-MAP.md` (đã có, là bộ não)
- `sokinl-house/server/tasks-db.mjs` (xem đối tượng db dùng thế nào)
- `sokinl-house/server/local-llm.mjs` (mẫu gọi command-code)

## Việc phải làm

1. `sokinl-house/server/company-context.mjs`:
   - `boardSnapshot(db)` trả `{todo,doing,review,blocked,items}`; `items` là tối đa 20 thẻ chưa xoá, mới nhất trước, mỗi thẻ `{id,title,status,assignee,dueDate}`.
   - `readRmSnapshot(dataDir)` đọc `data/company/rm-snapshot.json`, không có thì trả `null`, file hỏng cũng trả `null`, không throw.
   - `buildCompanyContext({db, sessionId, now, brainPath})` trả string ghép bốn khối theo thứ tự: bộ não (≤4000 ký tự), ảnh chụp bảng, khối RM, dòng `Hôm nay: dd/mm/yyyy HH:mm` theo giờ Việt Nam.
   - Không có snapshot RM thì chèn đúng câu: `Chưa nối RM, không có số liệu khách.`
   - Không đọc file nếu file không tồn tại: dùng chuỗi rỗng cho khối bộ não, không throw.

2. `sokinl-house/server/planner.mjs`:
   - `parsePlanPayload(rawText)` nhận JSON thuần hoặc JSON trong ```json ... ```; trả `null` nếu thiếu `reply`, hoặc `plan.dept` không thuộc `p1|p2|p3|p4`. Chuẩn hoá `steps` thành mảng string, `effort` về `low|medium|high`, `risk` về `normal` nếu thiếu.
   - `heuristicPlan(text)` phân phòng theo từ khoá: lead/khách/crm/tư vấn/ chốt → p2; video/nội dung/seo/quảng cáo/chiến dịch → p1; sản phẩm/in 3d/đơn hàng/giao nhận → p3; còn lại → p4. Trả `{reply, plan}` với `steps` ít nhất 3 bước.
   - `makePlan(text, context, {runDsh, runCmd, timeoutMs=20000})` thử `runDsh(prompt, {timeoutMs})`; lỗi hoặc payload không parse được thì thử `runCmd(prompt, {timeoutMs: Math.min(15000, timeoutMs)})`; vẫn lỗi thì `heuristicPlan`. Trả `{reply, clarify, plan, provider, latency_ms}` với `provider` là `dsh|command-code|heuristic`.
   - Không bao giờ throw ra ngoài. Không bao giờ trả `plan` null.

3. Test `node:test` cho cả hai file, đúng các ca trong plan.

## Acceptance (đo được)

- [ ] `cd sokinl-house && node --test test/company-context.test.mjs` pass, ≥3 test
- [ ] `cd sokinl-house && node --test test/planner.test.mjs` pass, ≥5 test, có ca cả hai runner đều throw
- [ ] `cd sokinl-house && node --test test/` không làm hỏng test cũ
- [ ] Không thêm dependency vào `package.json`
- [ ] Không sửa file ngoài `write_scope`

## Ràng buộc

- ESM (`import`/`export`), Node 22, không TypeScript.
- Tiếng Việt đúng dấu trong mọi chuỗi trả về.
- Không gọi mạng thật trong test; mọi runner được tiêm (dependency injection).
