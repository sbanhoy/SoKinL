# Handoff 25/12/2026 23:50 (bản 9): Melissa 72/89 kiểu có mã

Đọc bản này trước; bản 8, 7, 4 chỉ tra. W = `work/2026-12-24-chu-melissaorta`, D = `W/ma-89`, T = `assets/reusable/hieu-ung/premium/melissaorta`.

## Lời anh Long (nguyên văn, mới nhất ở dưới)
- «token đốt nhanh quá. Liệu em có thể giao bớt cho dsh chút việc chứ»
- «Mã 29 chưa giống gốc nhỉ. Cảm giác màu chưa rực rỡ, neon chưa chói sáng hơn. Thôi trước tiên cứ tập trung chép full kiểu đã. 89 kiểu tổng đúng không ?»
- «Bên pro còn dư token nhiều, em cần thì giao 1 phần cho nó»
- «Pro vẫn còn đang fix»

## Còn 17 kiểu
| Nhóm | Kiểu | Trạng thái |
|---|---|---|
| khoi-dau-b | 4 | DSH, chuỗi `/tmp/mel-chuoi-ma.sh` |
| dong-rieng-a, -b | 8 | DSH, chuỗi `/tmp/mel-chuoi-ma3.sh` |
| kien-truc-a | 4 | Pro có mã, qc xanh lúc 23:36 nhưng Pro còn sửa `giant-3d-landmark` |
| neon-bubble-sandwich | 1 | trả bài: chữ xanh nhoè, không phải ống rỗng |

## Việc tiếp
1. Phiếu DSH có `.agents/runs/melissa-ma-<nhóm>/finished`: chạy `python3 D/kiem_nhom.py <nhóm> <4 tên kiểu>`, soi ảnh `D/soi/<nhóm>/` cạnh gốc, đạt thì `python3 D/nhan_nhom.py <nhóm> [--bo kiểu] [--mot-phan kiểu]` (tự chép mã, ghi NHOM.md, đếm). Ghép ảnh soi: khuôn `/tmp/mel_ghep.py`.
2. kien-truc-a: chờ Pro báo xong trong `.agents/inbox/claude/TU-PRO-20261225-melissa-20-kieu.md`, chạy lại qc và soi lại. Anh chưa duyệt chữ 3D thì nhận với `--mot-phan giant-3d-landmark`.
3. Phiếu `.agents/inbox/pro/PHIEU-PRO-20261225-melissa-neon-2-kieu.md` (neon-bubble-sandwich và cảnh 29): đã đưa anh câu để dán, đã nói chờ Pro xong chữ 3D. Báo về `TU-PRO-20261225-melissa-neon-2-kieu.md`.
4. Đủ kiểu: phiếu DSH render cuộn mẫu 48 kiểu mới (khuôn `mau-melissaorta-render-2512g.md`, cần tệp xem gộp các nhóm mới như `xem-dot1.tsx`), soi, gửi anh qua `bash tools/tg.sh file`. Rồi làm `D/SUA-SAU.md`.
5. Chuỗi đọc video `/tmp/mel-chuoi-doc.sh` (melissa-doc-bc-2 tới -8) vẫn chạy, chưa chấm.
Chưa commit, chưa push: anh chưa bảo. Không mở workflow nhiều agent Opus cho việc này, trừ khi anh nói khác.
