# License tài nguyên — kit `life-problem`

## Font
- Be Vietnam Pro 800/600 — SIL Open Font License 1.1 (`assets/fonts/bevietnampro-OFL.txt`), nguồn: https://github.com/bettergui/BeVietnamPro
- JetBrains Mono 700 — SIL OFL 1.1 (`assets/fonts/jetbrainsmono-OFL.txt`), nguồn: https://github.com/JetBrains/JetBrainsMono

## Hình
- Bản đồ, lưới phố, sông, tuyến, ga, mặt cắt, mascot: **do `engine/app.js` vẽ bằng SVG/CSS** — không dùng ảnh vệ tinh, không dùng asset bên thứ ba. Vì vậy bắt buộc chip `HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ THẬT`.
- Mascot: hình vector gốc của kit, tạo trong repo này, dùng tự do trong nội dung của chủ sở hữu kit.

## Nhạc / SFX
- Bản dựng mẫu **không dùng nhạc** → không có nghĩa vụ license.
- Nếu thêm nhạc: đặt file vào `assets/audio/`, khai trong `data/<id>.json` (`"music": {"file": "...", "gainDb": -22}`), và ghi vào file này: tên track · tác giả · license · URL · ngày tải. Chỉ dùng CC0/CC-BY có ghi công hoặc nhạc đã mua.

## Giọng đọc
- VieNeu-TTS chạy local (`~/.agentvid/vieneu-env`), giọng "Thiện Minh" — dùng nội bộ, không tái phân phối model.
