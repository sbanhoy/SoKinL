# Handoff 26/12/2026 06:40 (bản 10): Melissa 88/89 kiểu có mã

Đọc bản này trước, rồi bản 9 (`HANDOFF-2512-melissa-canh-9.md`: lời anh Long nguyên văn, đường dẫn W, D, T; việc 3, 4, 5 còn nguyên).

## Đã nhận từ bản 9
`dong-rieng-a`, `dong-rieng-b`, `khoi-dau-b` (12 kiểu). Một phần: `meaning-color-side-slide-tracked`, `type-holds-through-cut-video-fill` (ruột chữ mới là dải màu, chưa phải phim), `backdrop-flip-lockup-behind-head`, `metal-number-lockup`.
Chat `session_01PeAP36GPjNEiNSmwyZVScf` đã lưu trữ.

## Sáng 26/12
- Pro báo 06:16: `kien-truc-a` nhận 4/4 (`giant-3d-landmark` một phần vì anh chưa duyệt), `kien-truc-b` nhận lại bản Pro làm lại `walk-through-planes`.
- Còn 1 kiểu: `neon-bubble-sandwich`, phiếu Pro neon-2-kieu (gồm cả cảnh 29), chưa có báo cáo.
- Chuỗi đọc video `melissa-doc-bc-1` tới `-8` xong hết, chưa chấm.
- Cuộn mẫu đợt 2: `src/melissaorta/xem-dot2.tsx` (48 cảnh, số 50-97, đã chụp thử đủ 48), phiếu `.agents/tasks/mau-melissaorta-dot2-2612.md`. CHƯA chạy: chờ sửa xong khoi-dau-b (việc 1) rồi `run-task.sh` tách rời; xong thì soi `mau-dot2/dai-v1/`, gửi anh bằng `bash tools/tg.sh file`.

## Việc tiếp
1. Từ 06:57 ngày 26/12: claim `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/nhom`. Khoá là của phiếu DSH `dong-rieng-a`, xong 00:08 mà quên trả; công cụ chỉ cho tiếp quản sau 8 tiếng. Đừng giả SID để gỡ.
   Rồi chạy `python3 /tmp/mel_sua_kdb.py` (CHƯA chạy, chưa thử): `DoiNen` chữ «khách» che «một», `KimLoai` «mùa» dính «qua». Chạy lại qc nhóm (4 tên viết rời, zsh không tách biến), chụp khung 135 và 325 bằng `anh-tinh.mjs`, soi. Đạt: chạy `nhan_nhom.py khoi-dau-b`, bỏ hai dòng «Chờ sửa» và chữ «một phần» của `metal-number-lockup` trong `T/ma/NHOM.md`, release.
   Mất tệp `/tmp` thì viết lại: thêm `cotTai(m, pen)` dời `cot.x0` theo gốc bút; `DoiNen` nhấc dòng đầu bằng `khoaHang`; `KimLoai` dùng cột đã dời, khe 22.
2. Phiếu DSH sau: ghi rõ bước trả khoá ở cuối.
3. Các việc còn lại theo bản 9. Chưa commit, chưa push: anh chưa bảo.
