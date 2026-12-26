# Handoff 25/12/2026 21:10 (bản 7): sửa độ sáng cặp chữ, DSH chạy hai chuỗi

Đọc bản này trước; bản 6 và 4 chỉ tra khi cần. W = `work/2026-12-24-chu-melissaorta`, K = `work/2026-12-18-bylucus-kit/remotion`, T = `assets/reusable/hieu-ung/premium/melissaorta`.

## Lời anh Long mới nhất (nguyên văn, sau khi xem cuộn đợt 1 v2, cảnh 22-49)
«Đẹp. Nhưng ví dụ số 37, liệu bản gốc chữ " cho bạn" nó có sáng hơn? Tương tự các cặp khác»
Trước đó: «Ưng hết, không bỏ cái nào. Nhưng, token đốt nhanh quá. Liệu em có thể giao bớt cho dsh chút việc chứ» (ba cuộn đầu).

## Đã làm
- Đo gốc (mốc 120) với bản nhái: ruột vàng gần bằng nhau; gốc có vành tối sát chữ, nền sáng hơn, chữ to phía sau gần đen (28, bản cũ 61).
- Thêm `Mieng.dam` và bóng cho chữ neon (`xep.ts`, `ChuMo.tsx`), bật ở cảnh 25, 34, 35, 36, 37, 38, 40, 41. Đo lại cảnh 37: chữ to 32. Kiểm `dao-mau`, `khoi-tram` 0 lỗi; mã đã chép `T/ma/`. Kiểu trong ba cuộn anh đã ưng không bật, không đổi.
- Đã gửi anh ảnh so cảnh 37 (gốc, cũ, mới). Cảnh 42, 43, 46, 49 nhìn và đo không thấy lệch đáng kể, chưa sửa. Cảnh 24 làm theo mốc 030 không quầng; bản mốc 018 («Lehigh» vàng có quầng mạnh) chưa dựng.

## Đang chạy (tách rời, không phụ thuộc chat)
1. `mau-melissaorta-render-2512g`: `W/ma-89/mau-dot1/mau-dot1-21.v3.mp4` + `dai-v3/`. Xong: chạy lại qc, soi 8 cảnh vừa sửa, gửi anh bằng `bash tools/tg.sh file`.
2. `/tmp/mel-chuoi-ma.sh`, lần lượt: `melissa-ma-khoa-dong-a2` (sửa cỡ và chỗ đặt), `-khoa-dong-b`, `-khoi-dau-a`, `-khoi-dau-b`. Xong phiếu nào soi ảnh ở `W/ma-89/soi/<nhóm>/`.
3. `/tmp/mel-chuoi-doc.sh`, lần lượt `melissa-doc-bc-2` tới `-8` (35 video còn lại).
Xem tiến độ: `ls .agents/runs/<id>/finished`; đứt chuỗi thì chạy lại từ phiếu chưa có `finished`.

## Chấm hai lượt thử DSH
- Viết mã: đạt có sửa. Cấu trúc, nhịp vào đúng; yếu ở cỡ chữ quá nhỏ và chỗ đặt (đè cà vạt). Góp ý đã ghi vào phiếu mới.
- Đọc video: đạt để tìm. Đã mở khung gốc kiểm 3 mục mới, cả ba có thật và đúng mốc, nhưng số đo chi tiết sai; khi dựng phải đo lại.

## Còn lại
- Soạn phiếu cho 32 kiểu nữa (nhóm kien-truc, neon-ruot, dong-rieng, the-ket ở bản 4), mỗi phiếu 4 kiểu, khuôn `.agents/tasks/melissa-ma-khoa-dong-b.md`; chỉ soạn sau khi soi a2 và b.
- Mã hiện có: 41/89 đã nhận, cộng 4 kiểu khoa-dong-a chờ bản sửa.
- Ít token: không mở workflow nhiều agent Opus cho việc này. Chưa commit, chưa push: anh chưa bảo.
- `ffmpeg`, render: việc DSH. Đo ảnh: `uv run --no-project --with numpy --with scipy --with pillow python`.
