# Brief — "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?"

Video giải thích công nghệ (tech brief) 9:16, 75–90 giây, làm bằng skill
`agentvid-motion-tech-brief-9x16` (AgentVid v1.0.1).

- **Chủ đề:** một ý duy nhất — vì sao Wi-Fi 7 nhanh hơn Wi-Fi 6 (kênh 320 MHz, QAM 12 bit, MLO), và vì sao con số "nhanh gấp 2,4 lần" chỉ là lý thuyết.
- **Mục tiêu:** người xem hiểu cơ chế trong ~80 giây và biết khi nào đáng nâng cấp.
- **Đối tượng:** người dùng phổ thông quan tâm Wi-Fi/router, sinh viên, dân công nghệ; xem TikTok/Reels/Shorts lúc lướt.
- **Nền tảng / tỉ lệ / thời lượng:** TikTok + Facebook Reels · 1080×1920 · 30 fps · ~85 s.
- **Thông điệp chính (1 câu):** Wi-Fi 7 nhanh hơn thật, nhưng chỉ ở chặng router–thiết bị; mạng nhà chậm thì không thấy khác biệt.
- **3 điểm chứng minh:**
  1. Kênh 320 MHz (gấp đôi Wi-Fi 6) và QAM 12 bit (+20%) — nguồn IEEE 802.11be.
  2. Tốc độ lý thuyết 23 Gbps vs 9,6 Gbps → 2,4 lần — nguồn Wikipedia/IEEE.
  3. Wi-Fi Alliance chứng nhận 08/01/2024, dự báo 2,1 tỷ thiết bị vào 2028 — ảnh chụp press release.
- **Tone / visual direction:** night-teal (nền tối, quầng teal), bảng vẽ dần, caption 1 dòng, giọng nam Hải Đăng casual "anh em/mình", không hype.
- **Asset có sẵn:** ảnh chụp press release Wi-Fi Alliance (`assets/shots/wfa-press.png`); nhạc + SFX synth tự soạn (CC0, không key); font Be Vietnam Pro + JetBrains Mono.
- **CTA:** "Router nhà bạn đang là Wi-Fi mấy? Bình luận để mình cùng xem."

## Giả định
1. Không có `SONIOX_API_KEY` / `GEMINI_API_KEY` → dùng VieNeu local (Hải Đăng) và aligner faster-whisper local (model medium) thay vì Soniox; đây là deviation so với SKILL.md, chất lượng đủ cho demo.
2. Nhạc dùng `compose-synth-music.mjs` (source=synth, không cần ElevenLabs).
3. Chỉ dùng 2 nguồn công khai (Wi-Fi Alliance + Wikipedia/IEEE 802.11be); mọi số trên màn hình đều có dòng trong `data/facts.md`.

## Stack
- Render: HyperFrames 0.8.75 + FFmpeg, template night-teal của kit
- Motion: GSAP timeline seek theo frame (có sẵn trong template)
- Voice: VieNeu-TTS local (Hải Đăng, Bắc, nam) · align: faster-whisper medium local
- Music/SFX: synth tự soạn (`compose-synth-music.mjs`), CC0
- Aspect: 1080×1920, 30 fps, H.264
