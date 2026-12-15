# Task: SOKINL HOUSE V1.5 — Live Bridge (giao việc thật có duyệt)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
approved_at=2026-10-23T14:58+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/dispatch.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=bash sokinl-house/scripts/smoke.sh
-->

## Bối cảnh
`V1` + `V1.1` đã có trong `sokinl-house/` (đọc `README-V1.md` để biết UI/API hiện tại). V1.5 = biến demo thành **giao việc thật có duyệt**: nháp task → duyệt trong web → chạy `gem-task` thật → xem kết quả/dừng/requeue. KHÔNG đổi brand/khung cảnh 3D đã polish.

## Phạm vi ghi
Chỉ `sokinl-house/**`. Ngoại lệ runtime (app được phép gọi, không phải worker ghi): đọc `.agents/**`, ghi `.agents/state/web-token` (lần đầu), `.agents/queue/**` qua `gem-task enqueue`, và tạo `.agents/STOP` khi user bấm Dừng. Không sửa source khác.

## Việc phải làm
1. **Draft generator** (`server/dispatch.mjs`): từ `POST /api/command {text}` sinh spec markdown theo `.agents/task-template.md`: tiêu đề = 6–10 từ đầu của lệnh; `mode=accept-edits, effort=medium, timeout_min=15, risk=normal, approved_by=web, approved_at=<now>`; `write_scope=sokinl-house/data/jobs/<task_id>/**`; `qc=test -f sokinl-house/data/jobs/<task_id>/JOB.md`; body: mục tiêu = original text + "ghi kế hoạch/thực hiện trong scope, báo cáo JSON". Lưu `sokinl-house/data/tasks/<task_id>.md`, trả về web kèm preview.
2. **UI chatbox**: sau khi gửi → chuyển sang chế độ **preview**: hiện spec (rút gọn: mục tiêu, phòng, scope, qc, risk) + nút **Duyệt & giao** + **Sửa** (textarea sửa lệnh rồi sinh lại draft) + **Huỷ**. Nút cũ "Giao việc ngay" đổi thành "Tạo nháp". Trạng thái nút rõ ràng; toast khi dispatch thành công/thất bại.
3. **POST /api/dispatch {task_id}**: header `X-SOKINL-APPROVE` = token đọc từ `.agents/state/web-token` (nếu chưa có thì server tự sinh 32 hex, lưu mode 0600 — lần đầu trả token qua `/api/session` cùng HTML bootstrap để web dùng). Kiểm tra theo thứ tự: token sai → 403; `.agents/STOP` tồn tại → 423; scope ngoài whitelist (`sokinl-house/**`) → 400; task_id không tồn tại → 404; đã dispatch → 409; <30s kể từ lần dispatch trước → 429.
4. **Thực thi**: nếu còn slot (đếm pid sống trong `.agents/.locks/slots` + `.agents/.locks/worker` < `MAX_PARALLEL` trong `.agents/config.env`, mặc định 2) → spawn `$GEM_TASK_BIN run <spec>` (env, mặc định `bash .agents/bin/gem-task run`), detached, log vào `data/jobs/<task_id>.run.log`; nếu hết slot → `gem-task enqueue <spec>` (hoặc spawn `$GEM_TASK_BIN enqueue`) và trạng thái `queued`. Ghi `data/history.jsonl` `{id,text,draft,approved_at,run_id,status:"queued|running",created_at}`.
5. **Theo dõi + UI**: đọc `.agents/runs/*/meta.txt` để gắn run_id mới nhất vào task (matching: task snapshot path hoặc thời điểm), hiển thị panel nhân viên: trạng thái, task, thời gian, 20 dòng cuối `worker.log` (chỉ khi mở panel, lazy), sau khi xong đọc `RESULT.md` ≤40 dòng + token. Nút **Dừng** ong dấu (2 bước confirm) → tạo `.agents/STOP` + gọi `gem-task stop`; nút **Requeue** khi fail → `$GEM_TASK_BIN enqueue <spec>`.
6. **/api/state v2**: `{version:"2", server_time, is_stopped, slots:[{n,run,status}], queue:[...], runs:[...10 mới nhất], history:[...20 mới nhất], employees:[...]}` — giữ đủ field cũ cho V1 UI; `employees` vẫn 5 người. `demo` flag bật/tắt mock như cũ.
7. **History panel**: overlay danh sách lệnh (thời gian, text, phòng, trạng thái) từ `data/history.jsonl`, click → mở lại spec.
8. **Demo an toàn**: server chỉ dispatch khi nhận header token; HTML bootstrap chèn token vào `window.__SOKINL_TOKEN__` (không log/flush ra file ngoài); CORS chỉ same-origin; body ≤64KB.
9. **Smoke mở rộng** (`scripts/smoke.sh`, giữ 6 check cũ, thêm): tạo stub `$GEM_TASK_BIN` trong temp ghi lại argv; draft sinh file đúng template; dispatch thiếu token → 403; scope bẩn (gửi body sửa spec? test trực tiếp hàm) → 400; STOP giả → 423; rate-limit → 429; dispatch ok → stub được gọi + history có entry; `/api/state` có `version:"2"` + `slots`; exit 0 chỉ khi tất cả pass, in PASS/FAIL từng mục.
10. **README-V1.5.md**: cách chạy, luồng nháp→duyệt→chạy, env (`GEM_TASK_BIN`, `PORT`, `HOST`, `SOKINL_DISPATCH=0` để khoá dispatch), cảnh báo `.agents/STOP`, giới hạn (scope trung tính V1.5).

## Acceptance (đo được)
- [ ] Build pass; 4 file server `node --check` pass.
- [ ] `bash sokinl-house/scripts/smoke.sh` exit 0, in **≥11 dòng PASS**, không chạy task thật (chỉ stub).
- [ ] `sokinl-house/data/history.jsonl` + `sokinl-house/data/tasks/*.md` được sinh trong smoke.
- [ ] Mở web: chatbox → Tạo nháp → preview → Duyệt & giao → toast + nhân vật diễn hoạt; gửi lại trong 30s bị chặn (429) hiện thông báo.
- [ ] Không file ngoài `sokinl-house/**` bị sửa (trừ `.agents/state/web-token` sinh lúc chạy, `.agents/STOP` chỉ khi bấm Dừng).

## Báo cáo
JSON đúng `.agents/result.schema.json`: files ghi, QC từng mục, luồng duyệt đã kiểm thế nào, rủi ro, assumptions, next.
