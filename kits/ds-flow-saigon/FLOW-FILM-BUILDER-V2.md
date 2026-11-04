# Flow app — Dựng phim từ ảnh V2

## Link
https://flow.google.com/project/631f27e5-e7db-45d6-9970-588e719b5794/tool/de7c6192-b81c-4e2d-8be1-6795f66b510f

## Đã test thật
- 2 refs: cậu bé + con trâu.
- Gợi ý: "Đứa trẻ và chú trâu hiền lành trú mưa rào dưới gốc đa cổ thụ đầu làng."
- App tạo script tức thì, storyboard, rồi **video Veo 3.1 Lite 8s** qua R2V.
- Video: 1280×720, 24fps, 8s; đã upscale 1920×1080, thêm VO + nhạc.
- Teaser clean: `out/test-boy-buffalo-story.mp4`; raw: `out/film-clips/test-boy-buffalo.mp4`.
- Poster: `out/test-boy-buffalo-poster.jpg`.

## Kết quả
- Mặt cậu bé được giữ khá tốt; đúng áo polo sọc, quần navy.
- Con trâu đúng ref: da xám, sừng cong, dây thừng.
- Bối cảnh mưa, mái rạ, gốc đa, ruộng lúa.
- VO: "Năm 1993, tôi bảy tuổi. Chiều nào tôi cũng theo con trâu ra đồng."
- Loudness −14.7 LUFS.

## Vấn đề thấy được
- Video gốc 720p/16:9, upscale 1080p.
- Viền cậu bé hơi cutout; chân bị cắt ở mép dưới.
- Watermark "Veo" góc phải.
- Chỉ 8s teaser, chưa phải phim 30s.
- App v2 chỉ tạo được 1 clip; UI chọn cảnh 2/3 chưa ổn định, nên em dừng để không đốt credit.

## Credit
- 8s Lite: ~10 credit video (theo app).
- Storyboard Nano Banana Pro: ảnh, không phải video credit.
- Chưa làm full 30s.

## Full film estimate
- 30s: 5×6s Lite ≈ 50 credit; hoặc 4×8s Lite ≈ 40 credit (trim 32→30).
- Fast: 100 credit cho 5×6s.
- Chỉ chạy sau khi anh duyệt.
