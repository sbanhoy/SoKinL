# Quy trình dựng lại một bộ chữ (bản nháp 30/12/2026)

Gom từ các bộ đã duyệt. Đã thử ở bộ 22 (31/12): DSH đạt bước 1, tải font (bước 4), chụp ảnh câu khó (bước 10), chạy bộ kiểm (bước 11). Bộ 23 đang thử thêm: tách người (đạt), quét font bằng `chung-font.py` không dùng `Pool` (đạt). Bước 3, 5, 7, 8, 9 chưa thử.

| # | Bước | Ai làm | Đạt khi |
|---|---|---|---|
| 1 | Trích đủ mọi khung gốc của cảnh, xuất lưới | DSH | đủ số khung, đúng nhịp hình/giây của gốc |
| 2 | Chọn khung đầu, khung cuối, tách từng từ, từng lớp | Opus | mỗi từ có giờ vào, giờ ra |
| 3 | Đo chỗ đứng, cỡ, độ rõ từng từ qua từng khung | Opus chạy (mã đo dùng `Pool`, hộp cát DSH cấm) | đường chạy trơn; điểm khớp thấp thì ghi là không tin được |
| 4 | Dò font: quét cả kho font, xếp hạng theo điểm khớp | DSH tải và quét (`chung-tai-gf.py`, `chung-font.py`), Opus chọn | soi chữ cái đặc trưng (g, y, a, dấu nháy) cạnh gốc |
| 5 | Dựng nền sạch, vá chỗ chữ cũ | Opus (mã trải nền dùng `Pool`) | không còn bóng chữ cũ |
| 6 | Viết mã chữ: đường chạy, màu, lối ra | Opus | kiểm kiểu sạch, `loi.test.mjs` đạt |
| 7 | Dựng đúng lời gốc, đo lệch với gốc | DSH | từng từ lệch tối đa 2 px, độ rõ lệch tối đa 0,1; vượt thì ghi rõ |
| 8 | Dựng câu Việt, soi MỌI khung | DSH dựng, Opus soi | không chớp lạ, dấu không dính, không đọc ra từ khác |
| 9 | Ghép clip so gốc, gửi anh Long | DSH ghép, Opus gửi | anh Long duyệt |
| 10 | Chép vào kit, khai bảng, thử câu khó | Opus chép (một lệnh), DSH chụp câu khó, Opus soi ảnh | xem danh sách dưới |
| 11 | Chạy bộ kiểm, đối chiếu câu đã duyệt | DSH | không bài nào hỏng, câu đã duyệt lệch 0 điểm ảnh |
| 12 | Commit, dọn khung tạm | Opus | chỉ file của bộ đó |

## Luật anh Long chốt 01/01/2027: khớp chữ Anh trước, rồi chỉ đổi chữ
- Dựng đúng lời gốc, đo từng từ so gốc (chỗ, cỡ, giãn, ép, màu), sửa tới khi lệch khoảng 1 px. Mẫu: `vong23.sh`, `rong23.py`, `mau23.py` ở `work/2026-12-27-ttg-pro/dong`.
- Màu chuyển lấy bảng đo từ gốc, không vẽ đốm ước lượng.
- Câu Việt giữ cỡ, chân chữ, mép trái của bản Anh (mẫu `khuon23` trong `so-60.xem.tsx`), không để hộp tự co. Chọn từ dài ngắn như gốc, hàng dưới tránh dấu cao; không tự dời chữ né dấu.
- Clip gửi anh có ba ô: gốc, chữ Anh, chữ Việt (`ghep23b.sh`).

## Câu khó phải thử ở bước 10
Dòng cuối 1, 2, 4 từ; có số («12,5 tỷ», «69 triệu»); dấu huyền sau chữ hoa («Tầng», «Về»); dấu nặng nằm trên dòng khác; nền tối và nền sáng; từ to dài.

## Giao DSH phải nhớ
- Gọi DSH đứng trong thư mục nó cần ghi (`dong/`); hộp cát cấm ghi ra ngoài thư mục gọi. Báo cáo để ở `dong/<số>/phieu/`.
- Mã có `multiprocessing.Pool` thì DSH báo Permission denied: Opus tự chạy, hoặc viết bản một luồng.
- Phiếu ghi rõ python `~/melissa-ws/venv/bin/python` (có cv2 và scipy).

- Công cụ dùng chung ở `dong/`: `chung-luoi.py`, `chung-nguoi.py`, `chung-tai-gf.py`, `chung-font.py`; bộ mới chỉ cần khai số bộ, khỏi viết lại. Phiếu mẫu: `dong/23/phieu/1.md`, `2.md`.
- Việc độc lập thì giao nhiều phiếu cùng lúc; vẫn không dựng hai video cùng lúc.

## Lỗi hay gặp
- Giãn chữ đo từ từ tiếng Anh có nét xiên («Over») đem sang từ toàn nét thẳng («hơn») thì dính thành khối: phải có mức giãn riêng.
- Nền thử còn sót đuôi chữ cũ nằm ngoài mặt nạ: phóng to quanh chỗ chữ gốc mà câu Việt không che.
- Độ nhoè máy quay phải đo từng khung gốc (`net22.py`), đừng suy từ tốc độ.
- Bộ kiểm xanh mà hình vẫn sai: luôn soi lưới cỡ lớn.
- Ảnh thử chụp từ bản chạy `~/.sokinl/review-bds/remotion-moi`, không phải từ kho: sửa mã xong phải `rsync -a remotion/src/ ~/.sokinl/review-bds/remotion-moi/src/` rồi mới chụp (bộ 23 soi nhầm mã cũ một lượt).
- Component có lớp nối riêng (`bat-tieng/noi/*.tsx`) và hàm xếp riêng (`chu/dung/xep/*.mjs`), như BonGiong: thêm tham số hay đổi nhịp thì sửa cả hai nơi đó; khai `mot-phat.json` không có tác dụng.
- Hộp chữ rộng hơn gốc thì khối tự phóng to, so cỡ bị lệch.
- Kiểu vào một phát phải khai ở `mot-phat.json`, `mot-phat-xong.json` và bảng `RA`.
