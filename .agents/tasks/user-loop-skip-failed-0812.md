# Task: user-loop không lặp mãi project đã fail (kẹt Ngày 6 từ 01/12)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-08T23:30+07:00
map_note=khong-doi: vá chính sách resume trong user-loop, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tools/youtube/user-loop/resume-policy.mjs
write_scope=tools/youtube/user-loop/resume-policy.test.mjs
write_scope=tools/youtube/user-loop/run-user-shift.mjs
write_scope=tools/youtube/user-loop/run-user-shift.test.mjs
qc=node --test tools/youtube/user-loop/resume-policy.test.mjs tools/youtube/user-loop/run-user-shift.test.mjs
qc=node --test tools/youtube/user-loop/*.test.mjs
-->

## Mục tiêu
`user-shift-06h/17h` (+retry) thất bại `JOB_FAILED` mỗi ngày từ 01/12 tới 08/12 trên cùng project `ngay-6-chu-de-11-phut`, `dayIndex` kẹt ở 6. `resume-policy.mjs` (sửa 25/11) chỉ coi `fix script.json`, `estimated N s vs target`, `storyboard + problem(s)` là lỗi kịch bản. Các thông điệp thực tế còn lọt:
- `le: 36 chars > 22 "11 phút chờ: điều người mua nên biết"` (tiêu đề vượt 22 ký tự)
- `dựng video hỏng trên giao diện` (bước `cho-render`, errorCode `JOB_FAILED`)
Nên ca sau vẫn RESUME đúng project hỏng.

## Input
- `tools/youtube/user-loop/resume-policy.mjs`, `run-user-shift.mjs` và test tương ứng.
- Log mẫu (chỉ đọc): `tmp/logs/user-shift-17h.log`, `tmp/logs/user-shift-17h-retry.log` (JSON mỗi dòng, trường `error`, `errorCode`, `notes`).

## Việc phải làm (test trước)
1. Viết test RED (dùng chuỗi `error` thật trích từ log, không bịa): (a) `isScriptError` true với `chars > 22`; (b) `shouldResume` false khi `reason` chứa `chars > N` hoặc `dựng video hỏng trên giao diện`; (c) có hàm thuần đếm số ca fail liên tiếp cùng `projectId` từ danh sách bản ghi; ≥ 2 → không resume, trả cờ `blocked_repeat`.
2. Sửa mã cho xanh. Khi `blocked_repeat`, `run-user-shift.mjs` ghi 1 dòng kết quả `action:"blocked-repeat"` rõ lý do và thoát mã 0, KHÔNG mở trình duyệt, KHÔNG gọi dựng. Không đổi cách chọn dayIndex trừ khi đọc mã thấy chính nó giữ 6 vì lỗi; nếu có, ghi trong RESULT, không tự mở rộng.
3. Chạy toàn bộ test user-loop.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh, chạy lại độc lập; test mới đỏ trước khi sửa (ghi output RED).
- [ ] RESULT.md ≤ 40 dòng: nguyên nhân, file sửa, chuỗi lỗi thật dùng trong test.
- [ ] Không đụng file ngoài `write_scope`. Báo cáo: JSON đúng schema.

## Ràng buộc
- Không chạy `run-user-shift.mjs` thật, không mở Studio/trình duyệt, không dựng/render.
- Không sửa test cũ cho xanh; không xoá/skip test.
- Không đụng plist, `~/Library`, `sokinl-ai/**` (một chat khác đang giữ), tầng đóng băng.
- Không commit, không push.
