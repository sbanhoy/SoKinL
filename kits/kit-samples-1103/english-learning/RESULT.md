# RESULT — Task F7-B5a: Kit `english-learning` G3 Video Sample

## File giao

`out/english-learning/english-learning.v1-sample.mp4`

## ffprobe 1 dòng

```
1080×1920 h264 | aac | 30/1 fps | 20.000s | 4.0 MB
```

## qc-kit kết quả

```
PASS out/english-learning/english-learning.v1-sample.mp4 → out/english-learning/qc.json
```

| Check | Giá trị đo | Kết quả |
|---|---|---|
| duration | 20.0s (15–20s) | ✅ |
| aspect | 1080×1920 (9:16) | ✅ |
| fps | 30/1 | ✅ |
| sar | 1:1 | ✅ |
| audioTrack | AAC | ✅ |
| loudness | -13.8 LUFS (target -14±2) | ✅ |
| truePeak | -4 dBFS (≤ -1) | ✅ |
| noBlackFrames | 0 black events | ✅ |
| noFrozenFrames | 0 frozen events | ✅ |

**Verdict: PASS 9/9**

## 5 từ có trong video

1. **Turn left** /tɜːn lɛft/ — `scene-1` @ t=2.0s → flashcard + caption
2. **Turn right** /tɜːn raɪt/ — `scene-2` @ t=5.0s → flashcard + caption
3. **Go straight** /ɡoʊ streɪt/ — `scene-3` @ t=7.9s → flashcard + caption
4. **Stop** /stɒp/ — `scene-4` @ t=10.4s → flashcard + caption
5. **Crosswalk** /ˈkrɒs.wɔːk/ — `scene-5` @ t=13.0s → flashcard + caption

## 3 snapshot phụ đề

| Thời điểm | Từ | File |
|---|---|---|
| t=3.0s | "Turn left" (scene-1) | `review/snapshot-s1-turn-left.jpg` |
| t=9.0s | "Go straight" (scene-3) | `review/snapshot-s3-go-straight.jpg` |
| t=14.5s | "Crosswalk" (scene-5) | `review/snapshot-s5-crosswalk.jpg` |

## Audio pipeline

- Voice: macOS Samantha (en_US) @ 165 wpm, 48kHz mono
- BGM: `assets/audio/bgm-default.m4a` @ -28 LUFS (12dB dưới voice)
- Final mix: loudnorm I=-14 TP=-1 LRA=11 → -13.8 LUFS PASS

## Render thực hiện

```
npx hyperframes@0.8.75 render --quality high --output out/english-learning/english-learning.v1-sample.mp4 .
600 frames @ 30fps · 17.9s render time · 4.0 MB
```

## Assumptions

- Dùng `say -v Samantha -r 165` cho TTS (kokoro_onnx chưa cài theo task spec)
- Widget `flashcard` với `cards[]` schema (không dùng `caption-marker` vì nó là caption hook, không phải widget)
- Timeline 20.0s vừa đúng giới hạn trên; nếu cần rút ngắn → giảm speech rate xuống 180+ hoặc bỏ 1 câu ví dụ
- BGM: dùng `bgm-default.m4a` có sẵn trong template (CC0, không rõ nguồn — cần anh xác nhận license)

---
*Generated: 2026-11-04T10:00 | Worker: Gemini (claude-sonnet-4-6)*
