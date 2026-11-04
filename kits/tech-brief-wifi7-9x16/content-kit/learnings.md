# Learnings — tech brief "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?"

Ghi sau lần dựng đầu với kit `agentvid-motion-tech-brief-9x16` (night-teal, ~86 s).

1. **Không có Soniox/Gemini key thì aligner local là điểm yếu, không phải phần dựng.**
   VieNeu đọc đúng tên kỹ thuật khi viết lại bằng âm Việt (`wai fai`, `gi ga bít`, `mê ga héc`,
   `em eo`, `kiu ây em`) nhưng faster-whisper viết lại các âm đó thành `Wi-Fi`, `Gbit`, `MHz`,
   `QAM`, `ML` ⇒ khớp từ chỉ còn 34–92% mỗi cảnh. Cách chữa thực dụng: **anchor vào từ tiếng Việt
   mà recogniser chắc chắn nghe được** (kênh, chứng, nhận, gấp, thêm, cùng, gói, cục, cổng…),
   không anchor vào số/acronym; `build-timeline` khi đó vẫn "all anchors spoken" và không warning.
   Nếu cần chuẩn thương mại: mua `SONIOX_API_KEY` và đặt `"align": "soniox"`.
2. **`--capture` của gate B vẫn lệch version HyperFrames** y như kit farm: capture bằng
   `npx --yes hyperframes@0.8.75 snapshot --at "…" --no-end` rồi chạy `review-ui.py` **không** `--capture`.
   Đừng sửa script gate.
3. **Số + acronym trong lời đọc phải nói bằng âm Việt, còn trên màn hình hiển thị ký hiệu gốc.**
   Storyboard có text riêng nên cứ để `Wi-Fi 7`, `QAM`, `MLO` trên bảng; phần `say` chỉ là âm đọc.
   Nhờ vậy video vừa dễ nghe vừa đúng thuật ngữ, caption vẫn khớp lời.
4. **`compose-synth-music.mjs` là điểm ăn tiền của kit này**: 0 key, 0 ElevenLabs, 108 BPM, drop rơi
   đúng cảnh số liệu, SFX `synth-*` tự sinh; mix đo được **4,4 dB** dưới giọng.
5. **Ảnh chụp nguồn công khai (`capture-shot.mjs`) làm proof rất nhanh**: chụp press release
   Wi-Fi Alliance, tự set `ratio` + 2 ô highlight theo % ảnh; một cảnh `shot` đủ sức thay cả đoạn
   giải thích nguồn gốc.

6. **Sidecar phải đi cùng pipeline.** `out/captions.srt` tạo lúc 13:49, sau đó sửa script + re-voice lúc
   13:55 nhưng quên regenerate SRT ⇒ gate C bắt đúng: cue 35 còn "Năm sau…" trong khi video đã "Tới 2028…",
   các cue cuối lệch 1,3–1,9 s. Từ giờ: mỗi lần `generate-voiceover`/`build-timeline` xong là chạy luôn
   `python scripts-local/gen-srt.py .` (đã thêm vào `scripts-local/render.sh`).
