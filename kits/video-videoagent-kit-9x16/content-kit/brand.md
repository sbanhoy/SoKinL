# Brand memory — tech brief "AgentVid"

Dùng cho các video tech brief 9:16 của kênh (kit `agentvid-motion-tech-brief-9x16`, style night-teal).

## Nhận diện
- Wordmark: **AgentVid** (mint, góc trên trái, 44 px tại x 60, y 108)
- Nền: `#0b1014` + quầng teal `#264a40` (radius ~700 px, trôi chậm); thẻ kính 4% trắng, viền 2 px
- Màu nhấn (brand.json): primary `#ff7a1a` (orange), secondary `#ffc21a` (amber), accent `#ff4d2e`
- Tone trên bảng: mint = chính, blue = phía đối chiếu, amber = từ khoá/highlight, red = "Không"/cảnh báo
- Font: Be Vietnam Pro 600/800 (body) · JetBrains Mono 500/700 (số, code, id)

## Giọng điệu
- Casual, nói như giải thích cho bạn: "anh em", "mình", không hype, không giật tít.
- 1 ý/video, mỗi 4–8 s một ý mới; kết bằng câu hỏi cho comment.
- Số/ngày/benchmark nào lên hình cũng phải có dòng nguồn trong `data/facts.md`.

## Giọng đọc / âm thanh
- Voice: VieNeu `Hải Đăng` (nam Bắc), tempo 1.12.
- Nhạc: calm lo-fi synth bed 108 BPM (`compose-synth-music.mjs`, CC0, không cần key), drop ở cảnh số liệu.
- SFX: `synth-pop / tick / whoosh / impact / success / error`; nhạc dưới giọng ~5 dB.

## Quy ước
- Caption 1 dòng ở y≈1335, 3–6 từ; chừa trống 1/3 dưới cho UI nền tảng.
- Ảnh chụp nguồn: chỉ trang công khai, `capture-shot.mjs`, credit trong caption "Nguồn: …, ngày".
- Outro luôn có credit style + danh sách nguồn.
