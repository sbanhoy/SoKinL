# Voice audition — VieNeu-TTS v3 Turbo

File: `out/v4/voice-audition.mp3`
Câu đọc: "Xin chào, mình là [tên]. Bánh mì, chấm sữa. Món tuổi thơ của tôi."

| Thứ tự | Voice | Giới tính / vùng / style | Bắt đầu |
|---|---|---|---:|
| 1 | Hải Đăng | Nam · Bắc · tự nhiên | 0:00 |
| 2 | Thiện Minh | Nam · Bắc · kể chuyện | 0:04.7 |
| 3 | Quang Sơn | Nam · Trung · tự nhiên | 0:09.5 |
| 4 | Minh Đức | Nam · Bắc · tin tức | 0:15.9 |
| 5 | Thái Sơn | Nam · Nam · kể chuyện | 0:21.7 |

**V4 final dùng Hải Đăng.** Nếu muốn đổi, chọn voice khác; chỉ cần thay VO và mix lại, không đổi video.

## Vì sao VieNeu
- 25 preset, có 10 giọng nam.
- 48kHz, CPU ONNX, ~2× real-time.
- Có instant clone 3–8s nếu sau này có giọng mẫu hợp lệ.
- Không dùng Google TTS.

## Lệnh
```bash
/tmp/vieneu-env/bin/python scripts/vieneu_tts.py --list
/tmp/vieneu-env/bin/python scripts/vieneu_tts.py \
  --text "Bánh mì chấm sữa." --voice "Hải Đăng" --out public/audio/vo/line1.wav
```
