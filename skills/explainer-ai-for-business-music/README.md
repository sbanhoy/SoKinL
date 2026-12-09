# SoKinL AI · AI cho doanh nghiệp · nhạc nền

Giải thích cho chủ doanh nghiệp không rành kỹ thuật: một việc làm tay → AI agent làm thay, tiết kiệm bao nhiêu.

- Robot phác chì, không một từ kỹ thuật trên màn hình
- Một ngày bị ăn giờ, trước/sau, agent làm 3 bước, chat mẫu, tiết kiệm, ví von đời thường, bắt đầu từ đâu
- Hợp cho người bán giải pháp AI, tư vấn chuyển đổi số

Kết quả: video dọc 1080×1920 (Reels, TikTok, Shorts) có nhạc nền, **không lời đọc, không phụ đề**: chữ và hình tự hiện theo
nhịp, mỗi cảnh đủ lâu để đọc. Xuất MP4, mỗi video làm trong khoảng 6–8 phút. Không cần API key.

Muốn có giọng đọc tiếng Việt hoặc tiếng Anh miễn phí + phụ đề karaoke: dùng bản **explainer-ai-for-business-voice**.

## 1. Cần có
- **Claude Code** hoặc **Codex CLI**: là "người làm video"; có thể ra lệnh bằng tiếng Việt hoặc tiếng Anh.
- **Node.js 18+**, **Python 3.10+**, **ffmpeg** (Windows: `winget install Gyan.FFmpeg`; macOS: `brew install ffmpeg`).
- Không bắt buộc: key Key4u (vẽ thêm hình cùng phong cách, tạo nhạc Suno).

## 2. Cài đặt
Giải nén, được thư mục `explainer-ai-for-business-music/`.

- **Claude Code:** chép thư mục vào `~/.claude/skills/explainer-ai-for-business-music/` (dùng cho mọi dự án) hoặc `<dự án>/.claude/skills/explainer-ai-for-business-music/`.
- **Codex:** chép vào `~/.agents/skills/explainer-ai-for-business-music/` (dùng cho mọi dự án) hoặc `<dự án>/.agents/skills/explainer-ai-for-business-music/`.
  Mở phiên Codex mới sau khi cài để skill được nạp.

## 3. Làm video đầu tiên
Mở Claude Code / Codex trong một thư mục trống rồi gõ:
```
Làm video: AI agent nhắc công nợ và đối soát hoá đơn cho công ty phân phối nhỏ
```
Agent sẽ tự: tìm hiểu nội dung → viết kịch bản → dựng hình → kiểm tra → render. File MP4 nằm trong thư mục dự án.
Nếu không nói rõ ngôn ngữ, agent theo ngôn ngữ của nguồn nội dung; nếu không có nguồn, agent theo ngôn ngữ prompt.

Muốn chạy thử ngay không cần viết gì: `template/script.json` đã có sẵn một kịch bản mẫu, bảo agent "làm video từ kịch bản mẫu".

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
