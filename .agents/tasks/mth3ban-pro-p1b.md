# Task: bản Pro, P1b cắt A-roll 9:16 theo kịch bản đã duyệt (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-09T14:30+07:00
resource=normal
depends_on=mth3ban-pro-p1a
subagents=no
constitution=
map_note=khong-doi: chỉ dựng bản cắt trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.md
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1b.py"
-->

Pro viết 09/12/2026; anh Long đã duyệt kịch bản (`pro/KICH-BAN.md`, «Duyệt»). Chỉ huy giao.
`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Việc **cơ khí**: cắt theo danh sách mảnh đã chọn, KHÔNG chọn lời, KHÔNG sửa `keep_pro.nhap.json`, `nhip_pro.json`, chữ `vi`. CẤM chạy, đọc, ghi trong `skills/minimal-talking-head/` (§16). Không ghi vào `J/nguon/`, `J/pro/qc/`. Công cụ: `ffmpeg`, `ffprobe`, `python3` + numpy, `source ~/mth-env/env.sh` (faster_whisper large-v3, mediapipe, `~/mth-env/models/face_landmarker.task`). Mã của em trong `J/pro/work/p1/ma/`.

## Input (chỉ đọc)
`J/nguon/VID_20261208_232341.mp4` (hiển thị dọc 1080×1920, ~59,5 fps; đồng bộ theo `start_time` hai luồng, không lấy độ dài wav làm thước) · `J/nguon/audio48k.wav` (0,516 s lặng đệm cuối) · `J/pro/work/p1/{keep_pro.nhap.json, nhip_pro.json, transcript_prompt.json}` · `J/pro/work/face_track.json`.

## Việc
1. **Mép mảnh** → `J/pro/work/p1/keep_pro.json`: chép nguyên từng mảnh của bản nháp (giữ `id`, `vi`, thứ tự), thêm `src`, `end` (giây raw) và `cat` (danh sách khoảng bỏ bên trong nếu có `bo_trong`). Tìm cụm `dau`/`cuoi` trong `transcript_prompt.json` trong khoảng `tim`, rồi đặt mép bằng NĂNG LƯỢNG (RMS 10 ms): nguồn nói liền, ngưỡng tuyệt đối −50 dBFS không tách được câu (cả clip chỉ 9 đảo), nên dùng **đáy thung lũng tương đối**: mép vào = đáy thấp nhất trong 0,35 s trước chữ đầu, lùi thêm ≤ 0,10 s; mép ra = đáy thấp nhất trong 0,40 s sau chữ cuối (≥ 0,20 s sau tiếng cuối khi có thể). Mép giữa câu (`cat_giua`, `bo_trong`) đặt ở đáy thung lũng ±0,12 s. Không cắt mất âm tiết cuối: soát bằng bước 4.
2. **Nối tiếng**: fade 12 ms ở mép thường, 20 ms ở mép giữa câu. Khoảng nghỉ ở mỗi chỗ nối theo `nhip_pro.json` (±0,06 s), lấp bằng **tiếng phòng thật** lấy từ đáy thung lũng gần nhất (không chèn lặng số 0, không tăng tốc giọng). Ghi `J/pro/work/p1/cut_log.json` = `{"noi":[{"sau","truoc","nghi_s"}], "manh":[{"id","src","end","t_ra0","t_ra1"}]}` (`nghi_s` đo trên bản cắt: hết tiếng mảnh trước → vào tiếng mảnh sau). Tiếng nối → `J/pro/work/.tmp/dialogue_out.wav`, chuẩn −14 LUFS tích hợp, true peak ≤ −1 dBFS (loudnorm 2 lượt). Không khử ồn (chờ anh nghe A/B).
3. **Hình**: cùng mốc với tiếng, đổi 30 fps CFR. **Khung tĩnh** (không bám theo khung): phóng 1,10 rồi cắt 1080×1920; chọn độ dời X/Y một lần cho cả video sao cho trên các mẫu `face_track.json` thuộc mảnh giữ: tâm X trung vị 0,49 ± 0,02, cằm p95 ≤ 0,62, đỉnh p5 ≥ 0,05 (sau phóng). Ghi số dời vào `cut_log.json` khoá `khung`. Xuất `J/pro/work/preprocessed_9x16.mp4`: H.264 CRF 14, yuv420p, bt709, 30 fps, AAC 48 kHz 320 kbps từ `dialogue_out.wav`, không gắn xoay. Dò mặt lại trên file này 5 mẫu/giây → `J/pro/work/face_cut.json` (cùng dạng `face_track.json`).
4. **Nghe lại** → `J/pro/work/p1/nghe_lai.json` + `J/pro/NGHE-LAI.md`: whisper large-v3 KHÔNG prompt (`language="vi"`, `beam_size=5`) trên `dialogue_out.wav`. (a) Theo từng mảnh: cửa sổ ≥ 6 s chứa trọn mảnh (mảnh ngắn thì nới sang hai bên) → `{"initial_prompt":null,"manh":[{"id","t0","t1","nghe"}],"cua_so":[{"t0","t1","text"}]}`, `nghe` = phần chữ của mảnh đó. (b) Bảng md: `id | lời duyệt | lời nghe được | khớp % (difflib, bỏ dấu câu)`. Mảnh dưới 85 %: đo đảo tiếng ở raw quanh mép, nếu thiếu âm tiết thì nới mép và làm lại (tối đa 2 vòng), ghi lý do vào bảng; KHÔNG sửa chữ `vi`.
5. `df -h "$J"` trước khi xuất video; file tạm ≤ 2 GB, ở `J/pro/work/.tmp/`.
6. Chạy `qc=`, dán nguyên văn vào `RESULT.md`.

## Acceptance
- [ ] `check_pro_p1b.py` in `KẾT QUẢ: ĐẠT`.
- [ ] Không file nào ngoài write_scope; clip gốc nguyên.

## Dừng
- Ổ dưới 4 GiB: DỪNG ghi, `status=blocked` (lần P1a em đã ghi tiếp ở 3,7 GiB, lần này không được).
- Cụm `dau`/`cuoi` không tìm thấy trong khoảng `tim`: `status=blocked`, ghi mảnh nào, không tự chọn chỗ khác.
- Bộ kiểm đỏ sau 2 vòng làm đúng spec: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p1b/`: độ dài bản cắt, LUFS + đỉnh, % khớp từng mảnh, số dời khung, thời gian chạy.
