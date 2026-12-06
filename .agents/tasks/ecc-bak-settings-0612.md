# Task: Sao lưu ~/.claude/settings.json trước khi nâng ECC 2.2.3

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=5
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-06T07:00+07:00
map_note=khong-doi: chỉ tạo file sao lưu, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=/Users/luongthanhvanlong/.claude/settings.json.bak-ecc110
qc=test -s /Users/luongthanhvanlong/.claude/settings.json.bak-ecc110
qc=cmp -s /Users/luongthanhvanlong/.claude/settings.json /Users/luongthanhvanlong/.claude/settings.json.bak-ecc110
-->

## Mục tiêu
Anh Long lệnh (06/12, chat Nhánh 4): DSH chạy đúng một lệnh sao lưu, không gì khác.

## Việc phải làm
1. Chạy đúng lệnh: `cp -n ~/.claude/settings.json ~/.claude/settings.json.bak-ecc110`
2. Không đọc, không in nội dung file; không sửa `~/.claude/settings.json`; không đụng file nào khác.

## Acceptance (đo được)
- [ ] `~/.claude/settings.json.bak-ecc110` tồn tại, giống hệt bản gốc (`cmp`).
- [ ] Báo cáo: JSON đúng schema.
