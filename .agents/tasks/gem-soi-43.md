# Task: Chạy soi.mjs đo selector ca YouTube 17h (PHIEU-GEM-43)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=gem
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T17:55+07:00
map_note=khong-doi: chi doc trang studio 4317
muc_tieu_cha=M-NEN
write_scope=work/2026-12-16-gem/g43/**
qc=test -f work/2026-12-16-gem/g43/du-an.png
qc=test -f work/2026-12-16-gem/g43/trang-chu.png
-->

## Mục tiêu
Chạy `node work/2026-12-16-gem/g43/soi.mjs` ngoài sandbox (cần mở Chrome + gọi `127.0.0.1:4317`) để thu output 5 dòng `SEL`, `HREF_DOWNLOAD`, `TITLE`, 2 dòng `MODE` và 2 ảnh chụp màn hình.

## Input
- `work/2026-12-16-gem/g43/soi.mjs`

## Việc phải làm
1. Chạy `node work/2026-12-16-gem/g43/soi.mjs` (chỉ đọc trang, không sửa mã, không bấm nút dựng/sửa/tải).
2. Ghi nguyên văn stdout vào `work/2026-12-16-gem/g43/BAO-CAO-GEM-43.md` (≤ 15 dòng, kèm kết quả đã trả claim `tools/youtube/user-loop`).

## Acceptance (đo được)
- [ ] `node work/2026-12-16-gem/g43/soi.mjs` exit 0, in đủ 5 dòng `SEL` + `HREF_DOWNLOAD` + `TITLE` + 2 dòng `MODE`.
- [ ] `work/2026-12-16-gem/g43/du-an.png` và `work/2026-12-16-gem/g43/trang-chu.png` tồn tại.

## Lệch spec
- không
