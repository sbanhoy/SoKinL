# Task: SoKinL AI — teaser TikTok 9:16 15s (custom Remotion, music-only)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=dsh
resource=render
depends_on=
subagents=no
approved_at=2026-10-30T15:05+07:00
write_scope=sokinl-teaser-15s-1030/**
write_scope=agentvid-kits-2026-10/.claims/render/**
qc=test -f sokinl-teaser-15s-1030/out/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 sokinl-teaser-15s-1030/out/master-9x16.mp4 | grep -qx '1080,1920'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 sokinl-teaser-15s-1030/out/master-9x16.mp4 | grep -qx 'audio'
qc=test -s sokinl-teaser-15s-1030/out/qc-report.txt
-->

## Mục tiêu
Dựng 1 video teaser 15s, 9:16 1080×1920 @30fps, brand SoKinL AI, music-only (không voice), đăng được TikTok/Reels/Shorts. Có artifact đầy đủ trong `sokinl-teaser-15s-1030/`.

## Input (đọc, KHÔNG sửa)
- Brand: `sokinl-brand/brand.default.json` + logo `sokinl-brand/assets/{logo-dark-bg,logo-light-bg,logo-mark}.png`.
- Skill bắt buộc đọc trước khi code: `~/.claude/skills/ds-tao-video/SKILL.md` + `references/02-build.md`, `references/04-deliver.md`.
- Nhạc: chỉ dùng nhạc CC0 bundled trong `~/.claude/skills/agentvid-motion-comic-hype-9x16/assets/audio/` (copy sang project, ghi nguồn vào `MUSIC-LICENSE.md`). Không tải nhạc Internet. Không có nhạc phù hợp → tự tạo bed tối giản bằng ffmpeg (sine/pad) và ghi rõ "tự tạo".

## Nội dung đã duyệt (dùng đúng chữ, không tự thêm claim/số)
- 0–4s hook: `Bạn có ảnh.` → `Bạn có ý tưởng.`
- 4–9s: `SoKinL AI` + `Ý tưởng → video 9:16`
- 9–15s end card: logo + tagline `Làm video từ những gì bạn có.` + `editor.kimminso.com` + `9:16 · 15s`
- Cấm: số liệu, testimonial, giải thưởng, giá, "số 1", "tốt nhất", so sánh đối thủ.

## Việc phải làm
1. Tạo `mkdir -p agentvid-kits-2026-10/.claims/render` (render lock), giữ tới khi render xong.
2. Scaffold `sokinl-teaser-15s-1030/` (Remotion + FFmpeg, không Rapier, không `useFrame()`), viết `brief.md` + `shotlist.md` + `content-kit/brand.md` (copy brand SoKinL) + `content-kit/learnings.md`.
3. Copy logo vào `public/`, dựng 3 scene theo timing trên, caption 2–5 từ/cụm, chữ trong safe box (x 80–900, y 360–1620), không che logo.
4. Music-only: bed CC0, duck không cần voice, loudness ≈ -14 LUFS, fade out 0.4s cuối; tổng đúng 15.0s (±0.2s).
5. Render `out/master-9x16.mp4` (h264, yuv420p, 30fps, 1080×1920, audio aac 48k), xuất `out/poster.jpg` (frame 12s) và `out/qc-report.txt`.
6. Chạy `bash ~/.claude/skills/ds-tao-video/scripts/qc-video.sh sokinl-teaser-15s-1030/out/master-9x16.mp4` (hoặc cú pháp script yêu cầu) → lưu output vào `out/qc-report.txt`; nếu script báo lỗi thì sửa và render lại.
7. Kiểm 3 frame đại diện (0.5s, 6s, 13s) bằng cách extract PNG và xem bằng mắt/mô tả; ghi nhận xét vào `out/qc-report.txt`.

## Acceptance (đo được)
- [ ] `sokinl-teaser-15s-1030/out/master-9x16.mp4` tồn tại, > 400 KB, 1080×1920, 30fps, 14.8–15.2s, có audio.
- [ ] `out/poster.jpg` + `out/qc-report.txt` tồn tại; qc-report ghi rõ lệnh + kết quả + nhận xét 3 frame.
- [ ] `MUSIC-LICENSE.md` ghi nguồn nhạc.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi ngoài `write_scope`; không sửa `~/.claude/skills/**`, `sokinl-ai/**`, `sokinl-brand/**`.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc
- Tiếng Việt đúng dấu; không chữ tiếng Anh trên hình ngoài "SoKinL AI", "9:16", "15s".
- 1 look duy nhất: nền xanh đậm brand (#264a40) + accent #52d6a4/#ffc21a; font hệ thống/Google Font OFL (ghi license).
- Không cài thêm kit; không đụng project khác.
- Render là tài nguyên độc quyền: nếu `.claims/render` đã tồn tại thì chờ, không xoá lock của người khác.
- Hết `timeout_min` mà chưa có MP4 → dừng, ghi rõ blocker.

## Gợi ý kỹ thuật
- Remotion: `npx create-video@latest --blank` hoặc copy cấu trúc từ project 9:16 có sẵn trong workspace (chỉ đọc). Composition 1080×1920, 450 frames @30fps.
- Motion tối giản: mask reveal chữ theo dòng, số đếm nhẹ, grain + vignette bằng CSS; không dùng 3D.
- Audio: `ffmpeg -i bed.mp3 -af "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=14.6:d=0.4" -t 15`.
- Mux: `ffmpeg -i video.mp4 -i audio.m4a -c:v copy -c:a aac -shortest`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; lệnh QC + kết quả; nhận xét 3 frame; rủi ro; việc tiếp theo.
