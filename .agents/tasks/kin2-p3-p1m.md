# Task: Kin tập 2 — khung 9:16 + mặt + mốc từ trên bản nối (cơ khí P1 máy)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=anh-long-0612
resource=heavy
depends_on=kin2-p2b-mep-em
subagents=no
constitution=
approved_at=2026-12-06T21:40+07:00
map_note=khong-doi: chỉ xử lý footage trong J
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-06-kin-tap2-dung/work/p1m/**,work/2026-12-06-kin-tap2-dung/remotion/public/kin2/**
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; test -s "$J/remotion/public/kin2/face.json" && test -s "$J/remotion/public/kin2/transcript.json"
qc=python3 "$PWD/work/2026-12-06-kin-tap2-dung/qc/kiem_p1m.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-06-kin-tap2-dung`. Anh Long đã chốt lời (bản nối v5). Việc cơ khí: KHÔNG đổi lời, KHÔNG cắt lại, KHÔNG sửa `J/work/cat/`, `J/work/p1/`, `J/qc/`.
Công cụ: `ffmpeg`, `ffprobe`, python qua `source ~/mth-env/env.sh` (có mediapipe 0.10+/1.x, cv2, numpy, faster_whisper large-v3). CẤM chạy, đọc, ghi gì trong `skills/minimal-talking-head/` (AGENTS.md §16). Script để ở `J/work/p1m/`, file cho Remotion ở `J/remotion/public/kin2/`.

## Input
- `J/work/cat/noi_kin2.mp4` (1920×1080 NGANG, 30 fps, 208,27 s, có tiếng) + `noi_kin2.wav` (48 kHz mono).
- `J/work/cat/mep.json` (38 mảnh theo thứ tự; độ dài mảnh = `end − src`, mảnh nối liền nhau từ 0).
- `J/work/p1/keep_kin2.json` → `pieces[].vi` = lời duyệt từng mảnh (cùng id, cùng thứ tự với mep).

## Việc
1. **Mặt** (`J/work/p1m/mat.py`): mediapipe FaceLandmarker hoặc FaceDetection trên `noi_kin2.mp4`, mỗi khung: tâm mặt X/Y và cằm (điểm thấp nhất của mặt) theo pixel NGANG. Làm mượt X bằng trung vị trượt 15 khung rồi EMA α 0,15; khung không thấy mặt thì nội suy.
2. **Khung 9:16** (`J/work/p1m/khung.py`): cửa sổ cắt 608×1080 trên khung ngang, tâm X = X mặt đã mượt (kẹp trong ảnh), Y = 0 (cao trọn). Scale lên 1080×1920 (lanczos), `-crf 18 -preset medium`, 30 fps, **không tiếng** → `public/kin2/preprocessed_9x16.mp4`.
   Thêm 2 bản phóng `_z110` (cắt 553×982 rồi scale) và `_z120` (507×900): cùng tâm X; Y sao cho đỉnh đầu cách mép trên ≥ 60 px trên khung ra (đỉnh đầu ≈ tâm Y − 1,1 × (cằm − tâm Y)).
3. **face.json** → `public/kin2/face.json`: mảng đúng 1 phần tử/khung của bản 100 %: `{"x","y","c"}` = tâm mặt X, tâm mặt Y, cằm Y theo **toạ độ khung 9:16 1080×1920** (đổi từ toạ độ ngang qua cửa sổ cắt), 1 số lẻ.
4. **transcript.json** → `public/kin2/transcript.json`: mảng từ theo thứ tự `{"w","t0","t1","spk":"long","piece"}` (ms trên bản nối, nguyên).
   - `w` = đúng từng từ của lời duyệt (tách theo khoảng trắng, giữ dấu câu dính từ, bỏ token chỉ là dấu câu). Tổng từ phải bằng tổng từ lời duyệt.
   - Mốc: chạy faster_whisper (`language="vi"`, `word_timestamps=True`, `beam_size=5`) trên `noi_kin2.wav` theo cửa sổ ≥ 6 s gồm trọn mảnh; khớp từ duyệt ↔ từ whisper bằng `difflib.SequenceMatcher` trên chữ thường bỏ dấu câu; từ không khớp thì nội suy theo đảo tiếng (RMS 10 ms ≥ −50 dBFS) trong mảnh.
   - Kẹp: mọi từ nằm trong mảnh của nó; **từ đầu mỗi mảnh `t0` = điểm vào tiếng đầu tiên của mảnh** (năng lượng, không phải whisper); t0 tăng dần, t1 > t0.
5. **Lưới soi** `J/work/p1m/LUOI-KHUNG.jpg`: 24 khung đều của bản 100 % (6 cột), vẽ chấm đỏ tâm mặt + vạch xanh cằm từ face.json.
6. Chạy 2 lệnh `qc=`, dán nguyên văn vào `RESULT.md`.

## Acceptance
- [ ] `qc/kiem_p1m.py` in `KẾT QUẢ: ĐẠT` (3 footage 1080×1920 30 fps khớp độ dài, face.json đủ khung + tâm X 40–60 % ≥ 95 % khung, transcript khớp lời duyệt từng từ, từ đầu mảnh ≤ 0,30 s sau tiếng).
- [ ] Không file nào ngoài 2 thư mục write_scope.

## Dừng
- Thiếu thư viện → `status=blocked`, ghi lỗi nguyên văn, không tự cài.
- QC đỏ sau 2 lần sửa → `status=failed`, dán dòng đỏ; KHÔNG sửa `J/qc/`.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/kin2-p3-p1m/`: số khung, % khung thấy mặt, số từ nội suy, thời gian chạy.
