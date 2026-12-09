# Task: P01b — publish-gate: lệnh pending và skip --current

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
write_scope=tools/youtube/publish-gate.mjs
write_scope=tools/youtube/publish-gate.test.mjs
write_scope=.agents/runs/p01b-gate-current-skip/**
qc=bash tools/night/checks/check-p01b-gate.sh
qc=node --check tools/youtube/publish-gate.mjs
-->

## Bối cảnh
Kênh YouTube đứng từ 12/11: Ngày 5 (kit option-compare) chờ duyệt mãi, ca 06h/17h vẫn dựng lại mỗi ngày, ca 00h không có lối ra (lỗi P01). Anh Long đã quyết BỎ Ngày 5. Cần các lệnh và luật để bỏ được và xoay sang ngày mới. Ba task p01b → p01a → p01c chạy nối nhau, write_scope không chồng.

## LUẬT LÀM VIỆC
- KHÔNG sửa bộ kiểm `tools/night/checks/check-p01*.sh` và `tools/studio-ci/checks/**` — chỉ chạy, đọc dòng `FAIL`.
- KHÔNG đụng queue thật `.agents/state/daily-publish-queue.json`, không tạo phiếu duyệt thật, không chạy ca (`run-shift.mjs`/`run-user-shift.mjs` không có cờ test), không mở Chrome, không gọi YouTube/Drive, không đụng launchctl/plist. Test dùng thư mục tạm (`RUN_SHIFT_ROOT` hoặc `--root/--queue-file`).
- Sửa tối thiểu, không tái cấu trúc, không đổi tên hàm có sẵn. Test cũ phải giữ nguyên và vẫn xanh.
- Số dòng trong đặc tả là ước lượng lúc 21/11, tìm theo tên hàm/chuỗi.

## Đặc tả (từ thiết kế đã duyệt)
write_scope gồm tools/youtube/publish-gate.mjs, tools/youtube/publish-gate.test.mjs và .agents/runs/p01b-gate-current-skip/**. Trong publish-gate.mjs: thêm readQueueAt(root), đọc <root>/.agents/state/daily-publish-queue.json. Thêm `export function pendingInfo({ root })`, trả {pending, dayIndex, kitId, title, rubricScore100, baselineDiem, deltaVsBaseline, videoPath, sha256, approved, ownerDecision} và không ném lỗi. Thêm `export function skipCurrent({ root, by="anh", note="" })`, từ chối khi queue.status bắt đầu bằng UPLOADED_. Hàm này ghi queue.ownerDecision={action:"skip", dayIndex, kitId, at, by, note} qua `saveQueue` import từ ./user-loop/queue-writer.mjs (tự sao lưu tmp/queue.bak-*). Trong parseArgs/main (dòng 103-135): nhận thêm cmd pending|skip và cờ --current; --current lấy videoPath từ queue.selectedWinner.videoPath. Hành vi `approve|status --video` giữ y nguyên để tools/studio-ci/checks/check-publish-gate.mjs vẫn đạt. Test dùng RUN_SHIFT_ROOT thư mục tạm. Cấm tạo phiếu hay ownerDecision trên queue thật.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
