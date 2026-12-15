# Task: ci-unit-run-user-shift — test run-user-shift không treo

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T10:30+07:00
map_note=khong-doi: sửa test treo
muc_tieu_cha=M-NEN
write_scope=tools/youtube/user-loop/run-user-shift.mjs
write_scope=tools/youtube/user-loop/run-user-shift.test.mjs
write_scope=tools/youtube/user-loop/resume-policy.mjs
write_scope=tools/youtube/user-loop/resume-policy.test.mjs
qc=bash -c 'timeout 60 node --test tools/youtube/user-loop/run-user-shift.test.mjs'
qc=bash -c 'timeout 120 node --test tools/youtube/user-loop/*.test.mjs'
-->

## Mục tiêu
`node --test tools/youtube/user-loop/run-user-shift.test.mjs` xanh và xong **dưới 60 giây** (đo 09/12: chạy 40 s không in nổi 1 dòng, CI cắt ở 600 s). Giữ nguyên ý của phiếu trước `user-loop-skip-failed-0812` (đọc `.agents/runs/user-loop-skip-failed-0812/RESULT.md`): bỏ qua ngày fail lặp, `blocked-repeat` thoát trước `acquireLock`.

## Việc
1. Tìm ca treo: chạy từng `test(...)` riêng (`--test-name-pattern`), đo thời gian. Mỗi ca `spawnSync` script thật có timeout 30 s → nghi script CLI không thoát trong môi trường test (chờ Chrome/khoá/mạng).
2. Sửa **mã** để script thoát nhanh trong trường hợp test dựng (root tạm, queue giả), hoặc sửa test để không chạm Chrome/mạng thật (bơm phụ thuộc giả qua cờ/biến đã có). Không xoá ca test, không nới assert, không tăng timeout CI.
3. Không đụng file ngoài `write_scope`.

## Báo cáo
`RESULT.md` ≤ 30 dòng: ca nào treo, vì sao, sửa gì, thời gian trước/sau, output 2 lệnh qc.
