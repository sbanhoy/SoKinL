# Brief — "Con tập đánh vần" (footage-bum v3.0.0)

## Nguồn
- Footage anh Long gửi: Google Drive `1Njt78tcd4fBWrl4XbehyvKIujwoBtDgk` → `footage-in/source.mp4`
- 88,07s · 720×1280 (9:16) · 30fps · AAC 44,1kHz stereo
- Nội dung: một bé trai ngồi ở bàn đá, có người lớn đọc mẫu từng bước đánh vần, bé lặp lại.

## Kit
`footage-bum` v3.0.0 (`video-kit-vn/`) — research: `sokinl-ai/docs/research/KIT-footage-bum-2026-11-01.md`

## Đầu ra
| Thông số | Giá trị |
|---|---|
| Khung | 1080×1920 @ 30fps |
| Dài | ~24s (7 đoạn cắt) |
| Phụ đề | 3–4 chữ/cụm, karaoke theo word-timestamp thật (whisper medium) |
| Bum | 6 (card ×2, chip ×2, stat ×1, stamp ×1) ở lower-third |
| Watermark | 1 duy nhất: SoKinL AI |
| Audio | loudnorm −14 LUFS, TP ≤ −1 dBTP; BGM CC0 `music-lib/moods/explainer-ambient.mp3` ở −18 dB |

## Câu chuyện (chỉ dùng lời có thật trong footage)
Mở bằng cấu trúc bài học: **chữ → vần → dấu → từ**. Sau đó mỗi từ là một ví dụ thật bé vừa đọc:
đá (đờ + a + sắc) · bố (bờ + o + sắc) · bé (bờ + e + sắc) · cá (cờ + a + sắc), chốt bằng chính câu
"Bé có cá. Giỏi!" ở cuối clip.

## Điều KHÔNG làm
- Không bịa số, không bịa thành tích, không tự nhận "phương pháp", không dạy học thay người lớn trong clip.
- Không thêm CTA bịa (footage không có địa chỉ/kênh nào để chốt).
- Không cắt sang chữ khác với lời nói: mọi chữ trên màn hình lấy từ audio đã nghe lại.

## Gaps (đã biết, dựng với `--force`)
1. Không có CTA: footage không có địa chỉ/kênh/lời mời → video kết bằng câu thật "Giỏi!".
2. Không có con số nào trong lời nói (không có "bao nhiêu tuổi", "mấy từ/ngày").
3. Footage có trẻ em → **phải có sự đồng ý của phụ huynh** trước khi đăng công khai.
4. Độ dài 24s, dưới khung 45–60s của kit: footage chỉ có ~20s lời dùng được, kéo dài sẽ phải chèn
   đoạn "dờ ê / dờ u" mà máy nghe không chắc chữ → thà ngắn và đúng.
