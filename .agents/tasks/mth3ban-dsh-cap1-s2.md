# Task: bản DSH cấp 1, bước s2 (cắt + 9:16 + −14 LUFS + phụ đề)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=lead
resource=heavy
depends_on=mth3ban-dsh-cap1-s1
subagents=no
constitution=
approved_at=2026-12-10T05:40+07:00
map_note=khong-doi: chỉ ghi vào work/2026-12-08-mth-3ban/dsh/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/dsh/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_dsh1.py" s2
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Đọc `J/BRIEF.md` (luật chung thắng). Bản DSH, cấp 1 (chỉ A-roll, chưa hiệu ứng/nhạc/màu). CẤM đọc/ghi/chạy trong `skills/minimal-talking-head/` (§16); CẤM đọc `J/gem/`, `J/pro/`, `J/do-gem/` (làm mù). Chỉ ghi `J/dsh/`. Công cụ: ffmpeg, ffprobe, python3+numpy, whisper `source ~/mth-env/env.sh`. Input: `J/nguon/` (clip gốc VID_20261208_232341.mp4, audio48k.wav, dao_tieng.json, PROBE.md) và `J/dsh/keep_dsh.json` + `KICH-BAN.md` từ bước s1 (đã qua kiểm, KHÔNG sửa).

## Việc (CHỈ s2; KHÔNG làm nghe lại, đó là s3)
1. Cắt+nối các mảnh trong `keep_dsh.json` từ clip gốc (hình đã tự xoay 1080×1920; đừng xoay thêm), 30 fps, fade 12 ms mép thường / 20 ms mép giữa câu, giữ nhịp nghỉ theo BRIEF luật 1; tâm đầu giữ trong khung (nếu cần crop/scale nhẹ thì đo trên `nguon/frames/`). Tiếng −14 LUFS (loudnorm hai lượt), true peak ≤ −1 dBTP. Ra `J/dsh/output/cap1_1080x1920.v1.mp4` (H.264, AAC 48 kHz). `df -h .` trước file lớn (<4 GiB thì dừng); `bash tools/core/render-lock.sh status` trước encode, khoá sống thì chờ. File tạm xoá sau khi xong.
2. Phụ đề `J/dsh/output/phu_de.srt` (chưa đốt): chữ đúng lời nói (lấy `vi` trong keep_dsh.json), đủ dấu, mỗi khối ≤ 7 từ, mốc theo bản đã nối.
3. Chạy `qc=`; dán nguyên văn vào `RESULT.md` (≤ 25 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-dsh-cap1-s2/` (sha256, độ dài, fps, LUFS, peak, lệch spec).

## Dừng
Thiếu công cụ → `status=blocked`. Đỏ sau 2 vòng làm đúng luật: KHÔNG sửa bộ kiểm; `status=failed` kèm dòng đỏ. Quá 25 phút: dừng, ghi phần đã làm.
