# Task: bản DSH cấp 1, bước s3 (nghe lại bản nối)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
resource=heavy
depends_on=mth3ban-dsh-cap1-s2
subagents=no
constitution=
approved_at=2026-12-10T05:40+07:00
map_note=khong-doi: chỉ ghi vào work/2026-12-08-mth-3ban/dsh/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/dsh/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_dsh1.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Đọc `J/BRIEF.md` (luật chung thắng). Bản DSH, cấp 1 (chỉ A-roll, chưa hiệu ứng/nhạc/màu). CẤM đọc/ghi/chạy trong `skills/minimal-talking-head/` (§16); CẤM đọc `J/gem/`, `J/pro/`, `J/do-gem/` (làm mù). Chỉ ghi `J/dsh/`. Công cụ: ffmpeg, ffprobe, python3+numpy, whisper `source ~/mth-env/env.sh`. Input: `J/nguon/` (clip gốc VID_20261208_232341.mp4, audio48k.wav, dao_tieng.json, PROBE.md) và `J/dsh/keep_dsh.json` + `KICH-BAN.md` từ bước s1 (đã qua kiểm, KHÔNG sửa).

## Việc (CHỈ s3; KHÔNG dựng lại video)
1. Nghe lại `J/dsh/output/cap1_1080x1920.v1.mp4` (đã có từ s2; chỉ đọc): whisper (`language="vi"`, `beam_size=5`, `condition_on_previous_text=False`) trên âm thanh của file này, cửa sổ ≥ 6 s.
2. Ghi `J/dsh/NGHE-LAI.md`: bảng `| mảnh (liệt kê đủ id) | t0–t1 trên bản nối | lời duyệt | lời nghe được | % từ khớp |`; cuối file liệt kê cửa sổ < 85 % và nguyên nhân đo được (không bỏ qua).
3. Chạy `qc=`; dán nguyên văn vào `J/dsh/RESULT.md` (≤ 25 dòng, bộ kiểm cần file này ở đúng chỗ đó) + `RESULT.json` ở `.agents/runs/mth3ban-dsh-cap1-s3/`.

## Dừng
Whisper thiếu → `status=blocked`. Đỏ sau 2 vòng: KHÔNG sửa bộ kiểm, `status=failed`. Quá 20 phút: dừng.
