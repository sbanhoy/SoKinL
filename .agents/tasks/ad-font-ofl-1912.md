# Task: tải 2 font OFL (Be Vietnam Pro, JetBrains Mono) cho module hệ thống hiệu ứng

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
approved_at=2026-12-19T09:30+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: them font OFL vao ban thu, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/BeVietnamPro-*.ttf
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/JetBrainsMono-*.ttf
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/BeVietnamPro-OFL.txt
write_scope=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/JetBrainsMono-OFL.txt
qc=bash -c 'd=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts; for f in BeVietnamPro-Medium.ttf BeVietnamPro-Bold.ttf BeVietnamPro-ExtraBold.ttf JetBrainsMono-Medium.ttf BeVietnamPro-OFL.txt JetBrainsMono-OFL.txt; do test -s "$d/$f" || exit 1; done; grep -q "SIL Open Font License" "$d/BeVietnamPro-OFL.txt" && grep -q "SIL Open Font License" "$d/JetBrainsMono-OFL.txt"'
qc=bash -c 'd=work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts; for f in BeVietnamPro-Medium.ttf JetBrainsMono-Medium.ttf; do uvx --from fonttools python -c "import sys;from fontTools.ttLib import TTFont;c=TTFont(sys.argv[1]).getBestCmap();sys.exit(0 if all(ord(x) in c for x in \"ăâđêôơưộữẫỹ\") else 1)" "$d/$f" || exit 1; done'
-->

## Mục tiêu
Việc học (`work/2026-12-18-art-direction-hieu-ung/MUC-DICH.md` = `loai: hieu-ung`). Token chữ của `ART-DIRECTION.md` mục 5 (anh Long duyệt 19/12) cần 2 font OFL có dấu tiếng Việt.

## Việc phải làm
1. Tải từ kho chính thức trên GitHub (không trang mirror):
   - Be Vietnam Pro: repo `bettergui/BeVietnamPro` (bản phát hành hoặc thư mục `fonts/ttf`): lấy `BeVietnamPro-Medium.ttf`, `-Bold.ttf`, `-ExtraBold.ttf` + file OFL của repo → `BeVietnamPro-OFL.txt`.
   - JetBrains Mono: repo `JetBrains/JetBrainsMono` (bản phát hành mới nhất, `fonts/ttf`): lấy `JetBrainsMono-Medium.ttf` + `OFL.txt` → `JetBrainsMono-OFL.txt`.
   Nếu repo Be Vietnam Pro không tải được, thử `google/fonts` thư mục `ofl/bevietnampro` (có OFL.txt). Ghi URL thật đã tải vào RESULT.
2. Đặt vào `work/2026-12-18-bylucus-kit/remotion/public/tap50/fonts/` đúng tên trên. File tạm ở `/tmp/ad-font-ofl/`.
3. Không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (đủ file, có OFL, có đủ ký tự Việt).
- [ ] RESULT.md ≤ 40 dòng: URL từng file, phiên bản, cỡ file.
