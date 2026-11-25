# Task: P11b — ca user-loop không resume khi lần trước hỏng vì lỗi kịch bản

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Tiếp tục" — sửa tiếp lỗi DSH, 25/11/2026)
approved_at=2026-11-25T07:05+07:00
resource=light
subagents=no
write_scope=tools/youtube/user-loop/resume-policy.mjs
write_scope=tools/youtube/user-loop/resume-policy.test.mjs
write_scope=tools/youtube/user-loop/run-user-shift.mjs
write_scope=.agents/runs/p11b-khong-resume-kich-ban-hong/**
qc=bash tools/night/checks/check-p10-p11b.sh p11b
-->

## Bối cảnh
Sáng 25/11, Ngày 6 (kit explainer) hỏng vì kịch bản dài 91 giây, vượt khung 60–90 giây (lỗi khâu kiểm storyboard: "estimated 91 s vs target 60-90 s … fix script.json and run this again"). Các lượt thử lại sau đó RESUME đúng Project cũ (`run-user-shift.mjs` mục "3. Retry RESUME", dòng ~577: `resumeProjectId = prog && prog.status !== "done" ? prog.projectId || null : null`) nên lỗi lặp mãi. Lỗi kịch bản thì phải viết kịch bản mới, không resume.

## Việc
1. Tạo `tools/youtube/user-loop/resume-policy.mjs`, export hàm thuần `shouldResume(prog)` → boolean:
   - `false` nếu prog rỗng, không có `projectId`, hoặc `status === "done"`.
   - `false` nếu `prog.reason` (chuỗi) là lỗi kịch bản/storyboard: khớp `/fix script\.json/i` hoặc `/estimated \d+(\.\d+)? ?s vs target/i` hoặc `/storyboard/i` kèm `/problem\(s\)/i`.
   - `true` cho các trường hợp còn lại (lỗi trình duyệt, timeout, blocked…).
   Có JSDoc 2–3 dòng.
2. `run-user-shift.mjs`: thay điều kiện resume bằng `shouldResume(prog)`; khi không resume vì lỗi kịch bản thì thêm note `bỏ resume Project <id>: lần trước hỏng vì kịch bản — viết kịch bản mới`. Không đổi gì khác.
3. Test `resume-policy.test.mjs` (node:test) đủ các ca trên, dùng chuỗi lỗi thật ở Bối cảnh. Toàn bộ `node --test tools/youtube/user-loop/` xanh.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**` (bộ kiểm có khoá hash, sửa là bị chấm FAIL). Không chạy ca thật, không gọi mạng trong test, không đụng queue thật `.agents/state/daily-publish-queue.json`. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
