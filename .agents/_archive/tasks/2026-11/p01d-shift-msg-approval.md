# Task: P01d — tin Telegram ca 20h thành phiếu duyệt nhiều dòng

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("OK, làm theo đề xuất" — đợt R1 kế tiếp, 24/11/2026)
approved_at=2026-11-24T22:20+07:00
resource=light
subagents=no
write_scope=tools/youtube/shift-run.sh
write_scope=tools/youtube/shift-run.test.mjs
write_scope=.agents/runs/p01d-shift-msg-approval/**
qc=bash tools/night/checks/check-p01d-msg.sh
-->

## Bối cảnh
P01a/b/c đã xong (commit cd7497c, 9af644e, b9a9727): run-shift.mjs ca 20h giờ trả thêm các trường dayIndex, title, score, baseline, waitingDays, approvalMaxDays, approveCmd, metricsOk; ca 00h trả action=rotate với reason owner-skip|approval-expired và skippedPrevious. Việc này chỉ là phần hiển thị trong shift-run.sh.

## LUẬT
- KHÔNG gửi Telegram thật: test đặt `SHIFT_RUN_NO_TG=1`. Không chạy ca thật, không đụng queue thật.
- Sửa tối thiểu trong khối MSG; giữ nguyên dòng ghi sổ `printf '%s | %s | ok=%s ...'` và luật SEND.

## Đặc tả (từ thiết kế đã duyệt)
write_scope gồm tools/youtube/shift-run.sh, tools/youtube/shift-run.test.mjs và .agents/runs/p01d-shift-msg-approval/**. Trong shift-run.sh (khối MSG ở dòng 53-64): đọc thêm bằng get() các trường title, score, baseline, waitingDays, approvalMaxDays, approveCmd, metricsOk, skippedPrevious. Khi ACTION=awaiting-approval thì soạn MSG nhiều dòng: '[ca 20h] CHỜ ANH DUYỆT · Ngày X · kit · đã chờ W/N ngày', 'Tiêu đề: …', 'Điểm S / mốc B', 'Duyệt: nhắn Claude "duyệt Ngày X" (máy chạy: <approveCmd>)', 'Bỏ: node tools/youtube/publish-gate.mjs skip --current'. Khi metricsOk=false thì thêm dòng '⚠ API YouTube lỗi — kiểm token trước khi duyệt'. Khi ACTION=rotate và REASON là owner-skip hoặc approval-expired thì báo '[ca 00h] bỏ Ngày cũ (lý do) → sang Ngày N'. KHÔNG đổi định dạng dòng shift-runs.log (dòng 67) và luật SEND của onchange (ca chạy lại vẫn im với awaiting-approval). Test 7–9 dùng SHIFT_RUN_NO_TG=1 và kiểm chuỗi in ra.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
