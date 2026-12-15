# Task: đo bản Gem bằng số (cơ khí, chỉ đọc bản Gem)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=mth3ban-s0-nguon
subagents=no
constitution=
approved_at=2026-12-10T05:10+07:00
map_note=khong-doi: chỉ đo, ghi vào work/2026-12-08-mth-3ban/do-gem/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/do-gem/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_do_gem.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Đo bản Gem để anh so công bằng với bản khác. **Chỉ đọc** `J/gem/output/final_master_1080x1920.v1.mp4`, `J/gem/KICH-BAN.md`, `J/gem/work/p1/keep_gem.json`; KHÔNG sửa, KHÔNG đổi tên, KHÔNG xoá gì trong `J/gem/`, `J/nguon/`, `J/pro/`, KHÔNG sửa `J/qc/`. CẤM đọc/ghi/chạy trong `skills/minimal-talking-head/` (AGENTS.md §16). Công cụ: ffmpeg, ffprobe, python3 + numpy, mediapipe và whisper qua `source ~/mth-env/env.sh` (mô hình mặt `~/mth-env/models/face_landmarker.task`). Ổ dưới 4 GiB thì dừng ghi.

## Việc (mọi file ra ở `J/do-gem/`)
1. `ffprobe` + `ebur128` (peak=true): độ dài, khung, fps, LUFS tích hợp, true peak, lệch `start_time` hình–tiếng (giây, trị tuyệt đối).
2. **Dò mặt** 2 khung/giây trên hình đã giải mã: mediapipe FaceLandmarker; số mẫu có mặt / tổng (%), trung vị tâm X đầu (0–1), p95 Y cằm (mốc 152, 0–1) chỉ tính mẫu có mặt. (Bản có B-roll thì khung không mặt là bình thường: ghi % có mặt, không phán.)
3. **Nghe lại:** whisper large-v3 (`language="vi"`, `beam_size=5`, `condition_on_previous_text=False`, KHÔNG prompt) trên âm thanh của bản Gem, cửa sổ nối liền 6–10 s phủ cả bài (≥ 8 cửa sổ). Bảng `| t0–t1 | lời nghe được |` vào `NGHE-GEM.md`. Khớp lời = số từ trong lời duyệt của `keep_gem.json` (trường `vi`, nối hết, bỏ dấu câu, chữ thường) có mặt trong lời nghe được / tổng từ lời duyệt, ghi %. Nhạc nền làm whisper nghe kém: ghi rõ, không kết luận hộ.
4. **Lưới khung:** 24 khung đều nhau, mỗi ô 270×480, lưới 6×4 → `J/do-gem/luoi_24.jpg` (cạnh dài file ≤ 1900 px; ghi mốc giây mỗi ô trong `RESULT.md`).
5. Ghi `J/do-gem/DO-GEM.json` đúng khoá: `dai_s, lufs, true_peak, fps, khung:[w,h], av_lech_s, mat_co_mat_pct, cx_trung_vi, cam_p95, khop_loi_pct, cua_so_nghe:[{t0,t1,text}], luoi_khung:"luoi_24.jpg"`.
6. `J/do-gem/RESULT.md` (≤ 30 dòng): số đo + 5 dòng nhận xét chỉ dựa trên số (không đánh giá gu/đẹp xấu). Dán nguyên văn đầu ra `qc=`.

## Dừng
Thiếu công cụ → `status=blocked`, không tự cài. Bộ kiểm đỏ sau 2 vòng làm đúng spec: KHÔNG sửa bộ kiểm; `status=failed` kèm dòng đỏ.

## Lệch spec
Mỗi chỗ khác spec một dòng; không lệch ghi `không`.

## Nộp
`RESULT.md` + `RESULT.json` ở `.agents/runs/mth3ban-do-gem/`.
