# Learnings — Ông Thọ 20s

- Ảnh gốc 800×800 có watermark Lotte Mart ở dải giữa lon. Đã giữ nguyên để không phá artwork; lần sau nên xin packshot sạch hoặc ảnh chụp chính thức.
- `say -v Linh` trên máy này xuất audio gần như im lặng (voice asset không có). Google Translate TTS (`tl=vi`) hoạt động, 24kHz, cần trim silence.
- Text chính nên pre-roll (bắt đầu animation trước khi scene vào) để sau flash chuyển cảnh chữ đọc được ngay, không chờ 0.3–0.4s.
- Remotion render 600 frames 1080×1920 @30fps mất ~20s trên máy này; draft 0.5x mất ~15s.
- Can cutout cần crop 14px phía trên để bỏ viền trắng từ background gốc.
- Nhạc 120 BPM, 20s, tự tạo bằng numpy; mix VO + beat + SFX rồi loudnorm -14 LUFS.

## V2 — sau feedback
- V1 sai ở tầng concept: 5 cảnh nhưng 10+ dòng chữ, không có một claim duy nhất. V2 chốt "Một muỗng là đủ" và chỉ giữ 5 dòng (~15 từ).
- Ly/muỗng CSS fake là điểm yếu nhất; thay bằng footage thật (Mixkit 236/796/4866), slow motion + sound design.
- TTS tiếng Việt trên máy chưa đạt; V2 bỏ VO, dùng nhạc 100 BPM + SFX rót/khuấy/đá/lon mở. Nếu có giọng thật, thêm 3–4 câu ngắn.
- MaskText/overflow:hidden cắt dấu tiếng Việt ở headline lớn; phải padding 30px + margin âm 30px, hoặc line-height > 1.
- Remotion headless shell treo trên máy này; `Config.setBrowserExecutable` trỏ system Chrome để render ổn.
- Can badge trong payoff nên là inset tròn nhỏ; nếu làm quá lớn sẽ thành sticker.

## V3 — product-first
- Trước khi dựng ad, phải làm product truth: thành phần, tỷ lệ, đạm/béo, giá, cách dùng, di sản. V3 dựa trên 44,4% sữa của Ông Thọ vs 2,7g đạm/100g của Ngôi Sao (kem đặc).
- Không nên biến "khác biệt" thành hook so sánh trực diện; người xem phổ thông không hiểu "kem đặc". Dùng proof nhẹ ("44,4% SỮA") trong reveal, giữ hook cảm giác.
- CTA phải có lợi ích: "Sáng nay, đổi vị thôi." > "Sáng nay, thử một muỗng."
- Text 2 dòng lớn cần gap 40–50px và line-height >1.0; nếu không dấu tiếng Việt sẽ chạm dòng dưới.
- ScrapeCreators key hiện trả 401 Invalid API key; cần key đúng để chạy competitor-social-research.

## V4 — TTS + social data
- **VieNeu-TTS v3 Turbo** chạy local CPU ONNX, 48kHz, 25 preset, 10 giọng nam; cài `pip install vieneu`; model tải về `~/.cache/vieneu-local`.
- Wrapper upstream không truyền `codec_dir` vào ONNX engine → phải patch `OnnxV3LiteEngine` hoặc dùng `scripts/vieneu_tts.py`. Lỗi external data path của HF cache cũng do symlink; dùng local dir.
- Voice final: Hải Đăng (Nam · Bắc · tự nhiên); audition 5 giọng.
- **44,4%** là bẫy: đừng headline % thành phần.
- **Bánh mì chấm sữa** là hook có data (2,59M views); brand recipe 1,36M/1,02M; brand film 10–20k; Dutch Lady comedy 37,9M.
- CTA đúng: "Cứ thêm một muỗng." — không khóa thời gian, không "đổi vị".
- Hook split-screen bread + milk rõ hơn table có trà/mật ong.
