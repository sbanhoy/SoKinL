# SoKinL AI · AI cho doanh nghiệp · Voice Edition (Experimental Voice Equivalent)

Giải thích cho chủ doanh nghiệp không rành kỹ thuật: một việc làm tay → AI agent làm thay, tiết kiệm bao nhiêu.
Kèm giọng đọc tự nhiên (VieNeu `Hải Đăng`), karaoke captions (phụ đề chữ nhảy theo lời đọc) và nhạc nền lo-fi.

> [!NOTE]
> **Định vị bản dựng:** Bản này là **Experimental Voice-equivalent**, được phát triển từ kiến trúc `explainer-ai-for-business-music` kết hợp pipeline narration local VieNeu-TTS và faster-whisper word aligner. Không sửa đổi bản music-only gốc.

- Robot phác chì, không một từ kỹ thuật trên màn hình.
- Giọng đọc VieNeu chất lượng cao, từ ngữ phát âm chuẩn tiếng Việt.
- Karaoke captions đồng bộ từng từ (`widgets/caption-underline.js` / style `underline`).
- Nhạc nền lo-fi tự động ducking (hạ âm lượng khi có giọng đọc).
- Xuất file video 1080×1920 (9:16) MP4 và phụ đề rời `captions.srt`.

## 1. Cần có
- **Node.js 18+**, **Python 3.10+**, **ffmpeg**.
- **VieNeu-TTS & faster-whisper**: môi trường `~/.agentvid/vieneu-env/`.

## 2. Quy trình sản xuất video
1. Chép thư mục template sang dự án: `cp -r <SKILL_DIR>/template <project>`
2. Điền kịch bản vào `script.json` kèm trường `"vo"` cho các cảnh cần đọc lời thoại.
3. Chạy pipeline giọng đọc:
   ```bash
   python <SKILL_DIR>/scripts/generate-voiceover.py --project <project>
   ```
   Lệnh này tự động:
   - Tổng hợp giọng đọc VieNeu 48kHz mono WAV.
   - Nhận diện timestamps từng từ bằng `faster-whisper`.
   - Căn chỉnh từ vựng và ghi `timings.json`.
   - Cắt nhạc nền, điều chỉnh âm lượng và gắn thẻ `<audio>` vào `index.html`.
   - Sinh file phụ đề chuẩn `captions.srt`.
4. Render video bằng HyperFrames:
   ```bash
   npx hyperframes render --quality high --output <out.mp4>
   ```

## 4. Nhạc nền
- Mặc định: một bản lo-fi nhẹ đi kèm skill, tự dùng.
- **Nhạc của bạn:** "dùng nhạc nền D:/nhac/bai-cua-toi.mp3" (bên trong là `sync-narration.py --bgm <file>`).
- **Nhạc mới bằng Suno** (cần key Key4u trong `~/.agentvid/keys.env`): "tạo nhạc nền lo-fi vui tươi cho video này".

## 5. Lỗi hay gặp
| Hiện tượng | Cách xử lý |
|---|---|
| `npx hyperframes` báo thiếu Chrome | Chạy `npx hyperframes doctor`, làm theo hướng dẫn |
| Chữ tiếng Việt lỗi dấu | Đừng dán tiếng Việt vào dòng lệnh; agent ghi vào file (skill đã dặn) |
| Video dài quá / ngắn quá | Bảo agent "rút còn 60 giây": nó dùng `validate-script.py` để ước độ dài trước khi render |

## 6. Điều khoản
Xem `LICENSE.txt`. Tóm tắt: dùng cho video của bạn (cá nhân và thương mại), không bán lại / chia sẻ lại skill.

Hỗ trợ và các skill khác: **SoKinL AI**.
