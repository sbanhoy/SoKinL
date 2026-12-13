# Task: bản DSH cấp 1, bước s1 (CHỈ kịch bản gọn + keep_dsh.json)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
resource=heavy
depends_on=mth3ban-s0-nguon
subagents=no
constitution=
approved_at=2026-12-10T05:30+07:00
map_note=khong-doi: chỉ ghi vào work/2026-12-08-mth-3ban/dsh/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/dsh/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_dsh1.py" s1
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Đọc `J/BRIEF.md` (luật chung thắng). Bản DSH, **cấp 1, bước s1 duy nhất: kịch bản gọn**. Lần trước DSH mất 60 phút vì ôm cả cắt + dựng + nghe lại; lần này CHỈ làm s1, tối đa 20 phút, KHÔNG chạy ffmpeg dựng, KHÔNG whisper mới (đã có `nguon/transcript_ms.json`). CẤM đọc/ghi/chạy trong `skills/minimal-talking-head/` (§16); CẤM đọc `J/gem/`, `J/pro/`, `J/do-gem/` (làm mù). Chỉ ghi `J/dsh/`. D1 đã chọn (kem + vàng) nhưng bước này chưa dùng look.

## Input (chỉ đọc)
`J/nguon/transcript_ms.json`, `transcript.txt`, `dao_tieng.json`, `audio48k.wav`, `PROBE.md`. whisper nghe sai vài chữ («Minimor»→Minimal, «cloud team»→Claude Team, «Kim»→Kin): soát tay khi viết lời.

## Việc
1. Chọn 4–12 mảnh giữ, tổng 35–100 s, theo thứ tự thời gian, mỗi mảnh là câu hoàn chỉnh (đủ chủ vị), bỏ lặp/ngập ngừng/lạc đề. Không bịa lời anh không nói.
2. Mép: dùng RMS 10 ms (numpy, đọc `audio48k.wav`): mép vào đặt ở đáy thung lũng trước chữ đầu, mép ra ở đáy sau chữ cuối; **đáy phải ≤ −40 dBFS** (phòng ồn, ngưỡng −50 không tách được; bộ kiểm đo cửa sổ 30 ms sát mép), không lấy mốc whisper làm mép. Mảnh kề nhau liền thì `end` mảnh trước = `src` mảnh sau (±5 ms).
3. Ghi `J/dsh/keep_dsh.json` = `{"pieces":[{"id":"P1","src":<s>,"end":<s>,"vi":"lời đã soát dấu"}]}` và `J/dsh/KICH-BAN.md` (bảng id · src–end · thời lượng · lời · lý do giữ; 3 dòng vì sao chọn những đoạn này).
4. Chạy `qc=`; dán nguyên văn vào `RESULT.md` (≤ 25 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-dsh-cap1-s1/`.

## Dừng
Đỏ mép sau 2 vòng làm đúng luật: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ + số RMS. Quá 20 phút: dừng, ghi phần đã làm.
