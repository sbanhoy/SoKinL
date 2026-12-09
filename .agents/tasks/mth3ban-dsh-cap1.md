# Task: 3 bản từ một clip, bản DSH cấp 1 (kịch bản gọn, cắt 9:16, tiếng, phụ đề, nghe lại)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
resource=heavy
depends_on=mth3ban-s0-nguon
subagents=no
constitution=
approved_at=2026-12-09T00:05+07:00
map_note=khong-doi: chỉ ghi vào work/2026-12-08-mth-3ban/dsh/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/dsh/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_dsh1.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Đọc `J/BRIEF.md` trước (luật chung 1–10, thắng mọi chỗ khác). Anh Long quay clip dọc 158,6 s, giao 3 bên mỗi bên một bản; đây là bản DSH, **cấp 1** (chỉ A-roll, chưa hiệu ứng, chưa nhạc, chưa look: D1 chưa chọn nên CẤM màu/đồ hoạ). CẤM đọc, ghi, chạy gì trong `skills/minimal-talking-head/` (AGENTS.md §16) và CẤM đọc `J/gem/`, `J/pro/` (làm mù). Chỉ ghi trong `J/dsh/`. Công cụ: `ffmpeg`, `ffprobe`, `python3` + numpy, whisper `source ~/mth-env/env.sh`.

## Input (chỉ đọc)
`J/nguon/`: `VID_20261208_232341.mp4`, `audio48k.wav` (có 0,516 s lặng đệm cuối, đồng bộ đo bằng start_time hai luồng), `dao_tieng.json`, `transcript_ms.json`, `transcript.txt`, `PROBE.md`. whisper nghe sai vài chữ («Minimor»→Minimal, «cloud team»→Claude Team, «Kim»→Kin): soát tay khi viết phụ đề.

## Việc
1. **Kịch bản gọn** → `J/dsh/KICH-BAN.md` + `J/dsh/keep_dsh.json` = `{"pieces":[{"id":"P1","src":<s>,"end":<s>,"vi":"lời đã soát dấu"},...]}`. Giữ 4–12 mảnh theo thứ tự thời gian, tổng 35–100 s, bỏ lặp/ngập ngừng/đoạn lạc đề; mỗi mảnh là câu hoàn chỉnh (đủ chủ vị). Mép đo theo `dao_tieng.json` và RMS của `audio48k.wav` theo luật 1 trong BRIEF, không lấy mốc whisper. `KICH-BAN.md`: bảng id · src–end · thời lượng · lời · lý do giữ, và 3 dòng vì sao chọn đúng những đoạn này. Không bịa lời anh không nói.
2. **Cắt + khung + tiếng:** nối các mảnh từ clip gốc (hình đã tự xoay thành 1080×1920 dọc; ffmpeg tự áp display matrix, đừng xoay thêm), 30 fps, fade 12 ms mép thường / 20 ms mép giữa câu, giữ nhịp nghỉ theo BRIEF luật 1, tâm đầu giữ trong khung (nếu cần crop/scale nhẹ thì đo trên `nguon/frames/`). Tiếng −14 LUFS (loudnorm hai lượt), true peak ≤ −1 dBTP. Ra `J/dsh/output/cap1_1080x1920.v1.mp4` (H.264, AAC 48 kHz). File tạm ≤ 2 GB, xoá sau khi xong; `df -h .` trước file lớn, dưới 4 GiB thì dừng; `bash tools/core/render-lock.sh status` trước encode, khoá đang sống thì chờ.
3. **Phụ đề** → `J/dsh/output/phu_de.srt` (chưa đốt vào hình): chữ đúng lời nói, đủ dấu tiếng Việt, mỗi khối ≤ 7 từ, mốc theo bản đã nối (không theo clip gốc).
4. **Nghe lại bản nối** → `J/dsh/NGHE-LAI.md`: whisper (`language="vi"`, `beam_size=5`, `condition_on_previous_text=False`) trên **âm thanh của `cap1…mp4`**, cửa sổ ≥ 6 s; bảng `| mảnh (liệt kê đủ id) | t0–t1 trên bản nối | lời duyệt | lời nghe được | % từ khớp |`; cuối file liệt kê cửa sổ < 85 % và nguyên nhân đo được.
5. Chạy lệnh `qc=` ở meta; dán nguyên văn kết quả vào `RESULT.md`.

## Acceptance
- [ ] `qc/check_dsh1.py` in `KẾT QUẢ: ĐẠT`.
- [ ] Không file nào ghi ngoài `J/dsh/`; clip gốc, `nguon/`, `skills/minimal-talking-head/` không đổi.
- [ ] Cửa sổ nghe lại < 85 % được giải thích bằng số đo, không bỏ qua.

## Dừng
- Thiếu ffmpeg/numpy/whisper → `status=blocked`, ghi lỗi nguyên văn, không tự cài.
- `check_dsh1.py` đỏ sau khi làm đúng luật → KHÔNG sửa bộ kiểm hay nới ngưỡng; sửa kết quả, hai vòng vẫn đỏ thì `status=failed` kèm dòng đỏ.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-dsh-cap1/`: sha256 + thông số bản giao (độ dài, fps, LUFS, peak), số mảnh, tổng giây, cửa sổ < 85 %, lệch spec, thời gian chạy.
