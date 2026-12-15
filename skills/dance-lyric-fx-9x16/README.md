# Dancer chèn chữ + hình minh hoạ (9:16) · skill cho AI Agent

Biến một clip nhảy (TikTok, YouTube Shorts, Reels) thành video dọc 9:16:
- Chữ và hình minh hoạ bật đúng từng chữ của lời bài.
- Chữ có thể nằm sau lưng người, nền sau lưng đổi theo lời.
- Có hình bay vào, nón bám theo đầu, viền cầu vồng quanh người, rung khung, zoom giật và SFX.
- Kết bằng vòng tròn khép quanh mặt rồi hiện logo, âm lượng chuẩn -14 LUFS.

Dùng với Claude Code, Codex hoặc agent nào đọc được file SKILL.md và chạy lệnh terminal. **Có Reelcrew hay không đều chạy được.**

## Bạn có Reelcrew?
| | Có Reelcrew | Không có Reelcrew (chế độ lite) |
|---|---|---|
| Chép lời có giờ từng chữ | Soniox, rất chính xác | faster-whisper. **Cần dán lời bài thật**, giờ chữ có thể lệch 0,1–0,4 s và chỉnh lại bằng nút "Chấm giờ" trên trang xem trước |
| Tách người khỏi nền | Reelcrew matte | RobustVideoMatting, nhanh hơn (khoảng 4 phút cho clip 15 s, Reelcrew mất 11 phút), viền tóc hơi mềm hơn |
| Bám đầu (đội nón) | Reelcrew | OpenCV dò mặt + đỉnh đầu từ lớp người đã tách |
| SFX | 18 âm CC0 đóng sẵn + thư viện Reelcrew | 18 âm CC0 đóng sẵn |
| Mix, -14 LUFS | Reelcrew | ffmpeg |
| Ảnh minh hoạ AI | `reelcrew image` | hình SVG có sẵn, hoặc ảnh PNG bạn tự đưa |

Agent tự nhận ra máy bạn có Reelcrew hay không. Muốn ép chạy chế độ lite thì đặt biến môi trường `DFX_LITE=1`.

## Cài đặt

### 1. Công cụ cần có
- **Có Reelcrew:** đã cài và đăng nhập (`reelcrew doctor` không báo thiếu gì) là đủ.
- **Không có Reelcrew:** cần `ffmpeg`, `Node.js` 18+, `uv` (khuyên dùng) hoặc Python 3.10–3.12, và `yt-dlp` nếu muốn tải clip từ link.

  | Hệ điều hành | Lệnh cài |
  |---|---|
  | macOS (Homebrew) | `brew install ffmpeg node uv yt-dlp` |
  | Windows | `winget install Gyan.FFmpeg OpenJS.NodeJS.LTS astral-sh.uv yt-dlp.yt-dlp` |
  | Ubuntu/Debian | `sudo apt install ffmpeg nodejs npm` + `pipx install uv yt-dlp` |

### 2. Đặt skill vào agent
Giải nén ra một thư mục, rồi chọn một cách:
```bash
# Claude Code
cp -R ./dance-lyric-fx-9x16 ~/.claude/skills/
# Codex
cp -R ./dance-lyric-fx-9x16 ~/.codex/skills/
# Có Reelcrew (cách này cũng được)
reelcrew skill save dance-lyric-fx-9x16 --from ./dance-lyric-fx-9x16
```

### 3. Máy không có Reelcrew: cài môi trường một lần
```bash
python3 ~/.claude/skills/dance-lyric-fx-9x16/scripts/dfx.py setup
```
Lệnh này tạo Python riêng ở `~/.cache/dance-lyric-fx`, rồi cài faster-whisper, OpenCV và onnxruntime, tải model tách người (15 MB), model chép lời (khoảng 470 MB) và puppeteer-core. Nếu máy có Google Chrome thì dùng luôn, không có thì tự tải Chrome. Lần đầu mất khoảng 2–5 phút tuỳ mạng. Lệnh này không động vào Python hay Node của máy bạn.

### 4. Dùng
Khởi động lại agent, rồi nhắn:

> dùng skill dance-lyric-fx-9x16 edit video này https://www.youtube.com/shorts/…

Không có Reelcrew thì dán kèm lời bài hát cho chính xác:

> …lời bài: (dán lời)

## Quy trình agent sẽ làm
1. Tải clip, đưa về 1080×1920 (tự cắt viền đen nếu có).
2. Tách người khỏi nền, chạy nền.
3. Chép lời bài kèm giây từng chữ, đo phách nhạc và chỗ drop.
4. **Gửi bạn bảng ý tưởng hiệu ứng để duyệt** (chữ nào, hình gì, ở giây nào).
5. Viết cue và mở trang xem trước có nhạc. Bạn bấm từng cảnh xem; chữ nào lệch nhịp thì dùng **Chấm giờ**: đang phát nhạc, bấm phím **T** đúng lúc chữ vang lên, bấm Copy, gửi giờ đó cho agent.
6. Render, thêm SFX, xuất MP4 -14 LUFS kèm outro và ảnh bìa.

Bạn có thể tự chạy từng bước: `python3 scripts/dfx.py --help`.

## Có gì bên trong
| Thư mục | Nội dung |
|---|---|
| `SKILL.md` | Hướng dẫn cho agent: quy trình, bảng hiệu ứng, quy tắc bố cục, các lỗi đã gặp |
| `scripts/dfx.py` | setup · init · analyze · matte · heads · shots · render · mix · final |
| `scripts/lite.py` | Phần chạy không cần Reelcrew: chép lời, đo phách, tách người, bám đầu |
| `scripts/capture.mjs` | Chụp từng khung trang HTML bằng Chrome headless |
| `template/` | Trang xem trước/render, engine hiệu ứng, thư viện hình SVG, font (Anton, Playfair Display, Be Vietnam Pro, SIL OFL) |
| `examples/bac-bling` | Ví dụ 27 s, 5 cảnh, khoảng 45 cue (chữ Việt, nón quai thao, đình làng) |
| `examples/no-batidao` | Ví dụ 15 s nhạc phonk (chữ tiếng Bồ + nghĩa Việt, bom nổ đúng drop) |
| `shared/sfx` | 18 SFX CC0 (Kenney, Freesound), nguồn từng file ở `CREDITS.md` |
| `shared/` | 2 outro 9:16: ReelCrew × AgentVid và ReelCrew (`--outro none` để bỏ, hoặc đưa file outro của bạn) |

## Lưu ý
- **Bản quyền:** clip nhảy và bài hát thuộc về người tạo ra chúng. Hãy ghi credit dancer (skill có sẵn nhãn credit) và xin phép trước khi đăng lại vì mục đích thương mại.
- **Thời gian:** clip 15 s chạy trọn quy trình ở chế độ lite mất khoảng 8 phút trên Mac Intel 4 nhân (tách người ~4 phút, render ~3 phút), chưa tính lượt duyệt. Máy Apple Silicon nhanh hơn.
- **Đã thử trên macOS.** Windows và Linux có đường dẫn sẵn trong code nhưng chưa chạy thử đầy đủ.
- **Model bên thứ ba:** RobustVideoMatting (GPL-3.0, tải từ GitHub của tác giả khi chạy `setup`, không đóng trong gói này), faster-whisper (MIT).

---
Tạo bởi cộng đồng **AgentVid** · làm bằng **Reelcrew**
