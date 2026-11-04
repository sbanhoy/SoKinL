# Video Kit VN v2 — Studio Runtime

Bộ runtime 1 lệnh biến kịch bản văn bản hoặc footage thô thành video dọc 9:16 (TikTok, Reels, Shorts) hoàn chỉnh chuẩn phát sóng, tự động sinh phụ đề karaoke, kế hoạch cắt dựng (EDL) và xuất thẳng dự án **CapCut Desktop draft** mở được ngay trên máy tính mà không cần kết nối mạng.

---

## 1. 3 Lệnh Sử Dụng Chính

### Lệnh 1: Dựng video tự động từ kịch bản văn bản (Mặc định)
```bash
python3 video-kit-vn/studio/run.py --script script.txt --style bang-kem --out out/myvid
```
> Tự động tổng hợp giọng đọc tiếng Việt chất lượng cao (VieNeu TTS), chia cụm phụ đề, tạo video chuyển động phong cách Bảng Kem, mux nhạc nền và xuất draft CapCut.

### Lệnh 2: Dựng hoàn toàn offline (Không cần mạng / Không cần API key)
```bash
python3 video-kit-vn/studio/run.py --script script.txt --style studio-toi --out out/myvid --offline
```
> Sử dụng giải thuật heuristic nội bộ để lọc và giữ 60–75% thời lượng tinh túy nhất của kịch bản, chạy mượt mà ngay cả khi ngắt kết nối internet.

### Lệnh 3: Dựng từ video thô (Footage) hoặc tối ưu bằng AI
```bash
# Từ footage thô có sẵn phụ đề:
python3 video-kit-vn/studio/run.py --src raw_clips/ --srt raw.srt --style avatar --out out/footage_vid

# Tối ưu nhịp điệu và câu chữ bằng model AI miễn phí:
python3 video-kit-vn/studio/run.py --script script.txt --style bao-giay --ai --out out/ai_vid
```

---

## 2. Sơ Đồ Luồng Xử Lý (Pipeline Architecture)

```
[ Nguồn Vào ]
  ├── Script Text (.txt) ──> [ VieNeu TTS ] ──> vo.wav + vo.srt + vo.words.json
  └── Footage / Raw clips ──> [ Media Probe ] ──> Audio / Duration
                                      │
                                      ▼
[ Bước 2: edl.py ] ──────────> Lọc câu & tối ưu (AI hoặc Heuristic Offline)
                               Sinh edl.json (segments >= 0.8s, dur <= 58s)
                                      │
                                      ▼
[ Bước 3: Phụ đề ] ──────────> Tạo captions.srt chuẩn 9:16 (2-5 từ/cụm)
                                      │
                                      ▼
[ Bước 4: render_scene.py ] ──> Playwright (chrome-headless-shell)
                               Capture 1080x1920 @ 30fps frames
                               FFmpeg: crf 18, yuv420p, bt709, loudnorm -14
                                      │
                                      ▼
[ Bước 5: capcut.py ] ───────> Sinh thư mục capcut/
                               ├── draft_content.json (Track V1, A1, BGM, Subtitle)
                               ├── draft_meta_info.json & draft_info.json
                               └── draft_cover.jpg
                                      │
                                      ▼
[ Bước 6: QC & Hoàn Tất ] ───> master.mp4 + captions.srt + edl.json + capcut/
```

---

## 3. Cách Tuỳ Biến Giao Diện, Hook và Title

### 3.1. Chọn Giao Diện (`--style`)
Bộ kit hỗ trợ 4 phong cách giao diện được thiết kế riêng cho người Việt:
- `bang-kem`: Phong cách Brutalist Notion, nền kem ấm `#F7F4EB`, thẻ viền đen đậm, highlight vàng `#FFE853`. Phù hợp cho tips, hướng dẫn, năng suất, học tập.
- `studio-toi`: Phong cách Cyber Dark HUD, nền đen sâu `#0A0D14`, điểm nhấn neon cyan `#00F0FF`. Phù hợp cho công nghệ, AI, coding, tài chính.
- `bao-giay`: Phong cách Tạp chí Editorial cổ điển, nền giấy ngà `#FAF6ED`, drop-cap, đường kẻ đôi. Phù hợp cho tin tức kinh doanh, thương hiệu, trích dẫn.
- `avatar`: Phong cách Bento Blocks không lộ mặt (Faceless), khối gradient rực rỡ tím/cam. Phù hợp cho video số liệu, tổng hợp xu hướng.

### 3.2. Đổi Hiệu Ứng Mở Đầu (`--hook`)
Hiệu ứng chạy trong 0s - 2.5s đầu video để giữ chân người xem:
- `number-slam` (Mặc định): Dập số khổng lồ với vòng sóng xung kích giật nảy.
- `giant-word`: Chữ cảnh báo cỡ lớn bùng nổ chiếm trọn màn hình.
- `fan-out`: Các thẻ bài xoè hình nan quạt từ tâm dạt sang hai bên.
- `done-wall`: Dập dấu DONE liên tiếp tạo hiệu ứng hoàn thành ấn tượng.
- `wall-to-one`: Bức tường nhiều ô co cụm thành một giải pháp duy nhất.

### 3.3. Đổi Hiệu Ứng Chuyển Cảnh (`--title`)
- `stamp-hard` (Mặc định): Dấu mộc đỏ "ĐÃ XÁC THỰC" đóng sập xuống màn hình.
- `pop-bounce`: Chữ nảy dạng bóng nổ vui nhộn.
- `glitch-cyber`: Hiệu ứng nhiễu sóng glitch số hoá hiện đại.

Ví dụ tuỳ biến:
```bash
python3 video-kit-vn/studio/run.py --script script.txt --style studio-toi --hook giant-word --title glitch-cyber --out out/tech_video
```

---

## 4. Cách Sửa EDL Thủ Công (Manual EDL Editing)

File `edl.json` trong thư mục đầu ra chứa toàn bộ quyết định cắt ghép:
```json
{
  "duration": 18.5,
  "lufs_target": -14.0,
  "segments": [
    {
      "i": 0,
      "src": "vo",
      "start": 0.0,
      "dur": 3.2,
      "text": "Câu text xuất hiện trên màn hình",
      "words": [
        {"w": "Câu", "s": 0.0, "e": 0.5},
        {"w": "text", "s": 0.5, "e": 1.2}
      ]
    }
  ]
}
```

### Quy tắc khi sửa tay:
1. **Thời lượng segment:** Mỗi đoạn cần có `dur >= 0.8s`.
2. **Không chồng lấn:** Đoạn sau có `start` bằng `start + dur` của đoạn trước.
3. **Tổng thời lượng:** Đảm bảo tổng `duration <= 58.0s` để vừa vặn thời lượng short-form video.
4. **Render lại từ EDL đã sửa:**
```bash
python3 video-kit-vn/studio/render_scene.py --edl out/myvid/edl.json --audio out/myvid/vo.wav --out out/myvid/master_custom.mp4
python3 video-kit-vn/studio/capcut.py --edl out/myvid/edl.json --video out/myvid/master_custom.mp4 --audio out/myvid/vo.wav --out out/myvid
```

---

## 5. Các Lỗi Thường Gặp và Cách Khắc Phục

| Hiện tượng / Lỗi | Nguyên nhân | Cách khắc phục |
|---|---|---|
| `Lỗi khi tổng hợp giọng đọc (TTS)` | Thiếu môi trường VieNeu hoặc tên giọng không hợp lệ | Kiểm tra `tts-vi.sh`, dùng giọng mặc định `Hải Đăng` hoặc thêm `--voice "Mai Anh"`. |
| `Render claim lock already held` | Phiên render trước đó bị ngắt đột ngột chưa nhả lock | Chạy lệnh xoá lock: `rmdir agentvid-kits-2026-10/.claims/render 2>/dev/null` rồi chạy lại. |
| `Playwright không tìm thấy Chrome headless` | Đường dẫn `chrome-headless-shell` bị di chuyển | Kiểm tra file nhị phân tại `~/Library/Caches/ms-playwright/` hoặc cài lại với `playwright install chromium`. |
| `CapCut mở dự án bị báo thiếu media` | File media ở đường dẫn tạm thời | Bộ xuất `capcut.py` tự động ghi đường dẫn tuyệt đối hoặc sao chép vào `capcut/Resources/`. |

---

## 6. Lớp hiệu ứng (`--effects`) — từ 2026-11-03

Bước `[1.5/6]` chạy sau khi có `words.json`, trước khi dựng EDL. Nó gọi
`tools/vfx/auto_effects.py` và `tools/vfx/segments.py` bằng subprocess, ghi thêm
`plan.effects.json` + `plan.segments.json` vào thư mục `--out`.

```bash
python studio/run.py --src raw/ --effects auto --out out/myvid          # tự dò mốc số liệu
python studio/run.py --src raw/ --effects plan.effects.json --out out/myvid
python studio/run.py --src raw/ --effects auto --long-form --out out/dai # video dài: cắt + concat
```

Luật của bước này:

- Chỉ mở hiệu ứng ở chỗ có số liệu thật (số viết bằng chữ cũng tính). Không có số thì **không** mở.
- Tối đa `--max-effects` cửa sổ (mặc định 2), mỗi cửa sổ 3–5s, cách nhau ≥ 6s.
- `--long-form` dùng `tools/vfx/pipeline.py` để cắt từng đoạn, chuẩn hoá rồi concat,
  thay vì compose cả timeline một lượt. Cần `--effects` để có `plan.segments.json`.
