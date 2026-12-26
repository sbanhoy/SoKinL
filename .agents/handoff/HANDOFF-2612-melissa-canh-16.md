# Handoff 26/12/2026 (bản 16): đánh số theo bảng gốc, đổi serif sang Castoro, cuộn trên gốc dưới nhái

Bản này đủ để làm. W = `work/2026-12-24-chu-melissaorta`, D = `W/ma-89`, T = `assets/reusable/hieu-ung/premium/melissaorta`, S = `work/2026-12-18-bylucus-kit/remotion/src/melissaorta`, NH = `S/nhom`.

## Lời anh Long (nguyên văn, 26/12)
- «Đổi đi em» (trả lời câu: đổi serif nghiêng sang Castoro cho các kiểu khác, đo từng kiểu, kiểu nào đúng là Castoro mới thay, rồi render lại một lần)
- «Và có 1 vấn đề là kiểu 61 nhái là làm cho kiểu 11 gốc đúng không ? Nếu đúng cách làm này quá khó cho người kiểm soát mã. Do đó để thuận tiện cho việc dò xem, em đặt đúng thứ tự kiểu và khi gửi anh thì chia 2 ra bên trên là gốc, bên dưới là nhái nhé»
- Trước đó: 82, 78 đã duyệt; 66 «Ổn»; 61 «chữ căn nhà bị mờ» (đã sửa mã, anh chưa xem lại trong video). Các số này là SỐ CŨ; số chuẩn: 61 cũ = 11, 66 cũ = 52, 78 cũ = 45, 82 cũ = 65.

## Số chuẩn từ nay
Đúng: 61 cũ = kiểu 11 trên bảng gốc `W/bang/kieu-1..4.jpg` đã gửi anh 25/12. Số chuẩn duy nhất là số trên bảng đó, 1-89, ghi ở `T/THU-TU.tsv` (số, tên, mốc gốc, số cảnh cũ). Báo anh, đặt tên tệp, nhãn cảnh đều dùng số này. Biến thể thì thêm chữ: 31a, 31b.

## Việc phải làm
1. **Đo rồi đổi Castoro.** Với mỗi kiểu còn dùng serif nghiêng `MoNotoSerif` (vai trong `phong.ts` và các tệp `NH`), cắt chữ serif ở khung gốc nét nhất rồi khớp. Script ở `D/soi/canh-66/` (`khop2.py` có hàm khớp, `sans.py` khớp từng từ, `tai.py`, `tai2.py` tải Google Fonts vào `/tmp/c66/gf*` nếu đã mất). Castoro đứng đầu, bỏ xa font kế thì đổi sang `MoCastoro` nét 400, đo luôn giãn chữ và bóp ngang `ep`. Kiểu nào không phải Castoro thì giữ, ghi lại. Kiểu 11: Castoro 0,979, giãn -0,06, không bóp ngang.
   Castoro chỉ có một nét 400; gốc đậm hơn thì xem có phải font khác, đừng giả đậm.
2. **Cuộn mới theo thứ tự 1-89, mỗi cảnh chia đôi:** nửa trên clip gốc đúng mốc, nửa dưới bản nhái, chạy cùng nhịp, chữ to ngang nhau, nhãn «11. three-clusters-around-head» ở giữa. Khung mốc gốc (id video, t_vao, t_ra, x, y, w, h) ở `W/soat/moc.json`, video ở `W/nguon/`. Cảnh nhái lấy từ `KHO_CANH` (69 kiểu), `S/Mau.tsx` và `S/MauThem.tsx` (20 kiểu); cắt nửa dưới quanh vùng chữ. Chia vài cuộn cho dễ xem, vd 1-30, 31-60, 61-89.
   Làm mẫu 3-4 cảnh (có 11 và 52) soi ổn rồi mới giao DSH render hết. Khuôn phiếu `.agents/tasks/mau-melissaorta-cuon2-v3-2612.md`.
3. Gửi anh qua `tools/tg.sh`, báo theo số chuẩn. Clip gốc của Melissa chỉ để so nội bộ, không đăng, không commit.

## Trạng thái
- Commit `3984c0e` trên `main` (cảnh 66 và 61 cũ), CHƯA push. `T/THU-TU.tsv` và bản bàn giao này chưa commit.
- `kiem_nhom.py <nhóm> <tên...>` rồi `nhan_nhom.py <nhóm>` sau khi sửa; sửa ở `S`, chép sang `T/ma`. Trước commit chạy `/verify`.
- Giới hạn: tệp ≤ 800 dòng (`neon-ruot-a.tsx` đang 795). ffmpeg máy này bỏ `-vsync`, dùng `-fps_mode`. Xem `df` trước khi render (trống khoảng 11 GB), không render chồng chat khác.
- Còn lại của các bản trước: 20 kiểu chưa đo chắc giãn chữ, độ rực các kiểu neon (`D/SUA-SAU.md`).
