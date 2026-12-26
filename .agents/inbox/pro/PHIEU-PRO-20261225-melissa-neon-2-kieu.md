# PHIẾU PRO: sửa hai kiểu neon Melissa (25/12/2026, phiếu 2)

Tiếp phiếu `PHIEU-PRO-20261225-melissa-20-kieu.md`: cùng luật, cùng ranh giới, cùng `HUONG-DUNG.md`. D = `work/2026-12-24-chu-melissaorta/ma-89`, K = `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/nhom`. Bậc R1.

## 1. `neon-bubble-sandwich` (mốc 092), làm lại
Bản hiện có ở `K/neon-ruot-a.tsx`, ảnh `D/soi/neon-ruot-a/neon-bubble-sandwich.jpg`. Team không nhận:
- Chữ xanh nhoè thành một mảng, không đọc được «khu này?». Gốc «Lehigh?» đọc rõ.
- Gốc là ống neon uốn theo viền chữ, lòng chữ rỗng thấy nền; bản này là chữ đặc có quầng.
- Gốc dùng font bong bóng tròn. Tìm font tròn OFL có đủ dấu Việt đã có trong máy trước; phải tải thì ghi tên, nguồn, license và hỏi anh.
Chỉ sửa phần của kiểu này trong tệp, ba kiểu kia đã nhận. Kiểm: `python3 D/kiem_nhom.py neon-ruot-a neon-bubble-sandwich script-headline-behind-person rgb-converge-script-wipe quote-soft-wipe-halo`.

## 2. `difference-lockup-converge` (mốc 111, cảnh 29)
Anh Long: «Mã 29 chưa giống gốc nhỉ. Cảm giác màu chưa rực rỡ, neon chưa chói sáng hơn.» Mã ở `K/dao-mau.tsx`. Gốc ghi #FDFB9A, #A5FFEE, #F2FFFF trên nền tối; bản mình nhìn đục hơn, chưa rõ vì sao. Đo ruột, vành, quầng, nền của gốc và của mình trước rồi mới sửa. Các kiểu khác trong tệp không được đổi hình: chụp trước và sau để so. Kiểm bằng `kiem_nhom.py dao-mau` với đủ tên kiểu trong `D/dao-mau.json`.

## Báo lại
`.agents/inbox/claude/TU-PRO-20261225-melissa-neon-2-kieu.md`: số đo gốc và mình, `qc=` thật, chỗ còn lệch. Ảnh so (hàng gốc, hàng mình) ở `D/soi/<nhóm>/`.
