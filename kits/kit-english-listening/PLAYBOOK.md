# PLAYBOOK — kit-english-listening (Luyện nghe tiếng Anh)

Slot #39 · 9:16 1080×1920 · 15–80 giây · chữ + TTS song ngữ, không ảnh, không người lên hình · một giọng Anh suốt video.
Research G1: `sokinl-ai/docs/research/KIT-ENGLISH-LISTENING.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **3–8 câu tiếng Anh ngắn ở trình độ A2–B1** (hoặc một đoạn 40–80 từ) và muốn người học nghe → hiểu → tự kiểm.
- Có **1 câu hỏi 4 lựa chọn** kiểm đúng nội dung vừa nghe.

**Không dùng — sang kit khác:**
- Dạy từ vựng theo chủ đề, chia thì, sửa lỗi con nói → `english-learning`.
- Giải thích một khái niệm bằng tiếng Việt → `explainer`, `tech-brief`.
- Kể chuyện dài có nhân vật, bối cảnh → `kids-story`, `animated-lecture`.
- Có footage người nói thật → `footage-bum`, không phải bài nghe.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `sentences[]` | Có | 3–8 câu tiếng Anh đúng ngữ pháp, mỗi câu ≤ 14 từ, cùng **một** cấu trúc (VD thì hiện tại đơn) |
| `vi[]` | Có | Nghĩa tiếng Việt của từng câu, dịch theo nghĩa câu, không dịch từng từ |
| `level` | Có | A2 hoặc B1 — hiện trên bìa để người xem tự chọn |
| `question` | Có | 1 câu hỏi tiếng Anh, đáp án nằm trong đoạn vừa nghe |
| `options[]` | Có | Đúng 4 lựa chọn, 1 đúng, 3 sai nhưng cùng trường nghĩa |
| `voice` | Không | Mặc định giọng Anh-Mỹ của máy (`say` — Samantha), tốc độ 150 từ/phút |

## 3. Năm nhịp dựng

1. **Bìa — 0–5s:** tiêu đề + độ khó (A2) + "5 câu · nghe một lượt · 1 câu hỏi". Không chào hỏi.
2. **Đoạn nghe — 5–23s:** mỗi câu một cảnh; từ tiếng Anh sáng dần đúng lúc giọng đọc tới từ đó (karaoke tại chỗ).
3. **Nghĩa Việt:** hiện **sau khi câu đọc xong** (0,1s sau từ cuối), cỡ nhỏ hơn, nền đặc.
4. **Câu hỏi — 23–27s:** câu hỏi + 4 lựa chọn A–D, giữ đủ lâu để người xem tự chọn. **Không** hiện đáp án.
5. **Đáp án — 27–31s:** đáp án đúng + câu chứa đáp án đọc lại một lần.

## 4. Bốn lỗi hay gặp + cách tránh

1. **Đọc theo tốc độ tự nhiên** → người A2 không bắt được. Giữ 145–155 từ/phút, im 0,4–0,5s giữa câu.
2. **Hiện nghĩa Việt cùng lúc với câu Anh** → mắt đọc tiếng Việt, tai tắt. Nghĩa chỉ hiện sau từ cuối của câu.
3. **Hiện đáp án cùng câu hỏi** → mất phần tự kiểm, video thành vô nghĩa. Đáp án ở cảnh riêng sau khi giữ 3–4s.
4. **Trộn 2 giọng/2 accent** → người học không quen tai. Một giọng cho cả video; câu hỏi và đáp án cùng giọng đó.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- Container MP4, 9:16, đúng **1080×1920**, **30fps**.
- Loudness tích hợp **−14 LUFS** (±1), true peak ≤ −1 dBTP.
- **0 khung đen**, **0 khung đứng** quá 2s; chạy `~/.claude/skills/ds-tao-video/scripts/qc-video.sh`.
- Thời lượng 15–80s.
- Không nhạc, hoặc nhạc ≤ −30 dB dưới giọng (đoạn nghe phải sạch).

**Gate nội dung (người duyệt, không giao worker tự kết luận):**
- Câu tiếng Anh đúng ngữ pháp, chỉ ngắn; không câu sai để "dễ hơn".
- Mỗi câu có đúng 1 nghĩa Việt, dịch theo nghĩa; không bỏ câu nào không dịch.
- Đáp án đúng thật sự nằm trong đoạn nghe; 3 phương án sai không mơ hồ.
- Không claim cấm: không "nghe hiểu sau 7 ngày", không "thuộc 1000 từ".
- Chữ không đè UI TikTok (chừa 120px trên, 220px dưới).
