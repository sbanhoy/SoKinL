# Handoff 25/12/2026 21:25 (bản 8): dồn sức chép đủ 89 kiểu

Đọc bản này trước, bản 7 và 4 chỉ tra. W = `work/2026-12-24-chu-melissaorta`.

## Lời anh Long mới nhất (nguyên văn, sau cuộn đợt 1 v3)
«Mã 29 chưa giống gốc nhỉ. Cảm giác màu chưa rực rỡ, neon chưa chói sáng hơn. Thôi trước tiên cứ tập trung chép full kiểu đã. 89 kiểu tổng đúng không ?»
Trước đó về token: «token đốt nhanh quá. Liệu em có thể giao bớt cho dsh chút việc chứ».

## Trạng thái
- Đếm lại: 89 tệp `kieu/*.md`; 41 có mã đã nhận; 48 còn lại đều có phiếu, 4 kiểu mỗi phiếu.
- Cuộn v3 đã gửi anh. Lỗi màu cảnh 29 ghi ở `W/ma-89/SUA-SAU.md`, sửa sau khi đủ 89.
- khoa-dong-a đã nhận (45/89, light-lead một phần). Nhận nhóm sau khi soi: `python3 W/ma-89/nhan_nhom.py <nhóm>`.
- Chuỗi 1 `/tmp/mel-chuoi-ma.sh`: khoa-dong-b (đang chạy), khoi-dau-a, khoi-dau-b. Pro đã bắt đầu (21:50).
- Chuỗi 2 `/tmp/mel-chuoi-ma3.sh`: neon-ruot-a (đang chạy), rồi dong-rieng-a, -b. Phiếu có thêm bước đo RGB ruột, mép, quầng.
- **Pro** (anh cho phép 25/12: «Bên pro còn dư token nhiều, em cần thì giao 1 phần cho nó»): neon-ruot-b, kien-truc-a, -b, the-ket-a, -b, phiếu `.agents/inbox/pro/PHIEU-PRO-20261225-melissa-20-kieu.md`, báo về `.agents/inbox/claude/TU-PRO-20261225-melissa-20-kieu.md`. Anh phải mở chat Pro thì mới chạy; đừng cho DSH chạy các nhóm này khi Pro đã nhận.
- Chuỗi 3 `/tmp/mel-chuoi-doc.sh`: melissa-doc-bc-2 tới -8.
Tên phiếu mã: `melissa-ma-<nhóm>`. Xong là có `.agents/runs/<id>/finished`; đứt thì chạy lại từ phiếu chưa có tệp đó.

## Việc tiếp
1. Phiếu nào xong: chạy lại qc, soi `W/ma-89/soi/<nhóm>/`. Lỗi lặp thì sửa góp ý trong các phiếu chưa chạy; phiếu hỏng thì trả bài.
2. Nhận kiểu đạt: chép mã vào `assets/reusable/hieu-ung/premium/melissaorta/ma/`, cập nhật README, NHOM.md.
3. Đủ 48 kiểu: phiếu render cuộn mẫu, gửi anh, rồi làm `SUA-SAU.md`.
Chưa commit, chưa push: anh chưa bảo. Không mở workflow nhiều agent Opus cho việc này.

## Cập nhật 23:45
- Đã nhận 45/89. Đã soi ảnh 7 nhóm: khoa-dong-b, neon-ruot-a, neon-ruot-b, kien-truc-a, -b, the-ket-a, -b (Pro xong 20/20). Đang chạy lại qc bằng `/tmp/mel_qc.sh`; nhóm nào `loi=0` thì `nhan_nhom.py <nhóm>`. Riêng: `neon-ruot-a --bo neon-bubble-sandwich`, `kien-truc-a --mot-phan giant-3d-landmark` (anh chưa duyệt). Đủ cả thì là 72/89.
- Còn chờ DSH: khoi-dau-a, -b, dong-rieng-a, -b (16 kiểu). Trả bài Pro: `PHIEU-PRO-20261225-melissa-neon-2-kieu.md`.
- 23:40, anh: «Pro vẫn còn đang fix». Pro đang sửa `kien-truc-a` (giant-3d-landmark): CHƯA nhận nhóm này; chờ Pro báo xong trong TU-PRO rồi chạy lại qc, soi lại, mới nhận. Đã nhận khoa-dong-b, neon-ruot-a (bỏ neon-bubble-sandwich), neon-ruot-b.
- 23:45: nhận thêm kien-truc-b, the-ket-a, khoi-dau-a, the-ket-b (số hiện tại xem cột mã trong README thư viện). Còn: khoi-dau-b, dong-rieng-a, -b (DSH), kien-truc-a (Pro đang sửa), neon-bubble-sandwich (trả bài).
