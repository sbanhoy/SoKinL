# Task: Tải, chép lời và gom toàn bộ preset phối màu kênh TikTok @hoanganh_thrive

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=240
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-06T23:00+07:00
map_note=khong-doi: việc thu thập dữ liệu tham khảo, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=test -s work/2026-12-06-hoanganh-thrive/ids.txt
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
-->

## Mục tiêu
Tải hết video công khai của https://www.tiktok.com/@hoanganh_thrive (hiện 67 video), chép lại lời nói, và lưu ĐỦ mọi bộ phối màu xuất hiện trong video (mã hex đọc từ khung hình), không sót bộ nào. Không dùng model Claude; chỉ script + whisper + OCR cục bộ.

## Input
- Kênh: `https://www.tiktok.com/@hoanganh_thrive`. `yt-dlp --no-update --flat-playlist --print id <url>` đã chạy được (67 id).
- Công cụ có sẵn: `yt-dlp`, `ffmpeg`, `whisper` (CLI), `swift` (có Vision framework), Pillow. KHÔNG có tesseract; không cài thêm gói nào.

## Việc phải làm
Thư mục gốc `work/2026-12-06-hoanganh-thrive/` (tạo `video/`, `loi/`, `khung/`, `ocr/`, `tools/`).
1. Lấy danh sách id đầy đủ → `ids.txt` (mỗi dòng một id, kèm `meta.tsv`: id, tiêu đề, ngày đăng, thời lượng). Đếm lại bằng `--flat-playlist`; nếu lệch 67 thì dùng số thực.
2. Tải từng video bằng yt-dlp vào `video/<id>.mp4`, nghỉ 2-3 s giữa các video, thử lại tối đa 3 lần; bỏ qua file đã có (chạy lại được). Ghi `loi-tai.txt` cho id tải hỏng.
3. Chép lời: `ffmpeg` tách tiếng → `whisper --language vi --model small` (hoặc lớn hơn nếu máy đủ) → `loi/<id>.txt` + `.srt`. Gộp `loi/TONG.md` (mỗi video một mục: id, tiêu đề, lời).
4. Trích khung hình: mỗi video lấy 1 khung/giây (`ffmpeg -vf fps=1`) vào `khung/<id>/`. Bỏ khung gần trùng nhau (băm trung bình 8x8, khác < 3 bit thì bỏ).
5. OCR: viết `tools/ocr.swift` dùng `VNRecognizeTextRequest` (accurate, ngôn ngữ en-US + vi-VN) đọc từng khung, in JSON `ocr/<id>.json` gồm khung → các dòng chữ + toạ độ. Biên dịch bằng `swiftc`, không `swift run` trong thư mục tải về.
6. Trích mã màu: từ OCR lấy mọi chuỗi khớp `#?[0-9A-Fa-f]{6}` (và `#xxx`, rgb(...)), chuẩn hoá về `#RRGGBB` HOA. Mỗi khung có mã màu thì ghi kèm nhãn vai trò nếu đọc được (Background, Primary, Accent, Text, Secondary...). Với mã OCR nghi sai (O↔0, I↔1, B↔8, S↔5): thử sửa và chọn bản trùng với mã xuất hiện ở khung kế; ghi `do_tin_cay`.
   Đối chiếu bằng màu thật: lấy mẫu pixel ở ô màu cạnh dòng chữ mã (nếu có ô màu) và ghi `khop_pixel: true/false`.
7. Gom preset: mỗi video = một hoặc nhiều bộ phối màu. Xuất:
   - `presets.json`: danh sách `{video_id, tieu_de, ngay, ten_bo (nếu video nói tên), mau:[{vai_tro, hex}], khung_nguon:[...], do_tin_cay}`.
   - `PRESETS.md`: bảng dễ đọc, mỗi bộ một dòng, kèm ô màu dạng `![](...)` không cần, chỉ cần hex.
   - `presets.css`: biến CSS `--hoanganh-<id>-<vai-tro>: #...;`.
   - `thieu.md`: video nào KHÔNG tìm ra mã màu, kèm lý do (không có chữ mã, tải hỏng, OCR rỗng) và đường dẫn 3 khung tiêu biểu để người xem thủ công.
8. Viết `tools/kiem.py` (chạy lại độc lập được): xác nhận mọi id trong `ids.txt` có mp4 (≥ 100 KB), có `loi/<id>.txt`, có `ocr/<id>.json`, và mỗi id hoặc có trong `presets.json` hoặc có dòng trong `thieu.md`; in `OK n/N` hoặc liệt kê lỗi, thoát mã ≠ 0 khi lỗi.
9. Chạy dài thì để chạy nền, ghi log `work/2026-12-06-hoanganh-thrive/chay.log`, mỗi bước chạy được lại và tiếp tục từ chỗ dở.

## Acceptance (đo được)
- [ ] `ids.txt` đủ số video của kênh; mọi id có `video/<id>.mp4`, `loi/<id>.txt`, `ocr/<id>.json`.
- [ ] `presets.json`, `PRESETS.md`, `presets.css`, `thieu.md` tồn tại; không video nào vắng cả ở `presets.json` lẫn `thieu.md`.
- [ ] `python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py` in `OK` và thoát 0.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo `RESULT.md` ≤ 40 dòng: số video, số bộ màu, số video thiếu mã, 3 ví dụ hex.

## Ràng buộc
- Không gọi model Claude, không dùng API trả phí; chỉ công cụ cục bộ.
- Không đăng nhập TikTok, không dùng cookie của người dùng; chỉ nội dung công khai.
- Chỉ lưu để tham khảo nội bộ, không đăng lại video.
- Không cài gói mới. Thiếu công cụ thì ghi `status=blocked` kèm tên công cụ.
- Không in giá trị khoá/token nếu gặp.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
