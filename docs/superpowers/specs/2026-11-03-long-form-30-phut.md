# Video tự quay dài 30+ phút: chỗ pipeline hiện tại sẽ hỏng, và cách sửa

Ngày 2026-11-03 · trạng thái: nghiên cứu, có số đo trên máy này

## 1. Kết luận trước

Pipeline 6 hiệu ứng hiện tại **không dùng được cho video 30 phút**. Nó chạy từng frame qua
Playwright và Vision, đo được 650ms/frame, suy ra 30 phút (54.000 frame) mất **9,7 giờ**.
Không phải chậm vừa, mà là hỏng về kiến trúc.

## 2. Số đo thật (Mac mini, 1080×1920)

| Việc | Thời gian/frame | Ghi chú |
|---|---|---|
| Matte Apple Vision | 49 ms | mỗi frame một lần, không có trạng thái |
| Chụp overlay Playwright | 294 ms | chụp cả khung 1080×1920 |
| Ghép numpy 3 lớp | 11 ms | rẻ, không phải nút cổ chai |
| **Tổng 1 frame (2 lớp)** | **649 ms** | 54.000 frame = **9,7 giờ** |
| Encode x264 medium | 15,8× realtime | 30 phút = **1,9 phút** |

Encode không phải vấn đề. Chụp overlay mới là.

## 3. Ba lỗi sẽ lộ ra khi video dài

### 3.1. Rung mép mask (flicker)
Mask tính độc lập từng frame nên mép nhấp nháy. Đo trên 120 frame: **27.829 px đổi mỗi frame**
(2,6% khung). Video 5 giây không thấy, video 30 phút thì mép tóc "bò" liên tục, rất bẩn.
Lọc median 3 frame: còn **20.329 px** (−27%), lệch so với mask gốc chỉ 4.598 px (0,2% khung).
Đây là mức đánh đổi chấp nhận được, và phải làm.

### 3.2. Thời gian render tỉ lệ thuận với độ dài
Không có cách nào nhanh hơn nếu vẫn chụp từng frame cho cả timeline.

### 3.3. Bộ nhớ và nhiệt
54.000 ảnh PNG ở đĩa là 40-60 GB nếu lưu thô. Máy chạy 10 giờ liên tục thì quạt và nhiệt
là rủi ro thật, chưa nói tới việc treo giữa chừng.

## 4. Kiến trúc đúng cho video dài

Chia làm 2 tầng, không được trộn:

**Tầng 1, chạy suốt timeline, một lượt ffmpeg:**
cắt theo EDL, phụ đề, LUT màu, loudnorm 2 bước, encode. Toàn bộ là filter ffmpeg, không Python
theo frame. Chi phí gần như cố định, 30 phút mất khoảng 2-4 phút.

**Tầng 2, chỉ chạy trong cửa sổ hiệu ứng:**
mỗi hiệu ứng là một clip alpha ngắn (3-5 giây) render sẵn, rồi `overlay` với
`enable='between(t,a,b)'`. Mask chỉ tính trong cửa sổ đó.
Ngân sách: 10 cửa sổ × 5 giây = 1.500 frame = **16 phút render**, chấp nhận được.

Hệ quả: hiệu ứng **không** phủ toàn video. Cái nào muốn phủ suốt (color-grade) thì làm bằng
filter ffmpeg, không làm bằng overlay.

## 5. Cách cắt chi phí chụp overlay

1. Chỉ chụp vùng hiệu ứng (clip 1080×700 thay vì 1080×1920), ước giảm 2-2,5 lần.
2. Một trang trình duyệt dùng lại cho cả cửa sổ, không mở lại mỗi frame.
3. Xuất thẳng sang video alpha (ProRes 4444 hoặc VP9 alpha) thay vì PNG rời.
4. Nếu hiệu ứng tĩnh (thẻ kính, tier list) thì render **một** ảnh, animate bằng ffmpeg
   `zoompan`/`overlay x=`, không cần Playwright.

## 6. Chất lượng cho video 30 phút

| Thông số | Giá trị | Lý do |
|---|---|---|
| Bitrate | CRF 20, maxrate 12M, bufsize 24M | 30 phút ≈ 2,2 GB, đủ nét cho talking-head |
| GOP | 60 frame, keyint 60 | seek mượt, upload nhanh |
| Frame rate | CFR 30, `-fps_mode cfr` | tránh frame trùng/rơi làm giật |
| Audio | AAC 192k, loudnorm −14 LUFS, TP −1,5 | chuẩn nền tảng |
| Màu | yuv420p, bt709, faststart | tương thích |

## 7. Việc phải làm trước khi hứa "30 phút vẫn đẹp"

1. Đo lại jitter sau median 3 trên footage thật 10 phút, không phải 5 giây.
2. Viết `effects/window.py`: cắt cửa sổ, render alpha clip, chèn vào timeline bằng ffmpeg.
3. Thử 1 video 30 phút với 8 cửa sổ, đo tổng thời gian và xem lại 3 đoạn ngẫu nhiên.
4. Chỉ sau khi (3) đạt mới nhận cam kết với khách.

## 8. Rủi ro còn lại

- Median 3 frame làm mask trễ 1 frame, với cử động nhanh sẽ thấy viền bám chậm.
- Cửa sổ hiệu ứng đặt sai nhịp nói sẽ phá mạch video; mốc phải lấy từ `words.json`.
- Nếu footage quay tay rung, mask càng rung theo, cần stabilize trước khi mask.
