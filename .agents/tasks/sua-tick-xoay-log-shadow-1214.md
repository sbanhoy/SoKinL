# Task: Xoay vòng log tick-shadow.jsonl (viết lại vá 02 của Gem bị hỏng)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:10+07:00
map_note=khong-doi: sửa nội bộ tick.mjs, giữ hành vi, chỉ chặn log phình
muc_tieu_cha=M-NEN
write_scope=tools/brain/tick.mjs
write_scope=tools/brain/tick-rotate.test.mjs
qc=node --check tools/brain/tick.mjs
qc=node --test tools/brain/tick-rotate.test.mjs
qc=bash -c 'cd tools/brain && ls *.test.mjs | head -20 | xargs node --test 2>&1 | grep -E "^ℹ fail 0"'
-->

## Mục tiêu
`.agents/state/tick-shadow.jsonl` (đang ~1,5 MB, phình mãi) phải tự xoay khi vượt 5 MB: đổi tên thành `tick-shadow.jsonl.1` (ghi đè bản `.1` cũ), rồi ghi tiếp vào file mới. Giữ nguyên mọi hành vi khác của `tick.mjs --shadow --once`.

## Input
- `tools/brain/tick.mjs`, quanh dòng 359-375 (chỗ `fs.appendFileSync(shadowFile, JSON.stringify(dong) + "\n")`).
- Tham khảo: `work/2026-12-14-gem/va30/02-tick-log-rotate.diff` (bản Gem, bị hỏng ở dòng 26, KHÔNG dùng `git apply`; chỉ lấy ý).

## Việc phải làm
1. Thêm hàm nhỏ `rotateIfBig(file, maxBytes = 5*1024*1024)` (export để test), gọi ngay trước `appendFileSync`. Lỗi xoay (try/catch) không được làm tick thất bại: bỏ qua và vẫn ghi.
2. Viết `tools/brain/tick-rotate.test.mjs` (node:test, thư mục tạm): (a) file nhỏ không đổi, (b) file > ngưỡng được đổi thành `.1` và file mới tạo được, (c) `.1` cũ bị ghi đè, (d) file không tồn tại không lỗi.
3. KHÔNG chạy `tick.mjs` thật, KHÔNG đụng `.agents/state/`, `launchctl`, file khác. Không commit.

## Acceptance
- [ ] Tất cả `qc=` pass; không đụng file ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: diff tóm tắt + kết quả test.
