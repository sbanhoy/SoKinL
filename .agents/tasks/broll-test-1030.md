# Task: Test option 1 — b-roll thật qua gflow (Veo/Imagen)

<!-- meta
mode=yolo
role=code
timeout_min=25
risk=normal
approved_by=anh Long (cho phép đốt credit Google AI Pro, 2026-10-30 15:0x)
write_scope=broll-test-1030/**
write_scope=.agents/reports/**
qc=test -d broll-test-1030
qc=ls broll-test-1030/*.png broll-test-1030/*.mp4 2>/dev/null | grep -q .
-->

## Mục tiêu
Chứng minh dây b-roll thật chạy được: gọi `gflow` sinh **1 ảnh** + **1 clip ngắn** 9:16 cho một video
mẫu 15s, ghi lại **chi phí/credit đã dùng** để anh Long quyết có dùng tiếp hay không.

## Điều kiện
- `gflow` có ở `~/.local/bin/gflow` (skill tham chiếu: `~/.claude/skills/ds-flow-video/SKILL.md`).
- **Chỉ 1 ảnh + 1 clip** (tiết kiệm credit). Nếu lệnh sai cú pháp: đọc `gflow --help` / skill, KHÔNG thử mò 10 lần.
- Nếu auth lỗi → dừng ngay, ghi lỗi chính xác + cách sửa, không cố.

## Việc phải làm
1. Đọc `gflow --help` và skill `ds-flow-video` để lấy đúng cú pháp model/cờ (Imagen text-to-image, Veo fast text-to-video).
2. Tạo thư mục `broll-test-1030/` với:
   - `prompt-pack.md`: 3 prompt b-roll 9:16 (tiếng Anh) cho chủ đề "nông sản sạch Long Khánh" — mỗi prompt
     nêu cảnh, camera, ánh sáng, chuyển động, negative.
   - Ảnh: `broll-test-1030/img-01.png` (1080×1920 hoặc tỉ lệ 9:16).
   - Clip: `broll-test-1030/clip-01.mp4` (≤ 8s, 9:16, có tiếng hoặc không đều được).
   - `broll-test-1030/log.md`: lệnh gọi nguyên văn, model id, thời gian chờ, credit/chi phí đã dùng (nếu CLI báo).
3. Ghi `.agents/reports/BROLL-TEST-1030.md` (≤ 40 dòng): kết luận "dùng được / không", 3 việc tiếp theo,
   ước credit cho 1 video 15s (bao nhiêu ảnh + clip), và rủi ro license.

## Acceptance
- [ ] Có `broll-test-1030/img-01.png` và `broll-test-1030/clip-01.mp4`
- [ ] `ffprobe` xác nhận clip 9:16 (qc dưới đây sẽ tăng cường: chiều cao > chiều rộng)
- [ ] `prompt-pack.md` + `log.md` đầy đủ; báo cáo ghi rõ credit đã dùng
- [ ] Không sửa file ngoài `write_scope`; không đụng `~/.claude/skills/**`
