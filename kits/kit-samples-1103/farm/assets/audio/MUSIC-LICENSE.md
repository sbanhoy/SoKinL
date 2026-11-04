# Music License — Creative Commons CC0 1.0 Universal (Public Domain)

Toàn bộ các bản nhạc trong thư viện `music-lib/` được tạo lập và tổng hợp 100% bằng thuật toán số (Python, numpy, scipy và FFmpeg):

- **Không sử dụng bất kỳ sample hoặc bản ghi âm bên thứ ba** nào (không dùng sample packs, loops, presets hay stock audio).
- **Không sử dụng bất kỳ dịch vụ hay mô hình AI tạo nhạc bên ngoài nào** (không dùng Suno, Udio, ElevenLabs, Mubert, AIVA, Stable Audio...).
- Mọi giá trị mẫu sóng âm thanh đều xuất phát từ các phương trình toán học xác định (additive synthesis, physical modeling, noise shaping, biquad filtering, synthetic impulse response reverb) kết hợp với các bộ sinh số ngẫu nhiên có seed cố định trong mã nguồn.
- Không chứa giọng hát, lời bài hát, tiếng nói hay các bản thu thực địa.

## Giấy phép sử dụng

Tác giả cam kết đưa toàn bộ các tác phẩm âm thanh này vào **Phạm vi Công cộng** theo giấy phép **Creative Commons CC0 1.0 Universal**:
https://creativecommons.org/publicdomain/zero/1.0/

Mọi quyền tác giả và quyền liên quan theo luật định đều được từ bỏ ở mức tối đa cho phép. Bạn được toàn quyền sao chép, chỉnh sửa, remix, phân phối và sử dụng cho mục đích thương mại (bao gồm cả video kiếm tiền và quảng cáo trả phí) **mà không bắt buộc phải ghi nguồn hay trả bất kỳ khoản phí tác quyền nào**.

## Danh mục Generator & Fixed Seeds

Quá trình sinh âm thanh hoàn toàn mang tính tất định (deterministic). Chạy lại generator với seed tương ứng sẽ cho ra chính xác cùng một kết quả bit-by-bit:

1. **`gen-moods.py`** (Môi trường: Python 3.12, numpy, scipy, FFmpeg libmp3lame 320 kbps CBR):
   - `tech-hype.mp3`: Seed `20261001` (124 BPM, D minor)
   - `comic-hype.mp3`: Seed `20261002` (144 BPM, C major)
   - `farm-acoustic.mp3`: Seed `20261003` (92 BPM, G major)
   - `explainer-ambient.mp3`: Seed `20261004` (75 BPM, F major)

2. **`../agentvid-kits-2026-10/audio-cc0/make-music.py`**:
   - `bgm-raw.mp3`: Seed `20261022` (110 BPM, G minor)

Thông tin checksum SHA-256 chi tiết cho từng file được ghi nhận đầy đủ tại `manifest.json`.
