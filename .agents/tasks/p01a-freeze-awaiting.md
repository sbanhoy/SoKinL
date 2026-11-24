# Task: P01a — ngừng dựng lại khi đang chờ duyệt hoặc anh đã bỏ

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
write_scope=tools/youtube/user-loop/queue-writer.mjs
write_scope=tools/youtube/user-loop/queue-writer.test.mjs
write_scope=tools/youtube/user-loop/run-user-shift.mjs
write_scope=tools/youtube/user-loop/run-user-shift.test.mjs
write_scope=.agents/runs/p01a-freeze-awaiting/**
qc=bash tools/night/checks/check-p01a-freeze.sh
qc=node --check tools/youtube/user-loop/queue-writer.mjs
qc=node --check tools/youtube/user-loop/run-user-shift.mjs
-->

## Bối cảnh
Kênh YouTube đứng từ 12/11: Ngày 5 (kit option-compare) chờ duyệt mãi, ca 06h/17h vẫn dựng lại mỗi ngày, ca 00h không có lối ra (lỗi P01). Anh Long đã quyết BỎ Ngày 5. Cần các lệnh và luật để bỏ được và xoay sang ngày mới. Ba task p01b → p01a → p01c chạy nối nhau, write_scope không chồng.

## LUẬT LÀM VIỆC
- KHÔNG sửa bộ kiểm `tools/night/checks/check-p01*.sh` và `tools/studio-ci/checks/**` — chỉ chạy, đọc dòng `FAIL`.
- KHÔNG đụng queue thật `.agents/state/daily-publish-queue.json`, không tạo phiếu duyệt thật, không chạy ca (`run-shift.mjs`/`run-user-shift.mjs` không có cờ test), không mở Chrome, không gọi YouTube/Drive, không đụng launchctl/plist. Test dùng thư mục tạm (`RUN_SHIFT_ROOT` hoặc `--root/--queue-file`).
- Sửa tối thiểu, không tái cấu trúc, không đổi tên hàm có sẵn. Test cũ phải giữ nguyên và vẫn xanh.
- Số dòng trong đặc tả là ước lượng lúc 21/11, tìm theo tên hàm/chuỗi.

## Đặc tả (từ thiết kế đã duyệt)
(≤200 dòng, đúng khung meta của c16-publish-gate.md.) write_scope gồm tools/youtube/user-loop/queue-writer.mjs, queue-writer.test.mjs, run-user-shift.mjs, run-user-shift.test.mjs và .agents/runs/p01a-freeze-awaiting/**. (1) Trong queue-writer.mjs, ngay sau alreadyDone (dòng 71-79), thêm hàm thuần `export function awaitingUpload({ queue, date })`, trả về {frozen, reason, videoPath}, dùng dateVN đã import. Quy tắc: nếu queue.ownerDecision?.action==="skip" và Number(ownerDecision.dayIndex)===Number(queue.dayIndex) thì frozen, reason "owner_skip". Nếu queue.status và selectedWinner.status đều là "READY_FOR_20H_UPLOAD", có videoPath, và dateVN(decidedAt) < date thì frozen, reason "awaiting_approval". Mọi trường hợp khác không frozen; cùng ngày thì vẫn để 17h làm A/B. (2) Trong run-user-shift.mjs, hàm main(), sau `const evidence = makeEvidence(...)` (dòng 411) và trước `acquireLock` (dòng 414), chỉ chèn khi !args.kit hoặc args.kit===queue.kitId. Khi frozen, với owner_skip hoặc khi file path.join(args.root, videoPath) tồn tại: tạo summary {shift, ok:true, skipped:"awaiting-upload", action:"skip", reason, kitId:queue.kitId, dayIndex:queue.dayIndex}, gọi logLine rồi console.log(evidence.summary(summary)), trả exitCode 0. Mất file mp4 thì không đóng băng, để dựng lại. (3) Test gồm 5 ca thuần trong queue-writer.test.mjs và 1 ca main() trong run-user-shift.test.mjs dùng --root/--queue-file trỏ thư mục tạm (phải ra skipped=awaiting-upload và không mở Chrome). Cấm: tái cấu trúc, đổi tên hàm, sửa pickWinner, đụng queue thật hay plist.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
