# Task: DSH dựng trọn video bằng skill dsh-talking-head — PHA 4/4: tiếng (giọng, SFX, nhạc) + master
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh-long-3011
resource=normal
depends_on=dsh-th-the-p3
subagents=no
constitution=
approved_at=2026-11-30T17:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; M=$(cat "$J/output/KHOA.txt"); test -n "$M" && test -s "$J/output/final_master_1080x1920.$M.mp4" && test -s "$J/output/thu/${M}_xem_nhanh_720.mp4" && test -s "$J/work/sfx_cues.json" && test -s "$J/work/p4/RESULT_p4.md"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; M=$(cat "$J/output/KHOA.txt"); V=$(cat "$J/video/KHOA.txt"); bash ~/claude-bridge/checks/mth-tong.sh 8 "$J/qc/verify/p4.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p4.py --job "$J" --master "$J/output/final_master_1080x1920.$M.mp4" --locked "$J/video/visual_render_1080p.$V.mp4" --nhac 18 --sfx-nghe
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; M=$(cat "$J/output/KHOA.txt"); bash ~/claude-bridge/checks/mth-tong.sh 4 "$J/qc/verify/sync.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-sync.py --job "$J" --main "$J/output/final_master_1080x1920.$M.mp4" --manifest "$J/work/remotion/scene_manifest.json"
-->

**Đọc trước:** `J/BRIEF.md` → `J/work/p3/RESULT_p3.md`, `J/work/planning_document.md` → `skills/minimal-talking-head/SKILL.md` **P4** (+ bảng mức SFX nếu SKILL trỏ tới) → Rule Book bổ sung (phần tiếng) → `skills/minimal-talking-head/checks/check-mth-p4.FORMAT.md` → `J/pipeline/README.md` (P4).

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Python: `source ~/mth-env/env.sh; export MTH_JOB="$J"; cd "$J/pipeline"` (env đã có `MTH_MUSIC_DIR`, `MTH_NHAC10`).

## Việc (SKILL.md P4; D6 em tự quyết, anh Long nghe sau)
1. `p4a_voice.py` (giọng −14 LUFS, **giữ hơi thở**) → `p4_sfx.py` → `p4c_cues.py`: **sửa bảng cue gắn cứng lượt 2 trong bản chép** cho video này theo `planning_document.md` — mỗi sự kiện hình ≤ 1 SFX, ít mà chất (~15–18 cú / 60 s → bài ~90 s tối đa ~22 cú), không cue theo từng từ.
2. Chọn 1 nhạc trong `$MTH_NHAC10` hợp chủ đề tài chính, nghiêm túc mà ấm; `p4d_master.py --music <file> --locked video/visual_render_1080p.<KHOA hình>.mp4 --out v1 --rel 18` (nhạc dưới giọng ~18 dB, đều).
3. `SOURCES.md`: thêm dòng cho nhạc + SFX (A7).
4. Ghi nhãn master vào `J/output/KHOA.txt` (vd `v1`). Bản xem nhanh 720p: `J/output/thu/<nhãn>_xem_nhanh_720.mp4` (ffmpeg, scale 720:-2, giữ tiếng).
5. Chạy 3 lệnh qc. FAIL: sửa cue/mức (không đổi mức đã duyệt 18 dB, không sửa bộ kiểm), tối đa 2 vòng.

## Nộp
`work/p4/RESULT_p4.md` (≤ 60 dòng): nhạc đã chọn + vì sao, số cue + danh sách ngắn (giây · sự kiện · loại SFX), số đo (LUFS giọng, chênh nhạc, đỉnh), TỔNG bộ kiểm + FAIL kèm lý do, thời gian, **chỗ tài liệu skill thiếu/khó hiểu/sai**. Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p4/`.
