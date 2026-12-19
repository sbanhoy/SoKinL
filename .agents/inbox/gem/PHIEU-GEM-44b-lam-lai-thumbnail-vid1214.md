# PHIEU-GEM-44b: làm lại thumbnail vid1214 (chỉ huy trả bài GEM-44, 17/12)

Bậc R1. write_scope: `work/2026-12-16-gem/thumb-vid1214/v2/**`, báo `.agents/inbox/claude/TU-GEM-20261217-44b.md`.
Giữ nguyên yêu cầu PHIEU-GEM-44; chỉ sửa 3 lỗi sau.

## Lỗi bản 1 (đo được, tự kiểm trước khi nộp)
1. **Logo Claude ra màu đen.** `logo-claude.svg` ghi `fill="hsl(14.8, 63.1%, 59.6%)"`, cairosvg không đọc hsl → đen. Sửa: thay fill bằng `#D97757` trước khi rasterize. Kiểm: pixel tâm logo Claude phải gần `#D97757`, không phải đen.
2. **Telegram không phải AI.** «4 con AI» = Team (Claude), Pro (Claude), Gem (Gemini), DSH (DeepSeek). Bản A: 4 ô đúng 4 logo đó, dưới mỗi ô ghi tên Team / Pro / Gem / DSH. Telegram chỉ dùng ở bản B (bong bóng tin nhắn «Làm clip 10 phút bằng Flow»).
3. **Mặt đang há miệng, mắt lim dim.** Dùng khung giây 18,0 của `work/2026-12-14-vid-kiem-tien/work/preprocessed_9x16.mp4` (nhìn thẳng, miệng khép). Ảnh đã tách nền sẵn: `work/2026-12-14-vid-kiem-tien/thumb/src/mat-18-cut.png` (RGBA). Không vẽ lại mặt.

## Thêm
- Font: Noto Serif Display (hẹp, wdth ~68) + Inter, file ở `assets/reusable/fonts/noto-serif-display-inter/`. Không dùng EB Garamond.
- Bỏ viền phát sáng xanh quanh đầu.

## Đầu ra
`thumb-A-9x16.png`, `thumb-B-9x16.png`, `thumb-A-16x9.png` + `BAO-CAO-GEM-44b.md` (ghi kết quả tự kiểm 3 lỗi trên).
