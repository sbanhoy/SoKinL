# Task: Video anh Long 14/12 — chép lời + đo đảo tiếng (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-14T22:55+07:00
map_note=khong-doi: chỉ chép lời bằng script có sẵn của skill, đầu ra trong J
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/work/**
write_scope=.agents/runs/vid1214-chep-loi/**
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; test -s "$J/work/.tmp/audio48k.wav" && test -s "$J/work/transcript_ms.json" && test -s "$J/work/asr_raw_large-v3.json" && test -s "$J/work/LOI.md" && test -s "$J/work/dao_tieng.json"
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 -c "import json,sys;d=json.load(open('$J/work/dao_tieng.json'));a=d['dao'];assert len(a)>20 and all(x['end']>x['start'] for x in a) and a[-1]['end']<=305.0,len(a);print('dao',len(a))"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-14-vid-kiem-tien`. Clip ngang 1920×1080, 60 fps, 304,4 s, anh Long tự quay bằng điện thoại 14/12, tiếng Việt. Việc này **cơ khí**: KHÔNG chọn lời, KHÔNG tóm tắt, KHÔNG nhận xét nội dung, KHÔNG cắt video. Không xoá file. Không sửa gì trong `skills/minimal-talking-head/` (chỉ được CHẠY script ở đó, AGENTS.md §16).

## Input
- `J/raw/raw_clip.mp4`
- Script: `skills/minimal-talking-head/scripts/p2a_asr_vi.py`, `p2b_asr_prompt.py` (đọc `skills/minimal-talking-head/scripts/README.md` mục P2). Môi trường: `source ~/mth-env/env.sh`, `export MTH_JOB="$J"`.

## Việc
1. Tách tiếng: `J/work/.tmp/audio48k.wav` (mono, 48 kHz, s16) từ `raw_clip.mp4` bằng ffmpeg.
2. Chạy `p2a_asr_vi.py` rồi `p2b_asr_prompt.py` với `MTH_JOB=$J` (ra `J/work/asr_raw_large-v3.json`, `transcript_ms.json`, `asr_raw_large-v3_prompt.json`). Nếu p2b cần file từ vựng riêng mà không có thì bỏ p2b, ghi lý do vào RESULT.
3. Đo đảo tiếng trên `audio48k.wav`: RMS khung 10 ms; đảo = RMS ≥ −50 dBFS, gộp khi cách < 120 ms; bỏ đảo < 80 ms. Ghi `J/work/dao_tieng.json` dạng `{"nen_dbfs": <mức ồn nền trung vị>, "dao": [{"start": s, "end": s}]}` (giây, 2 số lẻ). Nếu nền ồn hơn −55 dBFS thì nâng ngưỡng lên nền + 10 dB và ghi ngưỡng đã dùng vào file.
4. Viết `J/work/LOI.md`: bảng `| # | t0–t1 (mm:ss.s) | lời whisper (bản p2b nếu có, không thì p2a) |`, mỗi dòng 1 đoạn whisper, nguyên văn, KHÔNG sửa chữ. Cuối file: tổng thời lượng, số đoạn, độ dài khoảng lặng dài nhất và vị trí.
5. Chạy 2 lệnh `qc=` ở meta, dán nguyên văn kết quả vào `.agents/runs/vid1214-chep-loi/RESULT.md` (≤ 40 dòng) kèm thời gian chạy từng bước.

## Điều kiện dừng
Script lỗi 2 lần liền ở cùng bước → dừng, ghi lỗi nguyên văn vào RESULT.md, không tự sửa script của skill.
