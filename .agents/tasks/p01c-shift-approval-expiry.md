# Task: P01c — ca 00h xoay ngày khi anh bỏ hoặc chờ duyệt quá hạn

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Bỏ Ngày 5, giao DSH sửa" — P01, 24/11/2026)
approved_at=2026-11-24T21:50+07:00
resource=light
subagents=no
write_scope=tools/youtube/run-shift.mjs
write_scope=tools/youtube/run-shift.test.mjs
write_scope=.agents/runs/p01c-shift-approval-expiry/**
qc=bash tools/night/checks/check-p01c-rotate.sh
-->

## Bối cảnh
Kênh YouTube đứng từ 12/11: Ngày 5 (kit option-compare) chờ duyệt mãi, ca 06h/17h vẫn dựng lại mỗi ngày, ca 00h không có lối ra (lỗi P01). Anh Long đã quyết BỎ Ngày 5. Cần các lệnh và luật để bỏ được và xoay sang ngày mới. Ba task p01b → p01a → p01c chạy nối nhau, write_scope không chồng.

## LUẬT LÀM VIỆC
- KHÔNG sửa bộ kiểm `tools/night/checks/check-p01*.sh` và `tools/studio-ci/checks/**` — chỉ chạy, đọc dòng `FAIL`.
- KHÔNG đụng queue thật `.agents/state/daily-publish-queue.json`, không tạo phiếu duyệt thật, không chạy ca (`run-shift.mjs`/`run-user-shift.mjs` không có cờ test), không mở Chrome, không gọi YouTube/Drive, không đụng launchctl/plist. Test dùng thư mục tạm (`RUN_SHIFT_ROOT` hoặc `--root/--queue-file`).
- Sửa tối thiểu, không tái cấu trúc, không đổi tên hàm có sẵn. Test cũ phải giữ nguyên và vẫn xanh.
- Số dòng trong đặc tả là ước lượng lúc 21/11, tìm theo tên hàm/chuỗi.

## Đặc tả (từ thiết kế đã duyệt)
write_scope gồm tools/youtube/run-shift.mjs, tools/youtube/run-shift.test.mjs và .agents/runs/p01c-shift-approval-expiry/**. (1) runShift20h, nhánh chưa duyệt (dòng 309-314): giữ nguyên dòng log 'Chờ anh duyệt: … --video …' vì test 11 kiểm. Nếu chưa có queue.awaitingApprovalSince hoặc awaitingApprovalDayIndex khác dayIndex thì đặt cả hai rồi writeJson(QUEUE_FILE, queue). Trả thêm dayIndex, title, score=w.rubricScore100, baseline=w.baselineDiem, waitingDays (số ngày VN tính từ since), approvalMaxDays, approveCmd "node tools/youtube/publish-gate.mjs approve --current". (2) Metrics (dòng 337-339): nếu met.status khác 0 hoặc stdout rỗng thì in `[20h] Metrics LỖI rc=<n>: <dòng stderr cuối, tối đa 200 ký tự, che mọi chuỗi giống token>`, đặt metricsOk=false; ngược lại metricsOk=true. (3) runShift00h (dòng 387-436): maxDays=Number(ledger.loopConfig?.approvalMaxDays ?? 2). ownerSkip là ownerDecision.action==='skip' cùng dayIndex. expired là status READY_FOR_20H_UPLOAD, maxDays>0, và số ngày từ vnDate(since) tới today ≥ maxDays. Khi đó gọi rotateQueue với skippedDay {date, kitId, reason:'owner-skip'|'approval-expired', videoPath, at}. Hai lý do mới này không ghi đè previousDayWinner. rotateQueue xoá ownerDecision, awaitingApprovalSince, awaitingApprovalDayIndex. Nhánh missing_source_render và test 9 giữ nguyên. (4) Thêm test 15–20: 00h xoay khi owner-skip; xoay khi quá hạn; giữ khi mới chờ 1 ngày; approvalMaxDays=0 thì không xoay; ca 20h đặt since một lần, chạy lại không đổi; metrics giả exit 1 thì in 'Metrics LỖI' và metricsOk=false.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
