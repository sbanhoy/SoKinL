# Brief — Video DEMO "Chanh vàng ngâm mật ong rừng & gừng"

> **Đây là video DEMO/portfolio, KHÔNG phải quảng cáo cho một sản phẩm thật.**
> Thương hiệu "Nhà vườn" là hư cấu; sản phẩm lấy từ kịch bản mẫu của kit
> `agentvid-motion-farm-market-9x16`; ảnh là ảnh stock có license (xem
> `assets/raw/CREDITS.md`), **không phải ảnh của người bán**. Không đăng video này
> như một quảng cáo bán hàng thật.

- **Chủ thể:** Hũ chanh vàng ngâm mật ong rừng + gừng sẻ (sản phẩm mẫu, brand hư cấu "Nhà vườn")
- **Mục tiêu:** Video bán hàng 9:16 kiểu "nhà vườn bán online" — dùng làm mẫu năng lực dây chuyền + làm portfolio
- **Đối tượng:** Người mua nông sản/đặc sản trên TikTok/Reels/Shorts (nữ 25–45, quan tâm đồ nhà làm)
- **Nền tảng / tỉ lệ / thời lượng:** TikTok / Reels / Shorts · 1080×1920 · 30 fps · ~37.5s
- **Thông điệp chính (1 câu):** Một hũ chanh mật ong nhà vườn làm tay — pha một thìa nước ấm là có ly đồ uống ấm cho ngày se lạnh.
- **3 điểm chứng minh:** Chanh vàng tươi vỏ mỏng thơm; mật ong rừng sánh mịn ngọt dịu; gừng sẻ cay nồng ấm bụng.
- **Tone / visual direction:** ấm, mộc, đáng tin; style `kraft` (giấy kraft, tag treo, tem đỏ, chữ viết tay); nhịp nhanh vừa, tắt tiếng vẫn hiểu.
- **Asset có sẵn:** 6–7 ảnh stock license (hook/label/lemon/honey/ginger/cup/jar) + nhạc và SFX tự soạn CC0.
- **CTA:** "Nhắn vườn giữ một hũ" (một hành động duy nhất)
- **Giả định:**
  1. Demo dùng đúng sản phẩm mẫu của kit (chanh vàng ngâm mật ong rừng & gừng) để so sánh với video tham chiếu của kit.
  2. Giá 450.000đ / hũ 1 lít là **giá mẫu**, hiển thị kèm "tham khảo 10/2026"; không có bảo đảm/hoàn tiền/miễn phí.
  3. Không có API key → giọng VieNeu local (Ngọc Huyền), nhạc/SFX tự soạn (tránh phụ thuộc ElevenLabs).

## Stack
- Render: HyperFrames 0.8.75 (pipeline của kit) + FFmpeg
- Motion: GSAP timeline có sẵn trong template kit (seek theo frame)
- Voice: VieNeu-TTS local (Ngọc Huyền, Bắc, nữ), align local (faster-whisper)
- Music/SFX: tự soạn bằng Python/numpy (CC0) — không dùng ElevenLabs
- Aspect: 1080×1920, 30 fps, H.264
